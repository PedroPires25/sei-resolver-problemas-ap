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

## Padrão de estrutura escolhido: Bridge (Tópico 5)

O problema: o Registo de Percurso e o Gestor de Instâncias guardavam tudo em memória. Quando o Render
adormece o serviço, perdem-se as instâncias, os participantes e a ficha de cada aluno. Além disso, para passar
a guardar num ficheiro ou numa base de dados, tinha de reescrever esses dois componentes, e os testes precisam
de continuar em memória.

Com o Bridge separei o que os componentes fazem (a abstração: Registo de Percurso e Gestor de Instâncias)
de onde os dados ficam guardados (a implementação: memória ou ficheiro). Os dois lados ligam-se por uma
interface simples, o Armazenamento, com obter, guardar e listar. O servidor escolhe a implementação no arranque
e o resto do código não muda. Escolhi este caminho a pensar no que quero para o projeto: que um dia possa ser
usado no colégio, com os dados guardados numa base de dados, sem reescrever o Registo.

Algumas decisões que tomei:

- A interface é assíncrona, mesmo na memória, que responde logo. Pensei-a para a implementação mais difícil
  (uma base de dados externa, que demora e pode falhar), como se discutiu no fórum sobre o Proxy remoto.
- O armazenamento só guarda dados simples. Quando o Registo lê uma ficha, volta a construir a Ficha,
  para não perder os métodos (o mesmo problema do structuredClone no tópico anterior).
- A memória também guarda cópias, para se comportar como o ficheiro. Se não o fizesse, os testes passavam
  em memória e falhavam no ficheiro.
- No ficheiro, as gravações ficam em fila e são feitas primeiro num ficheiro temporário,
  para não ficar com metade do JSON escrito. Um ficheiro estragado dá erro em vez de fingir que não há dados.

Uma correção que fiz depois (respostas perdidas): ao discutir no fórum que base de dados usar, percebi
que o Registo guardava tudo num só documento por aluno. A cada resposta lia o documento inteiro, acrescentava
a resposta e gravava outra vez. Se o mesmo aluno enviasse duas respostas quase ao mesmo tempo, as duas
leituras viam a mesma versão e a segunda gravação apagava a primeira. Fiz um teste com 10 respostas
ao mesmo tempo e, com o código antigo, só ficava guardada 1.
Agora a configuração do aluno, cada ficha e cada resposta têm a sua própria chave, e cada resposta é um
registo novo que nunca é reescrito. O `listar` passou a poder filtrar pelo início da chave, para juntar
as respostas de uma ficha. Isto também prepara a base de dados, onde cada resposta será uma linha.

O que ainda falta: o plano gratuito do Render não tem disco que se mantenha, por isso no Render os dados
só ficam realmente seguros com uma base de dados externa. Depois de comparar várias opções (e as respostas
de três IAs, confirmadas na documentação oficial), escolhi a Neon (Postgres). O plano gratuito não tem prazo
e, quando não há uso, só suspende o processamento, que volta sozinho no pedido seguinte.

A Neon entrou como terceira implementação (`src/armazenamento_neon.js`), sem mexer no Registo nem no
Gestor de Instâncias. Usa uma só tabela (coleção, chave, valor em JSONB), que a própria AP cria na primeira vez.
Algumas decisões:
- Se faltar a `DATABASE_URL`, a AP nem arranca, em vez de só dar erro com o primeiro aluno.
- Se a base de dados falhar, dá um `ErroArmazenamento` e o servidor responde 503 (indisponível),
  não 500. "Não existe" continua a ser `null`, não é erro.
- A Neon corta as ligações paradas quando suspende; tratei isso para não deitar o servidor abaixo.
- A ligação fica só nas variáveis de ambiente do Render, nunca no código nem no GitHub.

Quem escolhe a implementação: é o servidor, no arranque, pela variável `ARMAZENAMENTO`. Ao início, se a variável
faltasse, a AP usava a memória sem avisar. No Render isso era perigoso: se a variável desaparecesse por engano,
a AP parecia funcionar e voltava a perder tudo no primeiro reinício. Agora, no Render, a AP recusa arrancar sem
a variável e o erro aparece nos logs. No meu computador continua a usar a memória, mas deixa um aviso.

Ficheiros do padrão:

- `src/armazenamento.js` – a interface e as implementações em memória e em ficheiro
- `src/armazenamento_neon.js` – a implementação com a base de dados Neon
- `src/registo.js` e `src/instancias.js` – as abstrações, que recebem o armazenamento
- `src/server.js` – escolhe o armazenamento no arranque (variável `ARMAZENAMENTO`)
- `test/bridge.test.js` – os mesmos testes correm para as duas implementações
- `test/concorrencia.test.js` – várias respostas ao mesmo tempo ficam todas guardadas
- `test/neon.test.js` – falhas da base de dados e, se houver uma base de testes, o contrato completo
- `docs/Bridge_componentes` e `docs/Bridge_sequencia` – diagramas (draw.io e PNG)

Para ver a funcionar: `GET /demo/bridge` simula um reinício do servidor com cada uma das implementações.
Em memória perde-se tudo; em ficheiro, a instância, a ficha do aluno e as respostas continuam lá.

Para correr com ficheiro: `ARMAZENAMENTO=ficheiro npm start` (os dados ficam em `dados/dados.json`).
No Render uso `ARMAZENAMENTO=neon` e `DATABASE_URL` com a ligação da Neon.

## Restante código

- `server.js` – recebe os pedidos da Inven!RA e responde no formato da especificação
- `calculador.js` – analíticas (por agora com dados de exemplo)
- `config_page.js` – página de configuração

Está em Node.js. A única biblioteca externa é o `pg` (o driver de Postgres), usada só com a Neon.
`npm start` liga o servidor (porta 3000) e `npm test` corre os testes (Prototype, Bridge, concorrência e Neon).
