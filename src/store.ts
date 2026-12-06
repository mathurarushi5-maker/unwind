import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { levelById, STARTER_PACK } from './levels';

export interface Placed {
  uid: string;
  assetId: string;
  x: number;
  y: number;
  rotation: number;
  scale: number;
}

interface GameState {
  completed: string[];
  packs: string[];
  layouts: Record<string, Placed[]>;
  sound: boolean;
  setLayout: (key: string, items: Placed[]) => void;
  completeLevel: (levelId: string) => string | null;
  toggleSound: () => void;
  resetProgress: () => void;
}

const initial = { completed: [] as string[], packs: [STARTER_PACK], layouts: {} as Record<string, Placed[]>, sound: true };

export const useGame = create<GameState>()(
  persist(
    (set, get) => ({
      ...initial,
      setLayout: (key, items) => set((s) => ({ layouts: { ...s.layouts, [key]: items } })),
      completeLevel: (levelId) => {
        const level = levelById.get(levelId);
        if (!level) return null;
        const { completed, packs } = get();
        const newPack = packs.includes(level.rewardPack) ? null : level.rewardPack;
        set({
          completed: completed.includes(levelId) ? completed : [...completed, levelId],
          packs: newPack ? [...packs, newPack] : packs,
        });
        return newPack;
      },
      toggleSound: () => set((s) => ({ sound: !s.sound })),
      resetProgress: () => set({ ...initial, sound: get().sound }),
    }),
    { name: 'unwind-save-v1' },
  ),
);

export const newUid = () => Math.random().toString(36).slice(2, 10);
