#!/usr/bin/env node
// Generates Unwind's placeholder art as original SVG files (CC0) into public/assets
// and writes src/assets/generated-manifest.json. Replace any SVG with your own art
// (same file name) to reskin the game; see ASSETS.md.
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import buildSurfaces from './surfaces.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = (p) => join(root, 'public', 'assets', p);

// Kawaii sticker style: one warm ink outline, flat candy-pastel fills, little faces.
export const INK = '#4a2f2a';
const C = {
  cream: '#fff1dc', linen: '#fbe6cc', paper: '#fffaf3', rose: '#ff8fa6', blush: '#ffc6d3',
  sage: '#a8e0a0', moss: '#6cc486', fern: '#45a86e', butter: '#ffe48f', honey: '#ffc35c',
  terracotta: '#ff9e6e', brick: '#ef6a55', brown: '#d49a6a', bark: '#9a6440', ink: INK,
  sky: '#a9d8ff', lavender: '#cdb6f6', plum: '#a483e6', white: '#ffffff', red: '#ff6f7d',
  mint: '#c8efdc', peach: '#ffd2b0', pear: '#cfe98a',
};
const GOLD = '#f7c94f';
const BLUSH = '#ff8fa6';

export const face = (cx, cy, s = 1, blush = true) => `<g transform="translate(${cx} ${cy}) scale(${s * 1.3})">
<ellipse cx="-9" cy="0" rx="2.8" ry="3.6" fill="${INK}"/><ellipse cx="9" cy="0" rx="2.8" ry="3.6" fill="${INK}"/>
<circle cx="-8.1" cy="-1.3" r="1.05" fill="#fff"/><circle cx="9.9" cy="-1.3" r="1.05" fill="#fff"/>
${blush ? `<ellipse cx="-15.5" cy="6" rx="4.4" ry="2.7" fill="${BLUSH}" opacity=".75"/><ellipse cx="15.5" cy="6" rx="4.4" ry="2.7" fill="${BLUSH}" opacity=".75"/>` : ''}
<path d="M-3.6 4.6 q3.6 3.6 7.2 0" fill="none" stroke="${INK}" stroke-width="2.3" stroke-linecap="round"/></g>`;

// Every coloured outline becomes the shared ink line. Thick coloured strokes used as
// "tubes" (handles, stems, rainbows) keep their colour and get an ink casing underneath.
const isWhite = (c) => /^#f{3}(f{3})?$/i.test(c);
const flatten = (inner) => inner.replace(/<(path|rect|circle|ellipse|polygon|line)\b([^>]*?)(\/?)>/g, (m, tag, attrs, sc) => {
  const sm = attrs.match(/ stroke="(#[0-9a-fA-F]{3,6})"/);
  if (!sm || isWhite(sm[1])) return m;
  const wm = attrs.match(/ stroke-width="([\d.]+)"/);
  const w = wm ? +wm[1] : 1;
  const fill = (attrs.match(/ fill="([^"]+)"/) || [])[1];
  const isLine = !fill || fill === 'none';
  if (isLine && w >= 5) {
    const casing = attrs.replace(sm[0], ` stroke="${INK}"`).replace(/ stroke-width="[\d.]+"/, ` stroke-width="${w + 6}"`).replace(/ stroke-dasharray="[^"]*"/, '');
    return `<${tag}${casing}${sc}><${tag}${attrs}${sc}>`;
  }
  const nw = isLine ? Math.max(2.5, Math.min(w, 4)) : 3.5;
  let a = attrs.replace(sm[0], ` stroke="${INK}"`);
  a = wm ? a.replace(wm[0], ` stroke-width="${nw}"`) : `${a} stroke-width="${nw}"`;
  return `<${tag}${a}${sc}>`;
});

const wrap = (w, h, defs, body) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><defs>${defs}</defs>${body}</svg>`;
const padded = (w, h, p, defs, body) => wrap(w + p * 2, h + p * 2, defs, `<g transform="translate(${p} ${p})">${body}</g>`);
const ROUND = 'stroke-linecap="round" stroke-linejoin="round"';

// Stickers: die-cut vinyl — a white border with a thin ink rim around the whole silhouette.
const stickerSvg = (w, h, inner, top = '') => padded(w, h, 12, `<filter id="die" x="-20%" y="-20%" width="140%" height="140%">
<feMorphology in="SourceAlpha" operator="dilate" radius="7" result="fat"/><feFlood flood-color="#fff"/><feComposite in2="fat" operator="in" result="white"/>
<feMorphology in="SourceAlpha" operator="dilate" radius="9.5" result="fatter"/><feFlood flood-color="${INK}"/><feComposite in2="fatter" operator="in" result="rim"/>
<feMerge><feMergeNode in="rim"/><feMergeNode in="white"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`,
`<g filter="url(#die)" ${ROUND}>${flatten(inner)}${top}</g>`);

// Magnets: chunky acrylic — an ink rim plus a solid ink "side" so they sit proud of the surface.
const magnetSvg = (w, h, inner, top = '') => padded(w, h, 10, `<filter id="acrylic" x="-20%" y="-20%" width="140%" height="140%">
<feMorphology in="SourceAlpha" operator="dilate" radius="3" result="fat"/><feOffset in="fat" dy="7" result="low"/>
<feFlood flood-color="${INK}"/><feComposite in2="low" operator="in" result="side"/>
<feFlood flood-color="${INK}"/><feComposite in2="fat" operator="in" result="rim"/>
<feMerge><feMergeNode in="side"/><feMergeNode in="rim"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`,
`<g filter="url(#acrylic)" ${ROUND}>${flatten(inner)}${top}</g>`);

// Charms: flat enamel on a gold jump ring at the top centre (anchor = top centre).
const charmSvg = (inner, top = '', w = 120, h = 170) => wrap(w, h, `<filter id="enamel" x="-10%" y="-10%" width="120%" height="120%">
<feMorphology in="SourceAlpha" operator="dilate" radius="1.5" result="fat"/><feFlood flood-color="${INK}"/><feComposite in2="fat" operator="in" result="rim"/>
<feMerge><feMergeNode in="rim"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`,
`<g filter="url(#enamel)" ${ROUND}>
<circle cx="${w / 2}" cy="10" r="7" fill="none" stroke="${INK}" stroke-width="7"/><circle cx="${w / 2}" cy="10" r="7" fill="none" stroke="${GOLD}" stroke-width="3"/>
<line x1="${w / 2}" y1="17" x2="${w / 2}" y2="32" stroke="${INK}" stroke-width="7"/><line x1="${w / 2}" y1="17" x2="${w / 2}" y2="32" stroke="${GOLD}" stroke-width="3"/>
${flatten(inner.replaceAll('#c9a45c', GOLD))}${top}</g>`);

const ITEMS = [];
const add = (id, name, type, pack, svg) => ITEMS.push({ id, name, type, pack, svg });

const flower = (cx, cy, r, petal, center, n = 6, stroke = '') =>
  Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    const x = cx + Math.cos(a) * r;
    const y = cy + Math.sin(a) * r;
    return `<ellipse cx="${x}" cy="${y}" rx="${r * 0.75}" ry="${r * 0.5}" fill="${petal}"${stroke ? ` stroke="${stroke}" stroke-width="3"` : ''} transform="rotate(${(a * 180) / Math.PI} ${x} ${y})"/>`;
  }).join('') + `<circle cx="${cx}" cy="${cy}" r="${r * 0.6}" fill="${center}"${stroke ? ` stroke="${stroke}" stroke-width="3"` : ''}/>`;

const gingham = (id, color) => `<pattern id="${id}" width="20" height="20" patternUnits="userSpaceOnUse">
<rect width="20" height="20" fill="${C.white}"/><rect width="10" height="20" fill="${color}" opacity=".45"/><rect width="20" height="10" fill="${color}" opacity=".45"/></pattern>`;

// ---------- Kitchen pack (starter) ----------
add('k-strawberry', 'Strawberry', 'magnet', 'kitchen', magnetSvg(140, 150, `
<path d="M70 140 C25 110 18 60 40 45 C55 35 85 35 100 45 C122 60 115 110 70 140Z" fill="${C.red}" stroke="${C.brick}" stroke-width="3"/>
${[[50, 65], [70, 60], [90, 65], [58, 88], [82, 88], [70, 110], [48, 100], [92, 100]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="2.5" ry="4" fill="${C.butter}"/>`).join('')}
<path d="M70 48 L48 30 L62 40 L60 20 L72 38 L84 20 L80 40 L94 30Z" fill="${C.moss}" stroke="${C.fern}" stroke-width="3"/>`, face(70, 96, 1.1)));
add('k-lemon', 'Lemon slice', 'magnet', 'kitchen', magnetSvg(150, 150, `
<circle cx="75" cy="75" r="62" fill="${C.butter}" stroke="${C.honey}" stroke-width="5"/>
<circle cx="75" cy="75" r="52" fill="#fbe7a6"/>
${Array.from({ length: 8 }, (_, i) => {
  const a0 = (i / 8) * 6.283 + 0.12, a1 = ((i + 1) / 8) * 6.283 - 0.12;
  return `<path d="M75 75 L${75 + Math.cos(a0) * 46} ${75 + Math.sin(a0) * 46} A46 46 0 0 1 ${75 + Math.cos(a1) * 46} ${75 + Math.sin(a1) * 46}Z" fill="${C.butter}"/>`;
}).join('')}
<circle cx="75" cy="75" r="5" fill="#fbe7a6"/>`, face(75, 78, 1.25)));
add('k-teapot', 'Teapot', 'magnet', 'kitchen', magnetSvg(170, 140, `
<path d="M30 70 C10 60 8 95 35 100" fill="none" stroke="#3f8fc8" stroke-width="9"/>
<path d="M130 75 L160 50 L155 62 L135 95Z" fill="${C.sky}" stroke="#3f8fc8" stroke-width="3"/>
<ellipse cx="85" cy="85" rx="55" ry="45" fill="${C.sky}" stroke="#3f8fc8" stroke-width="3"/>
<rect x="60" y="34" width="50" height="12" rx="6" fill="#3f8fc8"/><circle cx="85" cy="30" r="7" fill="#3f8fc8"/>
`, face(85, 88, 1.3)));
add('k-mushroom', 'Toadstool', 'magnet', 'kitchen', magnetSvg(140, 150, `
<path d="M55 80 L50 135 Q70 145 90 135 L85 80Z" fill="${C.cream}" stroke="#d8c7ad" stroke-width="3"/>
<path d="M10 85 C10 30 130 30 130 85 Q70 100 10 85Z" fill="${C.red}" stroke="${C.brick}" stroke-width="3"/>
<circle cx="45" cy="60" r="9" fill="${C.white}"/><circle cx="85" cy="50" r="7" fill="${C.white}"/><circle cx="105" cy="72" r="6" fill="${C.white}"/><circle cx="68" cy="76" r="5" fill="${C.white}"/>`, face(70, 108, 0.85)));
add('k-daisy', 'Daisy', 'sticker', 'kitchen', stickerSvg(170, 170, `${flower(85, 85, 26, C.white, C.butter, 9)}<circle cx="85" cy="85" r="16" fill="${C.honey}"/>`, face(85, 86, 0.75)));
add('k-heart', 'Gingham heart', 'sticker', 'kitchen', stickerSvg(170, 160, `<defs>${gingham('gh', C.rose)}</defs>
<path d="M85 145 C20 100 15 55 45 38 C65 27 80 40 85 52 C90 40 105 27 125 38 C155 55 150 100 85 145Z" fill="url(#gh)" stroke="${C.rose}" stroke-width="4"/>`));
add('k-banner', 'Home sweet home', 'sticker', 'kitchen', stickerSvg(260, 110, `
<path d="M15 25 L245 25 L230 55 L245 85 L15 85 L30 55Z" fill="${C.blush}" stroke="${C.rose}" stroke-width="4"/>
<text x="130" y="64" text-anchor="middle" font-family="Arial Rounded MT Bold, Trebuchet MS, sans-serif" font-weight="700" font-size="21" fill="${C.ink}">home sweet home</text>`));
add('k-jam', 'Jam jar', 'sticker', 'kitchen', stickerSvg(140, 170, `<defs>${gingham('gj', C.red)}</defs>
<rect x="30" y="55" width="80" height="100" rx="16" fill="${C.red}" stroke="${C.brick}" stroke-width="3"/>
<rect x="38" y="90" width="64" height="38" rx="6" fill="${C.paper}"/><text x="70" y="115" text-anchor="middle" font-family="Arial Rounded MT Bold, Trebuchet MS, sans-serif" font-weight="700" font-size="15" fill="${C.ink}">jam</text>
<path d="M22 50 Q70 20 118 50 L112 62 Q70 45 28 62Z" fill="url(#gj)" stroke="${C.red}" stroke-width="2"/>`));
add('k-teacup', 'Teacup charm', 'charm', 'kitchen', charmSvg(`
<line x1="60" y1="30" x2="60" y2="70" stroke="#c9a45c" stroke-width="2"/>
<path d="M28 70 L92 70 Q90 118 60 120 Q30 118 28 70Z" fill="${C.blush}" stroke="${C.rose}" stroke-width="3"/>
<path d="M92 80 Q110 82 104 98 Q99 108 88 104" fill="none" stroke="${C.rose}" stroke-width="5"/>
<ellipse cx="60" cy="128" rx="40" ry="7" fill="${C.cream}" stroke="${C.rose}" stroke-width="3"/>
`, face(60, 92, 0.9)));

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
<path d="M45 65 Q50 90 55 75 Q62 100 70 70Z" fill="${C.butter}"/>`, face(75, 102, 1.1)));
add('g-acorn', 'Acorn charm', 'charm', 'garden', charmSvg(`
<path d="M60 30 L60 45" stroke="${C.bark}" stroke-width="5"/>
<path d="M36 80 Q36 135 60 140 Q84 135 84 80Z" fill="${C.honey}" stroke="${C.brown}" stroke-width="3"/>
<path d="M28 80 Q30 45 60 45 Q90 45 92 80Z" fill="${C.brown}" stroke="${C.bark}" stroke-width="3"/>
<path d="M38 70 L82 70 M45 60 L75 60" stroke="${C.bark}" stroke-width="2"/>`, face(60, 108, 0.9)));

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
<path d="M118 40 l4 10 l10 4 l-10 4 l-4 10 l-4 -10 l-10 -4 l10 -4Z" fill="${C.butter}" stroke="${C.honey}" stroke-width="2"/>`, face(46, 84, 0.8)));
add('w-candle', 'Beeswax candle', 'sticker', 'woodland', stickerSvg(120, 210, `
<ellipse cx="60" cy="190" rx="45" ry="10" fill="${C.brown}"/><rect x="38" y="80" width="44" height="108" rx="6" fill="${C.cream}" stroke="#d8c7ad" stroke-width="3"/>
<path d="M60 80 L60 68" stroke="${C.ink}" stroke-width="3"/>
<path d="M60 68 C40 50 55 30 60 15 C65 30 80 50 60 68Z" fill="${C.honey}"/><path d="M60 64 C52 54 58 44 60 36 C62 44 68 54 60 64Z" fill="${C.butter}"/>`, face(60, 132, 0.9)));
add('w-stamp', 'Postage stamp', 'sticker', 'woodland', stickerSvg(150, 180, `
<path d="${stampEdge}" fill="${C.paper}" stroke="#d8c7ad" stroke-width="2"/>
<rect x="30" y="30" width="90" height="105" fill="${C.sage}"/><path d="M30 135 L60 80 L80 105 L95 85 L120 135Z" fill="${C.moss}"/><circle cx="95" cy="55" r="10" fill="${C.butter}"/>
<text x="75" y="154" text-anchor="middle" font-family="Arial Rounded MT Bold, Trebuchet MS, sans-serif" font-weight="700" font-size="13" fill="${C.ink}">2¢ meadow post</text>`));
add('w-washi', 'Washi tape', 'sticker', 'woodland', wrap(240, 60, `<pattern id="wt" width="24" height="60" patternUnits="userSpaceOnUse"><rect width="24" height="60" fill="${C.sage}"/><circle cx="12" cy="15" r="4" fill="${C.white}"/><circle cx="0" cy="40" r="4" fill="${C.white}"/><circle cx="24" cy="40" r="4" fill="${C.white}"/></pattern>
<linearGradient id="wsheen" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset=".35" stop-color="#fff" stop-opacity="0"/><stop offset=".8" stop-color="#3b2a20" stop-opacity=".06"/><stop offset="1" stop-color="#3b2a20" stop-opacity=".14"/></linearGradient>
<filter id="paper" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
<feTurbulence type="fractalNoise" baseFrequency=".04 .6" numOctaves="3" seed="3" result="fib"/>
<feColorMatrix in="fib" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 .97  .45 0 0 0 -.12" result="fibA"/>
<feComposite in="fibA" in2="SourceAlpha" operator="in" result="fibIn"/>
<feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="fibIn"/></feMerge></filter>`,
`<g filter="url(#paper)" opacity=".86"><path id="tape" d="M4 6 L236 6 L231 14 L236 22 L231 30 L236 38 L231 46 L236 54 L4 54 L9 46 L4 38 L9 30 L4 22 L9 14Z" fill="url(#wt)" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
<path d="M4 6 L236 6 L231 14 L236 22 L231 30 L236 38 L231 46 L236 54 L4 54 L9 46 L4 38 L9 30 L4 22 L9 14Z" fill="url(#wsheen)"/>
<path d="M70 8 Q75 30 68 52 M168 8 Q160 28 166 52" stroke="#fff" stroke-opacity=".25" stroke-width="3" fill="none"/></g>`));
add('w-envelope', 'Love letter', 'magnet', 'woodland', magnetSvg(170, 130, `
<rect x="10" y="15" width="150" height="100" rx="6" fill="${C.linen}" stroke="#c8b393" stroke-width="3"/>
<path d="M10 20 L85 75 L160 20" fill="none" stroke="#c8b393" stroke-width="3"/><circle cx="85" cy="75" r="15" fill="${C.red}"/>
<path d="M85 84 C75 76 76 68 81 67 C84 66 85 69 85 70 C85 69 86 66 89 67 C94 68 95 76 85 84Z" fill="${C.blush}"/>`));
add('w-star', 'Star charm', 'charm', 'woodland', charmSvg(`
<path d="M60 30 L72 66 L108 66 L79 88 L90 124 L60 102 L30 124 L41 88 L12 66 L48 66Z" fill="${C.butter}" stroke="#c9a45c" stroke-width="3"/>`, face(60, 84, 0.85)));
add('w-key', 'Skeleton key', 'charm', 'woodland', charmSvg(`
<circle cx="60" cy="52" r="20" fill="none" stroke="#c9a45c" stroke-width="7"/><path d="M60 72 L60 150 M60 125 L78 125 M60 140 L74 140" stroke="#c9a45c" stroke-width="7" fill="none"/>
<circle cx="60" cy="52" r="7" fill="${C.rose}"/>`));
add('w-bell', 'Brass bell', 'charm', 'woodland', charmSvg(`
<path d="M40 30 Q60 40 80 30 L70 45 L50 45Z" fill="${C.red}"/>
<path d="M30 115 Q32 50 60 42 Q88 50 90 115Z" fill="${GOLD}" stroke="#a9853f" stroke-width="3"/><rect x="24" y="112" width="72" height="10" rx="5" fill="#a9853f"/>
<circle cx="60" cy="128" r="8" fill="#a9853f"/><path d="M45 70 Q48 58 56 54" stroke="#fff" stroke-width="4" opacity=".6" fill="none"/>`, face(60, 90, 0.9)));

// ---------- Rainy-day pack (Desk reward) ----------
add('r-cloud', 'Rain cloud', 'sticker', 'rainy', stickerSvg(190, 170, `
<path d="M45 100 a30 30 0 0 1 10 -58 a38 38 0 0 1 70 -5 a30 30 0 0 1 25 63Z" fill="${C.white}" stroke="${C.sky}" stroke-width="4"/>
${[[60, 118], [90, 128], [120, 118], [75, 146], [105, 148]].map(([x, y]) => `<path d="M${x} ${y} q-6 10 0 14 q6 -4 0 -14Z" fill="${C.sky}"/>`).join('')}`, face(95, 76, 1.15)));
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
<rect x="26" y="50" width="140" height="32" rx="4" fill="${C.sky}" stroke="#3f8fc8" stroke-width="3"/><path d="M150 50 L150 82 M45 82 L45 115 M150 115 L150 149" stroke="${C.butter}" stroke-width="4"/>`));
add('r-cocoa', 'Cocoa mug', 'magnet', 'rainy', magnetSvg(170, 160, `
<path d="M125 70 Q160 72 152 100 Q145 120 120 115" stroke="${C.terracotta}" stroke-width="10" fill="none"/>
<rect x="25" y="55" width="105" height="95" rx="18" fill="${C.terracotta}" stroke="${C.brick}" stroke-width="3"/><ellipse cx="77" cy="58" rx="52" ry="10" fill="${C.bark}"/>
<circle cx="60" cy="54" r="9" fill="${C.white}"/><circle cx="80" cy="50" r="10" fill="${C.white}"/><circle cx="96" cy="56" r="8" fill="${C.white}"/>
<path d="M60 35 Q52 22 62 10 M88 35 Q80 22 90 10" stroke="#d8c7ad" stroke-width="4" fill="none"/>`, face(77, 108, 1.2)));
add('r-raindrop', 'Raindrop charm', 'charm', 'rainy', charmSvg(`
<path d="M60 34 C40 75 30 95 30 110 A30 30 0 0 0 90 110 C90 95 80 75 60 34Z" fill="${C.sky}" stroke="#3f8fc8" stroke-width="3"/><path d="M45 105 Q45 92 52 85" stroke="#fff" stroke-width="5" opacity=".7" fill="none"/>`, face(62, 114, 0.9)));

// ---------- More keepsakes ----------
// Kitchen
add('k-toast', 'Happy toast', 'sticker', 'kitchen', stickerSvg(150, 150, `
<path d="M25 140 V66 C5 60 10 16 45 18 Q75 8 105 18 C140 16 145 60 125 66 V140Z" fill="${C.honey}" stroke="${C.bark}" stroke-width="3"/>
<path d="M38 128 V60 C24 54 27 32 49 31 Q75 23 101 31 C123 32 126 54 112 60 V128Z" fill="${C.cream}"/>
<rect x="56" y="44" width="38" height="24" rx="7" fill="${C.butter}" stroke="${C.honey}" stroke-width="3"/>`, face(75, 98, 1.1)));
add('k-egg', 'Sunny egg', 'sticker', 'kitchen', stickerSvg(170, 140, `
<path d="M30 70 C10 30 60 5 95 20 C130 5 165 40 150 80 C160 120 110 135 80 125 C40 135 15 110 30 70Z" fill="${C.white}" stroke="${C.cream}" stroke-width="3"/>
<circle cx="88" cy="70" r="32" fill="${C.butter}" stroke="${C.honey}" stroke-width="3"/>`, face(88, 74, 0.95)));
add('k-cherries', 'Cherries', 'sticker', 'kitchen', stickerSvg(160, 170, `
<path d="M58 118 Q68 60 100 24 M112 118 Q106 70 100 24" fill="none" stroke="${C.moss}" stroke-width="5"/>
<path d="M100 24 Q130 4 146 30 Q120 42 100 24Z" fill="${C.sage}" stroke="${C.moss}" stroke-width="3"/>
<circle cx="55" cy="128" r="28" fill="${C.red}" stroke="${C.brick}" stroke-width="3"/><circle cx="115" cy="128" r="28" fill="${C.red}" stroke="${C.brick}" stroke-width="3"/>
<path d="M40 116 q4 -8 12 -9 M100 116 q4 -8 12 -9" fill="none" stroke="#fff" stroke-width="4"/>`, face(55, 132, 0.75) + face(115, 132, 0.75)));
add('k-milk', 'Milk carton', 'sticker', 'kitchen', stickerSvg(130, 180, `
<rect x="56" y="8" width="20" height="16" rx="4" fill="${C.rose}" stroke="${C.brick}" stroke-width="3"/>
<path d="M20 58 L40 22 H90 L110 58Z" fill="${C.sky}" stroke="${C.ink}" stroke-width="3"/>
<rect x="20" y="58" width="90" height="112" rx="8" fill="${C.white}" stroke="${C.ink}" stroke-width="3"/>
<rect x="20" y="70" width="90" height="26" fill="${C.sky}" stroke="${C.ink}" stroke-width="3"/>`, face(65, 132, 1.05)));
add('k-cupcake', 'Cupcake', 'magnet', 'kitchen', magnetSvg(150, 160, `
<path d="M30 86 H120 L108 152 H42Z" fill="${C.sky}" stroke="${C.ink}" stroke-width="3"/>
<path d="M50 90 L56 150 M75 90 V150 M100 90 L94 150" stroke="#7fbdf0" stroke-width="3"/>
<path d="M22 90 Q14 62 40 56 Q44 26 75 28 Q106 26 110 56 Q136 62 128 90Z" fill="${C.blush}" stroke="${C.rose}" stroke-width="3"/>
<circle cx="75" cy="22" r="12" fill="${C.red}" stroke="${C.brick}" stroke-width="3"/>
${[[45, 66, C.butter, 30], [70, 48, C.sky, -20], [100, 62, C.moss, 50], [88, 80, C.lavender, 10], [55, 82, C.honey, -40]].map(([x, y, c, r]) => `<rect x="${x}" y="${y}" width="12" height="5" rx="2.5" fill="${c}" transform="rotate(${r} ${x + 6} ${y + 2})"/>`).join('')}`, face(75, 120, 0.95)));
add('k-pear', 'Little pear', 'magnet', 'kitchen', magnetSvg(130, 170, `
<path d="M66 32 L70 10" fill="none" stroke="${C.bark}" stroke-width="6"/>
<path d="M70 20 Q92 4 106 20 Q88 30 70 20Z" fill="${C.sage}" stroke="${C.moss}" stroke-width="3"/>
<path d="M65 30 C45 30 48 70 35 90 C15 125 30 160 65 160 C100 160 115 125 95 90 C82 70 85 30 65 30Z" fill="${C.pear}" stroke="${C.moss}" stroke-width="3"/>`, face(65, 120, 1.1)));
add('k-cherry-charm', 'Cherry charm', 'charm', 'kitchen', charmSvg(`
<path d="M60 32 Q48 70 42 106 M60 32 Q72 70 80 104" fill="none" stroke="${C.moss}" stroke-width="5"/>
<path d="M60 34 Q82 24 92 42 Q74 48 60 34Z" fill="${C.sage}" stroke="${C.moss}" stroke-width="3"/>
<circle cx="40" cy="122" r="22" fill="${C.red}" stroke="${C.brick}" stroke-width="3"/><circle cx="82" cy="120" r="22" fill="${C.red}" stroke="${C.brick}" stroke-width="3"/>`, face(40, 125, 0.6) + face(82, 123, 0.6)));

// Garden
add('g-tulip', 'Tulip', 'sticker', 'garden', stickerSvg(120, 200, `
<path d="M60 195 V100" fill="none" stroke="${C.moss}" stroke-width="6"/>
<path d="M60 170 Q20 160 22 120 Q50 128 60 170Z" fill="${C.sage}" stroke="${C.moss}" stroke-width="3"/>
<path d="M26 52 Q24 112 60 112 Q96 112 94 52 L77 70 L60 38 L43 70Z" fill="${C.rose}" stroke="${C.brick}" stroke-width="3"/>`, face(60, 86, 0.8)));
add('g-ladybug', 'Ladybird', 'sticker', 'garden', stickerSvg(150, 140, `
<circle cx="75" cy="38" r="24" fill="${C.ink}"/>
<ellipse cx="75" cy="84" rx="54" ry="48" fill="${C.red}" stroke="${C.brick}" stroke-width="3"/>
<path d="M75 40 V130" stroke="${C.ink}" stroke-width="3"/>
${[[48, 70, 9], [102, 70, 9], [42, 104, 7], [108, 104, 7], [62, 118, 6], [88, 118, 6]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${C.ink}"/>`).join('')}
<circle cx="66" cy="30" r="4" fill="#fff"/><circle cx="84" cy="30" r="4" fill="#fff"/>`));
add('g-frog', 'Pond frog', 'sticker', 'garden', stickerSvg(170, 150, `
<circle cx="50" cy="52" r="24" fill="${C.sage}" stroke="${C.moss}" stroke-width="3"/><circle cx="120" cy="52" r="24" fill="${C.sage}" stroke="${C.moss}" stroke-width="3"/>
<ellipse cx="85" cy="98" rx="68" ry="46" fill="${C.sage}" stroke="${C.moss}" stroke-width="3"/>
<ellipse cx="85" cy="122" rx="36" ry="18" fill="#e2f7d4"/>
<circle cx="50" cy="50" r="12" fill="#fff" stroke="${C.ink}" stroke-width="3"/><circle cx="120" cy="50" r="12" fill="#fff" stroke="${C.ink}" stroke-width="3"/>
<circle cx="52" cy="52" r="6" fill="${C.ink}"/><circle cx="118" cy="52" r="6" fill="${C.ink}"/>
<path d="M68 96 q17 14 34 0" fill="none" stroke="${C.ink}" stroke-width="3.5"/>
<ellipse cx="44" cy="96" rx="10" ry="6" fill="${C.rose}" opacity=".7"/><ellipse cx="126" cy="96" rx="10" ry="6" fill="${C.rose}" opacity=".7"/>`));
add('g-sunflower', 'Sunflower', 'sticker', 'garden', stickerSvg(180, 180, `${flower(90, 90, 30, C.butter, C.brown, 12, C.honey)}`, face(90, 92, 0.9)));
add('g-watering', 'Watering can', 'magnet', 'garden', magnetSvg(190, 150, `
<path d="M62 58 Q90 6 118 58" fill="none" stroke="${C.sky}" stroke-width="10"/>
<path d="M135 104 L176 54 L188 64 L142 126Z" fill="${C.sky}" stroke="${C.ink}" stroke-width="3"/>
<rect x="38" y="56" width="104" height="82" rx="16" fill="${C.sky}" stroke="${C.ink}" stroke-width="3"/>`, face(90, 98, 1.2)));
add('g-carrot', 'Carrot', 'magnet', 'garden', magnetSvg(120, 190, `
<path d="M60 58 Q40 30 30 10 Q55 20 60 50 Q62 18 78 6 Q76 36 64 58 Q80 34 98 26 Q86 50 66 62Z" fill="${C.sage}" stroke="${C.moss}" stroke-width="3"/>
<path d="M32 62 Q60 50 88 62 Q82 122 60 182 Q38 122 32 62Z" fill="${C.terracotta}" stroke="${C.brick}" stroke-width="3"/>
<path d="M44 120 h10 M68 138 h8 M50 150 h8" stroke="${C.brick}" stroke-width="3"/>`, face(60, 92, 0.85)));
add('g-bunny', 'Bunny charm', 'charm', 'garden', charmSvg(`
<ellipse cx="44" cy="62" rx="11" ry="27" fill="${C.white}" stroke="${C.ink}" stroke-width="3"/><ellipse cx="76" cy="62" rx="11" ry="27" fill="${C.white}" stroke="${C.ink}" stroke-width="3"/>
<ellipse cx="44" cy="64" rx="5" ry="17" fill="${C.blush}"/><ellipse cx="76" cy="64" rx="5" ry="17" fill="${C.blush}"/>
<circle cx="60" cy="112" r="36" fill="${C.white}" stroke="${C.ink}" stroke-width="3"/>`, face(60, 114, 1)));
add('g-clover', 'Lucky clover', 'charm', 'garden', charmSvg(`
<path d="M66 100 Q76 130 70 152" fill="none" stroke="${C.moss}" stroke-width="5"/>
${[0, 90, 180, 270].map((r) => `<path d="M60 96 C40 81 35 61 50 56 C57 54 60 61 60 64 C60 61 63 54 70 56 C85 61 80 81 60 96Z" fill="${C.sage}" stroke="${C.moss}" stroke-width="3" transform="rotate(${r} 60 96) translate(0 -2)"/>`).join('')}`, face(60, 98, 0.55, false)));

// Woodland
add('w-hedgehog', 'Hedgehog', 'sticker', 'woodland', stickerSvg(190, 140, `
<path d="M30 112 L18 88 L40 82 L32 56 L58 62 L60 36 L82 50 L96 26 L106 52 L126 36 L128 62 L148 62 L140 84 L150 100 L140 118Z" fill="${C.brown}" stroke="${C.bark}" stroke-width="3"/>
<path d="M112 122 Q100 64 140 62 Q178 66 180 108 Q174 126 112 122Z" fill="${C.cream}" stroke="${C.ink}" stroke-width="3"/>
<circle cx="178" cy="102" r="7" fill="${C.ink}"/><ellipse cx="148" cy="88" rx="3.2" ry="4.2" fill="${C.ink}"/>
<ellipse cx="152" cy="106" rx="8" ry="5" fill="${C.rose}" opacity=".7"/>
<ellipse cx="60" cy="122" rx="12" ry="7" fill="${C.bark}"/><ellipse cx="110" cy="124" rx="12" ry="7" fill="${C.bark}"/>`));
add('w-owl', 'Little owl', 'sticker', 'woodland', stickerSvg(150, 180, `
<path d="M25 70 Q25 20 45 24 L56 40 Q75 32 94 40 L105 24 Q125 20 125 70 V130 Q125 170 75 170 Q25 170 25 130Z" fill="${C.honey}" stroke="${C.bark}" stroke-width="3"/>
<ellipse cx="75" cy="128" rx="32" ry="34" fill="${C.cream}" stroke="${C.bark}" stroke-width="3"/>
<path d="M60 116 q5 6 10 0 M80 116 q5 6 10 0 M70 136 q5 6 10 0" fill="none" stroke="${C.brown}" stroke-width="3"/>
<circle cx="55" cy="70" r="18" fill="#fff" stroke="${C.ink}" stroke-width="3"/><circle cx="95" cy="70" r="18" fill="#fff" stroke="${C.ink}" stroke-width="3"/>
<circle cx="58" cy="72" r="8" fill="${C.ink}"/><circle cx="92" cy="72" r="8" fill="${C.ink}"/><circle cx="60" cy="69" r="2.5" fill="#fff"/><circle cx="94" cy="69" r="2.5" fill="#fff"/>
<path d="M68 88 L82 88 L75 100Z" fill="${C.terracotta}" stroke="${C.ink}" stroke-width="3"/>
<ellipse cx="38" cy="94" rx="8" ry="5" fill="${C.rose}" opacity=".7"/><ellipse cx="112" cy="94" rx="8" ry="5" fill="${C.rose}" opacity=".7"/>`));
add('w-leaf', 'Maple leaf', 'sticker', 'woodland', stickerSvg(160, 172, `
<path d="M80 150 V168" fill="none" stroke="${C.bark}" stroke-width="5"/>
<path d="M80 10 L95 45 L130 30 L118 70 L150 80 L120 100 L130 130 L90 116 L84 150 H76 L70 116 L30 130 L40 100 L10 80 L42 70 L30 30 L65 45Z" fill="${C.terracotta}" stroke="${C.brick}" stroke-width="3"/>`, face(80, 82, 0.95)));
add('w-house', 'Tiny cottage', 'magnet', 'woodland', magnetSvg(160, 160, `
<rect x="104" y="28" width="16" height="34" fill="${C.brick}" stroke="${C.ink}" stroke-width="3"/>
<rect x="32" y="72" width="96" height="76" rx="6" fill="${C.cream}" stroke="${C.ink}" stroke-width="3"/>
<path d="M16 80 L80 20 L144 80Z" fill="${C.rose}" stroke="${C.ink}" stroke-width="3"/>
<rect x="66" y="104" width="28" height="44" rx="12" fill="${C.honey}" stroke="${C.ink}" stroke-width="3"/>
<circle cx="110" cy="100" r="11" fill="${C.sky}" stroke="${C.ink}" stroke-width="3"/><circle cx="50" cy="100" r="11" fill="${C.sky}" stroke="${C.ink}" stroke-width="3"/>
<path d="M74 58 C66 52 67 46 71 45 C73 44 74 46 74 47 C74 46 75 44 77 45 C81 46 82 52 74 58Z" fill="#fff"/>`));
add('w-toadstool-charm', 'Toadstool charm', 'charm', 'woodland', charmSvg(`
<path d="M48 96 L44 140 Q60 148 76 140 L72 96Z" fill="${C.cream}" stroke="${C.ink}" stroke-width="3"/>
<path d="M14 100 C14 50 106 50 106 100 Q60 112 14 100Z" fill="${C.red}" stroke="${C.brick}" stroke-width="3"/>
<circle cx="40" cy="78" r="8" fill="#fff"/><circle cx="72" cy="68" r="7" fill="#fff"/><circle cx="90" cy="88" r="5" fill="#fff"/>`, face(60, 122, 0.7)));

// Rainy day
add('r-rainbow', 'Rainbow', 'sticker', 'rainy', stickerSvg(200, 130, `
<path d="M30 112 A70 70 0 0 1 170 112" fill="none" stroke="${C.rose}" stroke-width="15"/>
<path d="M48 112 A52 52 0 0 1 152 112" fill="none" stroke="${C.butter}" stroke-width="15"/>
<path d="M66 112 A34 34 0 0 1 134 112" fill="none" stroke="${C.sky}" stroke-width="15"/>
<circle cx="22" cy="112" r="16" fill="#fff" stroke="${C.ink}" stroke-width="3"/><circle cx="44" cy="116" r="14" fill="#fff" stroke="${C.ink}" stroke-width="3"/>
<circle cx="178" cy="112" r="16" fill="#fff" stroke="${C.ink}" stroke-width="3"/><circle cx="156" cy="116" r="14" fill="#fff" stroke="${C.ink}" stroke-width="3"/>`));
add('r-boots', 'Rain boots', 'sticker', 'rainy', stickerSvg(190, 170, `
${[0, 90].map((dx) => `<path d="M${30 + dx} 30 H${78 + dx} V118 Q${78 + dx} 152 ${52 + dx} 152 H${20 + dx} Q${8 + dx} 152 ${10 + dx} 138 Q${12 + dx} 122 ${30 + dx} 118Z" fill="${C.butter}" stroke="${C.ink}" stroke-width="3"/>
<rect x="${26 + dx}" y="22" width="56" height="18" rx="7" fill="${C.honey}" stroke="${C.ink}" stroke-width="3"/>
<path d="M${12 + dx} 146 H${76 + dx}" stroke="${C.ink}" stroke-width="3"/>`).join('')}`));
add('r-plant', 'Potted plant', 'sticker', 'rainy', stickerSvg(140, 180, `
<path d="M70 100 Q30 90 22 50 Q60 52 70 100Z M70 100 Q110 88 118 46 Q80 50 70 100Z M70 100 Q58 50 70 12 Q84 50 70 100Z" fill="${C.sage}" stroke="${C.moss}" stroke-width="3"/>
<path d="M30 112 H110 L100 172 H40Z" fill="${C.terracotta}" stroke="${C.brick}" stroke-width="3"/>
<rect x="24" y="98" width="92" height="22" rx="7" fill="${C.terracotta}" stroke="${C.brick}" stroke-width="3"/>`, face(70, 142, 0.95)));
add('r-donut', 'Sprinkle donut', 'magnet', 'rainy', magnetSvg(150, 150, `
<path d="M75 15 a60 60 0 1 0 0.01 0Z M75 57 a18 18 0 1 1 -0.01 0Z" fill="${C.honey}" fill-rule="evenodd" stroke="${C.ink}" stroke-width="3"/>
<path d="M75 24 C100 22 128 40 126 70 C130 98 104 128 75 124 C44 128 20 100 24 74 C20 44 50 22 75 24Z M75 52 a23 23 0 1 1 -0.01 0Z" fill="${C.blush}" fill-rule="evenodd" stroke="${C.rose}" stroke-width="3"/>
${[[45, 50, C.butter, 30], [100, 46, C.sky, -30], [108, 90, C.moss, 60], [48, 98, C.lavender, -10], [76, 34, C.white, 80], [70, 112, C.butter, 20]].map(([x, y, c, r]) => `<rect x="${x}" y="${y}" width="13" height="5" rx="2.5" fill="${c}" transform="rotate(${r} ${x + 6} ${y + 2})"/>`).join('')}`));
add('r-heart-lock', 'Heart padlock', 'charm', 'rainy', charmSvg(`
<path d="M42 70 V56 Q42 38 60 38 Q78 38 78 56 V70" fill="none" stroke="${GOLD}" stroke-width="7"/>
<path d="M60 144 C18 116 14 82 34 70 C48 62 58 70 60 78 C62 70 72 62 86 70 C106 82 102 116 60 144Z" fill="${C.rose}" stroke="${C.brick}" stroke-width="3"/>
<circle cx="60" cy="100" r="7" fill="${C.ink}"/><path d="M57 102 L55 118 H65 L63 102Z" fill="${C.ink}"/>`));

// ---------- Surfaces ----------
const SURFACES = buildSurfaces({ wrap, flower, face, C, INK });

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
writeFileSync(join(root, 'public', 'icon.svg'), `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512"><rect width="512" height="512" rx="110" fill="${C.blush}"/>
<g stroke="${INK}" stroke-width="12" stroke-linejoin="round">
<path d="M196 270 L186 410 Q256 436 326 410 L316 270Z" fill="${C.cream}"/>
<path d="M96 290 C96 130 416 130 416 290 Q256 320 96 290Z" fill="${C.red}"/></g>
<circle cx="180" cy="220" r="26" fill="#fff"/><circle cx="300" cy="190" r="20" fill="#fff"/><circle cx="360" cy="250" r="15" fill="#fff"/>
${face(256, 350, 3)}</svg>`);
mkdirSync(join(root, 'src', 'assets'), { recursive: true });
writeFileSync(join(root, 'src', 'assets', 'generated-manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
console.log(`Wrote ${ITEMS.length} items and ${SURFACES.length} surfaces.`);
