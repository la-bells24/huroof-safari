/* All characters and scenery are original drawings made here in SVG. */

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

function egg(item, cracks = 0) {
  const [coat, dark] = COATS[item.index % COATS.length];
  const lines = ['M100 60L88 82L108 96L92 116', 'M92 116L112 130L98 148M56 104L74 114L64 130L80 142', 'M140 92L126 110L142 122L130 146M108 96L126 110M74 114L92 116'];
  return `<svg class="egg" viewBox="0 0 200 224" aria-hidden="true">
    <ellipse cx="100" cy="208" rx="62" ry="10" fill="#2b2d5b" opacity=".15"/>
    <path d="M100 24C150 24 176 88 176 134C176 182 144 208 100 208C56 208 24 182 24 134C24 88 50 24 100 24Z" fill="#fffaf0"/>
    <g fill="${coat}"><circle cx="66" cy="86" r="13"/><circle cx="132" cy="70" r="10"/><circle cx="146" cy="136" r="15"/><circle cx="62" cy="158" r="16"/><circle cx="112" cy="178" r="11"/><circle cx="100" cy="122" r="9"/></g>
    <path d="M150 74Q164 104 164 134" stroke="#fff" stroke-width="9" fill="none" stroke-linecap="round" opacity=".8"/>
    <path d="${lines.slice(0, cracks).join('')}" stroke="${dark}" stroke-width="5" fill="none" stroke-linejoin="round" stroke-linecap="round"/>
  </svg>`;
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

function camel(extra = '', wear = save.wear) {
  const put = (slot) => (wear[slot] ? prizeArt(wear[slot]) : '');
  const eye = (x) => `<g class="blink" style="transform-origin:${x}px 82px"><circle cx="${x}" cy="82" r="17" fill="#fff"/><circle cx="${x - 3}" cy="84" r="10" fill="#2b2d5b"/><circle cx="${x}" cy="79" r="4" fill="#fff"/></g>`;
  return `<svg class="camel ${extra}" viewBox="0 -34 320 354" aria-hidden="true">
    <ellipse cx="190" cy="306" rx="104" ry="11" fill="#2b2d5b" opacity=".14"/>
    <path class="tail" d="M276 186Q304 196 298 232" stroke="#d99a4e" stroke-width="9" fill="none" stroke-linecap="round"/><circle class="tail" cx="298" cy="238" r="10" fill="#8a5a2c"/>
    <g stroke="#d08f43" stroke-width="24" stroke-linecap="round"><path d="M176 226V288M260 222V288"/></g>
    <g class="camel-bob">
      <path d="M152 184C158 92 172 82 207 82C242 82 256 92 264 184Z" fill="#eeb567"/>
      <path d="M142 222C100 214 108 170 116 126" stroke="#eeb567" stroke-width="50" stroke-linecap="round" fill="none"/>
      <ellipse cx="208" cy="196" rx="79" ry="51" fill="#eeb567"/>
    </g>
    <g stroke="#eeb567" stroke-width="26" stroke-linecap="round"><path d="M154 230V290M238 228V290"/></g>
    <g stroke="#8a5a2c" stroke-width="26" stroke-linecap="round"><path d="M154 292V293M238 292V293"/></g>
    <g class="camel-bob">
      ${put('back')}${put('neck')}
      <g class="camel-head">
        <path d="M146 62Q170 40 172 62Q170 84 150 84Z" fill="#d99a4e"/><path d="M64 58Q46 36 42 58Q46 78 62 76Z" fill="#d99a4e"/>
        <ellipse cx="106" cy="90" rx="54" ry="47" fill="#f3c27a"/>
        ${wear.hat ? '' : '<path d="M88 48Q82 22 100 20Q100 30 108 32Q112 14 130 22Q124 36 128 50Q108 38 88 48Z" fill="#8a5a2c"/>'}
        <ellipse cx="78" cy="122" rx="47" ry="31" fill="#fde2b4"/>
        <ellipse cx="60" cy="111" rx="5" ry="6" fill="#8a5a2c"/><ellipse cx="88" cy="110" rx="5" ry="6" fill="#8a5a2c"/>
        <path class="mouth-smile" d="M54 129Q74 146 98 130" stroke="#8a5a2c" stroke-width="6" fill="none" stroke-linecap="round"/>
        <g class="mouth-open"><ellipse cx="75" cy="134" rx="25" ry="17" fill="#7a2e35"/><ellipse cx="75" cy="143" rx="15" ry="7" fill="#ff8b8b"/></g>
        <circle cx="136" cy="112" r="10" fill="#ff9d7a" opacity=".6"/>
        ${eye(84)}${eye(126)}
        ${put('glasses')}${put('hat')}
      </g>
    </g>
  </svg>`;
}

/* ---------- Scenery ---------- */

const palm = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-8 0Q-2 -70 10 -128L24 -126Q12 -66 14 0Z" fill="#b07a42"/><g fill="#3fa968"><path d="M16 -128Q-30 -168 -66 -118Q-28 -138 16 -122Z"/><path d="M16 -128Q62 -168 98 -118Q60 -138 16 -122Z"/><path d="M16 -130Q-8 -190 -52 -178Q-12 -168 12 -124Z"/><path d="M16 -130Q40 -190 84 -178Q44 -168 20 -124Z"/></g><g fill="#c9652f"><circle cx="8" cy="-118" r="8"/><circle cx="22" cy="-114" r="8"/></g></g>`;
const cactus = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})" stroke="#4aa869" stroke-width="26" stroke-linecap="round" fill="none"><path d="M0 -4V-92M0 -34H-34V-62M0 -48H34V-78"/><circle cx="0" cy="-106" r="6" fill="#ff7fa8" stroke="#ff7fa8" stroke-width="8"/></g>`;
const cloud = (x, y, s = 1, fill = '#fff') => `<g class="drift" fill="${fill}" opacity=".85"><g transform="translate(${x} ${y}) scale(${s})"><circle cx="-34" cy="0" r="24"/><circle cx="0" cy="-14" r="34"/><circle cx="38" cy="0" r="26"/><rect x="-56" y="0" width="118" height="26" rx="13"/></g></g>`;
const flower = (x, y, c) => `<g><path d="M${x} ${y}v22" stroke="#4d9a3f" stroke-width="5"/><g fill="${c}"><circle cx="${x - 8}" cy="${y}" r="8"/><circle cx="${x + 8}" cy="${y}" r="8"/><circle cx="${x}" cy="${y - 8}" r="8"/><circle cx="${x}" cy="${y + 8}" r="8"/></g><circle cx="${x}" cy="${y}" r="6" fill="#fff6c9"/></g>`;
const tent = (x, y, s, a, b) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 -120L96 0H-96Z" fill="${a}"/><path d="M0 -120L40 0H-40Z" fill="${b}"/><path d="M0 -84L20 0H-20Z" fill="#ffe89a"/><path d="M0 -120V-146L30 -136L0 -126" fill="#ff6b5e" stroke="#7a5a3a" stroke-width="3"/></g>`;
const stall = (x, y, s, c) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-70" y="-70" width="140" height="70" fill="#a9643f"/><rect x="-70" y="-34" width="140" height="34" fill="#c98255"/><path d="M-82 -112H82L92 -70H-92Z" fill="#fff"/>${[-82, -27, 28].map((sx) => `<path d="M${sx} -112h27l2 42h-32Z" fill="${c}"/>`).join('')}<g><circle cx="-40" cy="-40" r="12" fill="#ff7f4a"/><circle cx="-16" cy="-40" r="12" fill="#ffb03d"/><circle cx="12" cy="-40" r="12" fill="#8ccf4d"/><circle cx="38" cy="-40" r="12" fill="#e0465a"/></g></g>`;
const sun = (x, y) => `<circle cx="${x}" cy="${y}" r="80" fill="#fff" opacity=".35"/><circle cx="${x}" cy="${y}" r="52" fill="#ffd84f"/>`;

const DECOR = [
  { back: () => sun(180, 190) + cloud(620, 170) + cloud(390, 110, .7), front: () => palm(840, 420, 1.15) + palm(60, 420, .95) + palm(705, 380, .7) + '<ellipse cx="455" cy="425" rx="128" ry="24" fill="#5ec6e0"/><ellipse cx="440" cy="419" rx="76" ry="8" fill="#a8e6f2"/>' + cactus(810, 745, .7) + palm(240, 780, .7) },
  { back: () => sun(640, 180) + cloud(260, 160, .9, '#fff7e4'), front: () => cactus(760, 420, 1.05) + cactus(330, 415, .75) + tent(520, 408, .85, '#ff8f70', '#fff1d6') + cactus(60, 745, .95) + cactus(560, 760, .6) },
  { back: () => sun(740, 170) + cloud(500, 150) + cloud(180, 190, .8), front: () => '<g transform="translate(150 405)"><rect x="-70" y="-90" width="140" height="90" fill="#e2574c"/><path d="M-86 -86L0 -156L86 -86Z" fill="#8f3a35"/><path d="M-26 0V-54H26V0M-26 -54L26 0M26 -54L-26 0" stroke="#fff" stroke-width="6" fill="none"/></g>' + [[330, 398, '#ff8fbd'], [390, 406, '#ffd84f'], [660, 400, '#ff7f6e'], [830, 410, '#9a7cf0'], [170, 720, '#ffd84f'], [610, 735, '#ff8fbd'], [790, 700, '#fff'], [340, 750, '#ff7f6e']].map((f) => flower(...f)).join('') + '<g stroke="#fff" stroke-width="9" stroke-linecap="round"><path d="M480 366v54M520 366v54M560 366v54M600 366v54M466 382h150M466 404h150"/></g>' },
  { back: (id) => sun(260, 170) + cloud(640, 140) + `<linearGradient id="sea-${id}"><stop stop-color="#58c3dd" stop-opacity="0"/><stop offset=".2" stop-color="#58c3dd"/><stop offset=".8" stop-color="#58c3dd"/><stop offset="1" stop-color="#58c3dd" stop-opacity="0"/></linearGradient><path d="M0 330H880V430H0Z" fill="url(#sea-${id})"/>` + '<path d="M165 356q28 -16 55 0t55 0t55 0t55 0t55 0t55 0t55 0t55 0t55 0t55 0" stroke="#fff" stroke-width="6" fill="none" opacity=".6"/><g transform="translate(560 336)"><path d="M-60 0H60L40 28H-40Z" fill="#e2574c"/><path d="M0 -4V-96L56 -12Z" fill="#fff"/><path d="M-6 -4V-76L-44 -12Z" fill="#ffd84f"/></g>', front: () => '<g transform="translate(120 455)"><path d="M0 0V-110" stroke="#fff" stroke-width="8"/><path d="M-90 -96Q0 -190 90 -96Z" fill="#ff7f6e"/><path d="M-32 -96Q0 -180 32 -96Z" fill="#fff"/></g>' + palm(765, 440, .95) + `<path d="${starPath(700, 715, 26)}" fill="#ff9d5c"/><path d="${starPath(200, 735, 20)}" fill="#ff8fbd"/>` + '<g fill="#fff" stroke="#f0a9b5" stroke-width="5"><path d="M480 750q-30 -46 0 -50q34 4 0 50Z"/><path d="M50 700q-24 -36 0 -40q28 4 0 40Z"/></g>' },
  { back: () => '<circle cx="220" cy="180" r="66" fill="#ffefb0"/><circle cx="250" cy="162" r="56" fill="#3d3f86"/>' + [[90, 90], [360, 110], [440, 210], [540, 90], [620, 190], [720, 110], [810, 220], [330, 260]].map(([x, y], i) => `<path class="twinkle" style="animation-delay:${-i * .4}s" d="${starPath(x, y, i % 2 ? 9 : 14)}" fill="#ffe89a"/>`).join(''), front: () => tent(690, 415, 1.05, '#d8637f', '#f3b4a0') + tent(120, 405, .8, '#3f9d9b', '#a9ddd0') + palm(420, 410, .75) + cactus(810, 745, .7) + '<g transform="translate(390 748)"><path d="M-30 0L30 -14M-30 -14L30 0" stroke="#7a4a2c" stroke-width="11" stroke-linecap="round"/><path class="flame" d="M0 -14Q-34 -34 -8 -78Q-4 -58 8 -62Q34 -34 0 -14Z" fill="#ffb03d"/></g>' },
  { back: () => sun(690, 160) + cloud(330, 130, .8, '#fff3ec') + '<g fill="#f7bda6"><path d="M40 420V250H180V420ZM230 420V210H330V420ZM560 420V240H660V420ZM700 420V280H860V420Z"/><path d="M230 210Q280 120 330 210Z"/><path d="M560 240Q610 160 660 240Z"/></g><g fill="#c96f56"><path d="M90 420V340Q110 304 130 340V420ZM260 300V262Q280 230 300 262V300ZM590 320V284Q610 252 630 284V320Z"/></g>', front: () => stall(150, 418, .95, '#e2574c') + stall(450, 412, .9, '#35a99c') + stall(750, 418, .95, '#9a7cf0') + '<g stroke="#8a4b38" stroke-width="3" fill="none"><path d="M0 230Q220 310 440 230T880 230"/></g>' + [60, 200, 330, 500, 640, 790].map((x, i) => `<circle cx="${x}" cy="${x < 440 ? 262 : 214}" r="13" fill="${RAINBOW[i]}"/>`).join('') },
  { back: () => RAINBOW.map((c, i) => `<path d="M${90 + i * 20} 430A${350 - i * 20} ${330 - i * 20} 0 0 1 ${790 - i * 20} 430" stroke="${c}" stroke-width="21" fill="none" opacity=".75"/>`).join('') + cloud(110, 200, .8) + cloud(790, 190, .8), front: () => '<g transform="translate(440 418)"><rect x="-130" y="-120" width="260" height="120" fill="#fff6e6"/><path d="M-70 -120Q-84 -200 0 -246Q84 -200 70 -120Z" fill="#ffcc4d"/><path d="M0 -246V-276" stroke="#e39e12" stroke-width="7"/><rect x="-172" y="-170" width="52" height="170" fill="#fff6e6"/><rect x="120" y="-170" width="52" height="170" fill="#fff6e6"/><path d="M-182 -170Q-146 -236 -110 -170ZM110 -170Q146 -236 182 -170Z" fill="#35bfb0"/><path d="M-34 0V-58Q0 -104 34 -58V0Z" fill="#9a7cf0"/><g fill="#5cb8f5"><path d="M-100 -40V-72Q-84 -94 -68 -72V-40ZM68 -40V-72Q84 -94 100 -72V-40Z"/></g></g>' + palm(130, 418, .85) + palm(770, 418, .85) + flower(90, 730, '#ff8fbd') + flower(560, 742, '#ffd84f') + flower(800, 722, '#ff7f6e') }
];

// One land is 880 x 800. On the map the colours melt into the next land, which lies to the left.
function scenery(land, onMap = false) {
  clipCount += 1; // Two copies of a land can be on the page, so their colour ids must differ.
  const id = `land-${clipCount}`;
  const now = LANDS[land];
  const next = onMap ? LANDS[land + 1] || now : now;
  const blend = (key) => `<linearGradient id="${key}-${id}" x1="0" x2="1"><stop offset="0" stop-color="${next[key]}"/><stop offset=".34" stop-color="${now[key]}"/></linearGradient>`;
  const paint = (key) => `url(#${key}-${id})`;
  return `<svg class="scenery" viewBox="0 0 880 800" preserveAspectRatio="${onMap ? 'none' : 'xMidYMax slice'}" aria-hidden="true">
    <defs>${blend('sky')}${blend('hill')}${blend('ground')}${blend('path')}</defs>
    <rect width="881" height="800" fill="${paint('sky')}"/>
    ${DECOR[land].back(id)}
    <path d="M0 380Q150 290 330 366T640 350T881 380V800H0Z" fill="${paint('hill')}"/>
    <path d="M0 430Q220 380 440 420T881 430V800H0Z" fill="${paint('ground')}"/>
    ${DECOR[land].front()}
    ${onMap ? `<path d="${TRAIL}" stroke="${paint('path')}" stroke-width="42" fill="none"/><path d="${TRAIL}" stroke="#2b2d5b" stroke-opacity=".16" stroke-width="6" stroke-dasharray="2 22" stroke-linecap="round" fill="none"/>` : ''}
  </svg>`;
}

// The journey runs right to left, the way Arabic is read.
const TRAIL = 'M881 545C850 545 830 490 780 490C700 490 700 615 612 615C520 615 530 485 440 485C350 485 360 615 268 615C180 615 190 510 105 510C50 510 40 545 0 545';
const STOP_SPOTS = [[780, 490], [612, 615], [440, 485], [268, 615], [105, 510]];
