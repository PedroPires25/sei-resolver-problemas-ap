// Calculador de Analíticas: por agora devolve dados de exemplo.
// Quando o Provide activity estiver feito, passa a calcular a partir das respostas do Registo.
const { listarFichas } = require('./catalogo');

const EXEMPLO = [
  { stdID: '1001', acedeu: true, concluidas: ['palavra_passe'], erradas: 2, pediuAjuda: true, tentativas: 2 },
  { stdID: '1002', acedeu: true, concluidas: ['palavra_passe', 'ecra_azul'], erradas: 0, pediuAjuda: false, tentativas: 0 },
  { stdID: '1003', acedeu: false, concluidas: [], erradas: 0, pediuAjuda: false, tentativas: 0 },
];

// Devolve os valores de cada participante, sem saber em que formato a Inven!RA os quer.
function calcular(activityID) {
  return EXEMPLO.map(p => ({
    stdID: p.stdID,
    acedeu: p.acedeu,
    fichas: listarFichas().map(f => ({ analitica: f.analitica, concluida: p.concluidas.includes(f.id) })),
    respostasErradas: p.erradas,
    pediuAjuda: p.pediuAjuda,
    tentativasAntesAjuda: p.tentativas,
  }));
}

module.exports = { calcular };
