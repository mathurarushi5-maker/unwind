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
  { id: 'kitchen', name: "Grandma's kitchen", blurb: 'Fruit magnets, toast, a cupcake and a little teacup.' },
  { id: 'garden', name: 'Pressed garden', blurb: 'Tulips, a pond frog, a lucky clover and busy bees.' },
  { id: 'woodland', name: 'Woodland post', blurb: 'A sleepy fox, an owl, a hedgehog and a tiny cottage.' },
  { id: 'rainy', name: 'Rainy day', blurb: 'Cocoa, a rainbow, rain boots and a cat at the window.' },
];

export const itemById = new Map(ITEMS.map((i) => [i.id, i]));
export const surfaceById = new Map(SURFACES.map((s) => [s.id, s]));
export const packById = new Map(PACKS.map((p) => [p.id, p]));

export const assetUrl = (file: string) => `${import.meta.env.BASE_URL}${file}`;

/** Each room sits on its own flat colour, picked to set off the object on it. */
export const ROOM_COLORS: Record<string, string> = {
  fridge: '#ffc6d3',
  notebook: '#c8efb8',
  desk: '#c4e4ff',
  wall: '#dccbf7',
  almirah: '#bfe6f5',
  laptop: '#ffe48f',
  phone: '#c8efdc',
  tote: '#ffd2b0',
};
export const roomColor = (surfaceId: string) => ROOM_COLORS[surfaceId] ?? '#ffc6d3';
