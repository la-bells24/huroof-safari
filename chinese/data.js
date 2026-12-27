'use strict';

// ID, written form, pronunciation, meaning, and a short example in context.
// Each ID also names the matching Mandarin recording. Tone marks distinguish rain and fish.
const HANZI = [
  ['shan', '山', 'shān', 'mountain', '高山', 'gāoshān', 'tall mountain'],
  ['shui', '水', 'shuǐ', 'water', '喝水', 'hē shuǐ', 'drink water'],
  ['mu', '木', 'mù', 'wood', '木头', 'mùtou', 'wood'],
  ['hua', '花', 'huā', 'flower', '红花', 'hóng huā', 'red flower'],

  ['ri', '日', 'rì', 'sun', '日出', 'rìchū', 'sunrise'],
  ['yue', '月', 'yuè', 'moon', '月亮', 'yuèliang', 'the moon'],
  ['yun', '云', 'yún', 'cloud', '白云', 'báiyún', 'white cloud'],
  ['yu3', '雨', 'yǔ', 'rain', '下雨', 'xià yǔ', 'to rain'],

  ['yi', '一', 'yī', 'one', '一月', 'yīyuè', 'January'],
  ['er', '二', 'èr', 'two', '二月', 'èryuè', 'February'],
  ['san', '三', 'sān', 'three', '三月', 'sānyuè', 'March'],
  ['si', '四', 'sì', 'four', '四月', 'sìyuè', 'April'],

  ['ren', '人', 'rén', 'person', '大人', 'dàren', 'grown-up'],
  ['kou', '口', 'kǒu', 'mouth', '门口', 'ménkǒu', 'doorway'],
  ['shou', '手', 'shǒu', 'hand', '小手', 'xiǎo shǒu', 'little hand'],
  ['xin', '心', 'xīn', 'heart', '开心', 'kāixīn', 'happy'],

  ['da', '大', 'dà', 'big', '大象', 'dàxiàng', 'elephant'],
  ['xiao', '小', 'xiǎo', 'small', '小鸟', 'xiǎo niǎo', 'little bird'],
  ['shang', '上', 'shàng', 'up', '上山', 'shàng shān', 'go up a mountain'],
  ['xia', '下', 'xià', 'down', '下山', 'xià shān', 'go down a mountain'],

  ['ma', '马', 'mǎ', 'horse', '小马', 'xiǎo mǎ', 'pony'],
  ['yu2', '鱼', 'yú', 'fish', '金鱼', 'jīnyú', 'goldfish'],
  ['niu', '牛', 'niú', 'cow', '牛奶', 'niúnǎi', 'milk'],
  ['yang', '羊', 'yáng', 'sheep', '羊毛', 'yángmáo', 'wool'],

  ['men', '门', 'mén', 'door', '开门', 'kāi mén', 'open the door'],
  ['shu', '书', 'shū', 'book', '看书', 'kàn shū', 'read a book'],
  ['hao', '好', 'hǎo', 'good', '你好', 'nǐ hǎo', 'hello'],
  ['jia', '家', 'jiā', 'home', '回家', 'huí jiā', 'go home']
].map(([id, char, pinyin, meaning, word, reading, example], index) =>
  ({ id, char, pinyin, meaning, word, reading, example, index, land: Math.floor(index / 4) }));

const GAMES = {
  meet:   { title: 'Lantern lights', hint: 'Discover four characters' },
  listen: { title: 'Bubble pop', hint: 'Listen and pop the right bubble' },
  trace:  { title: 'Brush strokes', hint: 'Write with your finger' },
  feed:   { title: 'Feed Lin', hint: 'Choose a picture for Lin' },
  match:  { title: 'Find the pairs', hint: 'Match characters and pictures' },
  peek:   { title: 'Bamboo peekaboo', hint: 'Spot the hidden character' },
  train:  { title: 'Word train', hint: 'Find a missing character' }
};

// Meet a set, practise it, then carry earlier challenges into the next area.
const LANDS = [
  ['Bamboo Grove', 'grove', 'listen', 'feed', 'match',
    'The wind lifted every character off Lin’s lanterns! A mountain, a stream, a log and a flower hold the first four clues. Help Lin light the way home.'],
  ['Cloud Peaks', 'peaks', 'peek', 'train', 'listen',
    'At the top of the mountain, Lin sees four shapes in the sky. Can a ray of sunshine and a drop of rain both fit inside a lantern?'],
  ['Lotus Lake', 'lake', 'listen', 'match', 'peek',
    'Lin needs to cross the lake. One lily pad, two, three… How many hops will it take? Count with Lin to light the lanterns on the other side.'],
  ['Peach Garden', 'garden', 'feed', 'train', 'match',
    'A little gardener waves, points to a smile and draws a heart in the dirt. Lin has found four clues that we carry with us everywhere.'],
  ['Kite Hill', 'hill', 'peek', 'listen', 'train',
    'Two bright kites tug at their strings. The big one sails up and the small one swoops down. Follow the kites to the next four lanterns.'],
  ['Willow Farm', 'farm', 'feed', 'match', 'listen',
    'A horse trots past a cow and a woolly sheep. Lin counts three friends. A splash in the pond gives away the fourth!'],
  ['Lantern Town', 'town', 'peek', 'feed', 'train',
    'Lin finds a red door with a picture book on the step. Four spaces are still empty. Fill them to light up the whole town for the lantern festival!']
].map(([name, art, second, fourth, fifth, story], index) => ({
  name, art, story, index, stops: ['meet', second, 'trace', fourth, fifth]
}));
const landChars = land => HANZI.slice(land * 4, land * 4 + 4);
const itemById = id => HANZI.find(item => item.id === id);
const FACES = ['Panda', 'Fox', 'Rabbit', 'Tiger', 'Monkey', 'Bear', 'Cat', 'Puppy', 'Chick'];
const TOTAL = LANDS.reduce((n, land) => n + land.stops.length, 0);
const REWARDS = [
  ['Leaf pin', 'Round glasses', 'Explorer hat'],
  ['Sun pin', 'Sky glasses', 'Cloud cap'],
  ['Lotus pin', 'Sea glasses', 'Sailor hat'],
  ['Peach pin', 'Rose glasses', 'Flower crown'],
  ['Kite pin', 'Sun shades', 'Party hat'],
  ['Carrot pin', 'Lime glasses', 'Straw hat'],
  ['Star pin', 'Star glasses', 'Golden crown']
];
const SLOTS = ['pin', 'glasses', 'hat'];
const prizeFor = stop => [1, 3, 4].indexOf(stop);

const $ = (query, root = document) => root.querySelector(query);
const $$ = (query, root = document) => [...root.querySelectorAll(query)];
const clamp = (n, low, high) => Math.max(low, Math.min(high, n));
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const escaped = value => String(value).replace(/[&<>"']/g, mark => `&#${mark.charCodeAt(0)};`);
function shuffled(items) {
  const list = [...items];
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

// One small, independent save. A blocked storage API only affects the next visit.
const SAVE_KEY = 'hanzi-safari-progress-v1';
const MAX_PLAYERS = 6;
const makePlayer = (face = 1, name = '') => ({
  face, name, done: {}, chapters: {}, skill: {}, wear: {}, allOpen: false
});
const keyFor = (land, stop) => `${land}-${stop}`;

function loadGame() {
  const game = { players: [], active: 0, sound: true };
  try {
    const saved = JSON.parse(localStorage.getItem(SAVE_KEY));
    if (!saved || !Array.isArray(saved.players)) throw Error('New game');
    for (const raw of saved.players.slice(0, MAX_PLAYERS)) {
      if (!raw || typeof raw !== 'object') continue;
      const player = makePlayer();
      if (Number.isInteger(raw.face) && FACES[raw.face]) player.face = raw.face;
      player.name = String(raw.name || '').trim().slice(0, 16);
      player.allOpen = raw.allOpen === true;
      for (const land of LANDS) {
        if (raw.chapters?.[land.index] === true) player.chapters[land.index] = true;
        land.stops.forEach((_, stop) => {
          const key = keyFor(land.index, stop);
          if (raw.done?.[key] !== true) return;
          player.done[key] = true;
          const slot = SLOTS[prizeFor(stop)];
          if (slot && raw.wear?.[slot] === land.index) player.wear[slot] = land.index;
        });
      }
      for (const { id } of HANZI) {
        if (Number.isFinite(raw.skill?.[id])) player.skill[id] = clamp(raw.skill[id], 0, 5);
      }
      game.players.push(player);
    }
    if (Number.isInteger(saved.active) && game.players[saved.active]) game.active = saved.active;
    game.sound = saved.sound !== false;
  } catch { /* First visit, disabled storage or malformed save. */ }
  if (!game.players.length) game.players.push(makePlayer());
  return game;
}

const state = loadGame();
let savedLocally = true;
function storeGame() {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(state));
    savedLocally = true;
  } catch { savedLocally = false; }
}
const player = () => state.players[state.active];
const playerName = p => p.name || (p.face === 1 ? 'Explorer' : FACES[p.face]);
const isDone = (land, stop) => !!player().done[keyFor(land, stop)];
const landDone = land => LANDS[land].stops.every((_, stop) => isDone(land, stop));
const firstStop = land => LANDS[land].stops.findIndex((_, stop) => !isDone(land, stop));
const nextLand = () => LANDS.findIndex(land => !landDone(land.index));
const stopOpen = (land, stop) => player().allOpen || isDone(land, stop) ||
  (land === nextLand() && stop === firstStop(land));
const collected = () => HANZI.filter(item => isDone(item.land, 0));
const skill = item => player().skill[item.id] || 0;
function record(item, firstTry) {
  player().skill[item.id] = clamp(skill(item) + (firstTry ? 1 : -1), 0, 5);
  storeGame();
}
