/* Game art. Real Arabic glyphs sit on top of the illustrations. */

const ARABIC_FONT = '"Baloo Bhaijaan 2", "Noto Kufi Arabic", "Geeza Pro", sans-serif';
const glyphContext = document.createElement('canvas').getContext('2d');
const glyphSizes = new Map();

// Arabic letters sit at very different heights, so measure each one and centre what the eye sees.
function measureGlyph(letter) {
  if (!glyphSizes.has(letter)) {
    glyphContext.font = `700 100px ${ARABIC_FONT}`;
    glyphContext.textAlign = 'left';
    const box = glyphContext.measureText(letter);
    glyphSizes.set(letter, {
      left: -box.actualBoundingBoxLeft / 100,
      width: (box.actualBoundingBoxRight + box.actualBoundingBoxLeft) / 100,
      up: box.actualBoundingBoxAscent / 100,
      height: (box.actualBoundingBoxAscent + box.actualBoundingBoxDescent) / 100
    });
  }
  return glyphSizes.get(letter);
}

function placeGlyph(letter, cx, cy, maxWidth, maxHeight, cap = Infinity) {
  const box = measureGlyph(letter);
  const size = Math.min(maxWidth / box.width, maxHeight / box.height, cap);
  return { size, x: cx - (box.left + box.width / 2) * size, y: cy + (box.up - box.height / 2) * size };
}

function glyph(letter, cx, cy, maxWidth, maxHeight, cap, color = '#2b2d5b') {
  const spot = placeGlyph(letter, cx, cy, maxWidth, maxHeight, cap);
  return `<text class="glyph" direction="ltr" x="${spot.x.toFixed(1)}" y="${spot.y.toFixed(1)}" font-size="${spot.size.toFixed(1)}" font-weight="700" fill="${color}">${letter}</text>`;
}

const letterArt = (item, color) => `<svg class="letter-art" viewBox="0 0 100 100" aria-hidden="true">${glyph(item.letter, 50, 50, 78, 74, 88, color)}</svg>`;

/* ---------- Letter friends: one little creature per letter ---------- */

const COATS = [
  ['#ff7f6e', '#d9543f'], ['#35bfb0', '#15897d'], ['#ffc23d', '#dd9410'], ['#9a7cf0', '#6d4dcb'],
  ['#5cb8f5', '#2b83c4'], ['#ff8fbd', '#d95a8f'], ['#8ccf4d', '#5c9a22']
];
const BODIES = [
  'M100 38C152 38 184 78 184 124C184 172 150 200 100 200C50 200 16 172 16 124C16 78 48 38 100 38Z',
  'M72 42H128C164 42 182 66 182 100V146C182 182 164 200 128 200H72C36 200 18 182 18 146V100C18 66 36 42 72 42Z',
  'M100 36C134 36 150 62 164 96C184 142 184 200 100 200C16 200 16 142 36 96C50 62 66 36 100 36Z',
  'M20 112C20 64 56 38 100 38C144 38 180 64 180 112V186Q166 206 153 189Q140 206 127 189Q113 206 100 189Q87 206 73 189Q60 206 47 189Q34 206 20 186Z'
];

function topper(kind, coat, dark) {
  return [
    `<path d="M58 52Q44 26 32 18Q34 44 44 62ZM142 52Q156 26 168 18Q166 44 156 62Z" fill="#fff3d6" stroke="${dark}" stroke-width="4" stroke-linejoin="round"/>`,
    `<path d="M80 44Q74 22 60 14M120 44Q126 22 140 14" stroke="${dark}" stroke-width="6" fill="none" stroke-linecap="round"/><circle cx="59" cy="13" r="9" fill="#ffd84f"/><circle cx="141" cy="13" r="9" fill="#ffd84f"/>`,
    `<circle cx="42" cy="50" r="21" fill="${coat}"/><circle cx="42" cy="50" r="11" fill="${dark}" opacity=".45"/><circle cx="158" cy="50" r="21" fill="${coat}"/><circle cx="158" cy="50" r="11" fill="${dark}" opacity=".45"/>`,
    `<path d="M100 44Q80 26 88 8Q98 14 100 24Q106 6 124 6Q122 28 104 44Z" fill="${dark}"/>`,
    `<path d="M66 48L74 18L90 40L100 10L110 40L126 18L134 48Z" fill="${dark}" stroke="${dark}" stroke-width="5" stroke-linejoin="round"/>`
  ][kind];
}

function eyes(kind) {
  const eye = (x, y, r) => `<g class="blink" style="transform-origin:${x}px ${y}px"><circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/><circle cx="${x}" cy="${y + 1}" r="${r * .58}" fill="#2b2d5b"/><circle cx="${x + r * .24}" cy="${y - r * .24}" r="${r * .22}" fill="#fff"/></g>`;
  return [eye(74, 76, 16) + eye(126, 76, 16), eye(100, 72, 22), eye(80, 78, 17) + eye(120, 74, 13), eye(62, 80, 12) + eye(100, 68, 15) + eye(138, 80, 12)][kind];
}

function friend(item, extra = '') {
  const i = item.index;
  const [coat, dark] = COATS[i % COATS.length];
  return `<svg class="friend ${extra}" viewBox="0 0 200 224" aria-hidden="true">
    <ellipse cx="70" cy="204" rx="21" ry="12" fill="${dark}"/><ellipse cx="130" cy="204" rx="21" ry="12" fill="${dark}"/>
    <path class="arm arm-left" d="M26 128Q2 124 6 100" stroke="${coat}" stroke-width="15" stroke-linecap="round" fill="none"/>
    <path class="arm arm-right" d="M174 128Q198 124 194 100" stroke="${coat}" stroke-width="15" stroke-linecap="round" fill="none"/>
    ${topper(i % 5, coat, dark)}
    <path d="${BODIES[(i * 3 + Math.floor(i / 7)) % 4]}" fill="${coat}"/>
    ${eyes((i + Math.floor(i / 5)) % 4)}
    <path d="M90 95Q100 104 110 95" stroke="#2b2d5b" stroke-width="4.5" fill="none" stroke-linecap="round"/>
    <circle cx="50" cy="102" r="8" fill="#fff" opacity=".32"/><circle cx="150" cy="102" r="8" fill="#fff" opacity=".32"/>
    <ellipse cx="100" cy="150" rx="60" ry="43" fill="#fffdf6"/>
    ${glyph(item.letter, 100, 150, 78, 66, 82)}
  </svg>`;
}

// The first 28 cells follow LETTERS. The last row holds Naseem and play pieces.
function picture(index) {
  return `<span class="picture-art" style="--col:${index % 4};--row:${Math.floor(index / 4)}" aria-hidden="true"></span>`;
}

function egg(item, cracked = false) {
  return `<span class="egg" style="--hue:${[0, 165, 48, 270][item.index % 4]}deg">${picture(30)}
    ${cracked ? '<svg viewBox="0 0 100 100"><path d="M50 8L43 29 53 35 39 53 57 61 45 77 52 92M39 53L30 47 20 51M57 61L66 54 82 61" fill="none" stroke="#683819" stroke-width="3" stroke-linejoin="round"/></svg>' : ''}
  </span>`;
}

/* ---------- Jamool the camel and dress-up prizes ---------- */

const starPath = (x, y, r) => `M${Array.from({ length: 10 }, (_, i) => {
  const angle = -Math.PI / 2 + i * Math.PI / 5;
  const reach = i % 2 ? r * .48 : r;
  return `${(x + Math.cos(angle) * reach).toFixed(1)} ${(y + Math.sin(angle) * reach).toFixed(1)}`;
}).join('L')}Z`;
const heartPath = (x, y, r) => `M${x} ${y + r}C${x - r * 1.9} ${y - r * .2} ${x - r * .9} ${y - r * 1.3} ${x} ${y - r * .4}C${x + r * .9} ${y - r * 1.3} ${x + r * 1.9} ${y - r * .2} ${x} ${y + r}Z`;
const RAINBOW = ['#ff6b5e', '#ffa43d', '#ffd84f', '#6cc95a', '#4fb4f0', '#9a7cf0'];
const BLANKET = 'M160 164C164 112 178 92 207 92C236 92 250 112 256 164C258 194 250 212 246 216Q207 230 166 216C160 200 158 182 160 164Z';

function blanket(id, base, pattern) {
  return `<clipPath id="${id}"><path d="${BLANKET}"/></clipPath><path d="${BLANKET}" fill="${base}"/><g clip-path="url(#${id})">${pattern}</g><path d="M166 216Q207 230 246 216" stroke="#ffd84f" stroke-width="7" stroke-linecap="round" stroke-dasharray="1 11" fill="none"/>`;
}

let clipCount = 0;
const PRIZE_ART = {
  'hat-party': { name: 'Party hat', art: () => `<path d="M76 58L112 -14L142 52Q108 68 76 58Z" fill="#ff6b9a"/><path d="M88 34L128 22M100 10L120 4M80 52L138 40" stroke="#ffe27a" stroke-width="7"/><circle cx="112" cy="-14" r="12" fill="#ffd84f"/>` },
  'hat-explorer': { name: 'Explorer hat', art: () => `<ellipse cx="108" cy="54" rx="66" ry="14" fill="#c99a57"/><path d="M68 52Q70 8 108 8Q146 8 148 52Q108 64 68 52Z" fill="#e2b876"/><path d="M68 44Q108 58 148 44V54Q108 66 68 54Z" fill="#8a5a2c"/>` },
  'hat-flowers': { name: 'Flower crown', art: () => `<path d="M64 56Q108 34 150 58" stroke="#5c9a22" stroke-width="9" fill="none" stroke-linecap="round"/>${[[68, 54, '#ff8fbd'], [88, 44, '#ffd84f'], [109, 40, '#ff7f6e'], [130, 45, '#9a7cf0'], [149, 56, '#5cb8f5']].map(([x, y, c]) => `<g fill="${c}">${[0, 72, 144, 216, 288].map((a) => `<circle cx="${x + Math.cos(a * Math.PI / 180) * 8}" cy="${y + Math.sin(a * Math.PI / 180) * 8}" r="6.5"/>`).join('')}</g><circle cx="${x}" cy="${y}" r="5" fill="#fff"/>`).join('')}` },
  'hat-pirate': { name: 'Pirate hat', art: () => `<path d="M46 52Q66 46 74 20Q108 -10 142 20Q150 46 170 52Q140 68 108 64Q76 68 46 52Z" fill="#33355f"/><path d="M50 53Q108 72 166 53" stroke="#ffd84f" stroke-width="6" fill="none"/><path d="${starPath(108, 30, 17)}" fill="#fff"/>` },
  'hat-wizard': { name: 'Wizard hat', art: () => `<path d="M72 54Q92 6 134 -22Q128 10 146 50Z" fill="#5a49b8"/><ellipse cx="108" cy="54" rx="58" ry="13" fill="#7462d6"/><path d="${starPath(102, 30, 10)}${starPath(124, 8, 7)}${starPath(126, 38, 6)}" fill="#ffd84f"/>` },
  'hat-fez': { name: 'Tarboosh', art: () => `<path d="M80 8H136L146 54Q108 68 70 54Z" fill="#c93a3a"/><ellipse cx="108" cy="8" rx="28" ry="8" fill="#e25a55"/><path d="M108 8Q150 6 152 26V46" stroke="#33355f" stroke-width="5" fill="none"/><path d="M146 44H158L160 62H144Z" fill="#33355f"/>` },
  'hat-crown': { name: 'Golden crown', art: () => `<path d="M66 56L58 8L84 30L108 -6L132 30L158 8L150 56Q108 70 66 56Z" fill="#ffcc33" stroke="#e39e12" stroke-width="4" stroke-linejoin="round"/><circle cx="108" cy="42" r="8" fill="#ff5f7e"/><circle cx="82" cy="44" r="6" fill="#4fb4f0"/><circle cx="134" cy="44" r="6" fill="#6cc95a"/>` },
  'glasses-round': { name: 'Round glasses', art: () => `<g fill="#fff" fill-opacity=".3" stroke="#d9543f" stroke-width="6"><circle cx="82" cy="82" r="20"/><circle cx="126" cy="82" r="20"/></g><path d="M102 80H106M146 80L156 76" stroke="#d9543f" stroke-width="6"/>` },
  'glasses-sun': { name: 'Sunglasses', art: () => `<path d="M58 68H102V82Q100 102 82 102Q60 102 58 82ZM106 68H150V82Q148 102 126 102Q108 102 106 82Z" fill="#2b2d5b"/><path d="M100 72H108M150 70L160 68" stroke="#2b2d5b" stroke-width="7"/><path d="M68 76L78 92M116 76L126 92" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".5"/>` },
  'glasses-heart': { name: 'Heart glasses', art: () => `<path d="${heartPath(81, 82, 20)}${heartPath(127, 82, 20)}" fill="#ff5f8f" fill-opacity=".72" stroke="#d93a6c" stroke-width="5"/><path d="M98 78H110" stroke="#d93a6c" stroke-width="6"/>` },
  'glasses-star': { name: 'Star glasses', art: () => `<path d="${starPath(81, 82, 27)}${starPath(127, 82, 27)}" fill="#ffd84f" fill-opacity=".8" stroke="#e39e12" stroke-width="5" stroke-linejoin="round"/>` },
  'glasses-rainbow': { name: 'Rainbow glasses', art: () => `<g fill="#fff" fill-opacity=".25">${[[82, 82], [126, 82]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="24" stroke="#ff6b5e" stroke-width="5"/><circle cx="${x}" cy="${y}" r="19" stroke="#ffd84f" stroke-width="5"/><circle cx="${x}" cy="${y}" r="14.5" stroke="#4fb4f0" stroke-width="4"/>`).join('')}</g>` },
  'neck-bow': { name: 'Bow tie', art: () => `<path d="M118 168L84 148V190ZM118 168L152 148V190Z" fill="#4fb4f0" stroke="#4fb4f0" stroke-width="7" stroke-linejoin="round"/><circle cx="118" cy="168" r="10" fill="#2b83c4"/><g fill="#fff"><circle cx="95" cy="162" r="4"/><circle cx="96" cy="176" r="4"/><circle cx="141" cy="162" r="4"/><circle cx="140" cy="176" r="4"/></g>` },
  'neck-scarf': { name: 'Woolly scarf', art: () => `<path d="M90 158Q118 178 146 158" stroke="#ff6b5e" stroke-width="23" fill="none" stroke-linecap="round"/><path d="M104 166L98 214" stroke="#ff6b5e" stroke-width="21" stroke-linecap="butt"/><path d="M99 182L113 184M96 198L111 200M112 158V178M130 156L134 174" stroke="#fff" stroke-width="6"/>` },
  'neck-beads': { name: 'Shell beads', art: () => ['#ff8fbd', '#fff', '#35bfb0', '#ffd84f', '#35bfb0', '#fff', '#ff8fbd'].map((c, i) => `<circle cx="${91 + i * 9.2}" cy="${160 + Math.sin(i / 6 * Math.PI) * 24}" r="8" fill="${c}" stroke="#2b2d5b" stroke-opacity=".12" stroke-width="2"/>`).join('') },
  'neck-bandana': { name: 'Bandana', art: () => `<path d="M88 152Q118 170 150 152L118 208Z" fill="#6cc95a" stroke="#6cc95a" stroke-width="8" stroke-linejoin="round"/><g fill="#fff"><circle cx="118" cy="172" r="5"/><circle cx="104" cy="166" r="4"/><circle cx="132" cy="166" r="4"/><circle cx="118" cy="190" r="4"/></g>` },
  'neck-medal': { name: 'Star medal', art: () => `<path d="M94 152L118 192L144 152" stroke="#ff6b5e" stroke-width="10" fill="none" stroke-linejoin="round"/><circle cx="118" cy="202" r="21" fill="#ffcc33" stroke="#e39e12" stroke-width="4"/><path d="${starPath(118, 203, 13)}" fill="#fff"/>` },
  'back-stripes': { name: 'Stripy blanket', art: (id) => blanket(id, '#ff7f6e', [174, 206, 238].map((x) => `<path d="M${x} 80V240" stroke="#ffe27a" stroke-width="12"/>`).join('')) },
  'back-waves': { name: 'Ocean blanket', art: (id) => blanket(id, '#4fb4f0', [118, 146, 174, 202].map((y) => `<path d="M150 ${y}q12 -14 24 0t24 0t24 0t24 0t24 0" stroke="#fff" stroke-width="7" fill="none"/>`).join('')) },
  'back-stars': { name: 'Starry blanket', art: (id) => blanket(id, '#4a4499', `<path d="${[[190, 122, 11], [222, 134, 9], [182, 162, 9], [212, 172, 13], [238, 186, 9], [184, 198, 9]].map((s) => starPath(...s)).join('')}" fill="#ffd84f"/>`) },
  'back-rainbow': { name: 'Rainbow blanket', art: (id) => blanket(id, '#fff', RAINBOW.map((c, i) => `<path d="M150 ${112 + i * 21}H270" stroke="${c}" stroke-width="21"/>`).join('')) }
};
const PRIZE_VIEW = { hat: '36 -32 144 108', glasses: '46 46 120 76', neck: '68 134 100 98', back: '146 80 122 156' };

const prizeArt = (id) => { clipCount += 1; return PRIZE_ART[id].art(`clip-${clipCount}`); };
const prizeIcon = (id) => `<svg class="prize-icon" viewBox="${PRIZE_VIEW[id.split('-')[0]]}" aria-hidden="true">${prizeArt(id)}</svg>`;

// One painted base, with independently selectable pieces from the closet.
// Wearable art has its own coordinate system so old prizes still fit.
function camel(extra = '', wear = save.wear) {
  const put = (slot, transform) => wear[slot]
    ? `<g class="outfit" transform="${transform}">${prizeArt(wear[slot])}</g>` : '';
  return `<svg class="camel ${extra}" viewBox="0 -32 320 381" aria-hidden="true">
    <ellipse cx="160" cy="331" rx="111" ry="12" fill="#512506" opacity=".2"/>
    <image href="assets/camel.webp" x="0" y="0" width="320" height="350"/>
    ${put('back', 'translate(-14 52) scale(.96 .8)')}
    ${put('neck', 'translate(104 149) scale(.86 .93) translate(-118 -168)')}
    ${put('glasses', 'translate(119 76) rotate(-6) scale(1.19 1.04) translate(-104 -82)')}
    ${put('hat', 'translate(109 43) rotate(-7) translate(-108 -55)')}
  </svg>`;
}

function art(name) {
  const i = ICONS.indexOf(name);
  return `<span class="art art-${name}" aria-hidden="true" style="--col:${i % 4};--row:${Math.floor(i / 4)}"></span>`;
}

const SYMBOLS = {
  home: '<path d="M3 12 12 4l9 8M5 11v9h5v-6h4v6h5v-9" fill="currentColor"/>',
  back: '<path d="M10 5l-7 7 7 7M4 12h16"/>',
  forward: '<path d="m14 5 7 7-7 7M20 12H4"/>',
  skip: '<path d="m5 6 6 6-6 6m9-12 6 6-6 6"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  play: '<path d="M5 4Q5 1 8 3l13 8q2 1 0 2L8 21q-3 2-3-1Z" fill="currentColor" stroke-width="1"/>',
  gear: '<g fill="currentColor" stroke="none"><path fill-rule="evenodd" d="M10 1h4l.6 2.9 1.9.8 2.6-1.6 2.8 2.8-1.6 2.6.8 1.9L24 11v3l-2.9.6-.8 1.9 1.6 2.6-2.8 2.8-2.6-1.6-1.9.8L14 24h-4l-.6-2.9-1.9-.8-2.6 1.6-2.8-2.8 1.6-2.6-.8-1.9L0 14v-3l2.9-.6.8-1.9-1.6-2.6 2.8-2.8 2.6 1.6 1.9-.8Zm2 7a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9Z"/></g>',
  hint: '<path d="M9 17v-1c0-3-4-3-4-8a7 7 0 0 1 14 0c0 5-4 5-4 8v1Z" fill="#ffcd38" stroke-width="2"/><path d="M10 21h4"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  book: '<path d="M12 6q-4-3-10-2v15q6-1 10 2 4-3 10-2V4q-6-1-10 2v15" stroke-width="2"/>',
  lock: '<rect x="4" y="10" width="16" height="12" rx="3" fill="currentColor" stroke="none"/><path d="M7 11V8a5 5 0 0 1 10 0v3"/><path d="M12 15v2" stroke="#375573"/>',
  again: '<path d="M4 5v6h6M4 11a8 8 0 1 1 2 7"/>',
  voice: '<path fill="currentColor" stroke-width="1.5" d="M2 9h4l5-5v16l-5-5H2Z"/><path stroke-width="2.3" d="M15 8q4 4 0 8M18.5 4.5q7.5 7.5 0 15"/>',
  silent: '<path fill="currentColor" stroke-width="1.5" d="M2 9h4l5-5v16l-5-5H2Z"/><path d="m16 9 6 6m0-6-6 6"/>',
  edit: '<path d="M4 15 16 3l5 5L9 20l-6 1ZM13 6l5 5" stroke-width="2"/>'
};

const symbol = (name) => `<svg class="symbol" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="3">${SYMBOLS[name]}</svg>`;

function landscape(scene) {
  return `<img src="assets/lands/${scene}.webp" alt="" />`;
}
