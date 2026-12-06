# Unwind

A cozy cottage-core decorating game for hobby lovers, journalers and DIYers. Decorate a fridge, a journal and a desk with stickers, magnets and charms. There are no timers and no fail states.

## What's in v1

- **Three levels:** Grandma's kitchen (fridge), Pressed-flower journal (notebook) and Rainy afternoon desk. Each has a gentle prompt, and finishing one unlocks a new sticker pack and opens the next level.
- **Free decorate mode** on 8 surfaces: fridge, almirah, notebook, desk, wall, laptop, phone and tote bag.
- **Item behaviours:** stickers peel and stick back, magnets snap with a click, and charms dangle and sway.
- **Editing:** drag, rotate, resize, bring forward or send back, peel off, undo, plus keyboard shortcuts (Delete, Esc, Cmd/Ctrl+Z).
- **Saving:** progress and layouts save locally in the browser. "Save picture" exports a PNG, or opens the share sheet on phones.
- **Platforms:** an installable PWA that works offline, with a Capacitor config so the same code ships to iOS and Android.
- **Art:** all original CC0 art. See [ASSETS.md](ASSETS.md) for credits and how to swap in your own illustrations.

## Run it

Requires Node 20+.

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # type-check + production build into dist/
npm run preview    # serve the production build
```

## Install as an app (PWA)

Open the production build (`npm run build && npm run preview`, or any static host serving `dist/`) and choose **Install** in the browser, or **Add to Home Screen** on iOS or Android.

## Native iOS / Android (Capacitor)

```bash
npm run build
npx cap add ios        # needs Xcode
npx cap add android    # needs Android Studio
npm run cap:sync       # rebuilds and copies dist/ into the native projects
npx cap open ios       # or: npx cap open android
```

## Art

- `npm run assets` regenerates the default art from `scripts/generate-assets.mjs` into `public/assets/` and `src/assets/generated-manifest.json`.
- To use your own illustrations, follow the steps in [ASSETS.md](ASSETS.md).

## Project layout

```
scripts/generate-assets.mjs   original SVG art + manifest
public/assets/                items/ and surfaces/ images
src/assets/manifest.ts        item, surface and pack data
src/levels.ts                 level prompts, goals and rewards
src/store.ts                  saved progress (zustand + localStorage)
src/components/Board.tsx      Konva canvas and item behaviours
src/components/Tray.tsx       sticker/magnet/charm tray
src/screens/                  Home and Decorate screens
src/lib/                      synthesized sounds, image saving
```
