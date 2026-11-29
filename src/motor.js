// Motor de Fichas: usa a cópia da ficha guardada no Registo, nunca o modelo do Catálogo.
// O Catálogo só é chamado uma vez, quando o aluno começa a ficha (clonagem).
function criarMotor({ catalogo, registo }) {
  function iniciarFicha(activityID, stdID, fichaID) {
    const existente = registo.obterFichaParticipante(activityID, stdID, fichaID);
    if (existente) return existente; // o aluno continua com a mesma cópia

    const config = registo.obterConfigParticipante(activityID, stdID);
    const fichas = (config.fichas || '').split(',').map(s => s.trim());
    if (!fichas.includes(fichaID)) throw new Error(`A ficha ${fichaID} não foi escolhida pelo professor`);

    const copia = catalogo.criarFichaParticipante(fichaID, config.publico, config.contacto_tic);
    registo.guardarFichaParticipante(activityID, stdID, copia);
    return copia;
  }

  function obterPasso(activityID, stdID, fichaID, n) {
    const ficha = registo.obterFichaParticipante(activityID, stdID, fichaID);
    if (!ficha) throw new Error('A ficha ainda não foi iniciada');
    return ficha.passos.find(p => p.n === n);
  }

  return { iniciarFicha, obterPasso };
}

module.exports = { criarMotor };
