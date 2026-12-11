# Gerenciador de Tarefas

Aplicação de linha de comando feita com TypeScript para cadastrar tarefas e salvá-las em um arquivo JSON.

## Requisitos

- Node.js e npm

## Instalação

No terminal, clone e acesse a pasta do projeto e instale as dependências:

```bash
git clone url_do_repositorio
```

```bash
cd taskSistem
```

```bash
npm install
```

## Como adicionar uma tarefa

Use o comando `add` seguido pelo título da tarefa:

```bash
npm run dev -- add Estudar Node
```

As palavras depois de `add` formam o título. Por exemplo, o comando acima cadastra a tarefa **Estudar Node**.

Após o cadastro, o programa exibe o título e o ID gerado. As tarefas são salvas em `data/tasks.json`; a pasta e o arquivo são criados automaticamente quando necessário.

## Como consultar tarefas pela API

Inicie o servidor:

```bash
npm run dev
```

Por padrão, a API fica disponível em `http://localhost:3000`. É possível alterar a porta definindo a variável de ambiente `PORT`.

- `GET http://localhost:3000/tasks`: retorna todas as tarefas;
- `GET http://localhost:3000/tasks/1`: retorna a tarefa com ID `1`.
- `POST http://localhost:3000/tasks`: cria uma tarefa com título e pontos.
- `PUT http://localhost:3000/tasks/1`: altera o título da tarefa com ID `1`.
- `POST http://localhost:3000/tasks/1/complete`: conclui a tarefa e credita seus pontos uma única vez.
- `GET http://localhost:3000/points`: consulta o saldo total de pontos.
- `DELETE http://localhost:3000/tasks/1`: exclui a tarefa com ID `1`.
- `DELETE http://localhost:3000/tasks`: exclui todas as tarefas.

Uma tarefa inexistente retorna `404`, e um ID inválido retorna `400`.

Para criar uma tarefa, envie JSON com `title` e `point` (inteiro maior ou igual a zero):

```json
{ "title": "Estudar Node", "point": 10 }
```

A API responde com `201` e os dados da tarefa criada. Para editar o título, envie `PUT /tasks/1` com `{ "title": "Novo título" }`. A conclusão retorna a tarefa, os pontos recebidos e o novo saldo. O saldo é compartilhado pelo projeto e salvo em `data/points.json`.

## Estrutura de uma tarefa

Cada tarefa contém:

- `id`: identificador numérico;
- `title`: título;
- `completed`: indica se foi concluída;
- `createdAt`: data e hora de criação;
- `point`: pontos que serão creditados ao concluir a tarefa.
