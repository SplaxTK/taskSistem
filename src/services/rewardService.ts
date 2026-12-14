    import fs from 'node:fs/promises';
    import path from 'node:path';
    import type { Reward } from '../types/Reward';

    const DATA_DIR = path.resolve(__dirname, '../../data');
    const FILE_PATH = path.join(DATA_DIR, 'reward.json');

    async function ensureFile(): Promise<void> {
        await fs.mkdir(DATA_DIR, { recursive: true });
        try {
            await fs.access(FILE_PATH);
        } catch {
            await fs.writeFile(FILE_PATH, '[]', 'utf-8');
        }
    }

    export async function getRewards(): Promise<Reward[]> {
        await ensureFile();
        const data = await fs.readFile(FILE_PATH, 'utf-8');
        if (!data.trim()) {
            await fs.writeFile(FILE_PATH, '[]', 'utf-8');
            return [];
        }

        return JSON.parse(data) as Reward[];
    }

    export async function addReward(reward: Omit<Reward, 'id' | 'createdAt'>): Promise<Reward> {
        const rewards = await getRewards();
        const lastReward = rewards[rewards.length - 1];
            const newReward: Reward = {
                id: lastReward ? lastReward.id + 1 : 1,
                title: reward.title,
                points: reward.points,
                createdAt: new Date().toISOString(),
        };
            rewards.push(newReward);
        await fs.writeFile(FILE_PATH, JSON.stringify(rewards, null, 2), 'utf-8');
        return newReward;
    }

    export async function getRewardById(id: number): Promise<Reward | undefined> {
        const rewards = await getRewards();
        return rewards.find(reward => reward.id === id);
    }

    export async function updateReward(id: number, updatedReward: Partial<Omit<Reward, 'id' | 'createdAt'>>): Promise<Reward | undefined> {
          const rewards = await getRewards();
          const rewardIndex = rewards.findIndex(reward => reward.id === id);
    
          if (rewardIndex === -1) {
              return undefined;
          }
    
          const existingReward = rewards[rewardIndex];
          if (!existingReward) {
              return undefined;
          }
    
          const updatedRewardObj: Reward = {
              ...existingReward,
              ...updatedReward,
          };
    
          rewards[rewardIndex] = updatedRewardObj;
          await fs.writeFile(FILE_PATH, JSON.stringify(rewards, null, 2), 'utf-8');
    
          return updatedRewardObj;
    }
    
    export async function deleteReward(id: number): Promise<Reward | undefined> {
        const rewards = await getRewards();
        const rewardIndex = rewards.findIndex(reward => reward.id === id);
    
        if (rewardIndex === -1) {
            return undefined;
        }
    
        const [deletedReward] = rewards.splice(rewardIndex, 1);
    
        await fs.writeFile(FILE_PATH, JSON.stringify(rewards, null, 2), 'utf-8');
        return deletedReward;
    }
    
    export async function deleteAllRewards(): Promise<number> {
        const rewards = await getRewards();
        await fs.writeFile(FILE_PATH, '[]', 'utf-8');
        return rewards.length;
    }
    