// Demonstrações em /demo/prototype e /demo/bridge.
// Uso armazenamentos só para a demonstração, para não mexer nos dados do servidor.
const os = require('os');
const path = require('path');
const fs = require('fs/promises');
const { criarCatalogo } = require('./catalogo');
const { criarRegisto } = require('./registo');
const { criarMotor } = require('./motor');
const { criarGestorInstancias } = require('./instancias');
const { criarArmazenamentoMemoria, criarArmazenamentoFicheiro } = require('./armazenamento');

const params = { fichas: 'projetor', publico: '2ciclo', contacto_tic: 'Sala 12' };

// Tópico 4: o Prototype (cada aluno recebe a sua cópia da ficha-modelo)
async function demoPrototype() {
  const catalogo = criarCatalogo();
  const registo = criarRegisto(criarArmazenamentoMemoria());
  const motor = criarMotor({ catalogo, registo });
  const resumo = f => ({ versao: f.versao, passo1: f.passos[0].pergunta, pedirAjuda: f.fim.pedirAjuda });

  // Terça: o aluno 1001 começa a ficha do projetor
  await registo.registarParticipante('demo', '1001', params);
  await motor.iniciarFicha('demo', '1001', 'projetor');

  // Quarta: a TIC corrige o passo 1 da ficha-modelo
  catalogo.corrigirModelo('projetor', '2ciclo', m => {
    m.passos[0].pergunta = 'O projetor está ligado mas não aparece imagem. Vê primeiro se o projetor está na entrada certa (HDMI).';
  });

  // Quinta: o aluno 1002 começa a mesma ficha
  await registo.registarParticipante('demo', '1002', params);
  await motor.iniciarFicha('demo', '1002', 'projetor');

  // O 1001 volta à ficha e continua com a cópia que já tinha
  const ficha1001 = await motor.iniciarFicha('demo', '1001', 'projetor');
  const ficha1002 = await registo.obterFichaParticipante('demo', '1002', 'projetor');

  return {
    explicacao: 'O aluno 1001 começou antes da correção e mantém a versão 1. O aluno 1002 começou depois e recebe a versão 2. O modelo do Catálogo nunca é alterado pelos alunos.',
    modeloAtual: resumo(catalogo.obterModelo('projetor', '2ciclo')),
    aluno1001: resumo(ficha1001),
    aluno1002: resumo(ficha1002),
    copiasIndependentes: ficha1001 !== ficha1002 && ficha1001.passos !== ficha1002.passos,
    copiaMantemMetodos: typeof ficha1001.avaliarResposta === 'function',
  };
}

// Tópico 5: o Bridge. O mesmo Registo e o mesmo Gestor de Instâncias, com duas implementações de armazenamento.
// Simulo um reinício do servidor criando tudo de novo, como acontece quando o Render acorda o serviço.
async function cenario(criarArmazenamento) {
  // Primeiro arranque: deploy, o aluno 1001 começa a ficha e responde ao passo 1
  let armazenamento = criarArmazenamento();
  let instancias = criarGestorInstancias(armazenamento);
  let registo = criarRegisto(armazenamento);
  await instancias.criarInstancia('demo');
  await registo.registarParticipante('demo', '1001', params);
  await criarMotor({ catalogo: criarCatalogo(), registo }).iniciarFicha('demo', '1001', 'projetor');
  await criarMotor({ catalogo: criarCatalogo(), registo }).responder('demo', '1001', 'projetor', 1, 'a');

  // "Reinício": objetos novos, nada fica em memória
  armazenamento = criarArmazenamento();
  instancias = criarGestorInstancias(armazenamento);
  registo = criarRegisto(armazenamento);

  const instanciaExiste = await instancias.validarInstancia('demo');
  let ficha = null;
  let respostas = [];
  try {
    ficha = await registo.obterFichaParticipante('demo', '1001', 'projetor');
    respostas = await registo.obterRespostas('demo', '1001', 'projetor');
  } catch { /* o participante perdeu-se */ }

  return {
    armazenamento: armazenamento.tipo,
    instanciaExisteDepoisDoReinicio: instanciaExiste,
    fichaDoAlunoExisteDepoisDoReinicio: ficha !== null,
    respostasGuardadas: respostas.length,
    fichaContinuaComMetodos: ficha ? typeof ficha.avaliarResposta === 'function' : false,
  };
}

async function demoBridge() {
  const ficheiro = path.join(os.tmpdir(), `sei-demo-bridge-${Date.now()}.json`);
  try {
    return {
      explicacao: 'O Registo e o Gestor de Instâncias são os mesmos nos dois casos; só muda o armazenamento que recebem. Em memória, os dados perdem-se no reinício; em ficheiro, o aluno continua com a sua ficha e as respostas.',
      memoria: await cenario(() => criarArmazenamentoMemoria()),
      ficheiro: await cenario(() => criarArmazenamentoFicheiro(ficheiro)),
    };
  } finally {
    await fs.rm(ficheiro, { force: true });
  }
}

module.exports = { demoPrototype, demoBridge };
