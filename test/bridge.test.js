// Testes do Bridge (Tópico 5). Correm com: npm test
// A ideia principal: o Registo e o Gestor de Instâncias funcionam igual com qualquer armazenamento,
// e com o ficheiro os dados sobrevivem a um reinício.
const test = require('node:test');
const assert = require('node:assert');
const os = require('os');
const path = require('path');
const fs = require('fs/promises');
const { criarArmazenamentoMemoria, criarArmazenamentoFicheiro, criarArmazenamento } = require('../src/armazenamento');
const { criarRegisto } = require('../src/registo');
const { criarGestorInstancias } = require('../src/instancias');
const { criarCatalogo } = require('../src/catalogo');
const { criarMotor } = require('../src/motor');
const { Ficha } = require('../src/ficha');

const params = { fichas: 'projetor', publico: '2ciclo', contacto_tic: 'Sala 12' };
const ficheiroTemporario = () => path.join(os.tmpdir(), `sei-teste-${process.pid}-${Math.random().toString(36).slice(2)}.json`);

// O mesmo conjunto de testes corre para as duas implementações: as duas têm de cumprir o mesmo contrato.
const implementacoes = {
  memoria: () => criarArmazenamentoMemoria(),
  ficheiro: () => criarArmazenamentoFicheiro(ficheiroTemporario()),
};

for (const [nome, criar] of Object.entries(implementacoes)) {
  test(`[${nome}] guardar, obter e listar`, async () => {
    const a = criar();
    assert.strictEqual(await a.obter('x', 'k1'), null);
    await a.guardar('x', 'k1', { valor: 1 });
    await a.guardar('x', 'k2', { valor: 2 });
    assert.deepStrictEqual(await a.obter('x', 'k1'), { valor: 1 });
    assert.strictEqual((await a.listar('x')).length, 2);
  });

  test(`[${nome}] o que se guarda é uma cópia (mexer no objeto depois não muda o guardado)`, async () => {
    const a = criar();
    const obj = { lista: [1] };
    await a.guardar('x', 'k', obj);
    obj.lista.push(2);
    assert.deepStrictEqual(await a.obter('x', 'k'), { lista: [1] });
  });

  test(`[${nome}] o Registo devolve uma Ficha com métodos, mesmo guardando só dados`, async () => {
    const registo = criarRegisto(criar());
    const motor = criarMotor({ catalogo: criarCatalogo(), registo });
    await registo.registarParticipante('act', '1001', params);
    await motor.iniciarFicha('act', '1001', 'projetor');
    const ficha = await registo.obterFichaParticipante('act', '1001', 'projetor');
    assert.ok(ficha instanceof Ficha);
    assert.strictEqual(ficha.avaliarResposta(1, 'a').correta, true);
  });
}

test('com ficheiro, a instância, a ficha e as respostas sobrevivem a um reinício', async () => {
  const caminho = ficheiroTemporario();
  try {
    // primeiro arranque
    let armazenamento = criarArmazenamentoFicheiro(caminho);
    await criarGestorInstancias(armazenamento).criarInstancia('act');
    let registo = criarRegisto(armazenamento);
    await registo.registarParticipante('act', '1001', params);
    const motor = criarMotor({ catalogo: criarCatalogo(), registo });
    await motor.iniciarFicha('act', '1001', 'projetor');
    await motor.responder('act', '1001', 'projetor', 1, 'a');

    // "reinício": tudo novo, só o ficheiro fica
    armazenamento = criarArmazenamentoFicheiro(caminho);
    registo = criarRegisto(armazenamento);
    assert.strictEqual(await criarGestorInstancias(armazenamento).validarInstancia('act'), true);
    assert.ok(await registo.obterFichaParticipante('act', '1001', 'projetor'));
    assert.strictEqual((await registo.obterRespostas('act', '1001', 'projetor')).length, 1);
  } finally {
    await fs.rm(caminho, { force: true });
  }
});

test('em memória, os dados perdem-se num reinício (o defeito que o Bridge permite resolver)', async () => {
  await criarGestorInstancias(criarArmazenamentoMemoria()).criarInstancia('act');
  assert.strictEqual(await criarGestorInstancias(criarArmazenamentoMemoria()).validarInstancia('act'), false);
});

test('o tipo de armazenamento escolhe-se no arranque e um tipo desconhecido dá erro', () => {
  assert.strictEqual(criarArmazenamento({ tipo: 'memoria' }).tipo, 'memoria');
  assert.strictEqual(criarArmazenamento({ tipo: 'ficheiro', caminho: ficheiroTemporario() }).tipo, 'ficheiro');
  assert.throws(() => criarArmazenamento({ tipo: 'nuvem' }));
});

test('um ficheiro de dados estragado dá erro em vez de fingir que não há dados', async () => {
  const caminho = ficheiroTemporario();
  await fs.writeFile(caminho, '{ isto não é JSON');
  try {
    await assert.rejects(() => criarArmazenamentoFicheiro(caminho).obter('x', 'k'));
  } finally {
    await fs.rm(caminho, { force: true });
  }
});

test('no Render, sem ARMAZENAMENTO, a AP recusa arrancar em vez de usar a memória sem avisar', () => {
  assert.throws(() => criarArmazenamento({ tipo: '', noRender: true }), /ARMAZENAMENTO/);
});

test('fora do Render, sem ARMAZENAMENTO, usa a memória (só com um aviso)', () => {
  assert.strictEqual(criarArmazenamento({ tipo: '', noRender: false }).tipo, 'memoria');
});
