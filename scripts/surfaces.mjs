// Flat kawaii surfaces: pastel fills, chunky ink outlines and a baked hard offset shadow.
export default function buildSurfaces({ wrap, flower, face, C, INK }) {
  const SURFACES = [];
  const POP = `<filter id="pop" x="-5%" y="-5%" width="115%" height="115%"><feFlood flood-color="${INK}" flood-opacity=".22"/><feComposite in2="SourceAlpha" operator="in"/><feOffset dx="12" dy="16"/><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter>`;
  const surf = (id, name, width, height, defs, body) =>
    SURFACES.push({ id, name, width, height, svg: wrap(width, height, POP + defs, `<g filter="url(#pop)" stroke="${INK}" stroke-width="7" stroke-linejoin="round" stroke-linecap="round">${body}</g>`) });
  const shine = (d, w = 10) => `<path d="${d}" fill="none" stroke="#fff" stroke-width="${w}" opacity=".85"/>`;

  surf('fridge', 'Kawaii fridge', 700, 1000, '',
    `<rect x="110" y="930" width="70" height="40" rx="14" fill="${C.bark}"/><rect x="500" y="930" width="70" height="40" rx="14" fill="${C.bark}"/>
<rect x="40" y="20" width="610" height="930" rx="90" fill="${C.mint}"/>
<path d="M40 330 H650" fill="none"/>
<rect x="540" y="120" width="40" height="150" rx="20" fill="${C.paper}"/><rect x="540" y="400" width="40" height="200" rx="20" fill="${C.paper}"/>
${shine('M90 140 Q90 70 150 64', 14)}${shine('M90 420 V560', 14)}
<g stroke="none">${face(345, 800, 5)}</g>`);

  const pageLines = (x) => Array.from({ length: 11 }, (_, i) => `<path d="M${x + 40} ${130 + i * 46} H${x + 400}" stroke="${C.blush}" stroke-width="3" stroke-dasharray="10 10"/>`).join('');
  surf('notebook', 'Dreamy journal', 1000, 700, '',
    `<rect x="20" y="20" width="955" height="660" rx="40" fill="${C.lavender}"/>
<rect x="50" y="46" width="440" height="608" rx="18" fill="${C.paper}"/><rect x="505" y="46" width="440" height="608" rx="18" fill="${C.paper}"/>
<g stroke-width="3">${pageLines(50)}${pageLines(505)}</g>
<path d="M497 40 V660" fill="none" stroke-width="9"/>
<path d="M820 20 V250 L850 222 L880 250 V20Z" fill="${C.rose}"/>
<rect x="930" y="20" width="26" height="660" fill="${C.plum}"/>`);

  surf('desk', 'Sunny desk', 1000, 700, '',
    `<rect x="18" y="18" width="955" height="660" rx="34" fill="${C.honey}"/>
<g stroke="${C.brown}" stroke-width="4" opacity=".6"><path d="M40 190 H950 M40 360 H950 M40 530 H950"/><path d="M300 30 V190 M640 190 V360 M220 360 V530 M760 530 V666"/></g>
<rect x="110" y="90" width="560" height="460" rx="30" fill="${C.mint}"/>
<rect x="730" y="80" width="190" height="190" rx="14" fill="${C.butter}" transform="rotate(5 825 175)"/>
<rect x="785" y="62" width="80" height="30" fill="${C.blush}" opacity=".9" transform="rotate(-6 825 77)" stroke-width="4"/>
<path d="M760 400 L930 600 L912 616 L742 416Z" fill="${C.butter}"/><path d="M930 600 L944 640 L912 616Z" fill="${C.peach}"/><rect x="733" y="388" width="34" height="34" rx="8" fill="${C.rose}" transform="rotate(-40 750 405)"/>
<path d="M890 330 a34 30 0 0 1 0 60" fill="none" stroke-width="14"/><path d="M890 330 a34 30 0 0 1 0 60" fill="none" stroke="${C.rose}" stroke-width="5"/>
<rect x="760" y="300" width="130" height="120" rx="26" fill="${C.rose}"/>
<g stroke="none">${face(825, 362, 1.7)}</g>`);

  const tiny = (x, y) => flower(x, y, 9, C.white, C.honey, 5);
  surf('wall', 'Bedroom wall', 1000, 700, '',
    `<rect x="18" y="18" width="955" height="435" rx="30" fill="${C.butter}"/>
<g stroke="none">${Array.from({ length: 5 }, (_, r) => Array.from({ length: 9 }, (_, c) => tiny(70 + c * 104 + (r % 2) * 52, 70 + r * 82)).slice(0, r % 2 ? 8 : 9).join('')).join('')}</g>
<rect x="18" y="430" width="955" height="250" rx="30" fill="${C.mint}"/>
<rect x="18" y="418" width="955" height="38" rx="14" fill="${C.paper}"/>
${[60, 300, 540, 780].map((x) => `<rect x="${x}" y="490" width="170" height="150" rx="22" fill="none" stroke-width="5"/>`).join('')}`);

  const door = (x) => `<rect x="${x}" y="200" width="250" height="660" rx="26" fill="${C.peach}"/><path d="M${x + 36} 820 V320 Q${x + 36} 240 ${x + 125} 240 Q${x + 214} 240 ${x + 214} 320 V820Z" fill="none" stroke-width="5"/>`;
  surf('almirah', 'Peachy wardrobe', 700, 1000, '',
    `<rect x="100" y="900" width="70" height="60" rx="14" fill="${C.bark}"/><rect x="510" y="900" width="70" height="60" rx="14" fill="${C.bark}"/>
<path d="M60 160 Q60 40 340 40 Q620 40 620 160Z" fill="${C.blush}"/>
<path d="M340 130 C296 100 300 66 322 64 C334 62 340 72 340 80 C340 72 346 62 358 64 C380 66 384 100 340 130Z" fill="${C.rose}" stroke-width="5"/>
<rect x="40" y="150" width="600" height="770" rx="40" fill="${C.peach}"/>
${door(80)}${door(350)}
<circle cx="305" cy="540" r="20" fill="${C.butter}"/><circle cx="375" cy="540" r="20" fill="${C.butter}"/>
${shine('M100 260 V380', 12)}`);

  surf('laptop', 'Cloud laptop', 1000, 700, '',
    `<rect x="70" y="30" width="850" height="560" rx="44" fill="${C.sky}"/>
<rect x="30" y="590" width="930" height="70" rx="30" fill="${C.paper}"/>
<rect x="410" y="590" width="170" height="26" rx="10" fill="${C.sky}" stroke-width="5"/>
<path d="M495 390 C380 310 400 210 455 205 C480 203 495 225 495 245 C495 225 510 203 535 205 C590 210 610 310 495 390Z" fill="${C.blush}"/>
<g stroke="none">${face(495, 285, 2.4)}</g>
${shine('M120 120 Q120 80 160 78', 12)}`);

  surf('phone', 'Bubble phone', 500, 1000, '',
    `<rect x="470" y="200" width="18" height="110" rx="8" fill="${C.rose}" stroke-width="5"/>
<rect x="30" y="20" width="440" height="950" rx="80" fill="${C.blush}"/>
<rect x="64" y="56" width="190" height="200" rx="46" fill="${C.paper}"/>
<circle cx="120" cy="114" r="34" fill="${INK}"/><circle cx="120" cy="200" r="34" fill="${INK}"/><circle cx="208" cy="114" r="14" fill="${C.butter}"/>
<circle cx="110" cy="104" r="9" fill="#fff" stroke="none"/><circle cx="110" cy="190" r="9" fill="#fff" stroke="none"/>
<g stroke="none">${face(250, 800, 4)}</g>`);

  surf('tote', 'Canvas tote', 700, 900, '',
    `<path d="M200 260 V150 Q200 60 350 60 Q500 60 500 150 V260" fill="none" stroke-width="40"/>
<path d="M200 260 V150 Q200 60 350 60 Q500 60 500 150 V260" fill="none" stroke="${C.honey}" stroke-width="26"/>
<path d="M70 240 H630 L600 860 Q600 880 580 880 H120 Q100 880 100 860Z" fill="${C.cream}"/>
<path d="M100 280 H600" fill="none" stroke-width="4" stroke-dasharray="14 12"/>
<rect x="420" y="610" width="140" height="160" rx="22" fill="${C.blush}"/>
<path d="M420 650 H560" fill="none" stroke-width="4" stroke-dasharray="10 10"/>`);

  return SURFACES;
}
