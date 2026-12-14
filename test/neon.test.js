// Testes da implementação Neon.
// Os primeiros não precisam de base de dados. Os últimos só correm se existir DATABASE_URL_TESTE
// (uma base de dados de testes, nunca a da AP), porque apagam a tabela no fim.
const test = require('node:test');
const assert = require('node:assert');
const { criarArmazenamento } = require('../src/armazenamento');
const { criarArmazenamentoNeon, ErroArmazenamento } = require('../src/armazenamento_neon');

test('neon sem DATABASE_URL falha logo no arranque', () => {
  assert.throws(() => criarArmazenamento({ tipo: 'neon', ligacao: '' }), /DATABASE_URL/);
});

test('se a base de dados falhar, dá ErroArmazenamento com o erro original guardado', async () => {
  const poolEmBaixo = { query: async () => { throw new Error('ligação recusada'); }, end: async () => {} };
  const a = criarArmazenamentoNeon({ pool: poolEmBaixo });
  await assert.rejects(a.obter('x', '1'), e => e instanceof ErroArmazenamento && e.cause.message === 'ligação recusada');
});

test('depois de uma falha a criar a tabela, volta a tentar no pedido seguinte', async () => {
  let tentativas = 0;
  const pool = {
    query: async sql => {
      if (sql.includes('CREATE TABLE') && ++tentativas === 1) throw new Error('a acordar');
      return { rows: [] };
    },
  };
  const a = criarArmazenamentoNeon({ pool });
  await assert.rejects(a.obter('x', '1'));
  assert.strictEqual(await a.obter('x', '1'), null);
  assert.strictEqual(tentativas, 2);
});

const URL_TESTE = process.env.DATABASE_URL_TESTE;
test('contrato com uma base de dados Postgres real', { skip: !URL_TESTE && 'sem DATABASE_URL_TESTE' }, async () => {
  const a = criarArmazenamentoNeon({ ligacao: URL_TESTE });
  try {
    assert.strictEqual(await a.obter('x', 'nada'), null);
    await a.guardar('x', 'a:1', { lista: [1, 2], texto: "com 'aspas'" });
    await a.guardar('x', 'a:1', { lista: [3] }); // substitui
    await a.guardar('x', 'a:2', [1, 2]);         // uma lista também tem de funcionar
    await a.guardar('x', 'b:1', 1);
    assert.deepStrictEqual(await a.obter('x', 'a:1'), { lista: [3] });
    assert.deepStrictEqual((await a.listar('x', 'a:')).map(r => r.chave), ['a:1', 'a:2']);
    assert.strictEqual((await a.listar('x')).length, 3);
  } finally {
    await a.fechar();
  }
});
