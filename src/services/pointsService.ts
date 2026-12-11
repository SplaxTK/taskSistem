import fs from 'node:fs/promises';
import path from 'node:path';

const DATA_DIR = path.resolve(__dirname, '../../data');
const FILE_PATH = path.join(DATA_DIR, 'points.json');
let awardQueue: Promise<void> = Promise.resolve();

async function ensureFile(): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });

  try {
    await fs.access(FILE_PATH);
  } catch (error) {
    if (!(error instanceof Error) || !('code' in error) || error.code !== 'ENOENT') {
      throw error;
    }

    await fs.writeFile(FILE_PATH, '0', 'utf-8');
  }
}

export async function getTotalPoints(): Promise<number> {
  await ensureFile();
  const data = await fs.readFile(FILE_PATH, 'utf-8');
  const totalPoints: unknown = JSON.parse(data);

  if (typeof totalPoints !== 'number' || !Number.isSafeInteger(totalPoints) || totalPoints < 0) {
    throw new Error('O saldo de pontos salvo é inválido.');
  }

  return totalPoints;
}

async function awardPointsOnce(points: number): Promise<number> {
  const totalPoints = await getTotalPoints() + points;

  if (!Number.isSafeInteger(totalPoints)) {
    throw new Error('O saldo de pontos excedeu o limite permitido.');
  }

  await fs.writeFile(FILE_PATH, JSON.stringify(totalPoints), 'utf-8');
  return totalPoints;
}

export function awardPoints(points: number): Promise<number> {
  const result = awardQueue.then(() => awardPointsOnce(points));
  awardQueue = result.then(() => undefined, () => undefined);
  return result;
}