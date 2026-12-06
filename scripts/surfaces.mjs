// Decoratable surfaces, drawn with gradients and SVG texture filters (wood grain, enamel,
// leather, cotton canvas, brushed metal) so they read as real objects. Original art, CC0.
export default function buildSurfaces({ wrap, depth, flower, C }) {
  const SURFACES = [];
  const surf = (id, name, width, height, defs, body) => SURFACES.push({ id, name, width, height, svg: wrap(width, height, defs, body) });

  const fx = {
    shadow: (id, dx = 6, dy = 10, blur = 10, op = 0.35) => `<filter id="${id}" x="-25%" y="-25%" width="150%" height="150%"><feDropShadow dx="${dx}" dy="${dy}" stdDeviation="${blur}" flood-color="#2b1a10" flood-opacity="${op}"/></filter>`,
    blur: (id, s) => `<filter id="${id}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${s}"/></filter>`,
    bevel: (id, o) => `<filter id="${id}" x="-5%" y="-5%" width="110%" height="110%" color-interpolation-filters="sRGB">${depth('SourceGraphic', 'SourceAlpha', { grain: 0, ...o })}</filter>`,
    noise: (id, { freq = '.85', oct = 2, seed = 2, color = '0 0 0', amt = 0.1 } = {}) => {
      const [r, g, b] = color.split(' ');
      return `<filter id="${id}" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
<feTurbulence type="fractalNoise" baseFrequency="${freq}" numOctaves="${oct}" seed="${seed}" result="n"/>
<feColorMatrix in="n" type="matrix" values="0 0 0 0 ${r}  0 0 0 0 ${g}  0 0 0 0 ${b}  ${amt * 2.4} 0 0 0 -${(amt * 0.95).toFixed(3)}" result="a"/>
<feComposite in="a" in2="SourceAlpha" operator="in" result="ai"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="ai"/></feMerge></filter>`;
    },
    // Long fibrous streaks for wood grain and brushed metal; a low x frequency gives horizontal grain.
    grain: (id, dark, light, seed, fxq, fyq, amt = 1) => `<filter id="${id}" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
<feTurbulence type="fractalNoise" baseFrequency="${fxq} ${fyq}" numOctaves="4" seed="${seed}" result="n"/>
<feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  ${2.6 * amt} 0 0 0 -${(1.05 * amt).toFixed(3)}" result="na"/>
<feFlood flood-color="${dark}"/><feComposite in2="na" operator="in" result="dk"/>
<feTurbulence type="fractalNoise" baseFrequency="${fxq * 2.5} ${fyq * 3}" numOctaves="2" seed="${seed + 9}" result="n2"/>
<feColorMatrix in="n2" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  ${1.8 * amt} 0 0 0 -${(0.85 * amt).toFixed(3)}" result="la"/>
<feFlood flood-color="${light}"/><feComposite in2="la" operator="in" result="lt"/>
<feMerge result="m"><feMergeNode in="SourceGraphic"/><feMergeNode in="dk"/><feMergeNode in="lt"/></feMerge>
<feComposite in="m" in2="SourceAlpha" operator="in"/></filter>`,
    leather: (id, seed = 5) => `<filter id="${id}" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
<feTurbulence type="turbulence" baseFrequency=".07" numOctaves="3" seed="${seed}" result="t"/>
<feDiffuseLighting in="t" surfaceScale="1.4" lighting-color="#fff" result="d"><feDistantLight azimuth="225" elevation="55"/></feDiffuseLighting>
<feComposite in="SourceGraphic" in2="d" operator="arithmetic" k1=".95" k2=".22" result="m"/>
<feComposite in="m" in2="SourceAlpha" operator="in"/></filter>`,
  };
  const stops = (s) => s.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('');
  const lin = (id, s, x2 = 1, y2 = 0) => `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops(s)}</linearGradient>`;
  const rad = (id, s, cx = 0.5, cy = 0.5, r = 0.5) => `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${stops(s)}</radialGradient>`;
  const CHROME = (id) => lin(id, [[0, '#6f787d'], [0.28, '#f4f7f8'], [0.5, '#c3cacd'], [0.72, '#8a9398'], [1, '#e2e7e9']]);
  const BRASS = (id) => rad(id, [[0, '#fff1c4'], [0.35, '#e0bd6e'], [0.75, '#a9853f'], [1, '#6e521f']], 0.38, 0.32, 0.7);

  // Retro enamel fridge with chrome handles.
  const handle = (x, y, h) => `<rect x="${x + 7}" y="${y + 8}" width="26" height="${h}" rx="13" fill="#2b1a10" opacity=".28" filter="url(#soft)"/>
<rect x="${x - 2}" y="${y - 6}" width="30" height="18" rx="6" fill="url(#chrome)"/><rect x="${x - 2}" y="${y + h - 12}" width="30" height="18" rx="6" fill="url(#chrome)"/>
<g filter="url(#metal)"><rect x="${x}" y="${y}" width="26" height="${h}" rx="13" fill="url(#chrome)"/></g>`;
  surf('fridge', 'Retro fridge', 700, 1000,
    `${lin('enamel', [[0, '#d6c4a2'], [0.1, '#ece0c7'], [0.36, '#fbf6ea'], [0.6, '#f5ecda'], [0.86, '#e6d8bc'], [1, '#cdb994']])}
${lin('gloss', [[0, '#fff', 0], [0.17, '#fff', 0], [0.22, '#fff', 0.55], [0.27, '#fff', 0.1], [0.31, '#fff', 0], [1, '#fff', 0]])}
${lin('vshade', [[0, '#fff', 0.18], [0.25, '#fff', 0], [0.85, '#2b1a10', 0], [1, '#2b1a10', 0.12]], 0, 1)}
${lin('lip', [[0, '#2b1a10', 0], [1, '#2b1a10', 0.12]], 0, 1)}${lin('lipDown', [[0, '#2b1a10', 0.16], [1, '#2b1a10', 0]], 0, 1)}
${lin('grille', [[0, '#5d5249'], [0.5, '#7a6d61'], [1, '#4a4038']], 0, 1)}
${CHROME('chrome')}${fx.blur('soft', 5)}
${fx.bevel('body', { blur: 14, scale: 10, spec: 0.35, exp: 18, shade: 0.35 })}
${fx.bevel('metal', { blur: 3, scale: 4, spec: 0.9, exp: 30, shade: 0.3 })}
${fx.noise('speck', { freq: '.9', amt: 0.035, color: '.3 .22 .14' })}`,
    `<g filter="url(#body)"><rect x="40" y="20" width="620" height="960" rx="80" fill="url(#enamel)" filter="url(#speck)"/></g>
<rect x="40" y="20" width="620" height="960" rx="80" fill="url(#gloss)"/>
<rect x="40" y="20" width="620" height="960" rx="80" fill="url(#vshade)"/>
<rect x="44" y="300" width="612" height="28" fill="url(#lip)"/>
<path d="M44 329 H656" stroke="#9c8762" stroke-width="5"/><path d="M44 334 H656" stroke="#fffaf0" stroke-width="2" opacity=".85"/>
<rect x="44" y="336" width="612" height="20" fill="url(#lipDown)"/>
${handle(588, 120, 160)}${handle(588, 400, 240)}
<g font-family="Georgia, serif" font-style="italic" font-size="40" text-anchor="middle">
<text x="350" y="897" fill="#fffaf0" opacity=".9">Cottage</text><text x="350" y="894" fill="#a2865d">Cottage</text></g>
<g filter="url(#metal)"><rect x="150" y="918" width="400" height="34" rx="10" fill="url(#grille)"/></g>
${Array.from({ length: 13 }, (_, i) => `<rect x="${170 + i * 28}" y="926" width="16" height="18" rx="3" fill="#2e2620" opacity=".75"/>`).join('')}`);

  // Open pressed-flower journal with a pebbled leather cover.
  const pageStack = (x, dir) => Array.from({ length: 4 }, (_, i) => `<rect x="${x + dir * (i + 1) * 2.5}" y="${40 + (i + 1) * 2.5}" width="440" height="620" rx="8" fill="${i % 2 ? '#e7dcc6' : '#f1e8d6'}" stroke="#cdbf9f" stroke-width=".8"/>`).reverse().join('');
  surf('notebook', 'Pressed-flower journal', 1000, 700,
    `${rad('hide', [[0, '#a7764d'], [0.7, '#865a39'], [1, '#5e3d25']], 0.42, 0.4, 0.75)}
${lin('gutterL', [[0, '#6b5134', 0], [0.72, '#6b5134', 0], [0.92, '#6b5134', 0.12], [1, '#6b5134', 0.3]])}
${lin('gutterR', [[0, '#6b5134', 0.3], [0.08, '#6b5134', 0.12], [0.28, '#6b5134', 0], [1, '#6b5134', 0]])}
${lin('curl', [[0, '#fff', 0.35], [0.12, '#fff', 0], [0.9, '#fff', 0], [1, '#2b1a10', 0.06]])}
${lin('satin', [[0, '#b45d58'], [0.3, '#e7a09b'], [0.55, '#c9706a'], [1, '#93443f']])}
${lin('band', [[0, '#2a1f19'], [0.45, '#5a463a'], [1, '#231a14']])}
${fx.leather('leather')}${fx.bevel('coverEdge', { blur: 6, scale: 5, spec: 0.35, exp: 22, shade: 0.4 })}
${fx.noise('fiber', { freq: '.6 .9', oct: 3, amt: 0.05, color: '.42 .32 .2' })}${fx.shadow('ds', 4, 6, 5, 0.28)}`,
    `<g filter="url(#coverEdge)"><rect x="20" y="20" width="960" height="660" rx="26" fill="url(#hide)" filter="url(#leather)"/></g>
<rect x="34" y="34" width="932" height="632" rx="18" fill="none" stroke="#e7d3ad" stroke-width="2" stroke-dasharray="9 7" opacity=".7"/>
${pageStack(50, -1)}${pageStack(510, 1)}
<g filter="url(#fiber)"><rect x="50" y="40" width="440" height="620" rx="8" fill="#fbf6ea"/><rect x="510" y="40" width="440" height="620" rx="8" fill="#fbf6ea"/></g>
${Array.from({ length: 18 }, (_, i) => `<path d="M80 ${100 + i * 30} L465 ${100 + i * 30} M535 ${100 + i * 30} L920 ${100 + i * 30}" stroke="#bfcbe0" stroke-width="1.3" opacity=".8"/>`).join('')}
<path d="M112 50 V650" stroke="#e3a7a0" stroke-width="1.6"/>
<rect x="50" y="40" width="440" height="620" rx="8" fill="url(#gutterL)"/><rect x="510" y="40" width="440" height="620" rx="8" fill="url(#gutterR)"/>
<rect x="50" y="40" width="440" height="620" rx="8" fill="url(#curl)"/>
<path d="M500 40 V660" stroke="#7d6648" stroke-width="2" opacity=".35"/>
<g filter="url(#ds)"><path d="M760 34 L790 34 L790 690 L775 670 L760 690Z" fill="url(#satin)"/></g>
<g filter="url(#ds)"><rect x="958" y="20" width="14" height="660" fill="url(#band)"/></g>`);

  // Honey-oak desk on a rainy afternoon: felt blotter, note, pencil and a cup of tea.
  const planks = [['#b27e52', 3], ['#a87448', 8], ['#b9875a', 13], ['#ad7a4e', 21]];
  surf('desk', 'Rainy afternoon desk', 1000, 700,
    `${planks.map(([, s], i) => fx.grain(`wood${i}`, '#5a3520', '#e4b98a', s, 0.0035, 0.11)).join('')}
${rad('vig', [[0, '#2b1a10', 0], [0.65, '#2b1a10', 0], [1, '#2b1a10', 0.38]], 0.5, 0.5, 0.75)}
${fx.blur('glow', 22)}${fx.shadow('ds', 8, 12, 12, 0.38)}${fx.shadow('dsSm', 3, 5, 4, 0.32)}
${fx.bevel('felt', { blur: 6, scale: 4, spec: 0.12, exp: 12, shade: 0.35 })}${fx.noise('fuzz', { freq: '1.2', amt: 0.12, color: '.2 .28 .18' })}
${fx.noise('paperN', { freq: '.7', amt: 0.05, color: '.4 .3 .2' })}
${lin('pencil', [[0, '#f6d77a'], [0.45, '#e6b84d'], [0.55, '#c99a33'], [1, '#a77a22']], 0, 1)}${CHROME('ferrule')}
${rad('porcelain', [[0, '#fffdf8'], [0.8, '#f3ece0'], [1, '#d9cdb9']])}${rad('tea', [[0, '#b0703f'], [0.7, '#7c4524'], [1, '#56301a']], 0.45, 0.45, 0.55)}
${lin('tape', [[0, '#9bb08a', 0.75], [1, '#b7c8a8', 0.75]])}${lin('corner', [[0, '#7a4e31'], [1, '#4e3020']], 1, 1)}`,
    `${planks.map(([c], i) => `<rect y="${i * 175}" width="1000" height="176" fill="${c}" filter="url(#wood${i})"/>`).join('')}
${[175, 350, 525].map((y) => `<path d="M0 ${y} H1000" stroke="#3e2416" stroke-width="3" opacity=".75"/><path d="M0 ${y + 2.5} H1000" stroke="#e8c39a" stroke-width="1" opacity=".35"/>`).join('')}
<g opacity=".18" filter="url(#glow)" fill="#fff6dc"><path d="M560 -40 H700 L600 300 H460Z"/><path d="M720 -40 H860 L760 300 H620Z"/><path d="M455 320 H595 L495 660 H355Z"/><path d="M615 320 H755 L655 660 H515Z"/></g>
<g filter="url(#ds)"><g filter="url(#felt)"><rect x="240" y="130" width="520" height="360" rx="18" fill="#8fa384" filter="url(#fuzz)"/></g></g>
<rect x="254" y="144" width="492" height="332" rx="12" fill="none" stroke="#e2ead8" stroke-width="2" stroke-dasharray="8 6" opacity=".8"/>
${[[240, 130, 0], [760, 130, 90], [760, 490, 180], [240, 490, 270]].map(([x, y, r]) => `<g filter="url(#dsSm)"><path d="M0 0 H70 L0 70Z" fill="url(#corner)" transform="translate(${x} ${y}) rotate(${r})"/></g>`).join('')}
<g filter="url(#ds)" transform="rotate(-6 140 175)"><rect x="60" y="80" width="160" height="190" rx="3" fill="#fbf6ea" filter="url(#paperN)"/>
${[0, 1, 2, 3, 4].map((i) => `<path d="M78 ${140 + i * 24} H202" stroke="#cbbfa8" stroke-width="1.2"/>`).join('')}</g>
<rect x="98" y="62" width="86" height="28" fill="url(#tape)" transform="rotate(-10 140 76)"/>
<g filter="url(#ds)" transform="translate(80 600) rotate(-16)"><path d="M0 0 L26 -9 L26 9Z" fill="#e8c9a0"/><path d="M0 0 L8 -2.8 L8 2.8Z" fill="#3a3430"/>
<rect x="26" y="-9" width="200" height="18" fill="url(#pencil)"/><rect x="226" y="-9" width="22" height="18" fill="url(#ferrule)"/><rect x="248" y="-9" width="22" height="18" rx="4" fill="#e69a94"/></g>
<g filter="url(#ds)"><circle cx="880" cy="575" r="86" fill="url(#porcelain)"/></g><circle cx="880" cy="575" r="70" fill="none" stroke="#e2d6c2" stroke-width="2"/>
<g filter="url(#dsSm)"><rect x="928" y="562" width="48" height="26" rx="13" fill="#f6f0e4" stroke="#d9cdb9" stroke-width="2"/><circle cx="880" cy="575" r="56" fill="url(#porcelain)"/></g>
<circle cx="880" cy="575" r="46" fill="url(#tea)"/><ellipse cx="864" cy="558" rx="16" ry="7" fill="#fff" opacity=".35" transform="rotate(-30 864 558)"/>
<rect width="1000" height="700" fill="url(#vig)"/>`);

  // Floral wallpaper above painted sage wainscoting, lit from a window at the top left.
  surf('wall', 'Bedroom wall', 1000, 700,
    `<pattern id="wp" width="90" height="90" patternUnits="userSpaceOnUse"><rect width="90" height="90" fill="#f3e6dc"/>
<g opacity=".6">${flower(22, 22, 7, C.rose, C.butter, 5)}${flower(67, 67, 6, C.lavender, C.butter, 5)}<path d="M30 30 Q45 40 40 55 M60 60 Q50 45 55 35" stroke="${C.sage}" stroke-width="2.5" fill="none"/></g></pattern>
${rad('light', [[0, '#fff8e6', 0.45], [0.6, '#fff8e6', 0], [1, '#2b1a10', 0.14]], 0.18, 0.1, 1.1)}
${lin('rail', [[0, '#fbf3e3'], [0.35, '#efe3cc'], [0.7, '#d6c3a2'], [1, '#b49d78']], 0, 1)}
${lin('railShadow', [[0, '#2b1a10', 0.28], [1, '#2b1a10', 0]], 0, 1)}${lin('base', [[0, '#f3e9d7'], [1, '#c9b48f']], 0, 1)}
${fx.noise('linen', { freq: '.5 1.1', amt: 0.06, color: '.45 .35 .28' })}${fx.noise('paint', { freq: '.8', amt: 0.05, color: '.15 .22 .12' })}
${fx.bevel('raised', { blur: 5, scale: 5, spec: 0.3, exp: 20, shade: 0.45 })}`,
    `<rect width="1000" height="470" fill="url(#wp)" filter="url(#linen)"/>
<rect y="498" width="1000" height="176" fill="#9bb08a" filter="url(#paint)"/>
${Array.from({ length: 5 }, (_, i) => { const x = 30 + i * 196; return `<rect x="${x}" y="520" width="160" height="132" rx="3" fill="#8ea37d"/>
<path d="M${x} 652 V520 H${x + 160}" stroke="#5f774c" stroke-width="5" fill="none" opacity=".75"/><path d="M${x + 160} 520 V652 H${x}" stroke="#c4d3b6" stroke-width="4" fill="none"/>
<g filter="url(#raised)"><rect x="${x + 18}" y="538" width="124" height="96" rx="3" fill="#9db28c"/></g>`; }).join('')}
<rect y="500" width="1000" height="26" fill="url(#railShadow)"/>
<rect y="462" width="1000" height="38" fill="url(#rail)"/><path d="M0 463 H1000" stroke="#fffaf0" stroke-width="2"/><path d="M0 482 H1000" stroke="#c4ad87" stroke-width="1.5"/><path d="M0 499 H1000" stroke="#8f7a58" stroke-width="2"/>
<rect y="672" width="1000" height="28" fill="url(#base)"/><path d="M0 673 H1000" stroke="#8f7a58" stroke-width="2" opacity=".7"/>
<rect width="1000" height="700" fill="url(#light)"/>`);

  // Carved teak almirah with raised arched panels and brass fittings.
  const doorPanels = (x) => `<g filter="url(#raised)"><path d="M${x + 30} 470 V240 A97 97 0 0 1 ${x + 225} 240 V470Z" fill="#94613e" filter="url(#teakV2)"/></g>
<g filter="url(#raised)"><rect x="${x + 30}" y="520" width="195" height="380" rx="10" fill="#94613e" filter="url(#teakV2)"/></g>`;
  surf('almirah', 'Wooden almirah', 700, 1000,
    `${fx.grain('teakV', '#3a2114', '#c99266', 11, 0.11, 0.0035)}${fx.grain('teakV2', '#3a2114', '#d6a273', 17, 0.12, 0.004)}${fx.grain('teakH', '#3a2114', '#c99266', 5, 0.0035, 0.11)}
${fx.bevel('raised', { blur: 5, scale: 6, spec: 0.4, exp: 22, shade: 0.5 })}${fx.bevel('door', { blur: 7, scale: 6, spec: 0.25, exp: 18, shade: 0.45 })}
${lin('crown', [[0, '#a8774f'], [0.45, '#7e5133'], [1, '#55341f']], 0, 1)}${lin('sides', [[0, '#1c100a', 0.35], [0.08, '#1c100a', 0], [0.92, '#1c100a', 0], [1, '#1c100a', 0.4]])}
${BRASS('brass')}${fx.shadow('dsSm', 2, 4, 3, 0.45)}`,
    `<rect x="40" y="60" width="620" height="880" fill="#875733" filter="url(#teakV)"/>
<g filter="url(#door)"><rect x="80" y="100" width="255" height="810" rx="8" fill="#8a5a37" filter="url(#teakV)"/><rect x="365" y="100" width="255" height="810" rx="8" fill="#8a5a37" filter="url(#teakV)"/></g>
${doorPanels(80)}${doorPanels(365)}
<path d="M350 100 V910" stroke="#1c100a" stroke-width="4" opacity=".7"/>
<g filter="url(#raised)"><path d="M20 20 H680 L660 70 H40Z" fill="url(#crown)"/><rect x="28" y="930" width="644" height="40" rx="4" fill="#7a4d30" filter="url(#teakH)"/></g>
<path d="M30 26 H670" stroke="#d6a273" stroke-width="2" opacity=".6"/>
<path d="M60 970 h60 l-8 22 h-44Z M580 970 h60 l-8 22 h-44Z" fill="#4a2c1a"/>
<rect x="40" y="60" width="620" height="880" fill="url(#sides)"/>
<g filter="url(#dsSm)"><circle cx="322" cy="520" r="14" fill="url(#brass)"/><circle cx="378" cy="520" r="14" fill="url(#brass)"/>
<rect x="366" y="560" width="24" height="56" rx="10" fill="url(#brass)"/></g><path d="M378 576 a5 5 0 1 1 0.1 0 l4 18 h-8Z" fill="#2b1a10"/>`);

  // Brushed-aluminium laptop lid resting on a linen tablecloth.
  surf('laptop', 'Laptop lid', 1000, 700,
    `<pattern id="weave" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="#efe4d2"/><path d="M0 1.5 H6 M1.5 0 V6" stroke="#d9c9ae" stroke-width="1" opacity=".6"/></pattern>
${lin('alu', [[0, '#aeb7bd'], [0.35, '#e1e6e9'], [0.6, '#c9d0d4'], [1, '#9fa8ae']], 1, 1)}
${lin('sheen', [[0, '#fff', 0], [0.38, '#fff', 0], [0.46, '#fff', 0.22], [0.54, '#fff', 0], [1, '#fff', 0]], 1, 1)}
${lin('logo', [[0, '#f6f8f9'], [0.5, '#b3bcc2'], [1, '#e8ecee']], 1, 1)}
${fx.grain('brushed', '#7d878d', '#ffffff', 4, 0.0015, 0.7, 0.55)}${fx.noise('cloth', { freq: '.9', amt: 0.06, color: '.4 .3 .2' })}
${fx.bevel('chamfer', { blur: 2.5, scale: 3, spec: 0.8, exp: 26, shade: 0.35 })}${fx.bevel('emboss', { blur: 2, scale: 3, spec: 0.7, exp: 24, shade: 0.5 })}${fx.shadow('ds', 0, 16, 18, 0.35)}`,
    `<rect width="1000" height="700" fill="url(#weave)" filter="url(#cloth)"/>
<g filter="url(#ds)"><g filter="url(#chamfer)"><rect x="80" y="60" width="840" height="580" rx="40" fill="url(#alu)" filter="url(#brushed)"/></g></g>
<rect x="80" y="60" width="840" height="580" rx="40" fill="url(#sheen)"/>
<g filter="url(#emboss)"><path d="M500 318 C540 330 548 372 500 392 C452 372 460 330 500 318Z" fill="url(#logo)"/><path d="M500 330 V386" stroke="#a9b2b8" stroke-width="2"/></g>`);

  // Matte silicone phone case with a glass camera module.
  const lens = (cx, cy, r) => `<g filter="url(#dsSm)"><circle cx="${cx}" cy="${cy}" r="${r + 9}" fill="url(#ring)"/></g><circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#glass)"/>
<circle cx="${cx}" cy="${cy}" r="${r * 0.38}" fill="#24323f"/><path d="M${cx - r * 0.7} ${cy - r * 0.2} A${r * 0.75} ${r * 0.75} 0 0 1 ${cx + r * 0.1} ${cy - r * 0.72}" stroke="#a99bd0" stroke-width="3" opacity=".45" fill="none"/>
<ellipse cx="${cx - r * 0.35}" cy="${cy - r * 0.4}" rx="${r * 0.22}" ry="${r * 0.12}" fill="#fff" opacity=".7" transform="rotate(-35 ${cx - r * 0.35} ${cy - r * 0.4})"/>`;
  surf('phone', 'Phone case', 500, 1000,
    `${rad('ring', [[0, '#6c6560'], [0.7, '#3a3431'], [1, '#1d1917']], 0.4, 0.35, 0.65)}${rad('glass', [[0, '#2c3c4c'], [0.7, '#111820'], [1, '#05080b']], 0.45, 0.4, 0.6)}
${rad('flash', [[0, '#fffbe8'], [0.6, '#f3dd9a'], [1, '#c9a24c']])}
${fx.bevel('silicone', { blur: 16, scale: 9, spec: 0.22, exp: 14, shade: 0.45 })}${fx.bevel('bump', { blur: 7, scale: 6, spec: 0.25, exp: 16, shade: 0.5 })}
${fx.noise('matte', { freq: '1.1', amt: 0.06, color: '.15 .22 .12' })}${fx.shadow('dsSm', 2, 4, 3, 0.4)}${fx.shadow('bumpShadow', 4, 8, 7, 0.3)}`,
    `<g filter="url(#silicone)"><rect x="40" y="20" width="420" height="960" rx="70" fill="#9bb08a" filter="url(#matte)"/></g>
<g filter="url(#bump)"><rect x="456" y="230" width="10" height="90" rx="5" fill="#93a882"/><rect x="456" y="350" width="10" height="130" rx="5" fill="#93a882"/></g>
<g filter="url(#bumpShadow)"><g filter="url(#bump)"><rect x="70" y="50" width="165" height="165" rx="42" fill="#8ea37d"/></g></g>
${lens(118, 100, 22)}${lens(186, 166, 18)}
<circle cx="188" cy="94" r="9" fill="url(#flash)"/><circle cx="118" cy="170" r="4" fill="#3a3431"/>
<g opacity=".55" filter="url(#bump)">${flower(250, 560, 14, '#a9bd98', '#a9bd98', 5)}</g>`);

  // Cotton canvas tote with stitched webbing straps and soft folds.
  const strap = (d) => `<g filter="url(#strapLight)"><path d="${d}" stroke="#c7ad7e" stroke-width="44" fill="none"/><path d="${d}" stroke="#f6ecd6" stroke-width="36" stroke-dasharray="6 6" fill="none"/><path d="${d}" stroke="#ddc79d" stroke-width="32" fill="none"/></g>`;
  surf('tote', 'Canvas tote bag', 700, 900,
    `<pattern id="canvasW" width="5" height="5" patternUnits="userSpaceOnUse"><rect width="5" height="5" fill="#efe2c8"/><path d="M0 1 H5 M0 3.5 H5" stroke="#dcc9a4" stroke-width="1" opacity=".6"/><path d="M1.5 0 V5 M4 0 V5" stroke="#f8efdd" stroke-width=".8" opacity=".7"/></pattern>
${lin('hem', [[0, '#2b1a10', 0.18], [0.6, '#2b1a10', 0.04], [1, '#2b1a10', 0]], 0, 1)}
${fx.bevel('bag', { blur: 14, scale: 7, spec: 0.12, exp: 12, shade: 0.4 })}${fx.bevel('strapLight', { blur: 6, scale: 5, spec: 0.15, exp: 12, shade: 0.45 })}
${fx.noise('cotton', { freq: '.7', oct: 3, amt: 0.07, color: '.4 .3 .2' })}${fx.blur('fold', 16)}${fx.shadow('ds', 0, 10, 12, 0.3)}`,
    `${strap('M200 270 Q190 40 350 40 Q510 40 500 270')}
<g filter="url(#ds)"><g filter="url(#bag)"><path d="M60 240 L640 240 L620 880 L80 880Z" fill="url(#canvasW)" filter="url(#cotton)"/></g></g>
<path d="M60 240 L640 240 L638 300 L62 300Z" fill="url(#hem)"/>
<path d="M64 288 L636 288" stroke="#bfa57a" stroke-width="2" stroke-dasharray="10 7"/><path d="M78 860 L622 860" stroke="#bfa57a" stroke-width="2" stroke-dasharray="10 7" opacity=".7"/>
<g filter="url(#fold)"><path d="M230 300 Q250 600 210 870 L250 870 Q290 600 260 300Z" fill="#6b5134" opacity=".09"/><path d="M470 300 Q440 600 480 870 L520 870 Q480 600 500 300Z" fill="#6b5134" opacity=".08"/>
<path d="M300 320 Q330 600 300 860 L340 860 Q360 600 330 320Z" fill="#fff" opacity=".18"/></g>
${[180, 480].map((x) => `<rect x="${x}" y="246" width="40" height="40" fill="none" stroke="#bfa57a" stroke-width="2"/><path d="M${x} 246 L${x + 40} 286 M${x + 40} 246 L${x} 286" stroke="#bfa57a" stroke-width="2"/>`).join('')}`);

  return SURFACES;
}
