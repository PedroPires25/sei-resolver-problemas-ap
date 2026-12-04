// Testes do Prototype. Correm com: npm test
// O mais importante é confirmar que as cópias são mesmo independentes do modelo.
const test = require('node:test');
const assert = require('node:assert');
const { criarCatalogo } = require('../src/catalogo');
const { criarRegisto } = require('../src/registo');
const { criarMotor } = require('../src/motor');
const { Ficha } = require('../src/ficha');

// Cada teste começa com um Catálogo e um Registo novos
function preparar() {
  const catalogo = criarCatalogo();
  const registo = criarRegisto();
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

test('uma correção da TIC só chega a quem começa depois', () => {
  const { catalogo, registo, motor } = preparar();
  registo.registarParticipante('act1', '1001', params);
  motor.iniciarFicha('act1', '1001', 'projetor');

  catalogo.corrigirModelo('projetor', '2ciclo', m => { m.passos[0].pergunta = 'nova versão'; });

  registo.registarParticipante('act1', '1002', params);
  motor.iniciarFicha('act1', '1002', 'projetor');

  assert.notStrictEqual(motor.obterPasso('act1', '1001', 'projetor', 1).pergunta, 'nova versão');
  assert.strictEqual(motor.obterPasso('act1', '1002', 'projetor', 1).pergunta, 'nova versão');
});

test('não se começa uma ficha que o professor não escolheu', () => {
  const { registo, motor } = preparar();
  registo.registarParticipante('act1', '1003', params);
  assert.throws(() => motor.iniciarFicha('act1', '1003', 'palavra_passe'));
});
