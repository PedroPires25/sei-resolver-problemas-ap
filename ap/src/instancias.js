// Gestor de Instâncias: cria a instância no deploy e confirma mais tarde que ela existe.
// Para já fica em memória, por isso perde-se quando o Render adormece o serviço.
const instancias = new Map();

function criarInstancia(activityID) {
  if (!instancias.has(activityID)) instancias.set(activityID, { activityID, criadaEm: new Date().toISOString() });
  return instancias.get(activityID);
}

function validarInstancia(activityID) { return instancias.has(activityID); }

module.exports = { criarInstancia, validarInstancia };
