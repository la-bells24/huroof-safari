'use strict';

// One unlocked audio element works offline and can be reused between turns on iPad.
const voice = new Audio();
const synth = window.speechSynthesis;
let unlocked = false;
let effects;
let speechId = 0;
let narrationEnd;
let clipFailure;

function primeAudio() {
  if (!state.sound) return;
  if (!unlocked) {
    unlocked = true;
    voice.src = 'data:audio/wav;base64,UklGRiYAAABXQVZFZm10IBAAAAABAAEAgD4AAAB9AAACABAAZGF0YQIAAAAAAA==';
    voice.play().catch(() => {});
  }
  const Context = window.AudioContext || window.webkitAudioContext;
  if (Context) {
    try {
      if (!effects) effects = new Context();
      if (effects.state === 'suspended') effects.resume().catch(() => {});
    } catch { /* Mandarin playback and the visual prompts work without effects. */ }
  }
}
document.addEventListener('click', primeAudio, true);

function hush() {
  speechId++;
  clearTimeout(narrationEnd);
  clearTimeout(clipFailure);
  voice.onerror = voice.onended = null;
  voice.pause();
  synth?.cancel();
  document.body.classList.remove('speaking');
}
function findVoice(language) {
  const voices = synth?.getVoices() || [];
  const suitable = voices.filter(v => language === 'zh'
    ? /^(zh([-_](CN|Hans|SG|TW))?|cmn)\b/i.test(v.lang) && !/yue|cantonese/i.test(v.name)
    : /^en\b/i.test(v.lang));
  return suitable.find(v => v.localService && v.lang === (language === 'zh' ? 'zh-CN' : 'en-US'))
    || suitable.find(v => v.localService) || suitable[0];
}

// A missing device voice must never block an answer.
function speak(text, language = 'en', after) {
  hush();
  const selected = state.sound && findVoice(language);
  if (!selected || !window.SpeechSynthesisUtterance) {
    after?.();
    return false;
  }
  const id = speechId;
  const line = new SpeechSynthesisUtterance(text);
  line.voice = selected;
  line.lang = selected.lang;
  line.rate = language === 'zh' ? .78 : .94;
  const finish = () => {
    if (id !== speechId) return;
    clearTimeout(narrationEnd);
    line.onend = line.onerror = null;
    document.body.classList.remove('speaking');
    after?.();
  };
  line.onend = line.onerror = finish;
  narrationEnd = setTimeout(finish, 1750 + 100 * text.length);
  document.body.classList.add('speaking');
  try { synth.speak(line); } catch { finish(); }
  return true;
}

function say(item) {
  hush();
  if (!state.sound || !item || document.hidden) return;
  const id = speechId;
  const failed = () => {
    if (id !== speechId) return;
    if (!speak(item.char, 'zh')) session?.hint?.();
  };
  voice.src = `assets/sounds/${item.id}.mp3`;
  voice.onerror = failed;
  voice.onended = () => {
    clearTimeout(clipFailure);
    document.body.classList.remove('speaking');
  };
  clipFailure = setTimeout(failed, 4600);
  document.body.classList.add('speaking');
  voice.play().catch(failed);
}

function setSound(on) {
  state.sound = on;
  storeGame();
  drawControls();
  if (on) {
    primeAudio();
    if (session) session.repeat();
    else effect('tap');
  } else {
    hush();
    session?.hint?.();
  }
}

// Short tactile feedback, independent of the narration and pronunciation track.
function effect(kind) {
  if (!effects || !state.sound || effects.state !== 'running') return;
  const [from, to, duration] = {
    tap: [420, 720, .08], pop: [530, 1550, .115], try: [270, 158, .22],
    win: [720, 1140, .18], flip: [340, 510, .075], puff: [184, 70, .12]
  }[kind];
  const osc = effects.createOscillator();
  const gain = effects.createGain();
  const now = effects.currentTime;
  osc.type = 'sine';
  osc.frequency.setValueAtTime(from, now);
  osc.frequency.exponentialRampToValueAtTime(to, now + duration);
  gain.gain.setValueAtTime(.0001, now);
  gain.gain.exponentialRampToValueAtTime(.085, now + .012);
  gain.gain.exponentialRampToValueAtTime(.0001, now + duration);
  osc.connect(gain).connect(effects.destination);
  osc.start(now);
  osc.stop(now + duration + .03);
}
synth?.getVoices();
document.addEventListener('visibilitychange', () => { if (document.hidden) hush(); });
