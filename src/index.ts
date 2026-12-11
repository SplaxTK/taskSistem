import { createServer } from 'node:http';
import {
  addTask,
  completeTask,
  deleteAllTasks,
  deleteTask,
  getTaskById,
  getTasks,
  updateTask,
} from './services/taskService.js';
import { awardPoints, getTotalPoints } from './services/pointsService.js';

function sendJson(
  response: import('node:http').ServerResponse,
  statusCode: number,
  body: unknown,
): void {
  response.writeHead(statusCode, { 'Content-Type': 'application/json; charset=utf-8' });
  response.end(JSON.stringify(body));
}

async function handleRequest(
  request: import('node:http').IncomingMessage,
  response: import('node:http').ServerResponse,
): Promise<void> {
  const { pathname } = new URL(request.url ?? '/', 'http://localhost');

  // Get status server

  if (pathname === '/status') {
    if (request.method !== 'GET') {
      response.setHeader('Allow', 'GET');
      sendJson(response, 405, { error: 'Método não permitido. Use GET.' });
      return;
    }

    sendJson(response, 200, { status: 'ok' });
    return;
  }

  if (pathname === '/points') {
    if (request.method !== 'GET') {
      response.setHeader('Allow', 'GET');
      sendJson(response, 405, { error: 'Método não permitido. Use GET.' });
      return;
    }

    sendJson(response, 200, { totalPoints: await getTotalPoints() });
    return;
  }

  // Post - Adicionar tasks

  if (pathname === '/tasks') {
    if (request.method === 'POST') {
      let body = '';
      for await (const chunk of request) {
        body += chunk;
      }

      let payload: unknown;
      try {
        payload = JSON.parse(body);
      } catch {
        sendJson(response, 400, { error: 'O corpo da requisição deve conter um JSON válido.' });
        return;
      }

      if (
        typeof payload !== 'object' ||
        payload === null ||
        !('title' in payload) ||
        typeof payload.title !== 'string' ||
        !payload.title.trim() ||
        !('point' in payload) ||
        typeof payload.point !== 'number' ||
        !Number.isSafeInteger(payload.point) ||
        payload.point < 0
      ) {
        sendJson(response, 400, {
          error: 'Informe um título não vazio e point como um número inteiro igual ou maior que zero.',
        });
        return;
      }

      const task = await addTask(payload.title.trim(), payload.point);
      sendJson(response, 201, task);
      return;
    }

    if (request.method === 'DELETE') {
      const deletedCount = await deleteAllTasks();
      sendJson(response, 200, {
        message: 'Todas as tarefas foram excluídas com sucesso.',
        deletedCount,
      });
      return;
    }

    if (request.method !== 'GET') {
      response.setHeader('Allow', 'GET, POST, DELETE');
      sendJson(response, 405, { error: 'Método não permitido. Use GET, POST ou DELETE.' });
      return;
    }

    sendJson(response, 200, await getTasks());
    return;
  }

  // Get - buscar tasks

  const completionMatch = pathname.match(/^\/tasks\/([1-9]\d*)\/complete$/);
  if (completionMatch) {
    if (request.method !== 'POST') {
      response.setHeader('Allow', 'POST');
      sendJson(response, 405, { error: 'Método não permitido. Use POST.' });
      return;
    }

    const taskId = Number(completionMatch[1]);
    const existingTask = await getTaskById(taskId);
    if (!existingTask) {
      sendJson(response, 404, { error: `Tarefa com ID ${taskId} não encontrada.` });
      return;
    }

    if (existingTask.completed) {
      sendJson(response, 409, { error: 'Esta tarefa já foi concluída e os pontos já foram contabilizados.' });
      return;
    }

    const task = await completeTask(taskId);
    if (!task) {
      sendJson(response, 409, { error: 'Não foi possível concluir a tarefa.' });
      return;
    }

    const totalPoints = await awardPoints(task.point);
    sendJson(response, 200, { task, earnedPoints: task.point, totalPoints });
    return;
  }

  const taskIdMatch = pathname.match(/^\/tasks\/([^/]+)$/);
  if (taskIdMatch) {

  // Get - buscar tasks c/ filtro

    const rawId = taskIdMatch[1];
    if (!rawId || !/^[1-9]\d*$/.test(rawId)) {
      sendJson(response, 400, { error: 'O ID da tarefa deve ser um número inteiro positivo.' });
      return;
    }

  // Delete - excluir tasks

    if (request.method === 'DELETE') {
      const task = await deleteTask(Number(rawId));
      if (!task) {
        sendJson(response, 404, { error: `Tarefa com ID ${rawId} não encontrada.` });
        return;
      }

      sendJson(response, 200, { message: 'Tarefa excluída com sucesso.', task });
      return;
    }

    if (request.method === 'PUT') {
      let body = '';
      for await (const chunk of request) {
        body += chunk;
      }

      let payload: unknown;
      try {
        payload = JSON.parse(body);
      } catch {
        sendJson(response, 400, { error: 'O corpo da requisição deve conter um JSON válido.' });
        return;
      }

      if (
        typeof payload !== 'object' ||
        payload === null ||
        !('title' in payload) ||
        typeof payload.title !== 'string' ||
        !payload.title.trim()
      ) {
        sendJson(response, 400, { error: 'Informe um título não vazio para a tarefa.' });
        return;
      }

      const task = await updateTask(Number(rawId), payload.title.trim());
      if (!task) {
        sendJson(response, 404, { error: `Tarefa com ID ${rawId} não encontrada.` });
        return;
      }

      sendJson(response, 200, task);
      return;
    }

    if (request.method !== 'GET') {
      response.setHeader('Allow', 'GET, PUT, DELETE');
      sendJson(response, 405, { error: 'Método não permitido. Use GET, PUT ou DELETE.' });
      return;
    }

    const task = await getTaskById(Number(rawId));
    if (!task) {
      sendJson(response, 404, { error: `Tarefa com ID ${rawId} não encontrada.` });
      return;
    }

    sendJson(response, 200, task);
    return;
  }

  sendJson(response, 404, { error: 'Rota não encontrada.' });
}

// Start server

function startServer(): void {
  const port = Number(process.env.PORT ?? 3000);
  const server = createServer((request, response) => {
    handleRequest(request, response).catch((error: unknown) => {
      console.error('Erro ao processar requisição:', error);
      if (!response.headersSent) {
        sendJson(response, 500, { error: 'Erro interno ao processar requisição.' });
      } else {
        response.destroy();
      }
    });
  });

  server.listen(port, () => {
    console.log(`Servidor iniciado em http://localhost:${port}`);
  });
}

async function addTaskFromArgs(titleParts: string[]): Promise<void> {
  const title = titleParts.join(' ').trim();
  if (!title) {
    throw new Error('Informe o título da tarefa. Exemplo: npm run dev -- add Estudar Node');
  }

  const task = await addTask(title);
  console.log(`Tarefa adicionada: ${task.title} (ID: ${task.id})`);
}

const [command, ...args] = process.argv.slice(2);

if (command === 'add') {
  addTaskFromArgs(args).catch((error: unknown) => {
    console.error('Erro ao adicionar tarefa:', error);
    process.exitCode = 1;
  });
} else if (command === undefined) {
  startServer();
} else {
  console.error('Uso: npm run dev [-- add <título>]');
  process.exitCode = 1;
}
