// Fichas-modelo (os protótipos). Há uma por ficha e por versão (alunos e professores).
// O {contacto_tic} só é preenchido na cópia de cada aluno, com o contacto escolhido pelo professor.
module.exports = [
  {
    fichaID: 'palavra_passe', publico: 'alunos', versao: 1,
    titulo: 'Esqueci-me da palavra-passe',
    passos: [
      { n: 1, pergunta: 'A Ana não consegue entrar no computador da escola. O que deve fazer primeiro?',
        opcoes: [
          { id: 'a', texto: 'Experimentar outra vez com calma, vendo se as maiúsculas estão ligadas', imagem: 'teclado.png', correta: true, seguinte: 2 },
          { id: 'b', texto: 'Tentar muitas vezes seguidas até dar', imagem: 'repetir.png', correta: false },
        ] },
      { n: 2, pergunta: 'Continua sem dar. E agora?',
        opcoes: [
          { id: 'a', texto: 'Pedir ajuda à equipa de TIC', imagem: 'ajuda.png', correta: true, fim: 'pedirAjuda' },
          { id: 'b', texto: 'Usar a conta de um colega', imagem: 'colega.png', correta: false },
        ] },
    ],
    fim: {
      resolvido: 'Boa! Conseguiste entrar.',
      pedirAjuda: 'Fala com a equipa de TIC ({contacto_tic}). Diz o teu nome de utilizador e a turma.',
    },
  },
  {
    fichaID: 'palavra_passe', publico: 'professores', versao: 1,
    titulo: 'Palavra-passe da conta institucional',
    passos: [
      { n: 1, pergunta: 'Não consegue iniciar sessão na conta institucional. Qual é o primeiro passo?',
        opcoes: [
          { id: 'a', texto: 'Confirmar o teclado (Caps Lock) e o domínio do utilizador', imagem: 'teclado.png', correta: true, seguinte: 2 },
          { id: 'b', texto: 'Repetir a tentativa várias vezes', imagem: 'repetir.png', correta: false },
        ] },
      { n: 2, pergunta: 'A conta continua bloqueada. O que fazer?',
        opcoes: [
          { id: 'a', texto: 'Usar a recuperação de palavra-passe no portal', imagem: 'portal.png', correta: true, fim: 'resolvido' },
          { id: 'b', texto: 'Contactar a equipa de TIC', imagem: 'ajuda.png', correta: true, fim: 'pedirAjuda' },
        ] },
    ],
    fim: {
      resolvido: 'Sessão recuperada.',
      pedirAjuda: 'Contacte a equipa de TIC ({contacto_tic}) e indique o utilizador e a mensagem de erro.',
    },
  },
  {
    fichaID: 'ecra_azul', publico: 'alunos', versao: 1,
    titulo: 'Apareceu um ecrã azul',
    passos: [
      { n: 1, pergunta: 'O João ligou o computador e apareceu um ecrã azul. O que deve fazer primeiro?',
        opcoes: [
          { id: 'a', texto: 'Tirar uma fotografia ao ecrã', imagem: 'foto.png', correta: true, seguinte: 2 },
          { id: 'b', texto: 'Desligar logo a ficha da tomada', imagem: 'tomada.png', correta: false },
        ] },
      { n: 2, pergunta: 'Depois de reiniciar, o ecrã azul voltou. E agora?',
        opcoes: [
          { id: 'a', texto: 'Pedir ajuda à TIC e mostrar a fotografia', imagem: 'ajuda.png', correta: true, fim: 'pedirAjuda' },
          { id: 'b', texto: 'Continuar a reiniciar', imagem: 'repetir.png', correta: false },
        ] },
    ],
    fim: {
      resolvido: 'O computador já arrancou bem.',
      pedirAjuda: 'Leva a fotografia com o código de erro à equipa de TIC ({contacto_tic}).',
    },
  },
  {
    fichaID: 'ecra_azul', publico: 'professores', versao: 1,
    titulo: 'Erro de ecrã azul (BSOD)',
    passos: [
      { n: 1, pergunta: 'O computador da sala mostrou um ecrã azul. Qual é o primeiro passo?',
        opcoes: [
          { id: 'a', texto: 'Registar o código de erro (fotografia)', imagem: 'foto.png', correta: true, seguinte: 2 },
          { id: 'b', texto: 'Desligar da corrente de imediato', imagem: 'tomada.png', correta: false },
        ] },
      { n: 2, pergunta: 'O erro repete-se após reiniciar. O que fazer?',
        opcoes: [
          { id: 'a', texto: 'Reportar à equipa de TIC com o código e o número do equipamento', imagem: 'ajuda.png', correta: true, fim: 'pedirAjuda' },
          { id: 'b', texto: 'Continuar a usar o equipamento', imagem: 'repetir.png', correta: false },
        ] },
    ],
    fim: {
      resolvido: 'Equipamento operacional.',
      pedirAjuda: 'Envie à equipa de TIC ({contacto_tic}) o código de erro e o número do equipamento.',
    },
  },
  {
    fichaID: 'projetor', publico: 'alunos', versao: 1,
    titulo: 'O projetor não dá imagem',
    passos: [
      { n: 1, pergunta: 'O projetor está ligado mas não aparece imagem. O que se verifica primeiro?',
        opcoes: [
          { id: 'a', texto: 'Se o cabo está bem ligado ao computador', imagem: 'cabo.png', correta: true, seguinte: 2 },
          { id: 'b', texto: 'Desligar e ligar o projetor várias vezes', imagem: 'repetir.png', correta: false },
        ] },
      { n: 2, pergunta: 'O cabo está bem ligado. E agora?',
        opcoes: [
          { id: 'a', texto: 'Carregar em Windows + P e escolher Duplicar', imagem: 'teclas.png', correta: true, fim: 'resolvido' },
          { id: 'b', texto: 'Chamar a TIC', imagem: 'ajuda.png', correta: true, fim: 'pedirAjuda' },
        ] },
    ],
    fim: {
      resolvido: 'Já há imagem!',
      pedirAjuda: 'Avisa a equipa de TIC ({contacto_tic}) e diz o número da sala.',
    },
  },
  {
    fichaID: 'projetor', publico: 'professores', versao: 1,
    titulo: 'Projetor sem imagem na sala',
    passos: [
      { n: 1, pergunta: 'O projetor está ligado mas não mostra imagem. Qual é o primeiro passo?',
        opcoes: [
          { id: 'a', texto: 'Verificar o cabo HDMI e a fonte de entrada do projetor', imagem: 'cabo.png', correta: true, seguinte: 2 },
          { id: 'b', texto: 'Reiniciar o projetor repetidamente', imagem: 'repetir.png', correta: false },
        ] },
      { n: 2, pergunta: 'Ligação e fonte corretas. O que fazer?',
        opcoes: [
          { id: 'a', texto: 'Windows + P → Duplicar', imagem: 'teclas.png', correta: true, fim: 'resolvido' },
          { id: 'b', texto: 'Contactar a equipa de TIC', imagem: 'ajuda.png', correta: true, fim: 'pedirAjuda' },
        ] },
    ],
    fim: {
      resolvido: 'Imagem projetada.',
      pedirAjuda: 'Contacte a equipa de TIC ({contacto_tic}) indicando a sala e o equipamento.',
    },
  },
];
