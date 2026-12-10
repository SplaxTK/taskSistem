import { addTask } from './services/taskService.js';

async function main(): Promise<void> {
  const [command, ...titleParts] = process.argv.slice(2);

  if (command !== 'add') {
    console.error('Uso: npm run dev -- add <título>');
    process.exitCode = 1;
    return;
  }

  const title = titleParts.join(' ').trim();
  if (!title) {
    console.error('Informe o título da tarefa. Exemplo: npm run dev -- add Estudar Node');
    process.exitCode = 1;
    return;
  }

  const task = await addTask(title);
  console.log(`Tarefa adicionada: ${task.title} (ID: ${task.id})`);
}

main().catch((error: unknown) => {
  console.error('Erro ao adicionar tarefa:', error);
  process.exitCode = 1;
});
