const letters = [
  { letter: 'ا', name: 'Alif', sound: 'أَلِف', example: 'أسد', emoji: '🦁' },
  { letter: 'ب', name: 'Baa', sound: 'بَاء', example: 'بطة', emoji: '🦆' },
  { letter: 'ت', name: 'Taa', sound: 'تَاء', example: 'تفاحة', emoji: '🍎' },
  { letter: 'ث', name: 'Thaa', sound: 'ثَاء', example: 'ثعلب', emoji: '🦊' },
  { letter: 'ج', name: 'Jeem', sound: 'جِيم', example: 'جمل', emoji: '🐪' },
  { letter: 'ح', name: 'Haa', sound: 'حَاء', example: 'حصان', emoji: '🐴' },
  { letter: 'خ', name: 'Khaa', sound: 'خَاء', example: 'خروف', emoji: '🐑' },
  { letter: 'د', name: 'Daal', sound: 'دَال', example: 'دب', emoji: '🐻' },
  { letter: 'ذ', name: 'Dhaal', sound: 'ذَال', example: 'ذرة', emoji: '🌽' },
  { letter: 'ر', name: 'Raa', sound: 'رَاء', example: 'رمان', emoji: '🍎' },
  { letter: 'ز', name: 'Zaay', sound: 'زَاي', example: 'زرافة', emoji: '🦒' },
  { letter: 'س', name: 'Seen', sound: 'سِين', example: 'سمكة', emoji: '🐟' },
  { letter: 'ش', name: 'Sheen', sound: 'شِين', example: 'شمس', emoji: '☀️' },
  { letter: 'ص', name: 'Saad', sound: 'صَاد', example: 'صقر', emoji: '🦅' },
  { letter: 'ض', name: 'Daad', sound: 'ضَاد', example: 'ضفدع', emoji: '🐸' },
  { letter: 'ط', name: 'Taa', sound: 'طَاء', example: 'طائرة', emoji: '✈️' },
  { letter: 'ظ', name: 'Dhaa', sound: 'ظَاء', example: 'ظبي', emoji: '🦌' },
  { letter: 'ع', name: 'Ayn', sound: 'عَيْن', example: 'عنب', emoji: '🍇' },
  { letter: 'غ', name: 'Ghayn', sound: 'غَيْن', example: 'غزال', emoji: '🦌' },
  { letter: 'ف', name: 'Faa', sound: 'فَاء', example: 'فراشة', emoji: '🦋' },
  { letter: 'ق', name: 'Qaaf', sound: 'قَاف', example: 'قمر', emoji: '🌙' },
  { letter: 'ك', name: 'Kaaf', sound: 'كَاف', example: 'كتاب', emoji: '📘' },
  { letter: 'ل', name: 'Laam', sound: 'لَام', example: 'ليمون', emoji: '🍋' },
  { letter: 'م', name: 'Meem', sound: 'مِيم', example: 'موزة', emoji: '🍌' },
  { letter: 'ن', name: 'Noon', sound: 'نُون', example: 'نحلة', emoji: '🐝' },
  { letter: 'ه', name: 'Haa', sound: 'هَاء', example: 'هلال', emoji: '🌙' },
  { letter: 'و', name: 'Waaw', sound: 'وَاو', example: 'وردة', emoji: '🌹' },
  { letter: 'ي', name: 'Yaa', sound: 'يَاء', example: 'يد', emoji: '✋' }
];

const TOTAL_ROUNDS = 10;
let round = 0;
let stars = 0;
let current = null;
let answered = false;
let soundOn = true;
let voices = [];

const $ = (selector) => document.querySelector(selector);
const choicesEl = $('#choices');
const feedbackEl = $('#feedback');
const nextButton = $('#next-button');
const listenButton = $('#listen-button');
const listenOrb = $('#listen-orb');
const finishModal = $('#finish-modal');

function loadVoices() { voices = window.speechSynthesis ? window.speechSynthesis.getVoices() : []; }
if ('speechSynthesis' in window) { loadVoices(); window.speechSynthesis.onvoiceschanged = loadVoices; }

function pickRound() {
  const shuffled = [...letters].sort(() => Math.random() - .5);
  current = shuffled[0];
  const distractors = shuffled.slice(1).sort(() => Math.random() - .5).slice(0, 3);
  const options = [current, ...distractors].sort(() => Math.random() - .5);
  renderRound(options);
  if (soundOn) window.setTimeout(speakCurrent, 450);
}

function renderRound(options) {
  answered = false;
  $('#round-count').textContent = round + 1;
  $('#round-label').textContent = `Round ${round + 1}`;
  $('#progress-fill').style.width = `${(round / TOTAL_ROUNDS) * 100}%`;
  feedbackEl.textContent = '';
  feedbackEl.className = 'feedback';
  nextButton.hidden = true;
  choicesEl.innerHTML = options.map((item) => `
    <button class="letter-choice" type="button" data-letter="${item.letter}" aria-label="${item.name}, ${item.letter}">
      <span class="arabic" lang="ar" dir="rtl">${item.letter}</span>
      <span class="name">${item.name}</span>
    </button>`).join('');
  choicesEl.querySelectorAll('.letter-choice').forEach((button) => button.addEventListener('click', () => choose(button)));
}

function choose(button) {
  if (answered) return;
  const isCorrect = button.dataset.letter === current.letter;
  if (!isCorrect) {
    button.classList.add('wrong');
    feedbackEl.textContent = 'Almost! Listen once more and try again.';
    feedbackEl.className = 'feedback wrong-message';
    if (soundOn) speakCurrent();
    window.setTimeout(() => button.classList.remove('wrong'), 400);
    return;
  }
  answered = true;
  stars += 1;
  $('#stars').textContent = stars;
  button.classList.add('correct');
  choicesEl.querySelectorAll('.letter-choice').forEach((choice) => { choice.disabled = true; });
  feedbackEl.innerHTML = `Wonderful! <span lang="ar" dir="rtl">${current.letter}</span> is for ${current.example} ${current.emoji}`;
  if (round + 1 === TOTAL_ROUNDS) {
    $('#progress-fill').style.width = '100%';
    celebrate();
    nextButton.hidden = false;
    nextButton.textContent = 'See my stars ✨';
    nextButton.onclick = showFinish;
  } else {
    nextButton.hidden = false;
    nextButton.textContent = 'Next letter →';
    nextButton.onclick = () => { round += 1; pickRound(); };
    celebrate(false);
  }
}

function speakCurrent() {
  if (!current || !('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
  const arabicVoice = voices.find((voice) => voice.lang.toLowerCase().startsWith('ar'));
  const utterance = new SpeechSynthesisUtterance(current.sound);
  utterance.lang = arabicVoice ? arabicVoice.lang : 'ar-SA';
  utterance.voice = arabicVoice || null;
  utterance.rate = .72;
  utterance.pitch = 1.08;
  listenOrb.classList.add('is-playing');
  utterance.onend = () => listenOrb.classList.remove('is-playing');
  utterance.onerror = () => listenOrb.classList.remove('is-playing');
  window.speechSynthesis.speak(utterance);
}

function celebrate(big = true) {
  const colors = ['#f26f61', '#38b9ae', '#ffd467', '#8d78d7', '#ef9e5a'];
  const count = big ? 42 : 12;
  const celebration = $('#celebration');
  for (let i = 0; i < count; i += 1) {
    const piece = document.createElement('span');
    piece.className = 'confetti-piece';
    piece.style.left = `${Math.random() * 100}%`;
    piece.style.background = colors[i % colors.length];
    piece.style.setProperty('--drift', `${(Math.random() - .5) * 180}px`);
    piece.style.animationDelay = `${Math.random() * .25}s`;
    celebration.appendChild(piece);
    window.setTimeout(() => piece.remove(), 1600);
  }
}

function showFinish() {
  $('#final-stars').textContent = `${stars} stars`;
  finishModal.hidden = false;
  finishModal.setAttribute('aria-hidden', 'false');
  $('#play-again').focus();
}

function restart() {
  round = 0;
  stars = 0;
  $('#stars').textContent = '0';
  finishModal.hidden = true;
  finishModal.setAttribute('aria-hidden', 'true');
  pickRound();
}

$('#sound-toggle').addEventListener('click', () => {
  soundOn = !soundOn;
  $('#sound-toggle').setAttribute('aria-pressed', String(soundOn));
  $('#sound-icon').textContent = soundOn ? '🔊' : '🔇';
  $('#sound-toggle').lastChild.textContent = soundOn ? ' Sound on' : ' Sound off';
  if (soundOn) speakCurrent(); else window.speechSynthesis?.cancel();
});
listenButton.addEventListener('click', speakCurrent);
$('#listen-orb').addEventListener('click', speakCurrent);
$('#play-again').addEventListener('click', restart);
finishModal.addEventListener('click', (event) => { if (event.target === finishModal) finishModal.hidden = true; });

document.addEventListener('keydown', (event) => { if (event.key === 'Escape' && !finishModal.hidden) finishModal.hidden = true; });

pickRound();
