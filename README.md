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
- `POST http://localhost:3000/tasks`: cria uma tarefa com um título.
- `DELETE http://localhost:3000/tasks/1`: exclui a tarefa com ID `1`.
- `DELETE http://localhost:3000/tasks`: exclui todas as tarefas.
- `GET http://localhost:3000/rewards`: retorna todas as recompensas;
- `POST http://localhost:3000/rewards`: cria uma recompensa com título e pontuação.

Uma tarefa inexistente retorna `404`, e um ID inválido retorna `400`.

Para criar uma tarefa, envie JSON com o campo `title`, por exemplo:

```json
{ "title": "Estudar Node" }
```

A API responde com `201` e os dados da tarefa criada.

Para criar uma recompensa, envie JSON com os campos `title` e `points`, por exemplo:

```json
{ "title": "Escolher um filme", "points": 50 }
```

A API responde com `201` e os dados da recompensa criada.

## Estrutura de uma tarefa

Cada tarefa contém:

- `id`: identificador numérico;
- `title`: título;
- `completed`: indica se foi concluída;
- `createdAt`: data e hora de criação.
