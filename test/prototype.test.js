// Testes do Prototype (Tópico 4). Correm com: npm test
// Com o Bridge, o Registo recebe um armazenamento; aqui uso a memória, para cada teste começar vazio.
const test = require('node:test');
const assert = require('node:assert');
const { criarCatalogo } = require('../src/catalogo');
const { criarRegisto } = require('../src/registo');
const { criarMotor } = require('../src/motor');
const { criarArmazenamentoMemoria } = require('../src/armazenamento');
const { Ficha } = require('../src/ficha');

function preparar() {
  const catalogo = criarCatalogo();
  const registo = criarRegisto(criarArmazenamentoMemoria());
  return { catalogo, registo, motor: criarMotor({ catalogo, registo }) };
}
const params = { fichas: 'projetor,ecra_azul', publico: '2ciclo', contacto_tic: 'Sala 12' };

test('a cópia recebe o contacto da TIC e o modelo fica igual', () => {
  const { catalogo } = preparar();
  const copia = catalogo.criarFichaParticipante('projetor', '2ciclo', 'Sala 12');
  assert.match(copia.fim.pedirAjuda, /Sala 12/);
  assert.match(catalogo.obterModelo('projetor', '2ciclo').fim.pedirAjuda, /\{contacto_tic\}/);
});

test('a cópia continua a ser uma Ficha, com os seus métodos', () => {
  const { catalogo } = preparar();
  const copia = catalogo.criarFichaParticipante('projetor', '2ciclo', 'Sala 12');
  assert.ok(copia instanceof Ficha);
  assert.strictEqual(copia.avaliarResposta(1, 'a').correta, true);
});

test('o público escolhe a versão da ficha', () => {
  const { catalogo } = preparar();
  assert.strictEqual(catalogo.criarFichaParticipante('projetor', '3ciclo', 'x').publico, 'alunos');
  assert.strictEqual(catalogo.criarFichaParticipante('projetor', 'professores', 'x').publico, 'professores');
});

test('mexer na cópia de um aluno não muda o modelo nem as outras cópias', () => {
  const { catalogo } = preparar();
  const a = catalogo.criarFichaParticipante('projetor', '2ciclo', 'Sala 12');
  const b = catalogo.criarFichaParticipante('projetor', '2ciclo', 'Sala 12');
  a.passos[0].pergunta = 'alterada';
  assert.notStrictEqual(b.passos[0].pergunta, 'alterada');
  assert.notStrictEqual(catalogo.obterModelo('projetor', '2ciclo').passos[0].pergunta, 'alterada');
});

test('o modelo não pode ser alterado por engano', () => {
  const { catalogo } = preparar();
  assert.ok(Object.isFrozen(catalogo.obterModelo('projetor', '2ciclo').passos[0]));
});

test('uma correção da TIC só chega a quem começa depois', async () => {
  const { catalogo, registo, motor } = preparar();
  await registo.registarParticipante('act1', '1001', params);
  await motor.iniciarFicha('act1', '1001', 'projetor');

  catalogo.corrigirModelo('projetor', '2ciclo', m => { m.passos[0].pergunta = 'nova versão'; });

  await registo.registarParticipante('act1', '1002', params);
  await motor.iniciarFicha('act1', '1002', 'projetor');

  assert.notStrictEqual((await motor.obterPasso('act1', '1001', 'projetor', 1)).pergunta, 'nova versão');
  assert.strictEqual((await motor.obterPasso('act1', '1002', 'projetor', 1)).pergunta, 'nova versão');
});

test('não se começa uma ficha que o professor não escolheu', async () => {
  const { registo, motor } = preparar();
  await registo.registarParticipante('act1', '1003', params);
  await assert.rejects(() => motor.iniciarFicha('act1', '1003', 'palavra_passe'));
});
