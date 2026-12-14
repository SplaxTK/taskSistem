import { createServer } from 'node:http';
import {
  addTask,
  deleteAllTasks,
  deleteTask,
  getTaskById,
  getTasks,
  updateTask,
} from './services/taskService.js';
import {
  addReward,
  deleteAllRewards,
  deleteReward,
  getRewardById,
  getRewards,
  updateReward,
} from './services/rewardService.js';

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

  // -=-=-=-=-=-=-=-=-
  //      TASKS
  // -=-=-=-=-=-=-=-=-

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
        !payload.title.trim()
      ) {
        sendJson(response, 400, { error: 'Informe um título não vazio para a tarefa.' });
        return;
      }

      const task = await addTask(payload.title.trim());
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

  // Get - buscar tasks

    if (request.method !== 'GET') {
      response.setHeader('Allow', 'GET, POST, DELETE');
      sendJson(response, 405, { error: 'Método não permitido. Use GET, POST ou DELETE.' });
      return;
    }

    sendJson(response, 200, await getTasks());
    return;
  }

  // Get - buscar tasks c/ filtro

  const taskIdMatch = pathname.match(/^\/tasks\/([^/]+)$/);
  if (taskIdMatch) {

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
        !('completed' in payload) ||
        typeof payload.completed !== 'boolean'
      ) {
        sendJson(response, 400, { error: 'Informe completed como true ou false.' });
        return;
      }

      const task = await updateTask(Number(rawId), payload.completed);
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

  // -=-=-=-=-=-=-=-=-
  //      REWARD
  // -=-=-=-=-=-=-=-=-
  
  // Get - buscar reward

  if (pathname === '/rewards') {
    if (request.method === 'GET') {
      sendJson(response, 200, await getRewards());
      return;
    }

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
        !('points' in payload) ||
        typeof payload.points !== 'number' ||
        !Number.isFinite(payload.points)
      ) {
        sendJson(response, 400, { error: 'Informe um título não vazio e uma pontuação numérica para a recompensa.' });
        return;
      }

      const reward = await addReward({
        title: payload.title.trim(),
        points: payload.points,
      });
      sendJson(response, 201, reward);
      return;
    }

    if (request.method === 'DELETE') {
      const deletedCount = await deleteAllRewards();
      sendJson(response, 200, {
        message: 'Todas as recompensas foram excluídas com sucesso.',
        deletedCount,
      });
      return;
    }

    response.setHeader('Allow', 'GET, POST, DELETE');
    sendJson(response, 405, { error: 'Método não permitido. Use GET, POST ou DELETE.' });
    return;
  }

  // Get - buscar reward c/ filtro

  const rewardIdMatch = pathname.match(/^\/rewards\/([^/]+)$/);
  if (rewardIdMatch) {
    const rawId = rewardIdMatch[1];
    if (!rawId || !/^[1-9]\d*$/.test(rawId)) {
      sendJson(response, 400, { error: 'O ID da recompensa deve ser um número inteiro positivo.' });
      return;
    }

    // Delete - excluir reward

    if (request.method === 'DELETE') {
      const reward = await deleteReward(Number(rawId));
      if (!reward) {
        sendJson(response, 404, { error: `Recompensa com ID ${rawId} não encontrada.` });
        return;
      }

      sendJson(response, 200, { message: 'Recompensa excluída com sucesso.', reward });
      return;
    }

    // Put - atualizar reward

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

      if (typeof payload !== 'object' || payload === null) {
        sendJson(response, 400, { error: 'Informe título e/ou pontuação para atualizar a recompensa.' });
        return;
      }

      const updates: { title?: string; points?: number } = {};
      if ('title' in payload) {
        if (typeof payload.title !== 'string' || !payload.title.trim()) {
          sendJson(response, 400, { error: 'O título da recompensa deve ser uma string não vazia.' });
          return;
        }
        updates.title = payload.title.trim();
      }

      if ('points' in payload) {
        if (typeof payload.points !== 'number' || !Number.isFinite(payload.points)) {
          sendJson(response, 400, { error: 'A pontuação da recompensa deve ser numérica.' });
          return;
        }
        updates.points = payload.points;
      }

      if (!('title' in updates) && !('points' in updates)) {
        sendJson(response, 400, { error: 'Informe título e/ou pontuação para atualizar a recompensa.' });
        return;
      }

      const reward = await updateReward(Number(rawId), updates);
      if (!reward) {
        sendJson(response, 404, { error: `Recompensa com ID ${rawId} não encontrada.` });
        return;
      }

      sendJson(response, 200, reward);
      return;
    }

    // Get - buscar reward c/ filtro

    if (request.method !== 'GET') {
      response.setHeader('Allow', 'GET, PUT, DELETE');
      sendJson(response, 405, { error: 'Método não permitido. Use GET, PUT ou DELETE.' });
      return;
    }

    const reward = await getRewardById(Number(rawId));
    if (!reward) {
      sendJson(response, 404, { error: `Recompensa com ID ${rawId} não encontrada.` });
      return;
    }

    sendJson(response, 200, reward);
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
