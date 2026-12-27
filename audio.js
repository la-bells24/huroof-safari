/* ---------- Voices: recorded Arabic, plus the device's own English voice for instructions ---------- */

const letterClip = (item) => `audio/letters/${item.id}.mp3`;
const wordClip = (item) => `audio/words/${item.id}.mp3`;
const spoken = (text) => ({ text });

let soundOn = true;
let voiceTurn = 0;
let endCurrent = null;
const voice = new Audio(); // iPad Safari unlocks one audio element per tap, so every clip shares this one.
const clipCache = new Map();

function hush() {
  voiceTurn += 1;
  voice.pause();
  window.speechSynthesis?.cancel();
  document.body.classList.remove('is-talking');
  endCurrent?.();
}

function playClip(clip) {
  return new Promise((resolve) => {
    // A stalled download must never freeze the game.
    const timer = window.setTimeout(() => {
      voice.pause();
      finish(false);
    }, 4000);
    const finish = (played) => {
      window.clearTimeout(timer);
      if (endCurrent === cancel) {
        endCurrent = null;
        voice.onended = voice.onerror = null;
      }
      resolve(played);
    };
    const cancel = () => finish(false);
    endCurrent = cancel;
    voice.onended = () => finish(true);
    voice.onerror = cancel;
    voice.src = clipCache.get(clip) || clip;
    voice.play().catch(cancel);
  });
}

function englishVoice() {
  const voices = window.speechSynthesis?.getVoices().filter((option) => option.lang.startsWith('en')) || [];
  return voices.find((option) => option.localService) || voices[0];
}

function speak(text) {
  const speaker = englishVoice();
  if (!speaker) return Promise.resolve();
  return new Promise((resolve) => {
    const line = new SpeechSynthesisUtterance(text);
    const timer = window.setTimeout(resolve, 1500 + text.length * 90);
    const finish = () => { window.clearTimeout(timer); resolve(); };
    endCurrent = finish;
    line.voice = speaker;
    line.lang = speaker.lang;
    line.rate = .95;
    line.pitch = 1.25;
    line.onend = finish;
    line.onerror = finish;
    window.speechSynthesis.speak(line);
  });
}

// False means a newer request took over or a recording could not be played.
async function say(...parts) {
  hush();
  const turn = voiceTurn;
  if (!soundOn) { await pause(500); return turn === voiceTurn; }
  let heard = true;
  document.body.classList.add('is-talking');
  for (const part of parts) {
    if (typeof part === 'number') await pause(part);
    else if (typeof part === 'function') part();
    else if (typeof part === 'string') { if (!await playClip(part)) heard = false; }
    else await speak(part.text);
    if (turn !== voiceTurn) return false;
    await pause(110);
    if (turn !== voiceTurn) return false;
  }
  document.body.classList.remove('is-talking');
  return heard;
}

// Keep every clip in memory so taps answer instantly, even on slow wifi.
async function preloadClips() {
  const waiting = LETTERS.flatMap((item) => [letterClip(item), wordClip(item)]);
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

/* ---------- Sound effects and party music, all made on the spot ---------- */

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

// iPad Safari only lets a player make sound later if it first played during a tap.
const SILENCE = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=';
let unlocked = false;
function unlockVoices() {
  if (unlocked) return;
  unlocked = true;
  voice.src = SILENCE;
  voice.play().catch(() => {});
  window.speechSynthesis?.speak(new SpeechSynthesisUtterance(''));
}

function tone(from, to, start, length, type = 'sine', volume = .12) {
  if (!effects || !soundOn) return;
  const at = effects.currentTime + start;
  const oscillator = effects.createOscillator();
  const gain = effects.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(from, at);
  oscillator.frequency.exponentialRampToValueAtTime(to, at + length);
  gain.gain.setValueAtTime(.0001, at);
  gain.gain.exponentialRampToValueAtTime(volume, at + .012);
  gain.gain.exponentialRampToValueAtTime(.0001, at + length);
  oscillator.connect(gain).connect(effects.destination);
  oscillator.start(at);
  oscillator.stop(at + length + .02);
}

function noise(start, length, frequency, volume = .15, sweepTo = frequency) {
  if (!effects || !soundOn) return;
  const at = effects.currentTime + start;
  const buffer = effects.createBuffer(1, Math.ceil(effects.sampleRate * length), effects.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i += 1) data[i] = Math.random() * 2 - 1;
  const source = effects.createBufferSource();
  const filter = effects.createBiquadFilter();
  const gain = effects.createGain();
  source.buffer = buffer;
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(frequency, at);
  filter.frequency.exponentialRampToValueAtTime(sweepTo, at + length);
  gain.gain.setValueAtTime(volume, at);
  gain.gain.exponentialRampToValueAtTime(.0001, at + length);
  source.connect(filter).connect(gain).connect(effects.destination);
  source.start(at);
}

const sfx = {
  tap: () => tone(420, 700, 0, .09),
  pop: () => { tone(500, 1300, 0, .08); noise(0, .06, 2400, .12); },
  crack: () => { noise(0, .07, 1800, .3); noise(.08, .05, 2600, .2); },
  boing: () => tone(300, 150, 0, .28, 'triangle', .14),
  munch: () => [0, .16, .32].forEach((at) => noise(at, .09, 700, .4)),
  whoosh: () => noise(0, 1.5, 300, .5, 2200),
  flip: () => tone(330, 520, 0, .07, 'triangle'),
  sand: () => noise(0, .05, 3200, .035),
  step: () => tone(190, 120, 0, .08, 'triangle', .1),
  chime: () => [523, 659, 784].forEach((note, i) => tone(note, note, i * .08, .28)),
  hatch: () => [392, 523, 659, 1047].forEach((note, i) => tone(note, note * 1.02, i * .07, .3, 'triangle')),
  fanfare: () => [523, 659, 784, 1047, 784, 1047].forEach((note, i) => tone(note, note, i * .13, .34, 'triangle'))
};

// A little dance tune with a hand-drum beat. Returns a function that stops it.
function startMusic() {
  const beat = .23;
  const tune = [
    294, 0, 311, 370, 392, 0, 370, 311, 294, 0, 294, 311, 370, 0, 0, 0,
    392, 0, 440, 466, 440, 0, 392, 370, 392, 370, 311, 0, 294, 0, 0, 0
  ];
  let at = 0;
  const timer = window.setInterval(() => {
    const note = tune[at % tune.length];
    if (note) { tone(note, note, 0, .24, 'triangle', .07); tone(note * 2, note * 2, 0, .12, 'sine', .025); }
    const step = at % 8;
    if (step === 0 || step === 4) tone(130, 62, 0, .18, 'sine', .2);
    if ([1, 3, 6].includes(step)) noise(0, .05, 2600, .1);
    at += 1;
  }, beat * 1000);
  return () => window.clearInterval(timer);
}
