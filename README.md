<div align="center">

# 🌸 Unwind 🌸

### ✿ a cosy little place to slow down ✿

(｡♥‿♥｡) 🍓 🧸 🌷 🍵 🐰 🌈 🍄 💌 🎀 ⭐

*Decorate a fridge, a journal and a desk with cute kawaii stickers, magnets and charms.*
*There are no timers, no scores and nothing to get wrong.* ☁️💤

### 🎮 [Play it live →](https://mathurarushi5-maker.github.io/unwind/) 🎮

</div>

---

## 💖 What is Unwind?

Unwind is a relaxing decorating game for **hobby lovers** 🧶, **journalers** 📓 and **DIYers** ✂️. Pick a room, pin on things that make you smile, and watch it come to life (ﾉ◕ヮ◕)ﾉ*:･ﾟ✧

🖥️ It runs in any browser, 📲 installs as an app (PWA), and 🍎🤖 can be packaged for iOS and Android with Capacitor, all from one codebase!

---

## 🎀 How to play

1. 🏡 Pick a room from **The cottage** on the home screen.
2. 👆 Tap or drag stickers, magnets and charms from the tray onto the surface.
3. 🔄 Move, rotate and resize them however you like.
4. 🌟 Once you've placed **3 items**, tap **I'm happy with it**. That finishes the room 🎉, unlocks a new sticker pack 🎁 and opens the next room 🚪✨
5. 💕 Come back any time! Finished rooms stay just as you left them, and you can keep decorating and tap *I'm happy with it* again.

### 🏠 Rooms

| # | Room | Surface | Unlocks 🎁 |
|---|------|---------|-----------|
| 1️⃣ | 🫖 Grandma's kitchen | 🧊 Fridge | 🌷 Pressed garden pack |
| 2️⃣ | 🌼 Pressed-flower journal | 📓 Notebook | 🦊 Woodland post pack |
| 3️⃣ | 🌧️ Rainy afternoon desk | 💻 Desk | ☔ Rainy day pack |

🎨 **Free decorate** lets you decorate any of 8 surfaces with no goal:
🧊 fridge · 🚪 almirah · 📓 notebook · 🪑 desk · 🖼️ wall · 💻 laptop · 📱 phone · 👜 tote bag

---

## ✨ Features

- 🧸 **57 original kawaii items** across 4 packs:
  - 🌸 33 stickers
  - 🧲 13 magnets
  - 🔔 11 charms
- 💫 **How items behave:**
  - 🏷️ Stickers press on with a soft sound.
  - 🧲 Magnets snap with a little *click!*
  - 🎐 Charms hang from a pin and sway gently.
- 🛠️ **Editing tools:**
  - ✋ Drag, 🔄 rotate and ↔️ resize.
  - ⬆️ **To front** and ⬇️ **To back** to change layering.
  - 🗑️ **Remove** and ↩️ **Undo**.
  - ⌨️ Keyboard shortcuts: Delete, Esc and Cmd/Ctrl+Z.
- 📸 **Save picture:** exports your creation as a PNG, or opens the share sheet on phones.
- 💾 **Progress saves automatically** in your browser. There's no account needed!
- 🔈 **Sound toggle:** every sound is gentle and synthesised, with no audio files.
- 📱 **Works everywhere:** desktop, tablet and phone. It also works offline ☁️ once installed.

---

## 🍰 Getting started

Requires **Node 20+** 🟢

```bash
npm install
npm run dev        # 🌸 opens at http://localhost:5173
```

### 🧁 Scripts

| Command | What it does |
|---------|--------------|
| `npm run dev` | 🔥 Dev server with hot reload |
| `npm run build` | 📦 Type-check and build for production into `dist/` |
| `npm run preview` | 👀 Serve the production build locally |
| `npm run typecheck` | ✅ Type-check only |
| `npm run assets` | 🎨 Regenerate all item and surface art |
| `npm run cap:sync` | 📲 Build and copy into the native iOS/Android projects |

---

## 📲 Install as an app (PWA)

Serve the production build (`npm run build && npm run preview`, or any static host serving `dist/`), then:

- 🖥️ **Desktop:** choose **Install** in the browser's address bar.
- 📱 **iOS or Android:** choose **Add to Home Screen**.

## 🍎🤖 Native iOS and Android (Capacitor)

```bash
npm run build
npx cap add ios        # 🍎 needs Xcode
npx cap add android    # 🤖 needs Android Studio
npm run cap:sync
npx cap open ios       # or: npx cap open android
```

---

## 🖍️ Art and credits

All artwork is original and generated as SVG by `scripts/generate-assets.mjs`. It is released under **CC0** (public domain) 💝 [ASSETS.md](ASSETS.md) lists every asset with its source and licence.

### ✏️ Using your own illustrations

The art is designed to be swapped out! 🎨 Drop your own PNG or SVG files into `public/assets/items/` or `public/assets/surfaces/` using the same file names. You can also edit the generator and run `npm run assets`. [ASSETS.md](ASSETS.md) has step-by-step instructions.

---

## 🧺 Tech stack

- ⚛️ [React](https://react.dev) 18, TypeScript and [Vite](https://vitejs.dev)
- 🖼️ [Konva](https://konvajs.org) through react-konva for the touch-friendly canvas
- 🐻 [Zustand](https://github.com/pmndrs/zustand) for state and saved progress
- ☁️ [vite-plugin-pwa](https://vite-pwa-org.netlify.app) for offline support and installation
- 📲 [Capacitor](https://capacitorjs.com) for the iOS and Android builds
- 🔤 Fonts: Figtree and Kalam, via Fontsource

## 🗂️ Project layout

```
scripts/
  generate-assets.mjs     🎨 item art, icon and manifest generator
  surfaces.mjs            🧊 surface art (fridge, notebook, desk, …)
public/assets/            🖼️ generated items/ and surfaces/
src/
  App.tsx                 🧭 hash routing between screens
  levels.ts               🏠 room prompts, goals and reward packs
  store.ts                💾 saved progress (zustand + localStorage)
  assets/manifest.ts      📋 item, surface and pack data
  components/
    Board.tsx             🖌️ Konva canvas and item behaviours
    Tray.tsx              🧺 sticker / magnet / charm tray
    Icon.tsx              ✨ UI icons
  screens/
    Home.tsx              🏡 the cottage: rooms, free decorate, sticker tin
    Decorate.tsx          🎀 decorating screen, toolbar and celebration
  lib/                    🔔 sounds, image saving and sharing
  styles.css              🌸 kawaii sticker-book theme
```

---

## 🌈 Roadmap ideas

- 🚪 More rooms: almirah, wall, laptop, phone and bags as story levels
- ✍️ Hand-illustrated art packs
- 🎃🎄 Seasonal sticker drops
- 🖼️ A shareable gallery of finished rooms

## 📜 License

🎨 Artwork: CC0. See [ASSETS.md](ASSETS.md).

<div align="center">

---

made with 💕 and lots of 🍵

ʕ•ᴥ•ʔ ✿ (◕‿◕✿) ✿ ʕ•ᴥ•ʔ

</div>
