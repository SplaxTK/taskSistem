import fs from 'node:fs/promises';
import path from 'node:path';
import type { Task } from '../types/Task';

const DATA_DIR = path.resolve(__dirname, '../../data');
const FILE_PATH = path.join(DATA_DIR, 'tasks.json');
let completionQueue: Promise<void> = Promise.resolve();

async function ensureFile(): Promise<void> {
    await fs.mkdir(DATA_DIR, { recursive: true });
    try {
        await fs.access(FILE_PATH);
    } catch {
        await fs.writeFile(FILE_PATH, '[]', 'utf-8');
    }
}

export async function getTasks(): Promise<Task[]> {
    await ensureFile();
    const data = await fs.readFile(FILE_PATH, 'utf-8');
    const tasks = JSON.parse(data) as Array<Task & { point?: number }>;
    return tasks.map(task => ({ ...task, point: task.point ?? 0 }));
}

export async function addTask(title: string, point = 0): Promise<Task> {
      const tasks = await getTasks();
      const lastId = tasks.reduce((maximum, task) => Math.max(maximum, task.id), 0);

      const newTask: Task = {
          id: lastId + 1,
          title,
          completed: false,
          createdAt: new Date().toISOString(),
          point,
      };

    tasks.push(newTask);
      await fs.writeFile(FILE_PATH, JSON.stringify(tasks, null, 2), 'utf-8');

      return newTask;
}

export async function getTaskById(id: number): Promise<Task | undefined> {
    const tasks = await getTasks();

    return tasks.find(task => task.id === id);
}

export async function updateTask(id: number, title: string): Promise<Task | undefined> {
      const tasks = await getTasks();
      const taskIndex = tasks.findIndex(task => task.id === id);

      if (taskIndex === -1) {
          return undefined;
      }

      const existingTask = tasks[taskIndex];
      if (!existingTask) {
          return undefined;
      }

      const updatedTask: Task = {
          ...existingTask,
          title,
      };

      tasks[taskIndex] = updatedTask;
      await fs.writeFile(FILE_PATH, JSON.stringify(tasks, null, 2), 'utf-8');

      return updatedTask;
}

async function completeTaskOnce(id: number): Promise<Task | undefined> {
    const tasks = await getTasks();
    const taskIndex = tasks.findIndex(task => task.id === id);

    if (taskIndex === -1) {
        return undefined;
    }

    const task = tasks[taskIndex];
    if (!task || task.completed) {
        return undefined;
    }

    const completedTask: Task = { ...task, completed: true };
    tasks[taskIndex] = completedTask;
    await fs.writeFile(FILE_PATH, JSON.stringify(tasks, null, 2), 'utf-8');
    return completedTask;
}

export function completeTask(id: number): Promise<Task | undefined> {
    const result = completionQueue.then(() => completeTaskOnce(id));
    completionQueue = result.then(() => undefined, () => undefined);
    return result;
}

export async function deleteTask(id: number): Promise<Task | undefined> {
    const tasks = await getTasks();
    const taskIndex = tasks.findIndex(task => task.id === id);

    if (taskIndex === -1) {
        return undefined;
    }

    const [deletedTask] = tasks.splice(taskIndex, 1);

    await fs.writeFile(FILE_PATH, JSON.stringify(tasks, null, 2), 'utf-8');
    return deletedTask;
}

export async function deleteAllTasks(): Promise<number> {
    const tasks = await getTasks();
    await fs.writeFile(FILE_PATH, '[]', 'utf-8');
    return tasks.length;
}