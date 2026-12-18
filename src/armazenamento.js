// Padrão Bridge: este ficheiro é o lado da "implementação".
// O Registo de Percurso e o Gestor de Instâncias (o lado da "abstração") não sabem onde os dados ficam.
// Só conhecem três operações: obter, guardar e listar (listar pode filtrar pelo início da chave).
// Assim posso trocar a memória por um ficheiro, ou mais tarde por uma base de dados,
// sem mexer no Registo nem no Gestor de Instâncias (Gamma et al., 1995, pp. 151-161).
//
// As operações são todas assíncronas, mesmo na memória, que responde logo.
// Pensei a interface para a implementação mais difícil (uma base de dados externa, que demora e pode falhar),
// como se discutiu no fórum sobre o Proxy remoto.
const fs = require('fs/promises');
const path = require('path');

// Guardo sempre uma cópia dos dados simples (structuredClone), também na memória.
// Assim a memória comporta-se como o ficheiro: nenhuma das duas guarda objetos com métodos.
// Se a memória guardasse a Ficha tal como está, os testes passavam em memória e falhavam no ficheiro.
const copiar = valor => structuredClone(valor);

function criarArmazenamentoMemoria() {
  const dados = {};
  return {
    tipo: 'memoria',
    async obter(colecao, chave) {
      const v = dados[colecao]?.[chave];
      return v === undefined ? null : copiar(v);
    },
    async guardar(colecao, chave, valor) {
      (dados[colecao] ||= {})[chave] = copiar(valor);
    },
    async listar(colecao, prefixo = '') {
      return Object.entries(dados[colecao] || {})
        .filter(([chave]) => chave.startsWith(prefixo))
        .map(([chave, valor]) => ({ chave, valor: copiar(valor) }));
    },
  };
}

function criarArmazenamentoFicheiro(caminho) {
  let dados = null;             // só leio o ficheiro na primeira vez que é preciso
  let fila = Promise.resolve(); // as gravações ficam em fila para não escreverem ao mesmo tempo

  async function carregar() {
    if (dados) return dados;
    try {
      dados = JSON.parse(await fs.readFile(caminho, 'utf8'));
    } catch (erro) {
      if (erro.code !== 'ENOENT') throw erro; // um ficheiro estragado é um erro, não "sem dados"
      dados = {};
    }
    return dados;
  }

  // Escrevo primeiro num ficheiro temporário e só depois troco, para não ficar com metade do JSON escrito.
  async function gravar() {
    await fs.mkdir(path.dirname(caminho), { recursive: true });
    await fs.writeFile(caminho + '.tmp', JSON.stringify(dados, null, 2));
    await fs.rename(caminho + '.tmp', caminho);
  }

  return {
    tipo: 'ficheiro',
    async obter(colecao, chave) {
      const v = (await carregar())[colecao]?.[chave];
      return v === undefined ? null : copiar(v);
    },
    guardar(colecao, chave, valor) {
      const operacao = fila.then(async () => {
        const d = await carregar();
        (d[colecao] ||= {})[chave] = copiar(valor);
        await gravar();
      });
      fila = operacao.catch(() => {}); // uma falha não deve bloquear as gravações seguintes
      return operacao;                // mas quem chamou fica a saber que falhou
    },
    async listar(colecao, prefixo = '') {
      const d = await carregar();
      return Object.entries(d[colecao] || {})
        .filter(([chave]) => chave.startsWith(prefixo))
        .map(([chave, valor]) => ({ chave, valor: copiar(valor) }));
    },
  };
}

// O servidor escolhe a implementação no arranque, pela variável de ambiente ARMAZENAMENTO.
// Se a variável faltar no Render, a AP não arranca. Antes usava a memória sem avisar,
// e o defeito que o Bridge resolveu (perder tudo num reinício) podia voltar sem ninguém dar por isso.
// No meu computador continua a usar a memória, mas avisa nos logs.
// O Render define sozinho a variável RENDER em todos os serviços.
function criarArmazenamento({
  tipo = process.env.ARMAZENAMENTO,
  caminho = process.env.FICHEIRO_DADOS,
  ligacao = process.env.DATABASE_URL,
  noRender = Boolean(process.env.RENDER),
} = {}) {
  if (!tipo) {
    if (noRender) throw new Error('Falta a variável ARMAZENAMENTO no Render (memoria, ficheiro ou neon)');
    console.warn('Aviso: ARMAZENAMENTO não definida; a usar memória (os dados perdem-se ao reiniciar)');
    tipo = 'memoria';
  }
  if (tipo === 'ficheiro') return criarArmazenamentoFicheiro(caminho || path.join(__dirname, '..', 'dados', 'dados.json'));
  if (tipo === 'memoria') return criarArmazenamentoMemoria();
  if (tipo === 'neon') return require('./armazenamento_neon').criarArmazenamentoNeon({ ligacao });
  throw new Error(`Tipo de armazenamento desconhecido: ${tipo}`);
}

module.exports = { criarArmazenamento, criarArmazenamentoMemoria, criarArmazenamentoFicheiro };
