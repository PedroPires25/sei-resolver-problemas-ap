// Catálogo de Fichas.
// Com o padrão Prototype, o Catálogo passou a ser o "gestor de protótipos" (Gamma et al., 1995, p. 121):
// guarda uma ficha-modelo por ficha e por público e, quando um aluno começa uma ficha,
// devolve-lhe uma cópia do modelo em vez de lhe dar o modelo.
const { Ficha } = require('./ficha');
const MODELOS_INICIAIS = require('./modelos');

const FICHAS = [
  { id: 'palavra_passe', titulo: 'Palavra-passe esquecida', analitica: 'Ficha palavra-passe concluída' },
  { id: 'ecra_azul', titulo: 'Ecrã azul', analitica: 'Ficha ecrã azul concluída' },
  { id: 'projetor', titulo: 'Projetor sem imagem', analitica: 'Ficha projetor concluída' },
];

const PUBLICOS = [
  { id: '2ciclo', nome: '2.º ciclo' },
  { id: '3ciclo', nome: '3.º ciclo' },
  { id: 'secundario', nome: 'Secundário' },
  { id: 'professores', nome: 'Professores' },
];

// Na configuração há quatro públicos, mas as fichas só têm duas versões: alunos e professores.
function versaoDoPublico(publico) {
  return publico === 'professores' ? 'professores' : 'alunos';
}

// Congelo os modelos para ninguém os alterar sem querer. Só se mudam com corrigirModelo().
function congelar(obj) {
  Object.values(obj).forEach(v => { if (v && typeof v === 'object') congelar(v); });
  return Object.freeze(obj);
}

// Fiz o Catálogo como uma função que cria o objeto, em vez de um módulo com estado global,
// para poder usar um Catálogo novo em cada teste (assunto discutido no fórum sobre o Singleton).
function criarCatalogo(modelosIniciais = MODELOS_INICIAIS) {
  const modelos = new Map(); // chave: "projetor:alunos", "projetor:professores", ...
  const chave = (fichaID, versao) => `${fichaID}:${versao}`;

  function registarModelo(dados) {
    modelos.set(chave(dados.fichaID, dados.publico), congelar(new Ficha(dados)));
  }

  function obterModelo(fichaID, publico) {
    const modelo = modelos.get(chave(fichaID, versaoDoPublico(publico)));
    if (!modelo) throw new Error(`Ficha desconhecida: ${fichaID} (${publico})`);
    return modelo;
  }

  // Quando a TIC corrige uma ficha, guardo uma versão nova do modelo.
  // As cópias que os alunos já têm não são tocadas.
  function corrigirModelo(fichaID, publico, corrigir) {
    const nova = obterModelo(fichaID, publico).clonar();
    corrigir(nova);
    nova.versao += 1;
    registarModelo(nova);
    return obterModelo(fichaID, publico);
  }

  // O momento da criação: clonar o modelo e inicializar a cópia para este aluno.
  function criarFichaParticipante(fichaID, publico, contactoTIC) {
    const copia = obterModelo(fichaID, publico).clonar().inicializar(contactoTIC);
    copia.publicoConfigurado = publico;
    return copia;
  }

  modelosIniciais.forEach(registarModelo);
  return { registarModelo, obterModelo, corrigirModelo, criarFichaParticipante };
}

const catalogo = criarCatalogo(); // o Catálogo que o servidor usa

function listarFichas() { return FICHAS; }
function listarPublicos() { return PUBLICOS; }

// Lista de analíticas no formato pedido pela Inven!RA (analytics_list_url)
function listarAnaliticas() {
  return {
    qualAnalytics: [{ name: 'Percurso nas fichas', type: 'URL' }],
    quantAnalytics: [
      { name: 'Acedeu à atividade', type: 'boolean' },
      ...FICHAS.map(f => ({ name: f.analitica, type: 'boolean' })),
      { name: 'Respostas erradas', type: 'integer' },
      { name: 'Pediu ajuda à TIC', type: 'boolean' },
      { name: 'Tentativas antes de pedir ajuda', type: 'integer' },
    ],
  };
}

module.exports = { criarCatalogo, catalogo, listarFichas, listarPublicos, listarAnaliticas };
