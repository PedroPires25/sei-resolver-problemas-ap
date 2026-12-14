// Registo de Percurso: aqui fica tudo o que é de cada aluno.
// A configuração com que entrou, a cópia de cada ficha que começou e as respostas com a hora.
// É a outra "abstração" do Bridge: usa o armazenamento que recebe e não sabe onde os dados ficam.
//
// Correção (Tópico 5): antes guardava tudo num só documento por aluno e, a cada resposta,
// lia o documento inteiro, acrescentava a resposta e voltava a gravá-lo.
// Se chegassem dois pedidos do mesmo aluno quase ao mesmo tempo, os dois liam a mesma versão
// e o segundo a gravar apagava a resposta do primeiro (atualização perdida).
// Agora cada coisa tem a sua chave e cada resposta é um registo novo: nunca reescrevo o que já lá está.
const { randomUUID } = require('crypto');
const { Ficha } = require('./ficha');

function criarRegisto(armazenamento) {
  const chaveAluno = (activityID, stdID) => `${activityID}:${stdID}`;
  const chaveFicha = (activityID, stdID, fichaID) => `${activityID}:${stdID}:${fichaID}`;

  async function obterParticipante(activityID, stdID) {
    const p = await armazenamento.obter('participantes', chaveAluno(activityID, stdID));
    if (!p) throw new Error(`Participante desconhecido: ${stdID}`);
    return p;
  }

  // Guardo a configuração por participante (decisão do Tópico 3). Só se grava uma vez.
  async function registarParticipante(activityID, stdID, params) {
    if (await armazenamento.obter('participantes', chaveAluno(activityID, stdID))) return;
    await armazenamento.guardar('participantes', chaveAluno(activityID, stdID), { params: { ...params } });
  }

  async function obterConfigParticipante(activityID, stdID) {
    return (await obterParticipante(activityID, stdID)).params;
  }

  // Cada ficha do aluno fica na sua própria chave (o armazenamento guarda só os dados da ficha)
  async function guardarFichaParticipante(activityID, stdID, ficha) {
    await obterParticipante(activityID, stdID); // confirma que o aluno existe
    await armazenamento.guardar('fichas', chaveFicha(activityID, stdID, ficha.fichaID), ficha);
  }

  // O armazenamento devolve dados simples, por isso volto a construir a Ficha aqui.
  // Foi o mesmo problema do structuredClone no tópico anterior: sem isto a ficha perdia os métodos.
  async function obterFichaParticipante(activityID, stdID, fichaID) {
    await obterParticipante(activityID, stdID);
    const dados = await armazenamento.obter('fichas', chaveFicha(activityID, stdID, fichaID));
    return dados ? new Ficha(dados) : null;
  }

  // Cada resposta é um registo novo, com uma chave que nunca se repete (hora + identificador aleatório).
  // Assim duas respostas ao mesmo tempo ficam as duas guardadas.
  async function registarResposta(activityID, stdID, fichaID, passo, opcao) {
    const hora = new Date().toISOString();
    const chave = `${chaveFicha(activityID, stdID, fichaID)}:${hora}:${randomUUID()}`;
    await armazenamento.guardar('respostas', chave, { passo, opcao, hora });
  }

  // Junto as respostas desta ficha pelo início da chave e ordeno pela hora.
  // O ":" no fim evita misturar fichas com nomes parecidos (ex.: "projetor" e "projetor2").
  async function obterRespostas(activityID, stdID, fichaID) {
    await obterParticipante(activityID, stdID);
    const lista = await armazenamento.listar('respostas', chaveFicha(activityID, stdID, fichaID) + ':');
    return lista.map(r => r.valor).sort((a, b) => a.hora.localeCompare(b.hora));
  }

  return { registarParticipante, obterConfigParticipante, guardarFichaParticipante, obterFichaParticipante, registarResposta, obterRespostas };
}

module.exports = { criarRegisto };
