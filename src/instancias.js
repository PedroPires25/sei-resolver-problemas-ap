// Gestor de Instâncias: cria a instância no deploy e confirma mais tarde que ela existe.
// É uma das "abstrações" do Bridge: guarda as instâncias através do armazenamento que recebe,
// sem saber se é memória ou ficheiro.
function criarGestorInstancias(armazenamento) {
  async function criarInstancia(activityID) {
    const existente = await armazenamento.obter('instancias', activityID);
    if (existente) return existente;
    const instancia = { activityID, criadaEm: new Date().toISOString() };
    await armazenamento.guardar('instancias', activityID, instancia);
    return instancia;
  }

  async function validarInstancia(activityID) {
    return (await armazenamento.obter('instancias', activityID)) !== null;
  }

  return { criarInstancia, validarInstancia };
}

module.exports = { criarGestorInstancias };
