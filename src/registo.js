// Registo de Percurso: aqui fica tudo o que é de cada aluno.
// A configuração com que entrou, a cópia de cada ficha que começou e as respostas com a hora.
// Por agora está em memória; mais à frente tem de ir para uma base de dados.
function criarRegisto() {
  const participantes = new Map(); // chave: "activityID:stdID"
  const chave = (activityID, stdID) => `${activityID}:${stdID}`;

  function obter(activityID, stdID) {
    const p = participantes.get(chave(activityID, stdID));
    if (!p) throw new Error(`Participante desconhecido: ${stdID}`);
    return p;
  }

  // Guardo a configuração por participante (decisão do Tópico 3)
  function registarParticipante(activityID, stdID, params) {
    if (!participantes.has(chave(activityID, stdID))) {
      participantes.set(chave(activityID, stdID), { params: { ...params }, fichas: new Map() });
    }
  }

  function obterConfigParticipante(activityID, stdID) {
    return obter(activityID, stdID).params;
  }

  function guardarFichaParticipante(activityID, stdID, ficha) {
    obter(activityID, stdID).fichas.set(ficha.fichaID, { ficha, respostas: [] });
  }

  function obterFichaParticipante(activityID, stdID, fichaID) {
    const f = obter(activityID, stdID).fichas.get(fichaID);
    return f ? f.ficha : null;
  }

  function registarResposta(activityID, stdID, fichaID, passo, opcao) {
    obter(activityID, stdID).fichas.get(fichaID).respostas.push({ passo, opcao, hora: new Date().toISOString() });
  }

  return { registarParticipante, obterConfigParticipante, guardarFichaParticipante, obterFichaParticipante, registarResposta };
}

module.exports = { criarRegisto };
