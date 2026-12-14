// Motor de Fichas.
// Só pede a ficha ao Catálogo uma vez, quando o aluno a começa. Depois usa sempre a cópia
// guardada no Registo. Com o Bridge, as chamadas ao Registo passaram a ser assíncronas (await).
function criarMotor({ catalogo, registo }) {
  async function iniciarFicha(activityID, stdID, fichaID) {
    // Se o aluno já começou esta ficha, continua com a mesma cópia
    const existente = await registo.obterFichaParticipante(activityID, stdID, fichaID);
    if (existente) return existente;

    const config = await registo.obterConfigParticipante(activityID, stdID);
    const escolhidas = (config.fichas || '').split(',').map(s => s.trim());
    if (!escolhidas.includes(fichaID)) throw new Error(`A ficha ${fichaID} não foi escolhida pelo professor`);

    const copia = catalogo.criarFichaParticipante(fichaID, config.publico, config.contacto_tic);
    await registo.guardarFichaParticipante(activityID, stdID, copia);
    return copia;
  }

  async function obterPasso(activityID, stdID, fichaID, n) {
    const ficha = await registo.obterFichaParticipante(activityID, stdID, fichaID);
    if (!ficha) throw new Error('A ficha ainda não foi iniciada');
    return ficha.passos.find(p => p.n === n);
  }

  // Regista a resposta (com a hora) e devolve o resultado da avaliação feita pela própria ficha
  async function responder(activityID, stdID, fichaID, n, opcaoID) {
    const ficha = await registo.obterFichaParticipante(activityID, stdID, fichaID);
    const resultado = ficha.avaliarResposta(n, opcaoID);
    await registo.registarResposta(activityID, stdID, fichaID, n, opcaoID);
    return resultado;
  }

  return { iniciarFicha, obterPasso, responder };
}

module.exports = { criarMotor };
