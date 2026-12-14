import fs from 'node:fs/promises';
import path from 'node:path';
import type { Task } from '../types/Task';

const DATA_DIR = path.resolve(__dirname, '../../data');
const FILE_PATH = path.join(DATA_DIR, 'tasks.json');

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
    return JSON.parse(data) as Task[];
}

export async function addTask(title: string): Promise<Task> {
      const tasks = await getTasks();
      const lastTask = tasks[tasks.length - 1];

      const newTask: Task = {
          id: lastTask ? lastTask.id + 1 : 1,
          title,
          completed: false,
          createdAt: new Date().toISOString(),
      };

    tasks.push(newTask);
      await fs.writeFile(FILE_PATH, JSON.stringify(tasks, null, 2), 'utf-8');

      return newTask;
}

export async function getTaskById(id: number): Promise<Task | undefined> {
    const tasks = await getTasks();

    return tasks.find(task => task.id === id);
}

export async function updateTask(id: number, completed: boolean): Promise<Task | undefined> {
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
          completed,
      };

      tasks[taskIndex] = updatedTask;
      await fs.writeFile(FILE_PATH, JSON.stringify(tasks, null, 2), 'utf-8');

      return updatedTask;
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
