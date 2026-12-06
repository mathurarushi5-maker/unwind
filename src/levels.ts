export interface Level {
  id: string;
  title: string;
  surfaceId: string;
  prompt: string;
  goal: number;
  rewardPack: string;
}

export const LEVELS: Level[] = [
  {
    id: 'fridge',
    title: "Grandma's kitchen",
    surfaceId: 'fridge',
    prompt: "The kettle's on. Pin a few happy things to Grandma's fridge.",
    goal: 5,
    rewardPack: 'garden',
  },
  {
    id: 'notebook',
    title: 'Pressed-flower journal',
    surfaceId: 'notebook',
    prompt: "Fill a spread with everything you found on today's walk.",
    goal: 6,
    rewardPack: 'woodland',
  },
  {
    id: 'desk',
    title: 'Rainy afternoon desk',
    surfaceId: 'desk',
    prompt: 'Rain on the window. Make your laptop, phone and desk feel like a hug.',
    goal: 7,
    rewardPack: 'rainy',
  },
];

export const STARTER_PACK = 'kitchen';

export const levelById = new Map(LEVELS.map((l) => [l.id, l]));

export const isLevelOpen = (levelId: string, completed: string[]) => {
  const index = LEVELS.findIndex((l) => l.id === levelId);
  return index <= 0 || completed.includes(LEVELS[index - 1].id);
};
