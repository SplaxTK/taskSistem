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

## Estrutura de uma tarefa

Cada tarefa contém:

- `id`: identificador numérico;
- `title`: título;
- `completed`: indica se foi concluída;
- `createdAt`: data e hora de criação.
