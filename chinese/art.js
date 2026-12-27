'use strict';

// Toolbar icons are local SVG, so the symbols have the same weight on every device.
const ICONS = {
  play: '<path d="M6 4.8q0-3.7 3.3-1.8l13 7.5q2.9 1.6 0 3.3L9.3 21.2Q6 23 6 19.2Z" fill="currentColor"/>',
  sound: '<path d="M3 8h3l4.5-4.1Q13 2 13 5v14q0 3-2.5 1.1L6 16H3q-2 0-2-2v-4q0-2 2-2" fill="currentColor"/><path d="M16 8.5q3.5 3.5 0 7M19 5q7 7 0 14"/>',
  mute: '<path d="M3 8h3l4.5-4.1Q13 2 13 5v14q0 3-2.5 1.1L6 16H3q-2 0-2-2v-4q0-2 2-2" fill="currentColor"/><path d="m16 9 6 6m0-6-6 6"/>',
  settings: '<g fill="currentColor" stroke="none"><path fill-rule="evenodd" d="m10 1 4 0 .8 2.3 1.7.7L19 3l2.6 2.9-1 2.3.7 1.5 2.2 1v3.2l-2.3 1-.7 1.6 1 2.2-2.8 2.7-2.2-1-1.9.7-.8 2.3H10l-.9-2.3-1.7-.7-2.3 1-2.7-2.7 1-2.3-.7-1.6-2.2-1v-3.6l2.3-.9.7-1.5L2.4 5.6 5.2 3l2.3 1 1.6-.7ZM12 8a4 4 0 1 0 0 8 4 4 0 1 0 0-8"/></g>',
  up: '<path d="m5 15 7-7 7 7" stroke-width="4"/>',
  down: '<path d="m5 9 7 7 7-7" stroke-width="4"/>',
  right: '<path d="m9 5 7 7-7 7" stroke-width="4"/>',
  left: '<path d="m15 5-7 7 7 7" stroke-width="4"/>',
  close: '<path d="m6 6 12 12M6 18 18 6" stroke-width="4"/>',
  add: '<path d="M12 4v16M4 12h16" stroke-width="4"/>',
  edit: '<path d="m3 21 5-1L21 7l-4-4L4 16 3 21Zm11-15 4 4"/>',
  check: '<path d="m4 13 5 5L21 6" stroke-width="4"/>',
  home: '<path d="M2 11 12 2l10 9h-3v10h-5v-7h-4v7H5V11Z" fill="currentColor"/>',
  map: '<path d="M2 5 9 2l6 3 7-3v17l-7 3-6-3-7 3Z" fill="#f8c868"/><path d="M9 2v17l6 3V5Z" fill="#ffecb8"/><path d="m5 14 5-5 4 4 5-5" stroke="#b32e1b" stroke-dasharray="1 3"/>',
  lock: '<path d="M6.5 12V8a5.5 5.5 0 0 1 11 0v4" stroke-width="3"/><rect x="3" y="10" width="18" height="13" rx="3" fill="currentColor" stroke="none"/><circle cx="12" cy="16" r="1.8" fill="#fff3c9" stroke="none"/>',
  star: '<path d="m12 1.5 3.5 6.4 7.3 1.3-5.1 5.3.9 7.3-6.6-3.2-6.5 3.2.8-7.3L1.2 9l7.3-1.1Z" fill="#ffcd33" stroke="#a65613" stroke-width="2.4"/><path d="m6 10 4-1 2-3" stroke="#fff6aa" stroke-width="1.2"/>',
  sparkle: '<path d="M12 0C14 8 15 10 24 12 15 14 14 16 12 24 10 16 9 14 0 12 9 10 10 8 12 0Z" fill="#ffdf51" stroke="#fff5ba" stroke-width="1.3"/>',
  again: '<path d="M4 11a8.2 8.2 0 1 1 2 7M4 4v7h7" stroke-width="3"/>'
};
function icon(name) {
  if (!ICONS[name]) return sprite(name);
  return `<svg aria-hidden="true" class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">${ICONS[name]}</svg>`;
}
function spriteCell(group, index, cols, rows = cols) {
  const x = index % cols / (cols - 1) * 100;
  const y = Math.floor(index / cols) / (rows - 1) * 100;
  return `<span aria-hidden="true" class="sprite ${group}" style="background-position:${x}% ${y}%;background-size:${cols * 100}% ${rows * 100}%"></span>`;
}
const face = index => spriteCell('avatar', index, 3);
const sprite = name => spriteCell('objects', ['meet','listen','trace','feed','match','peek','train','book','scroll','games','hat','gift'].indexOf(name), 4, 3);
const glyph = item => `<span class="hanzi" lang="zh-Hans">${item.char}</span>`;
const pinyin = item => `<span class="pinyin" lang="zh-Latn">${item.pinyin}</span>`;
const ink = item => `<svg class="ink" aria-hidden="true" viewBox="0 0 1024 1024"><g transform="translate(0 900) scale(1 -1)" fill="currentColor"><path d="${STROKES[item.char].strokes.join(' ')}"/></g></svg>`;

function burst(element, total = 13) {
  if (calm() || !element || !element.isConnected) return;
  const rect = element.getBoundingClientRect();
  const x = rect.left + rect.width / 2, y = rect.top + rect.height / 2;
  const full = total > 20;
  for (let i = 0; i < total; i++) {
    const part = document.createElement('i');
    const theta = 2 * Math.PI * i / total, r = 64 + Math.random() * 76;
    const color = ['#f54a39', '#ffd74f', '#69ce8b', '#55d3ed', '#ff8fb7', '#ffc34c'][i % 6];
    part.style.cssText = `background:${color};left:${full ? Math.random() * innerWidth : x}px;top:${full ? -20 : y}px`;
    $('#celebration').append(part);
    const dx = Math.cos(theta) * r, dy = full ? innerHeight + 60 : Math.sin(theta) * r;
    const animation = part.animate([
      {transform:'scale(1)'},
      {transform:`translate(${dx}px,${dy}px) rotate(${360 + Math.random() * 180}deg) scale(${full ? 1 : 0})`}
    ], { duration: full ? 1250 + Math.random()*800 : 580, easing: full ? 'ease-in' : 'ease-out' });
    animation.onfinish = () => part.remove();
  }
}
function pop(element, className = 'jump') {
  if (calm()) return;
  element.classList.remove(className);
  void element.offsetWidth;
  element.classList.add(className);
}
// Lin's head tilts toward the brush. The three slots fit the same pose in the closet and on the trail.
const jewelColors = ['#71b649','#ffc32a','#41bfe2','#ff7c95','#a475eb','#ff932e','#f23e33'];
const star = 'M0 -108 32 -37 108 -30 52 24 67 103 0 65 -69 103 -53 24 -110 -30 -32 -37Z';
function petals(fill, center) {
  const leaves = Array.from({length:5}, (_,i) =>
    `<ellipse cy="-56" rx="43" ry="54" transform="rotate(${72*i})" fill="${fill}"/>`
  ).join('');
  return leaves + `<circle r="34" fill="${center}" stroke="none"/>`;
}
function badge(land) {
  return [
    '<path d="M-86 82Q-95-90 98-90Q98 108-86 82Z" fill="#77cb3a"/><path d="M-80 80L55-51M-16 23 33 19M-21 21V-20" fill="none" stroke="#2c8d3d"/>',
    '<circle r="69" fill="#ffd440"/><path d="M0-100v-11M0 100v11M100 0h11M-100 0h-11M70 70l8 8M-70-70l-8-8M70-70l8-8M-70 70l-8 8" stroke="#ef7f0d" stroke-width="21"/>',
    petals('#ffa8d0','#ffcc30'),
    '<path d="M-1-60C-135-106-122 63 2 103C132 32 126-110-1-60Z" fill="#ff838c"/><path d="M0-58Q10-126 73-101Q45-51 0-58Z" fill="#7fbf26"/>',
    '<path fill="#69e1f3" d="M-98-22 0-115 98-22 0 114Z"/><path fill="#ff5b38" d="M0-115V-22H-98ZM0-22V114L98-22Z"/>',
    '<path d="M-72-42Q0-87 72-42L3 108Z" fill="#ff8531"/><path d="M-17-63Q-100-108-40-115L0-79Q38-134 54-100L20-61" fill="#82bd2e"/><path d="M-55-14h29M18 20h23" stroke="#b7521d"/>',
    `<path d="${star}" fill="#fff258"/>`
  ][land];
}
function glasses(land) {
  const col = ['#395462','#1377cb','#009998','#fa517c','#4d3142','#6fbc17','#ffb218'][land];
  const lens = x => `<g transform="translate(${x} 0)">
    ${land === 6 ? `<path d="${star}" transform="scale(1.38)"/>` :
      `<rect x="-119" y="-107" width="238" height="214" rx="${[103,61,33,90,57,39][land]}"/>`}
    <path d="M-73 -31Q-47-76-16-69" fill="none" stroke="white" stroke-opacity=".68" stroke-width="15"/>
  </g>`;
  return `<path d="M-330-46L-262-16M-43-8Q0-38 43-8M258-16L330-46" stroke="${col}" stroke-width="28" fill="none"/>
    <g fill="${land === 4 ? '#2a2344ed' : land === 6 ? '#fff67633' : '#bbfaff20'}" stroke="${col}" stroke-width="23">
    ${lens(-151)}${lens(151)}</g>`;
}
function hat(land) {
  const rim = '<path d="M-310 12Q0 69 310 12" fill="none" stroke="#874314" stroke-width="57"/><path d="M-310 4Q0 62 310 4" fill="none" stroke="#ffcd54" stroke-width="41"/>';
  switch (land) {
    case 0: return '<path d="M-230 13Q-221-203 0-211Q216-203 230 13Z" fill="#f6b448"/><path d="M0-210Q-114-182-107-57M0-210Q114-182 107-57" fill="none" stroke="#cc7f2e"/><path d="M-217-55Q0-14 217-55L221-6Q0 33-221-6Z" fill="#a8531e"/>' + rim;
    case 1: return '<path d="M-227 0Q-264-126-101-111C-103-272 110-241 107-117Q248-132 228 8Q0 100-227 0Z" fill="#fff"/><path d="M-219 31Q0 98 219 31" fill="none" stroke="#78caf2" stroke-width="64"/>';
    case 2: return '<path d="M-190 17 -250-171Q0-65 250-171L190 17Q0 90-190 17Z" fill="#fffbda"/><path d="M-188 1Q0 58 188 1" stroke="#2572ac" fill="none" stroke-width="44"/><circle cy="-47" r="35" fill="#ffd34b"/>';
    case 3: return '<path d="M-300 48Q0-163 300 48" fill="none" stroke="#5d9920" stroke-width="43"/>' + [-2,-1,0,1,2].map(n =>
      `<g transform="translate(${n*139} ${-60+n*n*22}) scale(.81)">${petals(n%2 ? '#ffec74' : '#ff7f9d','#fff2bf')}</g>`).join('');
    case 4: return '<path d="M-170 14 1-258 164 14Q0 87-170 14Z" fill="#a872ee"/><path d="M-118-44 92-81M-60-145 30-162" stroke="#ffe74e" stroke-width="39"/><circle cy="-254" r="51" fill="#ff686a"/>';
    case 5: return '<path d="M-310 10 0-216 310 10Z" fill="#f4b83f"/><path d="M-195 8 0-216 195 8M-60 0 0-216 60 0" fill="none" stroke="#d68a28"/>' + rim;
    case 6: return `<path d="M-203 4 -241-206 -100-100 0-251 100-100 241-206 203 4Q0 94-203 4Z" fill="#ffc624"/>
      <path d="M-200-15Q0 66 200-15" stroke="#ffec74" stroke-width="32" fill="none"/>
      <path d="M-47-77 0-138 47-77 0-26Z" fill="#fa3f36"/>
      <circle cy="-251" r="26" fill="#fff685"/><circle cx="-241" cy="-206" r="25" fill="#fff685"/><circle cx="241" cy="-206" r="25" fill="#fff685"/>`;
  }
}
function accessory(slot, land) {
  return `<g stroke="#8c461c" stroke-width="12" stroke-linejoin="round" stroke-linecap="round">${[badge,glasses,hat][slot](land)}</g>`;
}
function prizeIcon(slot, land) {
  const view = ['-136 -136 272 272','-366 -192 732 384','-356 -333 712 464'][slot];
  return `<svg aria-hidden="true" viewBox="${view}">${accessory(slot,land)}</svg>`;
}
function panda() {
  const transforms = ['translate(572 703) scale(.54)','translate(589 391) rotate(-18)','translate(496 157) rotate(-18) scale(.89)'];
  const wear = SLOTS.map((slot,index) => {
    const land = player().wear[slot];
    return land === undefined ? '' : `<g transform="${transforms[index]}">${accessory(index,land)}</g>`;
  }).join('');
  return `<span class="panda" aria-hidden="true"><img src="assets/lin.webp" alt="">
    ${wear ? `<svg class="accessories" viewBox="0 0 1254 1254">${wear}</svg>` : ''}</span>`;
}
function picture(item) {
  const i = item.index;
  if (i < 8) return spriteCell('nouns',i,4,3);
  if (i < 12) {
    const number = i - 7;
    return `<span class="counting" aria-hidden="true"><b>${number}</b><span>${icon('star').repeat(number)}</span></span>`;
  }
  return i < 16 ? spriteCell('nouns',i-4,4,3) : spriteCell('things',i-16,4,3);
}

function learningCard(item) {
  return `<div class="learning-card">
    <button class="lesson" data-voice="${item.id}" aria-label="Hear ${item.pinyin}, ${item.meaning}">
      <span class="writing">${glyph(item)}${pinyin(item)}</span>
      <span class="drawing">${picture(item)}<b>${item.meaning}</b></span>
      <span class="speaker">${icon('sound')}</span>
    </button>
    <div class="example">
      <span class="hanzi" lang="zh-Hans">${[...item.word].map(c => c === item.char ? `<strong>${c}</strong>` : c).join('')}</span>
      <span class="reading"><span class="pinyin" lang="zh-Latn">${item.reading}</span>${item.example}</span>
      ${findVoice('zh') ? `<button class="word-speaker" data-word="${item.id}" aria-label="Hear the example word">${icon('sound')}</button>` : ''}
    </div>
  </div>`;
}
