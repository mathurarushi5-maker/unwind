#!/usr/bin/env node
// Generates Unwind's placeholder art as original SVG files (CC0) into public/assets
// and writes src/assets/generated-manifest.json. Replace any SVG with your own art
// (same file name) to reskin the game; see ASSETS.md.
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = (p) => join(root, 'public', 'assets', p);

const C = {
  cream: '#f6efe3', linen: '#efe4d2', paper: '#fbf7ef', rose: '#d98c8c', blush: '#f0c6c0',
  sage: '#9bb08a', moss: '#6f8a5b', fern: '#55704a', butter: '#f3d27a', honey: '#e2a84b',
  terracotta: '#c8876a', brick: '#a65f45', brown: '#7a5238', bark: '#5b3b27', ink: '#4a3a30',
  sky: '#a9c4cf', lavender: '#b7a6d0', plum: '#8a6c9e', white: '#fffdf8', red: '#c95b4f',
};

// Die-cut white border so every sticker reads as a real sticker.
const stickerSvg = (w, h, inner) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
<defs><filter id="diecut" x="-20%" y="-20%" width="140%" height="140%">
<feMorphology in="SourceAlpha" operator="dilate" radius="7" result="grown"/>
<feFlood flood-color="${C.white}"/><feComposite in2="grown" operator="in" result="border"/>
<feMerge><feMergeNode in="border"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
<g filter="url(#diecut)" stroke-linecap="round" stroke-linejoin="round">${inner}</g></svg>`;

// Magnets get a glossy dome highlight.
const magnetSvg = (w, h, inner) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><g stroke-linecap="round" stroke-linejoin="round">${inner}</g><ellipse cx="${w * 0.38}" cy="${h * 0.3}" rx="${w * 0.14}" ry="${h * 0.08}" fill="#fff" opacity=".45" transform="rotate(-25 ${w * 0.38} ${h * 0.3})"/></svg>`;

// Charms hang from a jump ring at the top centre (anchor = top centre of the image).
const charmSvg = (inner, w = 120, h = 170) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
<circle cx="${w / 2}" cy="9" r="7" fill="none" stroke="#c9a45c" stroke-width="3.5"/>
<line x1="${w / 2}" y1="16" x2="${w / 2}" y2="30" stroke="#c9a45c" stroke-width="3"/>
<g stroke-linecap="round" stroke-linejoin="round">${inner}</g></svg>`;

const ITEMS = [];
const add = (id, name, type, pack, svg) => ITEMS.push({ id, name, type, pack, svg });

const flower = (cx, cy, r, petal, center, n = 6) =>
  Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    const x = cx + Math.cos(a) * r;
    const y = cy + Math.sin(a) * r;
    return `<ellipse cx="${x}" cy="${y}" rx="${r * 0.75}" ry="${r * 0.5}" fill="${petal}" transform="rotate(${(a * 180) / Math.PI} ${x} ${y})"/>`;
  }).join('') + `<circle cx="${cx}" cy="${cy}" r="${r * 0.6}" fill="${center}"/>`;

const gingham = (id, color) => `<pattern id="${id}" width="20" height="20" patternUnits="userSpaceOnUse">
<rect width="20" height="20" fill="${C.white}"/><rect width="10" height="20" fill="${color}" opacity=".45"/><rect width="20" height="10" fill="${color}" opacity=".45"/></pattern>`;

// ---------- Kitchen pack (starter) ----------
add('k-strawberry', 'Strawberry', 'magnet', 'kitchen', magnetSvg(140, 150, `
<path d="M70 140 C25 110 18 60 40 45 C55 35 85 35 100 45 C122 60 115 110 70 140Z" fill="${C.red}" stroke="${C.brick}" stroke-width="3"/>
${[[50, 65], [70, 60], [90, 65], [58, 88], [82, 88], [70, 110], [48, 100], [92, 100]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="2.5" ry="4" fill="${C.butter}"/>`).join('')}
<path d="M70 48 L48 30 L62 40 L60 20 L72 38 L84 20 L80 40 L94 30Z" fill="${C.moss}" stroke="${C.fern}" stroke-width="3"/>`));
add('k-lemon', 'Lemon slice', 'magnet', 'kitchen', magnetSvg(150, 150, `
<circle cx="75" cy="75" r="62" fill="${C.butter}" stroke="${C.honey}" stroke-width="5"/>
<circle cx="75" cy="75" r="52" fill="#fbe7a6"/>
${Array.from({ length: 8 }, (_, i) => {
  const a0 = (i / 8) * 6.283 + 0.12, a1 = ((i + 1) / 8) * 6.283 - 0.12;
  return `<path d="M75 75 L${75 + Math.cos(a0) * 46} ${75 + Math.sin(a0) * 46} A46 46 0 0 1 ${75 + Math.cos(a1) * 46} ${75 + Math.sin(a1) * 46}Z" fill="${C.butter}"/>`;
}).join('')}
<circle cx="75" cy="75" r="5" fill="#fbe7a6"/>`));
add('k-teapot', 'Teapot', 'magnet', 'kitchen', magnetSvg(170, 140, `
<path d="M30 70 C10 60 8 95 35 100" fill="none" stroke="#7f9ea9" stroke-width="9"/>
<path d="M130 75 L160 50 L155 62 L135 95Z" fill="${C.sky}" stroke="#7f9ea9" stroke-width="3"/>
<ellipse cx="85" cy="85" rx="55" ry="45" fill="${C.sky}" stroke="#7f9ea9" stroke-width="3"/>
<rect x="60" y="34" width="50" height="12" rx="6" fill="#7f9ea9"/><circle cx="85" cy="30" r="7" fill="#7f9ea9"/>
${flower(85, 88, 11, C.white, C.butter, 5)}<circle cx="58" cy="78" r="4" fill="${C.white}"/><circle cx="112" cy="78" r="4" fill="${C.white}"/>`));
add('k-mushroom', 'Toadstool', 'magnet', 'kitchen', magnetSvg(140, 150, `
<path d="M55 80 L50 135 Q70 145 90 135 L85 80Z" fill="${C.cream}" stroke="#d8c7ad" stroke-width="3"/>
<path d="M10 85 C10 30 130 30 130 85 Q70 100 10 85Z" fill="${C.red}" stroke="${C.brick}" stroke-width="3"/>
<circle cx="45" cy="60" r="9" fill="${C.white}"/><circle cx="85" cy="50" r="7" fill="${C.white}"/><circle cx="105" cy="72" r="6" fill="${C.white}"/><circle cx="68" cy="76" r="5" fill="${C.white}"/>`));
add('k-daisy', 'Daisy', 'sticker', 'kitchen', stickerSvg(170, 170, `${flower(85, 85, 26, C.white, C.butter, 9)}<circle cx="85" cy="85" r="16" fill="${C.honey}"/>`));
add('k-heart', 'Gingham heart', 'sticker', 'kitchen', stickerSvg(170, 160, `<defs>${gingham('gh', C.rose)}</defs>
<path d="M85 145 C20 100 15 55 45 38 C65 27 80 40 85 52 C90 40 105 27 125 38 C155 55 150 100 85 145Z" fill="url(#gh)" stroke="${C.rose}" stroke-width="4"/>`));
add('k-banner', 'Home sweet home', 'sticker', 'kitchen', stickerSvg(260, 110, `
<path d="M15 25 L245 25 L230 55 L245 85 L15 85 L30 55Z" fill="${C.blush}" stroke="${C.rose}" stroke-width="4"/>
<text x="130" y="64" text-anchor="middle" font-family="Georgia, serif" font-style="italic" font-size="26" fill="${C.ink}">home sweet home</text>`));
add('k-jam', 'Jam jar', 'sticker', 'kitchen', stickerSvg(140, 170, `<defs>${gingham('gj', C.red)}</defs>
<rect x="30" y="55" width="80" height="100" rx="16" fill="${C.red}" stroke="${C.brick}" stroke-width="3"/>
<rect x="38" y="90" width="64" height="38" rx="6" fill="${C.paper}"/><text x="70" y="115" text-anchor="middle" font-family="Georgia, serif" font-size="15" fill="${C.ink}">jam</text>
<path d="M22 50 Q70 20 118 50 L112 62 Q70 45 28 62Z" fill="url(#gj)" stroke="${C.red}" stroke-width="2"/>`));
add('k-teacup', 'Teacup charm', 'charm', 'kitchen', charmSvg(`
<line x1="60" y1="30" x2="60" y2="70" stroke="#c9a45c" stroke-width="2"/>
<path d="M28 70 L92 70 Q90 118 60 120 Q30 118 28 70Z" fill="${C.blush}" stroke="${C.rose}" stroke-width="3"/>
<path d="M92 80 Q110 82 104 98 Q99 108 88 104" fill="none" stroke="${C.rose}" stroke-width="5"/>
<ellipse cx="60" cy="128" rx="40" ry="7" fill="${C.cream}" stroke="${C.rose}" stroke-width="3"/>
${flower(60, 92, 6, C.white, C.butter, 5)}`));

// ---------- Garden pack (Fridge reward) ----------
add('g-fern', 'Pressed fern', 'sticker', 'garden', stickerSvg(120, 220, `
<path d="M60 210 Q58 110 62 15" fill="none" stroke="${C.fern}" stroke-width="4"/>
${Array.from({ length: 11 }, (_, i) => { const y = 190 - i * 16; const l = 40 - i * 2.8; return `<path d="M61 ${y} q-${l} -6 -${l} -20 q${l * 0.6} 4 ${l} 18Z M61 ${y} q${l} -6 ${l} -20 q-${l * 0.6} 4 -${l} 18Z" fill="${C.sage}" stroke="${C.moss}" stroke-width="1.5"/>`; }).join('')}`));
add('g-lavender', 'Lavender sprig', 'sticker', 'garden', stickerSvg(110, 220, `
<path d="M55 210 L55 60" stroke="${C.moss}" stroke-width="4"/><path d="M55 150 Q30 135 28 115 Q48 125 55 150Z" fill="${C.sage}"/>
${Array.from({ length: 9 }, (_, i) => `<ellipse cx="${55 + (i % 2 ? 8 : -8)}" cy="${30 + i * 13}" rx="8" ry="11" fill="${i % 3 ? C.lavender : C.plum}"/>`).join('')}`));
add('g-bee', 'Bumblebee', 'sticker', 'garden', stickerSvg(160, 140, `
<ellipse cx="62" cy="45" rx="26" ry="20" fill="${C.white}" stroke="${C.sky}" stroke-width="3"/><ellipse cx="98" cy="45" rx="26" ry="20" fill="${C.white}" stroke="${C.sky}" stroke-width="3"/>
<ellipse cx="80" cy="85" rx="50" ry="35" fill="${C.butter}" stroke="${C.ink}" stroke-width="3"/>
<path d="M62 52 Q55 85 62 118 M90 52 Q97 85 90 118" stroke="${C.ink}" stroke-width="12" fill="none"/>
<circle cx="115" cy="78" r="4" fill="${C.ink}"/><path d="M30 85 L18 85" stroke="${C.ink}" stroke-width="4"/>`));
add('g-butterfly', 'Butterfly', 'sticker', 'garden', stickerSvg(180, 150, `
<path d="M90 75 C60 10 10 20 25 65 C35 90 70 85 90 75Z" fill="${C.lavender}" stroke="${C.plum}" stroke-width="3"/>
<path d="M90 75 C120 10 170 20 155 65 C145 90 110 85 90 75Z" fill="${C.lavender}" stroke="${C.plum}" stroke-width="3"/>
<path d="M90 80 C65 95 40 125 60 135 C75 140 88 110 90 80Z M90 80 C115 95 140 125 120 135 C105 140 92 110 90 80Z" fill="${C.blush}" stroke="${C.plum}" stroke-width="3"/>
<circle cx="50" cy="50" r="8" fill="${C.white}"/><circle cx="130" cy="50" r="8" fill="${C.white}"/>
<rect x="85" y="50" width="10" height="70" rx="5" fill="${C.ink}"/><path d="M88 52 Q78 30 72 28 M92 52 Q102 30 108 28" stroke="${C.ink}" stroke-width="2.5" fill="none"/>`));
add('g-snail', 'Garden snail', 'sticker', 'garden', stickerSvg(190, 140, `
<path d="M20 115 Q90 125 170 112 Q178 90 160 85Z" fill="${C.blush}" stroke="${C.terracotta}" stroke-width="3"/>
<path d="M160 85 L150 50 M162 85 L168 48" stroke="${C.terracotta}" stroke-width="3"/>
<circle cx="150" cy="48" r="4" fill="${C.ink}"/><circle cx="168" cy="46" r="4" fill="${C.ink}"/>
<circle cx="85" cy="72" r="45" fill="${C.honey}" stroke="${C.brown}" stroke-width="4"/>
<path d="M85 72 m0 -6 a6 6 0 1 1 -6 6 a14 14 0 1 1 14 14 a24 24 0 1 1 -24 -24 a34 34 0 1 1 34 34" fill="none" stroke="${C.brown}" stroke-width="4"/>`));
add('g-rose', 'Pressed rose', 'sticker', 'garden', stickerSvg(150, 200, `
<path d="M75 190 Q70 130 75 90" stroke="${C.moss}" stroke-width="5" fill="none"/>
<path d="M73 140 Q40 130 35 105 Q60 110 73 140Z M77 125 Q110 120 118 95 Q92 98 77 125Z" fill="${C.sage}" stroke="${C.moss}" stroke-width="2"/>
<circle cx="75" cy="60" r="42" fill="${C.rose}" stroke="${C.brick}" stroke-width="3"/>
<path d="M75 60 m-8 0 a8 8 0 1 1 16 0 a16 16 0 1 1 -24 -10 M50 40 Q75 25 100 40 M42 70 Q75 100 108 70" fill="none" stroke="${C.brick}" stroke-width="3"/>`));
add('g-honey', 'Honey pot', 'magnet', 'garden', magnetSvg(150, 150, `
<path d="M95 15 L100 55" stroke="${C.brown}" stroke-width="6"/>
<path d="M30 60 Q20 140 75 140 Q130 140 120 60Z" fill="${C.honey}" stroke="${C.brown}" stroke-width="3"/>
<rect x="25" y="45" width="100" height="20" rx="8" fill="${C.terracotta}" stroke="${C.brown}" stroke-width="3"/>
<path d="M45 65 Q50 90 55 75 Q62 100 70 70Z" fill="${C.butter}"/><text x="75" y="115" text-anchor="middle" font-family="Georgia, serif" font-size="20" fill="${C.bark}">honey</text>`));
add('g-acorn', 'Acorn charm', 'charm', 'garden', charmSvg(`
<path d="M60 30 L60 45" stroke="${C.bark}" stroke-width="5"/>
<path d="M36 80 Q36 135 60 140 Q84 135 84 80Z" fill="${C.honey}" stroke="${C.brown}" stroke-width="3"/>
<path d="M28 80 Q30 45 60 45 Q90 45 92 80Z" fill="${C.brown}" stroke="${C.bark}" stroke-width="3"/>
<path d="M38 70 L82 70 M45 60 L75 60" stroke="${C.bark}" stroke-width="2"/>`));

// ---------- Woodland pack (Notebook reward) ----------
const stampEdge = (() => {
  let d = 'M15 15';
  for (let x = 15; x < 135; x += 12) d += ` L${x + 6} 21 L${x + 12} 15`;
  for (let y = 15; y < 165; y += 12) d += ` L129 ${y + 6} L135 ${y + 12}`;
  for (let x = 135; x > 15; x -= 12) d += ` L${x - 6} 159 L${x - 12} 165`;
  for (let y = 165; y > 15; y -= 12) d += ` L21 ${y - 6} L15 ${y - 12}`;
  return d + 'Z';
})();
add('w-fox', 'Sleepy fox', 'sticker', 'woodland', stickerSvg(200, 150, `
<path d="M150 110 Q195 95 180 60 Q170 90 140 95Z" fill="${C.terracotta}" stroke="${C.brick}" stroke-width="3"/>
<ellipse cx="105" cy="105" rx="65" ry="35" fill="${C.terracotta}" stroke="${C.brick}" stroke-width="3"/>
<path d="M30 100 L45 55 L60 80 L80 60 L82 100 Q55 125 30 100Z" fill="${C.terracotta}" stroke="${C.brick}" stroke-width="3"/>
<path d="M32 102 Q55 118 80 102 Q60 112 32 102Z" fill="${C.white}"/><path d="M45 88 q5 4 10 0 M65 88 q5 4 10 0" stroke="${C.ink}" stroke-width="2.5" fill="none"/><circle cx="56" cy="100" r="3" fill="${C.ink}"/>`));
add('w-moon', 'Crescent moon', 'sticker', 'woodland', stickerSvg(150, 160, `
<path d="M100 20 A65 65 0 1 0 120 130 A50 50 0 1 1 100 20Z" fill="${C.butter}" stroke="${C.honey}" stroke-width="3"/>
<path d="M118 40 l4 10 l10 4 l-10 4 l-4 10 l-4 -10 l-10 -4 l10 -4Z" fill="${C.butter}" stroke="${C.honey}" stroke-width="2"/>`));
add('w-candle', 'Beeswax candle', 'sticker', 'woodland', stickerSvg(120, 210, `
<ellipse cx="60" cy="190" rx="45" ry="10" fill="${C.brown}"/><rect x="38" y="80" width="44" height="108" rx="6" fill="${C.cream}" stroke="#d8c7ad" stroke-width="3"/>
<path d="M60 80 L60 68" stroke="${C.ink}" stroke-width="3"/>
<path d="M60 68 C40 50 55 30 60 15 C65 30 80 50 60 68Z" fill="${C.honey}"/><path d="M60 64 C52 54 58 44 60 36 C62 44 68 54 60 64Z" fill="${C.butter}"/>`));
add('w-stamp', 'Postage stamp', 'sticker', 'woodland', stickerSvg(150, 180, `
<path d="${stampEdge}" fill="${C.paper}" stroke="#d8c7ad" stroke-width="2"/>
<rect x="30" y="30" width="90" height="105" fill="${C.sage}"/><path d="M30 135 L60 80 L80 105 L95 85 L120 135Z" fill="${C.moss}"/><circle cx="95" cy="55" r="10" fill="${C.butter}"/>
<text x="75" y="154" text-anchor="middle" font-family="Georgia, serif" font-size="13" fill="${C.ink}">2¢ meadow post</text>`));
add('w-washi', 'Washi tape', 'sticker', 'woodland', `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="60" viewBox="0 0 240 60"><defs><pattern id="wt" width="24" height="60" patternUnits="userSpaceOnUse"><rect width="24" height="60" fill="${C.sage}"/><circle cx="12" cy="15" r="4" fill="${C.white}"/><circle cx="0" cy="40" r="4" fill="${C.white}"/><circle cx="24" cy="40" r="4" fill="${C.white}"/></pattern></defs>
<path d="M4 6 L236 6 L231 14 L236 22 L231 30 L236 38 L231 46 L236 54 L4 54 L9 46 L4 38 L9 30 L4 22 L9 14Z" fill="url(#wt)" opacity=".85"/></svg>`);
add('w-envelope', 'Love letter', 'magnet', 'woodland', magnetSvg(170, 130, `
<rect x="10" y="15" width="150" height="100" rx="6" fill="${C.linen}" stroke="#c8b393" stroke-width="3"/>
<path d="M10 20 L85 75 L160 20" fill="none" stroke="#c8b393" stroke-width="3"/><circle cx="85" cy="75" r="15" fill="${C.red}"/>
<path d="M85 84 C75 76 76 68 81 67 C84 66 85 69 85 70 C85 69 86 66 89 67 C94 68 95 76 85 84Z" fill="${C.blush}"/>`));
add('w-star', 'Star charm', 'charm', 'woodland', charmSvg(`
<path d="M60 30 L72 66 L108 66 L79 88 L90 124 L60 102 L30 124 L41 88 L12 66 L48 66Z" fill="${C.butter}" stroke="#c9a45c" stroke-width="3"/>`));
add('w-key', 'Skeleton key', 'charm', 'woodland', charmSvg(`
<circle cx="60" cy="52" r="20" fill="none" stroke="#c9a45c" stroke-width="7"/><path d="M60 72 L60 150 M60 125 L78 125 M60 140 L74 140" stroke="#c9a45c" stroke-width="7" fill="none"/>
<circle cx="60" cy="52" r="7" fill="${C.rose}"/>`));
add('w-bell', 'Brass bell', 'charm', 'woodland', charmSvg(`
<path d="M40 30 Q60 40 80 30 L70 45 L50 45Z" fill="${C.red}"/>
<path d="M30 115 Q32 50 60 42 Q88 50 90 115Z" fill="#d8b26a" stroke="#a9853f" stroke-width="3"/><rect x="24" y="112" width="72" height="10" rx="5" fill="#a9853f"/>
<circle cx="60" cy="128" r="8" fill="#a9853f"/><path d="M45 70 Q48 58 56 54" stroke="#fff" stroke-width="4" opacity=".6" fill="none"/>`));

// ---------- Rainy-day pack (Desk reward) ----------
add('r-cloud', 'Rain cloud', 'sticker', 'rainy', stickerSvg(190, 170, `
<path d="M45 100 a30 30 0 0 1 10 -58 a38 38 0 0 1 70 -5 a30 30 0 0 1 25 63Z" fill="${C.white}" stroke="${C.sky}" stroke-width="4"/>
${[[60, 118], [90, 128], [120, 118], [75, 146], [105, 148]].map(([x, y]) => `<path d="M${x} ${y} q-6 10 0 14 q6 -4 0 -14Z" fill="${C.sky}"/>`).join('')}`));
add('r-umbrella', 'Umbrella', 'sticker', 'rainy', stickerSvg(190, 200, `
<path d="M95 95 L95 170 Q95 188 80 188 Q68 188 68 175" stroke="${C.bark}" stroke-width="7" fill="none"/>
<path d="M15 95 Q95 -10 175 95 Q155 80 135 95 Q115 80 95 95 Q75 80 55 95 Q35 80 15 95Z" fill="${C.rose}" stroke="${C.brick}" stroke-width="3"/>
<path d="M95 30 Q70 60 55 95 M95 30 Q120 60 135 95" stroke="${C.brick}" stroke-width="2" fill="none"/>`));
add('r-cat', 'Window cat', 'sticker', 'rainy', stickerSvg(170, 180, `
<path d="M135 160 Q170 150 160 110" stroke="${C.ink}" stroke-width="10" fill="none"/>
<ellipse cx="85" cy="125" rx="55" ry="45" fill="${C.ink}"/><circle cx="85" cy="65" r="38" fill="${C.ink}"/>
<path d="M52 50 L55 15 L78 35Z M118 50 L115 15 L92 35Z" fill="${C.ink}"/><path d="M58 38 L60 24 L70 34Z M112 38 L110 24 L100 34Z" fill="${C.blush}"/>
<ellipse cx="72" cy="65" rx="6" ry="8" fill="${C.butter}"/><ellipse cx="98" cy="65" rx="6" ry="8" fill="${C.butter}"/><path d="M82 78 L88 78 L85 82Z" fill="${C.blush}"/>`));
add('r-books', 'Book stack', 'sticker', 'rainy', stickerSvg(190, 170, `
<path d="M90 50 Q80 20 100 15 Q110 30 90 50Z" fill="${C.sage}"/>
<rect x="20" y="115" width="150" height="34" rx="4" fill="${C.sage}" stroke="${C.moss}" stroke-width="3"/><rect x="32" y="82" width="130" height="33" rx="4" fill="${C.rose}" stroke="${C.brick}" stroke-width="3"/>
<rect x="26" y="50" width="140" height="32" rx="4" fill="${C.sky}" stroke="#7f9ea9" stroke-width="3"/><path d="M150 50 L150 82 M45 82 L45 115 M150 115 L150 149" stroke="${C.butter}" stroke-width="4"/>`));
add('r-cocoa', 'Cocoa mug', 'magnet', 'rainy', magnetSvg(170, 160, `
<path d="M125 70 Q160 72 152 100 Q145 120 120 115" stroke="${C.terracotta}" stroke-width="10" fill="none"/>
<rect x="25" y="55" width="105" height="95" rx="18" fill="${C.terracotta}" stroke="${C.brick}" stroke-width="3"/><ellipse cx="77" cy="58" rx="52" ry="10" fill="${C.bark}"/>
<circle cx="60" cy="54" r="9" fill="${C.white}"/><circle cx="80" cy="50" r="10" fill="${C.white}"/><circle cx="96" cy="56" r="8" fill="${C.white}"/>
<path d="M60 35 Q52 22 62 10 M88 35 Q80 22 90 10" stroke="#d8c7ad" stroke-width="4" fill="none"/>${flower(77, 105, 10, C.blush, C.butter, 5)}`));
add('r-raindrop', 'Raindrop charm', 'charm', 'rainy', charmSvg(`
<path d="M60 34 C40 75 30 95 30 110 A30 30 0 0 0 90 110 C90 95 80 75 60 34Z" fill="${C.sky}" stroke="#7f9ea9" stroke-width="3"/><path d="M45 105 Q45 92 52 85" stroke="#fff" stroke-width="5" opacity=".7" fill="none"/>`));

// ---------- Surfaces ----------
const SURFACES = [];
const surf = (id, name, width, height, svg) => SURFACES.push({ id, name, width, height, svg: `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">${svg}</svg>` });

const grain = (w, h, color, n = 28, seed = 3) => {
  let s = seed;
  const r = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  return Array.from({ length: n }, () => {
    const y = r() * h;
    return `<path d="M0 ${y.toFixed(1)} C${w * 0.3} ${(y + (r() - 0.5) * 30).toFixed(1)} ${w * 0.6} ${(y + (r() - 0.5) * 30).toFixed(1)} ${w} ${(y + (r() - 0.5) * 20).toFixed(1)}" stroke="${color}" stroke-width="${(1 + r() * 2.5).toFixed(1)}" fill="none" opacity="${(0.25 + r() * 0.35).toFixed(2)}"/>`;
  }).join('');
};

surf('fridge', 'Retro fridge', 700, 1000, `
<defs><linearGradient id="fr" x1="0" x2="1"><stop offset="0" stop-color="#efe4cf"/><stop offset=".55" stop-color="#f8f1e2"/><stop offset="1" stop-color="#e5d6bc"/></linearGradient></defs>
<rect x="40" y="20" width="620" height="960" rx="80" fill="url(#fr)" stroke="#d3c09f" stroke-width="6"/>
<path d="M45 330 L655 330" stroke="#d3c09f" stroke-width="5"/>
<rect x="590" y="120" width="26" height="160" rx="13" fill="#c9cfd2" stroke="#9aa3a8" stroke-width="3"/><rect x="590" y="400" width="26" height="240" rx="13" fill="#c9cfd2" stroke="#9aa3a8" stroke-width="3"/>
<text x="350" y="935" text-anchor="middle" font-family="Georgia, serif" font-style="italic" font-size="34" fill="#c2a57d">Cottage</text>`);
surf('notebook', 'Pressed-flower journal', 1000, 700, `
<rect x="20" y="20" width="960" height="660" rx="26" fill="#b98d62" stroke="#8a6343" stroke-width="5"/>
<rect x="50" y="40" width="440" height="620" rx="8" fill="${C.paper}"/><rect x="510" y="40" width="440" height="620" rx="8" fill="${C.paper}"/>
${Array.from({ length: 18 }, (_, i) => `<path d="M80 ${100 + i * 30} L465 ${100 + i * 30} M535 ${100 + i * 30} L920 ${100 + i * 30}" stroke="#d9cfe0" stroke-width="1.5"/>`).join('')}
<path d="M500 40 L500 660" stroke="#e6dccb" stroke-width="14"/><path d="M500 50 L500 650" stroke="#c8b393" stroke-width="2" stroke-dasharray="10 8"/>
<path d="M760 20 L760 700 L775 680 L790 700 L790 20Z" fill="${C.rose}"/>`);
surf('desk', 'Rainy afternoon desk', 1000, 700, `
<rect width="1000" height="700" fill="#b07c52"/>${grain(1000, 700, '#7a5238', 40, 7)}
<rect x="250" y="140" width="500" height="340" rx="22" fill="#a9b8a0" stroke="#7c8d73" stroke-width="5"/><circle cx="500" cy="310" r="18" fill="#c5d0bd"/>
<rect x="800" y="380" width="140" height="260" rx="26" fill="${C.blush}" stroke="${C.rose}" stroke-width="5"/><rect x="820" y="398" width="44" height="44" rx="12" fill="#3c3430"/>
<rect x="60" y="430" width="150" height="210" rx="6" fill="${C.paper}" stroke="#d8c7ad" stroke-width="4" transform="rotate(-6 135 535)"/>`);
surf('wall', 'Bedroom wall', 1000, 700, `<defs><pattern id="wp" width="90" height="90" patternUnits="userSpaceOnUse"><rect width="90" height="90" fill="#f3e6dc"/>
<g opacity=".55">${flower(22, 22, 7, C.rose, C.butter, 5)}${flower(67, 67, 6, C.lavender, C.butter, 5)}<path d="M30 30 Q45 40 40 55 M60 60 Q50 45 55 35" stroke="${C.sage}" stroke-width="2.5" fill="none"/></g></pattern></defs>
<rect width="1000" height="480" fill="url(#wp)"/><rect y="470" width="1000" height="22" fill="${C.cream}" stroke="#d8c7ad" stroke-width="3"/>
<rect y="492" width="1000" height="208" fill="${C.sage}"/>${Array.from({ length: 5 }, (_, i) => `<rect x="${30 + i * 196}" y="520" width="160" height="150" rx="4" fill="none" stroke="${C.moss}" stroke-width="4"/>`).join('')}`);
surf('almirah', 'Wooden almirah', 700, 1000, `
<rect x="40" y="20" width="620" height="960" rx="14" fill="#8f5e3c" stroke="#5b3b27" stroke-width="6"/>${grain(700, 1000, '#5b3b27', 30, 11)}
<path d="M30 20 L670 20 L650 70 L50 70Z" fill="#7a4e31" stroke="#5b3b27" stroke-width="5"/>
<rect x="80" y="100" width="255" height="830" rx="8" fill="none" stroke="#5b3b27" stroke-width="6"/><rect x="365" y="100" width="255" height="830" rx="8" fill="none" stroke="#5b3b27" stroke-width="6"/>
<rect x="110" y="140" width="195" height="330" rx="90" fill="none" stroke="#6e4730" stroke-width="4"/><rect x="395" y="140" width="195" height="330" rx="90" fill="none" stroke="#6e4730" stroke-width="4"/>
<circle cx="320" cy="520" r="14" fill="#d8b26a" stroke="#a9853f" stroke-width="3"/><circle cx="380" cy="520" r="14" fill="#d8b26a" stroke="#a9853f" stroke-width="3"/>`);
surf('laptop', 'Laptop lid', 1000, 700, `<rect width="1000" height="700" fill="${C.linen}"/>
<rect x="80" y="60" width="840" height="580" rx="40" fill="#b9c4cb" stroke="#8f9aa1" stroke-width="6"/><rect x="100" y="80" width="800" height="540" rx="30" fill="none" stroke="#cdd6db" stroke-width="3"/>
<circle cx="500" cy="350" r="26" fill="#cdd6db"/>`);
surf('phone', 'Phone case', 500, 1000, `
<rect x="40" y="20" width="420" height="960" rx="70" fill="${C.sage}" stroke="${C.moss}" stroke-width="6"/>
<rect x="70" y="50" width="160" height="160" rx="40" fill="#8ba07a" stroke="${C.moss}" stroke-width="4"/><circle cx="120" cy="100" r="28" fill="#3c3430" stroke="#6f6660" stroke-width="5"/><circle cx="185" cy="160" r="22" fill="#3c3430" stroke="#6f6660" stroke-width="5"/><circle cx="185" cy="90" r="8" fill="${C.butter}"/>`);
surf('tote', 'Canvas tote bag', 700, 900, `
<path d="M190 260 Q190 40 350 40 Q510 40 510 260" stroke="#d8c39f" stroke-width="40" fill="none"/>
<path d="M60 240 L640 240 L620 880 L80 880Z" fill="#efe2c8" stroke="#cdb58d" stroke-width="6"/><path d="M60 280 L640 280" stroke="#cdb58d" stroke-width="3" stroke-dasharray="12 8"/>`);

// ---------- Write files ----------
const manifest = { items: [], surfaces: [] };
const meta = { source: 'Original artwork generated for Unwind (scripts/generate-assets.mjs)', license: 'CC0-1.0', author: 'Unwind project' };
for (const it of ITEMS) {
  const file = `items/${it.id}.svg`;
  mkdirSync(dirname(out(file)), { recursive: true });
  writeFileSync(out(file), it.svg);
  const [, w, h] = it.svg.match(/width="(\d+)" height="(\d+)"/);
  manifest.items.push({ id: it.id, name: it.name, type: it.type, pack: it.pack, file: `assets/${file}`, width: +w, height: +h, ...meta });
}
for (const s of SURFACES) {
  const file = `surfaces/${s.id}.svg`;
  mkdirSync(dirname(out(file)), { recursive: true });
  writeFileSync(out(file), s.svg);
  manifest.surfaces.push({ id: s.id, name: s.name, file: `assets/${file}`, width: s.width, height: s.height, ...meta });
}
writeFileSync(join(root, 'public', 'icon.svg'), `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512"><rect width="512" height="512" rx="110" fill="${C.cream}"/>
<path d="M215 275 L205 400 Q256 420 307 400 L297 275Z" fill="${C.white}" stroke="#d8c7ad" stroke-width="6"/>
<path d="M256 140 C150 140 110 230 110 260 Q256 300 402 260 C402 230 362 140 256 140Z" fill="${C.red}"/><circle cx="200" cy="200" r="22" fill="${C.white}"/><circle cx="300" cy="185" r="16" fill="${C.white}"/><circle cx="340" cy="235" r="13" fill="${C.white}"/></svg>`);
mkdirSync(join(root, 'src', 'assets'), { recursive: true });
writeFileSync(join(root, 'src', 'assets', 'generated-manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
console.log(`Wrote ${ITEMS.length} items and ${SURFACES.length} surfaces.`);
