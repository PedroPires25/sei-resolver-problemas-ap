// Terceira implementação do Bridge: os dados ficam numa base de dados Postgres na Neon.
// O Registo e o Gestor de Instâncias não mudaram nada para isto funcionar: só o servidor
// passa a escolher ARMAZENAMENTO=neon no arranque.
//
// Uso uma só tabela com três colunas (coleção, chave, valor), porque é o que a interface pede.
// O valor fica em JSONB, que o Postgres guarda como JSON e devolve já como objeto.
//
// A ligação (DATABASE_URL) vem das variáveis de ambiente do Render. Nunca fica no código nem no GitHub.

// Erro próprio do armazenamento, para o servidor saber que a culpa é da base de dados (responde 503)
// e não de um pedido mal feito. Guardo o erro original em "cause" para aparecer nos logs.
class ErroArmazenamento extends Error {
  constructor(mensagem, causa) {
    super(mensagem, { cause: causa });
    this.name = 'ErroArmazenamento';
  }
}

const CRIAR_TABELA = `
  CREATE TABLE IF NOT EXISTS dados (
    colecao TEXT NOT NULL,
    chave   TEXT NOT NULL,
    valor   JSONB NOT NULL,
    PRIMARY KEY (colecao, chave)
  )`;

// "pool" só é passado nos testes; no Render crio-o a partir da DATABASE_URL.
function criarArmazenamentoNeon({ ligacao, pool } = {}) {
  if (!pool) {
    // Falho logo no arranque se faltar a ligação, em vez de só dar erro com o primeiro aluno
    if (!ligacao) throw new Error('ARMAZENAMENTO=neon mas falta a variável DATABASE_URL');
    const { Pool } = require('pg'); // só preciso da biblioteca quando uso a Neon
    pool = new Pool({
      connectionString: ligacao,      // a ligação da Neon já traz sslmode=require
      max: 3,                         // poucos pedidos ao mesmo tempo; o plano gratuito chega bem
      connectionTimeoutMillis: 10000, // a Neon pode estar "a dormir" e demorar uns segundos a acordar
      idleTimeoutMillis: 30000,
    });
    // Quando a Neon suspende, corta as ligações paradas. Sem isto o Node parava o servidor inteiro.
    pool.on('error', erro => console.error('Ligação à Neon fechada:', erro.message));
  }

  // Crio a tabela na primeira utilização. Se falhar, tento outra vez no pedido seguinte.
  let tabelaPronta = null;
  function garantirTabela() {
    tabelaPronta ||= pool.query(CRIAR_TABELA).catch(erro => { tabelaPronta = null; throw erro; });
    return tabelaPronta;
  }

  async function consultar(sql, valores) {
    try {
      await garantirTabela();
      return await pool.query(sql, valores);
    } catch (erro) {
      throw new ErroArmazenamento('Não foi possível aceder à base de dados', erro);
    }
  }

  return {
    tipo: 'neon',
    async obter(colecao, chave) {
      const r = await consultar('SELECT valor FROM dados WHERE colecao = $1 AND chave = $2', [colecao, chave]);
      return r.rows.length ? r.rows[0].valor : null; // "não existe" é null, não é erro
    },
    // Se a chave já existir, substitui o valor (é o que as outras implementações também fazem).
    // Passo o valor como texto JSON: se passasse uma lista, a biblioteca convertia-a num array do Postgres.
    async guardar(colecao, chave, valor) {
      await consultar(
        `INSERT INTO dados (colecao, chave, valor) VALUES ($1, $2, $3::jsonb)
         ON CONFLICT (colecao, chave) DO UPDATE SET valor = EXCLUDED.valor`,
        [colecao, chave, JSON.stringify(valor)]);
    },
    // Uso starts_with em vez de LIKE, para um "%" ou "_" num ID não ser lido como caráter especial.
    // É só um pedido à base de dados, mesmo com muitas respostas.
    async listar(colecao, prefixo = '') {
      const r = await consultar(
        'SELECT chave, valor FROM dados WHERE colecao = $1 AND starts_with(chave, $2) ORDER BY chave',
        [colecao, prefixo]);
      return r.rows.map(({ chave, valor }) => ({ chave, valor }));
    },
    fechar: () => pool.end(),
  };
}

module.exports = { criarArmazenamentoNeon, ErroArmazenamento };
