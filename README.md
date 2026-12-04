# Sei como resolver problemas técnicos

Activity Provider para a Inven!RA, feito para a UC de Arquitetura e Padrões de Software (Universidade Aberta).

Pedro Pires

## A atividade

São fichas curtas sobre os problemas técnicos que mais aparecem no colégio onde trabalho: a palavra-passe
esquecida, o ecrã azul e o projetor sem imagem. Cada ficha tem poucos passos e acaba com o problema resolvido
ou com a indicação de a quem pedir ajuda e que informação levar. Há uma versão para alunos e outra para professores.

Endereço: https://sei-resolver-problemas-ap.onrender.com

## Pedidos da Inven!RA (semana 1)

- configuração: `GET /configuracao.html`
- parâmetros: `GET /json-params`
- deploy: `GET /deploy?activityID=...`
- lista de analíticas: `GET /lista-analytics`
- analíticas: `POST /analytics` com `{"activityID": "..."}`

O endereço principal mostra o ficheiro de registo. O "Provide activity" ainda não está feito.

## Padrão de criação escolhido: Prototype (semanas 2 e 3)

Cada aluno precisa da sua ficha, criada a partir de uma de poucas combinações (três fichas × dois públicos)
e preenchida com o contacto da TIC que o professor escolheu. Em vez de construir a ficha de raiz de cada vez,
o Catálogo guarda uma ficha-modelo de cada combinação e faz uma cópia quando o aluno começa a ficha.
Depois disso, o Motor usa sempre a cópia do aluno, que fica guardada no Registo de Percurso.

Algumas decisões que tomei:

- A cópia é feita pela própria ficha, no método `clonar()`. Comecei por usar só o `structuredClone`,
  mas ele devolve um objeto simples e perde os métodos da classe. Com o `clonar()` a cópia continua a ser
  uma `Ficha` e quem a cria não precisa de saber como ela se copia.
- A cópia tem de ser profunda, porque a ficha tem passos e opções lá dentro. Com uma cópia superficial,
  as cópias dos alunos ficavam ligadas ao modelo.
- Os modelos estão congelados. Uma correção da TIC cria uma versão nova (`corrigirModelo()`)
  e não mexe nas cópias que os alunos já têm.

Ficheiros do padrão:

- `src/ficha.js` – a classe Ficha, com `clonar()`, `inicializar()` e `avaliarResposta()`
- `src/modelos.js` – as fichas-modelo
- `src/catalogo.js` – o gestor de protótipos (`criarFichaParticipante()` e `corrigirModelo()`)
- `src/registo.js` e `src/motor.js` – onde a cópia é guardada e usada
- `test/prototype.test.js` – os testes
- `docs/` – diagramas de componentes e de sequência (draw.io e PNG)

Para ver a funcionar: `GET /demo/prototype` mostra dois alunos que começaram a mesma ficha, um antes e outro
depois de uma correção da TIC, cada um com a sua versão.

## Restante código

- `server.js` – recebe os pedidos da Inven!RA e responde no formato da especificação
- `instancias.js` – cria as instâncias no deploy
- `calculador.js` – analíticas (por agora com dados de exemplo)
- `config_page.js` – página de configuração

Está em Node.js, sem bibliotecas externas. `npm start` liga o servidor (porta 3000) e `npm test` corre os testes.
