// Demonstração do Prototype em /demo/prototype.
// Uso um Catálogo e um Registo só para a demonstração, para não mexer nos dados do servidor.
const { criarCatalogo } = require('./catalogo');
const { criarRegisto } = require('./registo');
const { criarMotor } = require('./motor');

function demoPrototype() {
  const catalogo = criarCatalogo();
  const registo = criarRegisto();
  const motor = criarMotor({ catalogo, registo });
  const activityID = 'demo';
  const params = { fichas: 'projetor', publico: '2ciclo', contacto_tic: 'Sala 12' };
  const resumo = f => ({ versao: f.versao, passo1: f.passos[0].pergunta, pedirAjuda: f.fim.pedirAjuda });

  // Terça: o aluno 1001 começa a ficha do projetor
  registo.registarParticipante(activityID, '1001', params);
  motor.iniciarFicha(activityID, '1001', 'projetor');

  // Quarta: a TIC corrige o passo 1 da ficha-modelo
  catalogo.corrigirModelo('projetor', '2ciclo', m => {
    m.passos[0].pergunta = 'O projetor está ligado mas não aparece imagem. Vê primeiro se o projetor está na entrada certa (HDMI).';
  });

  // Quinta: o aluno 1002 começa a mesma ficha
  registo.registarParticipante(activityID, '1002', params);
  motor.iniciarFicha(activityID, '1002', 'projetor');

  // O 1001 volta à ficha e continua com a cópia que já tinha
  const ficha1001 = motor.iniciarFicha(activityID, '1001', 'projetor');
  const ficha1002 = registo.obterFichaParticipante(activityID, '1002', 'projetor');

  return {
    explicacao: 'O aluno 1001 começou antes da correção e mantém a versão 1. O aluno 1002 começou depois e recebe a versão 2. O modelo do Catálogo nunca é alterado pelos alunos.',
    modeloAtual: resumo(catalogo.obterModelo('projetor', '2ciclo')),
    aluno1001: resumo(ficha1001),
    aluno1002: resumo(ficha1002),
    copiasIndependentes: ficha1001 !== ficha1002 && ficha1001.passos !== ficha1002.passos,
    copiaMantemMetodos: typeof ficha1001.avaliarResposta === 'function',
  };
}

module.exports = { demoPrototype };
