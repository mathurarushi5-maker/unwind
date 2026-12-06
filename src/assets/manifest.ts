import data from './generated-manifest.json';

export type ItemType = 'sticker' | 'magnet' | 'charm';

export interface AssetMeta {
  id: string;
  name: string;
  file: string;
  width: number;
  height: number;
  source: string;
  license: string;
  author: string;
}

export interface ItemAsset extends AssetMeta {
  type: ItemType;
  pack: string;
}

export type SurfaceAsset = AssetMeta;

export interface Pack {
  id: string;
  name: string;
  blurb: string;
}

export const ITEMS = data.items as ItemAsset[];
export const SURFACES = data.surfaces as SurfaceAsset[];

export const PACKS: Pack[] = [
  { id: 'kitchen', name: "Grandma's kitchen", blurb: 'Fruit magnets, a gingham heart and a little teacup.' },
  { id: 'garden', name: 'Pressed garden', blurb: 'Ferns, lavender, roses and the bees that love them.' },
  { id: 'woodland', name: 'Woodland post', blurb: 'Stamps, washi tape, a sleepy fox and a brass bell.' },
  { id: 'rainy', name: 'Rainy day', blurb: 'Cocoa, a stack of books and a cat at the window.' },
];

export const itemById = new Map(ITEMS.map((i) => [i.id, i]));
export const surfaceById = new Map(SURFACES.map((s) => [s.id, s]));
export const packById = new Map(PACKS.map((p) => [p.id, p]));

export const assetUrl = (file: string) => `${import.meta.env.BASE_URL}${file}`;

/** Each room sits on its own flat colour, picked to set off the object on it. */
export const ROOM_COLORS: Record<string, string> = {
  fridge: '#f9a99d',
  notebook: '#b4d99c',
  desk: '#a6cdee',
  wall: '#ffd56e',
  almirah: '#ffc39a',
  laptop: '#cbb6f4',
  phone: '#ffb3c4',
  tote: '#93d6cb',
};
export const roomColor = (surfaceId: string) => ROOM_COLORS[surfaceId] ?? '#f9a99d';
