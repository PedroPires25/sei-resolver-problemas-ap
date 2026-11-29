# Sei como resolver problemas técnicos

Activity Provider para a Inven!RA, desenvolvido no âmbito da unidade curricular
Arquitetura e Padrões de Software (Universidade Aberta).

Pedro Pires

## Sobre a atividade

A atividade tem fichas de cenário curtas sobre os problemas técnicos mais frequentes no colégio onde trabalho,
como a palavra-passe esquecida, o ecrã azul ou o projetor sem imagem. Cada ficha tem poucos passos e termina
com o problema resolvido ou com a indicação de a quem pedir ajuda e que informação levar.

Endereço: https://sei-resolver-problemas-ap.onrender.com

## Pedidos da Inven!RA (Tópico 4, semana 1)

- configuração: `GET /configuracao.html`
- parâmetros: `GET /json-params`
- deploy: `GET /deploy?activityID=...`
- lista de analíticas: `GET /lista-analytics`
- analíticas: `POST /analytics` com `{"activityID": "..."}`

O endereço principal mostra o ficheiro de registo da atividade. O "Provide activity" ainda não está implementado.

## Padrão de criação: Prototype (Tópico 4, semanas 2-3)

**O problema.** Na arquitetura do Tópico 3, o Motor de Fichas ia buscar a ficha ao Catálogo em cada passo.
Se a equipa de TIC corrigisse uma ficha a meio da semana, um aluno que a estivesse a fazer via o passo seguinte
já alterado, e as analíticas misturavam versões.

**A solução.** O Catálogo de Fichas passou a funcionar como gestor de protótipos. Guarda uma ficha-modelo por
ficha e por público (alunos ou professores). Quando um aluno começa uma ficha, o Catálogo faz uma cópia profunda
do modelo, junta-lhe o contacto da TIC configurado pelo professor, e essa cópia fica guardada no Registo de Percurso.
A partir daí o Motor lê sempre a cópia do aluno. Uma correção da TIC cria uma nova versão do modelo, que só chega
a quem começa depois.

Ficheiros envolvidos:

- `src/modelos.js` – as fichas-modelo (protótipos)
- `src/catalogo.js` – gestor de protótipos: `criarFichaParticipante()` (clonar + inicializar) e `corrigirModelo()`
- `src/registo.js` – Registo de Percurso, guarda a cópia de cada aluno
- `src/motor.js` – Motor de Fichas, usa a cópia e nunca o modelo
- `test/prototype.test.js` – testes (cópia profunda, correção que só chega a quem começa depois)
- `docs/` – diagramas de componentes e de sequência (draw.io e PNG)

Para ver o padrão a funcionar: `GET /demo/prototype` mostra dois alunos que começaram a mesma ficha antes
e depois de uma correção, cada um com a sua versão.

## Organização do restante código

- `server.js` – Serviços Inven!RA, recebe os pedidos e responde no formato da especificação
- `instancias.js` – Gestor de Instâncias
- `calculador.js` – Calculador de Analíticas (por agora com dados de exemplo)
- `config_page.js` – página de configuração

Usei Node.js sem bibliotecas externas. `npm start` corre o servidor (porta 3000) e `npm test` corre os testes.
