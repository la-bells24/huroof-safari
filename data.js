// Letter and word recordings use the matching letter ID in audio/letters and audio/words.
const LETTERS = [
  ['alif', 'ا', 'Alif', 'أسد', 'lion', '🦁'],
  ['baa', 'ب', 'Baa', 'بطة', 'duck', '🦆'],
  ['taa', 'ت', 'Taa', 'تفاح', 'apples', '🍎'],
  ['thaa', 'ث', 'Thaa', 'ثعبان', 'snake', '🐍'],
  ['jeem', 'ج', 'Jeem', 'جمل', 'camel', '🐪'],
  ['hhaa', 'ح', 'Ḥaa', 'حوت', 'whale', '🐳'],
  ['khaa', 'خ', 'Khaa', 'خبز', 'bread', '🍞'],
  ['daal', 'د', 'Daal', 'ديك', 'rooster', '🐓'],
  ['dhaal', 'ذ', 'Dhaal', 'ذرة', 'corn', '🌽'],
  ['raa', 'ر', 'Raa', 'ريشة', 'feather', '🪶'],
  ['zaay', 'ز', 'Zaay', 'زرافة', 'giraffe', '🦒'],
  ['seen', 'س', 'Seen', 'سمكة', 'fish', '🐟'],
  ['sheen', 'ش', 'Sheen', 'شمس', 'sun', '☀️'],
  ['saad', 'ص', 'Ṣaad', 'صقر', 'falcon', '🦅'],
  ['daad', 'ض', 'Ḍaad', 'ضفدع', 'frog', '🐸'],
  ['ttaa', 'ط', 'Ṭaa', 'طاووس', 'peacock', '🦚'],
  ['zhaa', 'ظ', 'Ẓaa', 'ظل', 'shadow', '👤'],
  ['ayn', 'ع', 'Ayn', 'عنب', 'grapes', '🍇'],
  ['ghayn', 'غ', 'Ghayn', 'غزال', 'gazelle', '🦌'],
  ['faa', 'ف', 'Faa', 'فراشة', 'butterfly', '🦋'],
  ['qaaf', 'ق', 'Qaaf', 'قمر', 'moon', '🌙'],
  ['kaaf', 'ك', 'Kaaf', 'كتاب', 'book', '📘'],
  ['laam', 'ل', 'Laam', 'ليمون', 'lemon', '🍋'],
  ['meem', 'م', 'Meem', 'موزة', 'banana', '🍌'],
  ['noon', 'ن', 'Noon', 'نمر', 'tiger', '🐯'],
  ['haa', 'ه', 'Haa', 'هاتف', 'phone', '📱'],
  ['waaw', 'و', 'Waaw', 'وردة', 'rose', '🌹'],
  ['yaa', 'ي', 'Yaa', 'ياسمين', 'jasmine', '🌼']
].map(([id, letter, name, word, english, emoji], index) => ({ id, letter, name, word, english, emoji, index }));

const letterById = (id) => LETTERS.find((item) => item.id === id);

// Letters that sound alike to beginners. They are only offered together once a child is doing well.
const SOUND_ALIKES = [
  ['taa', 'ttaa'], ['haa', 'hhaa', 'khaa'], ['seen', 'saad', 'thaa'],
  ['daal', 'daad'], ['dhaal', 'zhaa', 'zaay'], ['qaaf', 'kaaf']
];

const GAMES = {
  hatch: { icon: '🥚', title: 'Egg surprise' },
  pop: { icon: '🫧', title: 'Bubble pop' },
  trace: { icon: '🖍️', title: 'Sand painting' },
  feed: { icon: '🍪', title: 'Feed Jamool' },
  memory: { icon: '🃏', title: 'Find the pairs' },
  peek: { icon: '🏺', title: 'Peekaboo pots' },
  caravan: { icon: '🚂', title: 'Letter train' },
  kite: { icon: '🪁', title: 'Kite chase' }
};

// Seven lands with four letters each. Every land has five short stops.
const LANDS = [
  { name: 'Green Oasis', sky: '#b9ecf2', hill: '#9bd8b0', ground: '#f5d592', path: '#fff1cc', stops: ['hatch', 'pop', 'trace', 'feed', 'memory'] },
  { name: 'Sunny Dunes', sky: '#ffe3b3', hill: '#f7c877', ground: '#f0b05f', path: '#ffe9c0', stops: ['hatch', 'peek', 'trace', 'caravan', 'pop'] },
  { name: 'Happy Farm', sky: '#c4ecf7', hill: '#b5e08a', ground: '#8fcf6b', path: '#f8edc2', stops: ['hatch', 'feed', 'trace', 'memory', 'peek'] },
  { name: 'Shell Beach', sky: '#a6e0fb', hill: '#58c3dd', ground: '#fbe0a0', path: '#fff6dd', stops: ['hatch', 'pop', 'trace', 'caravan', 'feed'] },
  { name: 'Starry Night', sky: '#3d3f86', hill: '#5f55a6', ground: '#8069bd', path: '#cbbcf2', stops: ['hatch', 'memory', 'trace', 'peek', 'caravan'] },
  { name: 'Busy Market', sky: '#ffd3c4', hill: '#f3a68c', ground: '#e98f72', path: '#ffe3d2', stops: ['hatch', 'feed', 'trace', 'pop', 'memory'] },
  { name: 'Rainbow Palace', sky: '#dccfff', hill: '#b7a3ee', ground: '#8ed3bf', path: '#f3fff9', stops: ['hatch', 'peek', 'trace', 'feed', 'caravan'] }
];
const LETTERS_PER_LAND = 4;
const landLetters = (land) => LETTERS.slice(land * LETTERS_PER_LAND, (land + 1) * LETTERS_PER_LAND);

// The journey is also a read-aloud story. Each land adds one small chapter and one clear reason to keep searching.
const STORY_CHAPTERS = [
  { title: 'The wind at Green Oasis', body: 'Jamool was carrying the letters home when a warm wind lifted them from his satchel. Alif, Baa, Taa and Thaa tumbled into the oasis and hid among the palms.', mission: 'Find the first four friends and learn the sounds they make.' },
  { title: 'A trail across Sunny Dunes', body: 'The first friends drew a trail in the sand. It led over the bright dunes, where four more letters were waiting beside a little explorer tent.', mission: 'Follow the trail and bring the next four letters back to the caravan.' },
  { title: 'The secret at Happy Farm', body: 'A friendly rooster heard the missing letters calling from the farm. The gate was stuck, so Jamool needs your sharp eyes and kind listening to open it.', mission: 'Help the farm friends call out their letters.' },
  { title: 'Message in a Shell Beach', body: 'A shell carried a tiny message from the sea. It said the letters were playing hide-and-seek along the shore, where waves make a new path every minute.', mission: 'Search the beach, match the clues and rescue the shore letters.' },
  { title: 'The lanterns of Starry Night', body: 'Night fell softly over the safari. The stars could only light the way when the letters were placed in the right order, so Jamool looked up and waited for your help.', mission: 'Light the lanterns and guide the letter train through the night.' },
  { title: 'A mix-up at Busy Market', body: 'At the market, every stall had a different sound. The letters had been mixed into baskets of treats, and only a careful listener could tell each friend where it belonged.', mission: 'Sort the market sounds and make room in Jamool’s satchel.' },
  { title: 'Home at Rainbow Palace', body: 'At last, a rainbow appeared above the palace. The lost letters gathered for a grand hello, but the final gate would open only when every friend was remembered.', mission: 'Welcome the last friends and celebrate the complete alphabet.' }
];

// Dress-up prizes. Which prize each stop gives is fixed: no luck, no shop, nothing to buy.
const PRIZES = {
  '0-1': 'glasses-round', '0-3': 'neck-bow', '0-4': 'hat-party',
  '1-1': 'glasses-sun', '1-3': 'back-stripes', '1-4': 'hat-explorer',
  '2-1': 'neck-scarf', '2-3': 'glasses-heart', '2-4': 'hat-flowers',
  '3-1': 'neck-beads', '3-3': 'back-waves', '3-4': 'hat-pirate',
  '4-1': 'glasses-star', '4-3': 'back-stars', '4-4': 'hat-wizard',
  '5-1': 'neck-bandana', '5-3': 'glasses-rainbow', '5-4': 'hat-fez',
  '6-1': 'neck-medal', '6-3': 'back-rainbow', '6-4': 'hat-crown'
};

/* ---------- Players ---------- */

// Everything stays in this browser. Each player has their own saved progress.
const PLAYERS_KEY = 'huroof-adventure-players';
const MAX_PLAYERS = 6;
const NAME_LENGTH = 14;
const FACES = {
  '🦁': 'Lion', '🐰': 'Bunny', '🐼': 'Panda', '🦊': 'Fox', '🐱': 'Cat', '🦄': 'Unicorn',
  '🐸': 'Frog', '🐯': 'Tiger', '🦋': 'Butterfly', '🐳': 'Whale', '🦒': 'Giraffe', '🐙': 'Octopus'
};

function loadPlayers() {
  const players = [];
  let current = 0;
  try {
    const raw = JSON.parse(localStorage.getItem(PLAYERS_KEY)) || {};
    (Array.isArray(raw.list) ? raw.list : []).slice(0, MAX_PLAYERS).forEach((one) => {
      if (!Number.isInteger(one?.id) || one.id < 1 || players.some(({ id }) => id === one.id)) return;
      players.push({ id: one.id, name: String(one.name || '').slice(0, NAME_LENGTH), face: Object.hasOwn(FACES, one.face) ? one.face : '🦁' });
    });
    current = raw.current;
  } catch { /* First visit, or a private window. */ }
  if (!players.length) players.push({ id: 1, name: '', face: '🦁' });
  return { list: players, current: players.some(({ id }) => id === current) ? current : players[0].id };
}

const players = loadPlayers();
const storePlayers = () => { try { localStorage.setItem(PLAYERS_KEY, JSON.stringify(players)); } catch { /* Private window. */ } };
const currentPlayer = () => players.list.find(({ id }) => id === players.current);
const playerName = (player) => player.name || FACES[player.face]; // Children who cannot type yet are named after their picture.

/* ---------- Saved progress ---------- */

// The first player keeps the key used before there were players, so earlier progress is still theirs.
const saveKey = (id) => (id === 1 ? 'huroof-adventure' : `huroof-adventure-${id}`);
const unsaved = new Map(); // Keeps players apart in a private window, where nothing can be stored.

function blankSave() {
  return { done: {}, wear: {}, skill: {}, allOpen: false, story: false, chapters: {} };
}

function loadSave(id = players.current) {
  const save = blankSave();
  try {
    const raw = unsaved.get(id) || JSON.parse(localStorage.getItem(saveKey(id))) || {};
    LANDS.forEach((land, l) => land.stops.forEach((_, s) => { if (raw.done?.[`${l}-${s}`]) save.done[`${l}-${s}`] = true; }));
    LETTERS.forEach(({ id }) => { if (Number.isFinite(raw.skill?.[id])) save.skill[id] = Math.max(0, Math.min(5, raw.skill[id])); });
    Object.entries(PRIZES).forEach(([stop, id]) => {
      const slot = id.split('-')[0];
      if (save.done[stop] && raw.wear?.[slot] === id) save.wear[slot] = id;
    });
    save.allOpen = raw.allOpen === true;
    save.story = raw.story === true;
    if (raw.chapters && typeof raw.chapters === 'object') {
      Object.keys(raw.chapters).forEach((land) => { if (STORY_CHAPTERS[land] && raw.chapters[land] === true) save.chapters[land] = true; });
    }
  } catch { /* First visit, or a private window. */ }
  return save;
}

let save = loadSave();
const storeSave = () => {
  try {
    localStorage.setItem(saveKey(players.current), JSON.stringify(save));
    unsaved.delete(players.current);
  } catch { unsaved.set(players.current, save); }
};

function switchPlayer(id) {
  players.current = id;
  storePlayers();
  save = loadSave();
}

function addPlayer(name, face) {
  const id = Math.max(...players.list.map((player) => player.id)) + 1;
  players.list.push({ id, name, face });
  storePlayers();
}

function removePlayer(id) {
  players.list = players.list.filter((player) => player.id !== id);
  unsaved.delete(id);
  try { localStorage.removeItem(saveKey(id)); } catch { /* Private window. */ }
  switchPlayer(players.list[0].id);
}

const isDone = (land, stop) => Boolean(save.done[`${land}-${stop}`]);
const landDone = (land) => LANDS[land].stops.every((_, stop) => isDone(land, stop));
const landOpen = (land) => save.allOpen || land === 0 || landDone(land - 1);
const stopOpen = (land, stop) => landOpen(land) && (save.allOpen || stop === 0 || isDone(land, stop - 1));
const isMet = (item) => isDone(Math.floor(item.index / LETTERS_PER_LAND), 0);
const metLetters = () => LETTERS.filter(isMet);
const ownedPrizes = () => Object.entries(PRIZES).filter(([stop]) => save.done[stop]).map(([, id]) => id);

// The next thing to play, or null when the whole journey is finished.
function nextStop() {
  for (let land = 0; land < LANDS.length; land += 1) {
    const stop = LANDS[land].stops.findIndex((_, s) => !isDone(land, s));
    if (stop >= 0) return { land, stop };
  }
  return null;
}

// 0 = new, 5 = knows it well. Weak letters come back more often.
const skillOf = (item) => save.skill[item.id] || 0;
function recordAnswer(item, firstTry) {
  save.skill[item.id] = Math.max(0, Math.min(5, skillOf(item) + (firstTry ? 1 : -1)));
  storeSave();
}

/* ---------- Small helpers ---------- */

const $ = (selector, root = document) => root.querySelector(selector);
const pickOne = (list) => list[Math.floor(Math.random() * list.length)];
const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const pause = (ms) => new Promise((resolve) => { window.setTimeout(resolve, ms); });

function shuffle(list) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function make(html) {
  const holder = document.createElement('template');
  holder.innerHTML = html.trim();
  return holder.content.firstElementChild;
}
