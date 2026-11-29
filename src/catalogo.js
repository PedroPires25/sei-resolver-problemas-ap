// Catálogo de Fichas.
// Padrão Prototype: o Catálogo funciona como gestor de protótipos (Gamma et al., 1995, p. 121).
// Guarda uma ficha-modelo por ficha e por público e, quando um aluno começa uma ficha,
// devolve uma CÓPIA profunda do modelo, já inicializada com o contacto da TIC.
// Assim, se a TIC corrigir um modelo, as cópias que os alunos já têm não mudam.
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

// O parâmetro "publico" tem quatro valores, mas as fichas só têm duas versões.
function versaoDoPublico(publico) {
  return publico === 'professores' ? 'professores' : 'alunos';
}

// Congela o modelo para que ninguém o altere por engano.
function congelar(obj) {
  Object.values(obj).forEach(v => { if (v && typeof v === 'object') congelar(v); });
  return Object.freeze(obj);
}

function substituirContacto(texto, contactoTIC) {
  return texto.replaceAll('{contacto_tic}', contactoTIC || 'equipa de TIC');
}

function criarCatalogo(modelosIniciais = MODELOS_INICIAIS) {
  const modelos = new Map(); // chave "fichaID:alunos" ou "fichaID:professores"
  const chave = (fichaID, versao) => `${fichaID}:${versao}`;

  function registarModelo(modelo) {
    modelos.set(chave(modelo.fichaID, modelo.publico), congelar(structuredClone(modelo)));
  }

  function obterModelo(fichaID, publico) {
    const modelo = modelos.get(chave(fichaID, versaoDoPublico(publico)));
    if (!modelo) throw new Error(`Ficha desconhecida: ${fichaID} (${publico})`);
    return modelo; // só leitura (congelado)
  }

  // Uma correção da TIC cria uma nova versão do modelo. As cópias antigas não são tocadas.
  function corrigirModelo(fichaID, publico, corrigir) {
    const novo = structuredClone(obterModelo(fichaID, publico));
    corrigir(novo);
    novo.versao += 1;
    registarModelo(novo);
    return obterModelo(fichaID, publico);
  }

  // Operação de clonagem: cópia profunda + inicialização do clone.
  function criarFichaParticipante(fichaID, publico, contactoTIC) {
    const copia = structuredClone(obterModelo(fichaID, publico));
    copia.fim.pedirAjuda = substituirContacto(copia.fim.pedirAjuda, contactoTIC);
    copia.publicoConfigurado = publico;
    copia.criadaEm = new Date().toISOString();
    return copia;
  }

  modelosIniciais.forEach(registarModelo);
  return { registarModelo, obterModelo, corrigirModelo, criarFichaParticipante };
}

// Instância usada pelo servidor
const catalogo = criarCatalogo();

function listarFichas() { return FICHAS; }
function listarPublicos() { return PUBLICOS; }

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
