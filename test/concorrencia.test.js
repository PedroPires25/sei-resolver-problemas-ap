// Teste da correção das "atualizações perdidas" no Registo.
// Simula o mesmo aluno a enviar várias respostas quase ao mesmo tempo (ex.: clica duas vezes, ou a rede repete o pedido).
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs/promises');
const os = require('os');
const path = require('path');
const { criarArmazenamentoMemoria, criarArmazenamentoFicheiro } = require('../src/armazenamento');
const { criarRegisto } = require('../src/registo');
const { criarMotor } = require('../src/motor');
const { criarCatalogo } = require('../src/catalogo');

const params = { fichas: 'projetor', publico: '2ciclo', contacto_tic: 'Sala 12' };

async function prepararAluno(armazenamento) {
  const registo = criarRegisto(armazenamento);
  const motor = criarMotor({ catalogo: criarCatalogo(), registo });
  await registo.registarParticipante('act', '1001', params);
  await motor.iniciarFicha('act', '1001', 'projetor');
  return { registo, motor };
}

const casos = {
  memoria: () => ({ a: criarArmazenamentoMemoria(), limpar: async () => {} }),
  ficheiro: () => {
    const caminho = path.join(os.tmpdir(), `conc-${Date.now()}-${Math.random()}.json`);
    return { a: criarArmazenamentoFicheiro(caminho), limpar: () => fs.rm(caminho, { force: true }) };
  },
};

for (const [nome, criar] of Object.entries(casos)) {
  test(`[${nome}] 10 respostas ao mesmo tempo ficam todas guardadas`, async () => {
    const { a, limpar } = criar();
    try {
      const { registo, motor } = await prepararAluno(a);
      await Promise.all(Array.from({ length: 10 }, () => motor.responder('act', '1001', 'projetor', 1, 'a')));
      assert.strictEqual((await registo.obterRespostas('act', '1001', 'projetor')).length, 10);
    } finally {
      await limpar();
    }
  });
}

test('as respostas de uma ficha não se misturam com as de outra ficha nem de outro aluno', async () => {
  const a = criarArmazenamentoMemoria();
  const registo = criarRegisto(a);
  await registo.registarParticipante('act', '1001', params);
  await registo.registarParticipante('act', '10011', params);
  await registo.registarResposta('act', '1001', 'projetor', 1, 'a');
  await registo.registarResposta('act', '1001', 'projetor2', 1, 'b');
  await registo.registarResposta('act', '10011', 'projetor', 1, 'c');
  const r = await registo.obterRespostas('act', '1001', 'projetor');
  assert.deepStrictEqual(r.map(x => x.opcao), ['a']);
});
