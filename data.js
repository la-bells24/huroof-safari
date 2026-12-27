// Letter and word recordings use the matching letter ID in audio/letters and audio/words.
const LETTERS = [
  ['alif', 'ا', 'Alif', 'أسد', 'lion'],
  ['baa', 'ب', 'Baa', 'بطة', 'duck'],
  ['taa', 'ت', 'Taa', 'تفاح', 'apples'],
  ['thaa', 'ث', 'Thaa', 'ثعبان', 'snake'],
  ['jeem', 'ج', 'Jeem', 'جمل', 'camel'],
  ['hhaa', 'ح', 'Ḥaa', 'حوت', 'whale'],
  ['khaa', 'خ', 'Khaa', 'خبز', 'bread'],
  ['daal', 'د', 'Daal', 'ديك', 'rooster'],
  ['dhaal', 'ذ', 'Dhaal', 'ذرة', 'corn'],
  ['raa', 'ر', 'Raa', 'ريشة', 'feather'],
  ['zaay', 'ز', 'Zaay', 'زرافة', 'giraffe'],
  ['seen', 'س', 'Seen', 'سمكة', 'fish'],
  ['sheen', 'ش', 'Sheen', 'شمس', 'sun'],
  ['saad', 'ص', 'Ṣaad', 'صقر', 'falcon'],
  ['daad', 'ض', 'Ḍaad', 'ضفدع', 'frog'],
  ['ttaa', 'ط', 'Ṭaa', 'طاووس', 'peacock'],
  ['zhaa', 'ظ', 'Ẓaa', 'ظل', 'shadow'],
  ['ayn', 'ع', 'Ayn', 'عنب', 'grapes'],
  ['ghayn', 'غ', 'Ghayn', 'غزال', 'gazelle'],
  ['faa', 'ف', 'Faa', 'فراشة', 'butterfly'],
  ['qaaf', 'ق', 'Qaaf', 'قمر', 'moon'],
  ['kaaf', 'ك', 'Kaaf', 'كتاب', 'book'],
  ['laam', 'ل', 'Laam', 'ليمون', 'lemon'],
  ['meem', 'م', 'Meem', 'موزة', 'banana'],
  ['noon', 'ن', 'Noon', 'نمر', 'tiger'],
  ['haa', 'ه', 'Haa', 'هاتف', 'phone'],
  ['waaw', 'و', 'Waaw', 'وردة', 'rose'],
  ['yaa', 'ي', 'Yaa', 'ياسمين', 'jasmine']
].map(([id, letter, name, word, english], index) => ({ id, letter, name, word, english, index }));

const letterById = (id) => LETTERS.find((item) => item.id === id);

// Letters that sound alike to beginners. They are only offered together once a child is doing well.
const SOUND_ALIKES = [
  ['taa', 'ttaa'], ['haa', 'hhaa', 'khaa'], ['seen', 'saad', 'thaa'],
  ['daal', 'daad'], ['dhaal', 'zhaa', 'zaay'], ['qaaf', 'kaaf']
];

// Index of each painting in the four-by-four inventory sheet.
const ICONS = ['hatch', 'pop', 'trace', 'feed', 'memory', 'peek', 'caravan', 'echo',
  'dots', 'build', 'book', 'games', 'hat', 'map', 'gift', 'star'];
const GAMES = {
  hatch: { title: 'Egg surprise', action: 'Wake the letters' },
  pop: { title: 'Bubble pop', action: 'Pop the bubbles' },
  trace: { title: 'Sand painting', action: 'Paint the letters' },
  feed: { title: 'Feed Jamool', action: 'Feed Jamool' },
  memory: { title: 'Find the pairs', action: 'Match the pairs' },
  peek: { title: 'Peekaboo pots', action: 'Find the letters' },
  caravan: { title: 'Letter train', action: 'Fix the train' },
  echo: { title: 'Kite echo', action: 'Follow the kites' },
  dots: { title: 'Dot shop', action: 'Fix the dots' },
  build: { title: 'Word maker', action: 'Build the words' }
};

// The first five indices in each land keep the original save and prize IDs.
const LANDS = [
  ['Green Oasis', 'oasis', 'red', '#f44843', ['hatch', 'pop', 'trace', 'feed', 'memory', 'echo']],
  ['Sunny Dunes', 'dunes', 'orange', '#ff8317', ['hatch', 'peek', 'trace', 'caravan', 'pop', 'dots']],
  ['Happy Farm', 'farm', 'yellow', '#ffce27', ['hatch', 'feed', 'trace', 'memory', 'peek', 'build']],
  ['Shell Beach', 'beach', 'green', '#74c837', ['hatch', 'pop', 'trace', 'caravan', 'feed', 'echo']],
  ['Starry Night', 'night', 'blue', '#10b7e8', ['hatch', 'memory', 'trace', 'peek', 'caravan', 'dots']],
  ['Busy Market', 'market', 'indigo', '#5359d8', ['hatch', 'feed', 'trace', 'pop', 'memory', 'build']],
  ['Rainbow Palace', 'palace', 'violet', '#ae47dc', ['hatch', 'peek', 'trace', 'feed', 'caravan', 'build']]
].map(([name, scene, ribbon, color, stops]) => ({ name, scene, ribbon, color, stops }));
const LETTERS_PER_LAND = 4;
const landLetters = (land) => LETTERS.slice(land * LETTERS_PER_LAND, (land + 1) * LETTERS_PER_LAND);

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

const stopKey = (land, stop) => [land, stop].join('-');
function blankSave() {
  return { done: {}, wear: {}, skill: {}, allOpen: false, chapters: {}, endings: {}, bookmark: 0, version: 2 };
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
    if (Number.isInteger(raw.bookmark) && raw.bookmark > 0) save.bookmark = raw.bookmark;
    // Existing players keep every unlocked land and prize. Treat an old five-stop
    // finish as a completed chapter. The new sixth games can still be replayed.
    LANDS.forEach((land, l) => {
      const legacy = raw.version !== 2 && land.stops.slice(0, 5).every((_, s) => save.done[stopKey(l, s)]);
      if (legacy) save.done[stopKey(l, 5)] = true;
      if (raw.version === 2 && raw.chapters?.[l] === true) save.chapters[l] = true;
      if (raw.endings?.[l] === true || legacy) save.endings[l] = true;
    });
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
const landOpen = (land) => save.allOpen || land === 0 || landDone(land - 1) || LANDS[land].stops.some((_, s) => isDone(land, s));
const stopOpen = (land, stop) => landOpen(land) && (save.allOpen || stop === 0 || isDone(land, stop) || isDone(land, stop - 1));
const ribbonCount = () => LANDS.filter((_, l) => landDone(l)).length;
const pendingEnding = (except = -1) => LANDS.findIndex((_, l) => l !== except && landDone(l) && !save.endings[l]);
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
