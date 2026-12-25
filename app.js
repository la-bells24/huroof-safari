// Each id has two recordings: audio/letters/<id>.mp3 and audio/words/<id>.mp3.
const letters = [
  { id: 'alif', letter: 'ا', name: 'Alif', word: 'أسد', english: 'lion', emoji: '🦁' },
  { id: 'baa', letter: 'ب', name: 'Baa', word: 'بطة', english: 'duck', emoji: '🦆' },
  { id: 'taa', letter: 'ت', name: 'Taa', word: 'تفاح', english: 'apples', emoji: '🍎' },
  { id: 'thaa', letter: 'ث', name: 'Thaa', word: 'ثعبان', english: 'snake', emoji: '🐍' },
  { id: 'jeem', letter: 'ج', name: 'Jeem', word: 'جمل', english: 'camel', emoji: '🐪' },
  { id: 'hhaa', letter: 'ح', name: 'Ḥaa', word: 'حوت', english: 'whale', emoji: '🐳' },
  { id: 'khaa', letter: 'خ', name: 'Khaa', word: 'خبز', english: 'bread', emoji: '🍞' },
  { id: 'daal', letter: 'د', name: 'Daal', word: 'ديك', english: 'rooster', emoji: '🐓' },
  { id: 'dhaal', letter: 'ذ', name: 'Dhaal', word: 'ذرة', english: 'corn', emoji: '🌽' },
  { id: 'raa', letter: 'ر', name: 'Raa', word: 'ريشة', english: 'feather', emoji: '🪶' },
  { id: 'zaay', letter: 'ز', name: 'Zaay', word: 'زرافة', english: 'giraffe', emoji: '🦒' },
  { id: 'seen', letter: 'س', name: 'Seen', word: 'سمكة', english: 'fish', emoji: '🐟' },
  { id: 'sheen', letter: 'ش', name: 'Sheen', word: 'شمس', english: 'sun', emoji: '☀️' },
  { id: 'saad', letter: 'ص', name: 'Ṣaad', word: 'صقر', english: 'falcon', emoji: '🦅' },
  { id: 'daad', letter: 'ض', name: 'Ḍaad', word: 'ضفدع', english: 'frog', emoji: '🐸' },
  { id: 'ttaa', letter: 'ط', name: 'Ṭaa', word: 'طاووس', english: 'peacock', emoji: '🦚' },
  { id: 'zhaa', letter: 'ظ', name: 'Ẓaa', word: 'ظل', english: 'shadow', emoji: '👤' },
  { id: 'ayn', letter: 'ع', name: 'Ayn', word: 'عنب', english: 'grapes', emoji: '🍇' },
  { id: 'ghayn', letter: 'غ', name: 'Ghayn', word: 'غزال', english: 'gazelle', emoji: '🦌' },
  { id: 'faa', letter: 'ف', name: 'Faa', word: 'فراشة', english: 'butterfly', emoji: '🦋' },
  { id: 'qaaf', letter: 'ق', name: 'Qaaf', word: 'قمر', english: 'moon', emoji: '🌙' },
  { id: 'kaaf', letter: 'ك', name: 'Kaaf', word: 'كتاب', english: 'book', emoji: '📘' },
  { id: 'laam', letter: 'ل', name: 'Laam', word: 'ليمون', english: 'lemon', emoji: '🍋' },
  { id: 'meem', letter: 'م', name: 'Meem', word: 'موزة', english: 'banana', emoji: '🍌' },
  { id: 'noon', letter: 'ن', name: 'Noon', word: 'نمر', english: 'tiger', emoji: '🐯' },
  { id: 'haa', letter: 'ه', name: 'Haa', word: 'هاتف', english: 'phone', emoji: '📱' },
  { id: 'waaw', letter: 'و', name: 'Waaw', word: 'وردة', english: 'rose', emoji: '🌹' },
  { id: 'yaa', letter: 'ي', name: 'Yaa', word: 'ياسمين', english: 'jasmine', emoji: '🌼' }
];

// Letters that sound alike to beginners. They only appear together in the second half.
const soundAlikes = [
  ['taa', 'ttaa'], ['haa', 'hhaa', 'khaa'], ['seen', 'saad', 'thaa'],
  ['daal', 'daad'], ['dhaal', 'zhaa', 'zaay'], ['qaaf', 'kaaf']
];

const TOTAL_ROUNDS = 10;
const PICTURE_ROUNDS = [3, 6, 9]; // zero-based: "which picture starts with…?"
const STICKER_KEY = 'huroof-safari-stickers';
const cheers = ['Wonderful!', 'Amazing!', 'You got it!', 'Super listening!', 'Hooray!'];

const $ = (selector) => document.querySelector(selector);
const pickOne = (list) => list[Math.floor(Math.random() * list.length)];
const letterClip = (item) => `audio/letters/${item.id}.mp3`;
const wordClip = (item) => `audio/words/${item.id}.mp3`;

function shuffle(list) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

let deck = [];
let round = 0;
let stars = 0;
let misses = 0;
let answered = false;
let soundOn = true;
let newStickers = [];
let stickers = loadStickers();

const choicesEl = $('#choices');
const feedbackEl = $('#feedback');
const nextButton = $('#next-button');
const listenOrb = $('#listen-orb');
const orbFace = $('#orb-face');
const finishSheet = $('#finish-sheet');
const bookSheet = $('#book-sheet');

/* ---------- Voice: real recordings, so no device voice is needed ---------- */

// iPad Safari unlocks one audio element per tap, so every clip shares this one.
const voice = new Audio();
const clipCache = new Map();
let voiceTurn = 0;

function stopVoice() {
  voiceTurn += 1;
  voice.pause();
  listenOrb.classList.remove('is-playing');
}

function say(...clips) {
  stopVoice();
  if (!soundOn) return;
  const turn = voiceTurn;
  const queue = [...clips];
  const fail = () => {
    if (turn !== voiceTurn) return;
    stopVoice();
    if (!answered) showFeedback('Tap the speaker to hear the sound.');
  };
  const playNext = () => {
    if (turn !== voiceTurn) return;
    const clip = queue.shift();
    if (!clip) { listenOrb.classList.remove('is-playing'); return; }
    voice.src = clipCache.get(clip) || clip;
    voice.onended = () => window.setTimeout(playNext, 160);
    voice.onerror = fail;
    voice.play().catch(fail);
  };
  listenOrb.classList.add('is-playing');
  playNext();
}

// Keep every clip in memory so taps answer instantly, even on slow wifi.
async function preloadClips() {
  const waiting = letters.flatMap((item) => [letterClip(item), wordClip(item)]);
  const worker = async () => {
    while (waiting.length) {
      const clip = waiting.shift();
      try {
        const response = await fetch(clip);
        if (response.ok) clipCache.set(clip, URL.createObjectURL(await response.blob()));
      } catch { /* The clip still plays straight from its file. */ }
    }
  };
  await Promise.all([worker(), worker(), worker(), worker()]);
}

/* ---------- Little sound effects ---------- */

let effects = null;

function wakeEffects() {
  const Context = window.AudioContext || window.webkitAudioContext;
  if (!Context) return;
  if (!effects) {
    // Lets the game be heard on an iPad that is in silent mode.
    if (navigator.audioSession) navigator.audioSession.type = 'playback';
    effects = new Context();
  }
  if (effects.state !== 'running') effects.resume().catch(() => {});
}

function tone(from, to, start, length, type = 'sine', volume = .13) {
  if (!effects || !soundOn) return;
  const at = effects.currentTime + start;
  const oscillator = effects.createOscillator();
  const gain = effects.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(from, at);
  oscillator.frequency.exponentialRampToValueAtTime(to, at + length);
  gain.gain.setValueAtTime(.0001, at);
  gain.gain.exponentialRampToValueAtTime(volume, at + .015);
  gain.gain.exponentialRampToValueAtTime(.0001, at + length);
  oscillator.connect(gain).connect(effects.destination);
  oscillator.start(at);
  oscillator.stop(at + length + .02);
}

const playPop = () => tone(420, 760, 0, .1);
const playBoing = () => tone(300, 150, 0, .28, 'triangle', .16);
const playChime = () => [523, 659, 784].forEach((note, i) => tone(note, note, i * .09, .28));
const playFanfare = () => [523, 659, 784, 1047, 784, 1047].forEach((note, i) => tone(note, note, i * .13, .34, 'triangle'));

/* ---------- Stickers ---------- */

function loadStickers() {
  try {
    const saved = JSON.parse(localStorage.getItem(STICKER_KEY));
    return new Set(Array.isArray(saved) ? saved.filter((id) => letters.some((item) => item.id === id)) : []);
  } catch { return new Set(); }
}

function earnSticker(item) {
  if (stickers.has(item.id)) return;
  stickers.add(item.id);
  newStickers.push(item);
  try { localStorage.setItem(STICKER_KEY, JSON.stringify([...stickers])); } catch { /* Private window. */ }
  updateCounts();
}

function updateCounts() {
  $('#stars').textContent = stars;
  $('#book-count').textContent = `${stickers.size}/${letters.length}`;
}

function openBook() {
  stopVoice();
  $('#book-grid').innerHTML = letters.map((item) => {
    const found = stickers.has(item.id);
    return `
      <button class="book-cell${found ? ' found' : ''}" type="button" data-id="${item.id}" aria-label="${item.name}${found ? `, ${item.english}` : ', not found yet'}">
        <span class="book-picture" aria-hidden="true">${found ? item.emoji : '?'}</span>
        <span class="arabic" lang="ar">${item.letter}</span>
      </button>`;
  }).join('');
  bookSheet.showModal();
}

/* ---------- The game ---------- */

function startGame() {
  // New letters first, so the sticker book fills up over a few games.
  const fresh = shuffle(letters.filter((item) => !stickers.has(item.id)));
  const known = shuffle(letters.filter((item) => stickers.has(item.id)));
  deck = shuffle([...fresh, ...known].slice(0, TOTAL_ROUNDS));
  round = 0;
  stars = 0;
  newStickers = [];
  updateCounts();
  $('#home').hidden = true;
  $('#game').hidden = false;
  showRound();
}

function pickOptions(item) {
  const isPicture = PICTURE_ROUNDS.includes(round);
  const tricky = round >= TOTAL_ROUNDS / 2;
  const alike = soundAlikes.filter((group) => group.includes(item.id)).flat();
  const options = [item];
  shuffle(letters).forEach((other) => {
    if (options.length === 4 || options.includes(other)) return;
    if (!tricky && alike.includes(other.id)) return;
    if (isPicture && options.some((option) => option.emoji === other.emoji)) return;
    options.push(other);
  });
  return shuffle(options);
}

function showRound() {
  const item = deck[round];
  const isPicture = PICTURE_ROUNDS.includes(round);
  answered = false;
  misses = 0;
  nextButton.hidden = true;
  listenOrb.classList.remove('reveal');
  showFeedback('');
  moveCamel(round);

  orbFace.textContent = isPicture ? item.letter : '🔊';
  orbFace.classList.toggle('arabic', isPicture);
  $('#game-title').textContent = isPicture ? 'Which picture starts with this letter?' : 'Which letter did you hear?';

  choicesEl.innerHTML = pickOptions(item).map((option, i) => `
    <button class="choice choice-${i + 1}" type="button" data-id="${option.id}" aria-label="${isPicture ? option.english : option.name}">
      ${isPicture
        ? `<span class="picture" aria-hidden="true">${option.emoji}</span>`
        : `<span class="arabic" lang="ar">${option.letter}</span>`}
      <span class="name"${isPicture ? ' lang="ar"' : ''}>${isPicture ? option.word : option.name}</span>
    </button>`).join('');
  say(letterClip(item));
}

function showFeedback(text, isWrong = false) {
  feedbackEl.textContent = text;
  feedbackEl.classList.toggle('wrong-message', isWrong);
}

function choose(button) {
  if (answered || button.disabled) return;
  const item = deck[round];
  const picked = letters.find((option) => option.id === button.dataset.id);
  const isPicture = PICTURE_ROUNDS.includes(round);

  if (picked !== item) {
    misses += 1;
    playBoing();
    button.classList.add('wrong');
    button.disabled = true;
    showFeedback(misses > 1 ? 'Look for the wiggling one!' : 'Almost! Listen and try again.', true);
    if (misses > 1) choicesEl.querySelector(`[data-id="${item.id}"]`).classList.add('hint');
    // Hearing the wrong pick next to the right one is how the difference sinks in.
    say(isPicture ? wordClip(picked) : letterClip(picked), letterClip(item));
    return;
  }

  answered = true;
  stars += 1;
  updateCounts();
  button.classList.remove('hint');
  button.classList.add('correct');
  choicesEl.querySelectorAll('.choice').forEach((choice) => { choice.disabled = true; });
  orbFace.classList.remove('arabic');
  orbFace.textContent = item.emoji;
  listenOrb.classList.add('reveal');
  $('#game-title').innerHTML = `<span lang="ar" dir="rtl" class="arabic">${item.word}</span> <span class="meaning">${item.english}</span>`;
  showFeedback(stickers.has(item.id) ? pickOne(cheers) : `${pickOne(cheers)} New sticker!`);
  earnSticker(item);
  playChime();
  say(letterClip(item), wordClip(item));
  moveCamel(round + 1);
  celebrate(14);
  nextButton.hidden = false;
  nextButton.firstChild.textContent = round + 1 === TOTAL_ROUNDS ? 'Finish ' : 'Next ';
  nextButton.focus({ preventScroll: true });
}

function goNext() {
  if (!answered) return;
  if (round + 1 === TOTAL_ROUNDS) { showFinish(); return; }
  round += 1;
  showRound();
}

function moveCamel(stop) {
  $('#trail').style.setProperty('--progress', stop / TOTAL_ROUNDS);
  $('#trail').setAttribute('aria-label', `Round ${Math.min(round + 1, TOTAL_ROUNDS)} of ${TOTAL_ROUNDS}`);
  $('#trail-stops').innerHTML = Array.from({ length: TOTAL_ROUNDS + 1 }, (_, i) => {
    if (i === TOTAL_ROUNDS) return '<span class="stop oasis">🏝️</span>';
    return `<span class="stop${i < stop ? ' done' : ''}">${i < stop ? '⭐' : ''}</span>`;
  }).join('');
}

function showFinish() {
  stopVoice();
  playFanfare();
  celebrate(46);
  $('#finish-note').textContent = newStickers.length
    ? `${stars} stars and ${newStickers.length} new sticker${newStickers.length === 1 ? '' : 's'}!`
    : `${stars} stars! Your sticker book is full.`;
  $('#finish-stickers').innerHTML = (newStickers.length ? newStickers : deck).map((item, i) => `
    <button type="button" data-id="${item.id}" style="--i:${i}" aria-label="${item.english}">${item.emoji}</button>`).join('');
  finishSheet.showModal();
  $('#play-again').focus();
}

function celebrate(count) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const colors = ['#f26f61', '#38b9ae', '#ffd467', '#8d78d7', '#ef9e5a'];
  for (let i = 0; i < count; i += 1) {
    const piece = document.createElement('span');
    piece.className = 'confetti-piece';
    piece.style.left = `${Math.random() * 100}%`;
    piece.style.background = colors[i % colors.length];
    piece.style.setProperty('--drift', `${(Math.random() - .5) * 180}px`);
    piece.style.animationDelay = `${Math.random() * .25}s`;
    $('#celebration').appendChild(piece);
    window.setTimeout(() => piece.remove(), 1800);
  }
}

function setSound(on) {
  soundOn = on;
  $('#sound-toggle').setAttribute('aria-pressed', String(on));
  $('#sound-icon').textContent = on ? '🔊' : '🔇';
  if (!on) stopVoice();
}

function hearAgain() {
  if (!soundOn) setSound(true);
  const item = deck[round];
  if (answered) say(letterClip(item), wordClip(item)); else say(letterClip(item));
}

function sayFromGrid(event) {
  const button = event.target.closest('[data-id]');
  if (!button) return;
  if (!soundOn) setSound(true);
  const item = letters.find((option) => option.id === button.dataset.id);
  if (stickers.has(item.id)) say(letterClip(item), wordClip(item)); else say(letterClip(item));
}

document.addEventListener('click', wakeEffects, true);
$('#start-button').addEventListener('click', () => { playPop(); startGame(); });
$('#play-again').addEventListener('click', () => { finishSheet.close(); });
finishSheet.addEventListener('close', () => { if (!bookSheet.open) startGame(); });
$('#finish-book').addEventListener('click', openBook);
$('#book-button').addEventListener('click', openBook);
$('#book-close').addEventListener('click', () => bookSheet.close());
bookSheet.addEventListener('close', stopVoice);
$('#book-grid').addEventListener('click', sayFromGrid);
$('#finish-stickers').addEventListener('click', sayFromGrid);
choicesEl.addEventListener('click', (event) => {
  const button = event.target.closest('.choice');
  if (button) choose(button);
});
listenOrb.addEventListener('click', hearAgain);
nextButton.addEventListener('click', () => { playPop(); goNext(); });
$('#sound-toggle').addEventListener('click', () => {
  setSound(!soundOn);
  if (soundOn && !$('#game').hidden) hearAgain();
});

updateCounts();
preloadClips();
