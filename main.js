/* Navigation, the trail, practice and player controls. */
let run = null;
let stopMusic = null;
let viewLand = 0;
let practiceHome = false;
let practiceGroup = '';
let leaveGame = () => showMap(viewLand);

function show(id) {
  run?.end();
  run = null;
  stopMusic?.();
  stopMusic = null;
  hush();
  document.querySelectorAll('.screen').forEach((screen) => { screen.hidden = screen.id !== id; });
}

function celebrate(count) {
  if (calm()) return;
  for (let i = 0; i < count; i += 1) {
    const piece = make('<span class="confetti"></span>');
    piece.style.cssText = `left:${Math.random() * 100}%;background:${RAINBOW[i % RAINBOW.length]};--drift:${(Math.random() - .5) * 200}px;animation-delay:${Math.random() * .4}s`;
    $('#celebration').append(piece);
    window.setTimeout(() => piece.remove(), 2400);
  }
}

/* ---------- Home ---------- */

function showHome() {
  show('home');
  drawChips();
  $('#start-label').textContent = Object.keys(save.done).length && nextStop() ? 'Continue' : 'Play';
}

function enterMap() {
  const pending = pendingEnding();
  if (pending >= 0) { endLand(pending); return; }
  const next = nextStop();
  if (!next) { showMap(LANDS.length - 1); return; }
  beginLand(next.land, showHome);
}

/* ---------- Players ---------- */

let chosen = false; // Whether someone has said who is playing since the page opened.
let editing = null; // The player being changed, or null for a new one.

const safeText = (text) => text.replace(/[&<>"]/g, (mark) => `&#${mark.charCodeAt(0)};`);
const playerLabel = (player) => `<span class="face" aria-hidden="true">${player.face}</span><b dir="auto">${safeText(playerName(player))}</b>`;

// For names inside an English sentence: keeps an Arabic name from reordering the words around it.
const nameInText = () => `\u2068${playerName(currentPlayer())}\u2069`;

function drawChips() {
  document.querySelectorAll('.open-players').forEach((chip) => {
    chip.innerHTML = playerLabel(currentPlayer()) + symbol("down");
    chip.setAttribute('aria-label', `${playerName(currentPlayer())} is playing. Change player`);
  });
}

function drawPlayers() {
  $('#players-title').textContent = 'Who is playing?';
  $('#player-form').hidden = true;
  $('#players-grid').hidden = false;
  $('#players-grid').innerHTML = players.list.map((player) => {
    const stars = Object.keys((player.id === players.current ? save : loadSave(player.id)).done).length;
    return `<div class="player${player.id === players.current ? ' current' : ''}">
      <button class="player-pick" type="button" data-player="${player.id}">${playerLabel(player)}<small>⭐ ${stars}</small></button>
      <button class="player-edit" type="button" data-edit="${player.id}" aria-label="Change ${safeText(playerName(player))}’s name or picture">${symbol("edit")}</button>
    </div>`;
  }).join('') + (players.list.length < MAX_PLAYERS ? '<div class="player new"><button class="player-pick" id="new-player" type="button"><span class="face" aria-hidden="true">➕</span><b>New player</b></button></div>' : '');
}

function openPlayers() {
  drawPlayers();
  $('#players-sheet').showModal();
  $(`[data-player="${players.current}"]`).focus({ preventScroll: true });
}

function editPlayer(player) {
  editing = player;
  const taken = players.list.map(({ face }) => face);
  const face = player ? player.face : Object.keys(FACES).find((one) => !taken.includes(one));
  $('#players-title').textContent = player ? 'Change player' : 'New player';
  $('#players-grid').hidden = true;
  $('#player-form').hidden = false;
  $('#player-name').maxLength = NAME_LENGTH;
  $('#player-name').value = player ? player.name : '';
  $('#faces').innerHTML = Object.entries(FACES).map(([one, name]) => `<label><input type="radio" name="face" value="${one}" aria-label="${name}" ${one === face ? 'checked' : ''} /><span aria-hidden="true">${one}</span></label>`).join('');
  hintName();
  $('#player-name').focus({ preventScroll: true });
}

const pickedFace = () => $('#faces input:checked').value;
function hintName() { $('#player-name').placeholder = FACES[pickedFace()]; }

function pickPlayer(id) {
  chosen = true;
  if (id !== players.current) {
    switchPlayer(id);
    practiceGroup = '';
  }
  $('#players-sheet').close();
  enterMap();
}

/* ---------- Map ---------- */

// The rightmost stop comes first. On a portrait phone the path curls back
// underneath itself so the six buttons each have room for a small finger.
const wideTrail = [[92, 61], [75, 27], [58, 61], [42, 27], [25, 61], [8, 27]];
const tallTrail = [[81, 24], [50, 12], [19, 24], [19, 71], [50, 83], [81, 71]];

function trail(path, cls) {
  return `<svg class="route ${cls}" aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none">
    <path d="${path}" class="trail-shadow"/><path d="${path}" class="trail-road"/><path d="${path}" class="trail-dots"/>
  </svg>`;
}

function mapGoal(land) {
  if (landDone(land) && !save.endings[land]) return { label: 'Read on', start: () => endLand(land) };
  if (!nextStop()) return { label: 'Celebrate', start: enterFinale };
  const stop = LANDS[land].stops.findIndex((_, s) => stopOpen(land, s) && !isDone(land, s));
  if (stop >= 0) {
    const game = LANDS[land].stops[stop];
    const label = land === 6 && game === 'build' ? 'Name the wind' : GAMES[game].action;
    return { label, stop, start: () => playStop(land, stop) };
  }
  const next = nextStop();
  return { label: LANDS[next.land].name, start: () => beginLand(next.land) };
}

function drawMap() {
  const focus = document.activeElement;
  const land = LANDS[viewLand];
  const goal = mapGoal(viewLand);
  const unlocked = landOpen(viewLand);
  $('#land-name').textContent = land.name;
  $('#lands').innerHTML = `${unlocked ? '' : symbol('lock')} Land ${viewLand + 1} of 7 ${symbol('down')}`;
  $('#map-scene').innerHTML = landscape(land.scene);
  $('#ribbons').textContent = `${ribbonCount()} / 7`;
  $('#open-story').setAttribute('aria-label', `Story and ribbons, ${ribbonCount()} of 7 found`);
  $('#next-land').disabled = viewLand === LANDS.length - 1;
  $('#prev-land').disabled = viewLand === 0;
  $('#land-letters').innerHTML = landLetters(viewLand).map((item) => `<button type="button" data-id="${item.id}" class="${isMet(item) ? 'met' : ''}" aria-label="Hear ${item.name}">${letterArt(item)}</button>`).join('');
  $('#go-text').textContent = goal.label;
  $('#go').onclick = () => { sfx.tap(); goal.start(); };
  const road = trail('M92 61C83 61 84 27 75 27S67 61 58 61 51 27 42 27 34 61 25 61 17 27 8 27', 'wide')
    + trail('M81 24Q50 0 19 24C2 36 2 59 19 71Q50 95 81 71', 'tall');
  $('#world').innerHTML = road + land.stops.map((game, s) => {
    const done = isDone(viewLand, s);
    const current = goal.stop === s;
    const can = stopOpen(viewLand, s);
    const [x, y] = wideTrail[s];
    const [tx, ty] = tallTrail[s];
    const style = `--x:${x}%;--y:${y}%;--tx:${tx}%;--ty:${ty}%`;
    const status = done ? 'complete' : current ? 'next' : can ? 'open' : 'locked';
    const marker = done ? art('star') : can ? s + 1 : symbol('lock');
    return `<button class="stop ${status}" data-stop="${s}" type="button" style="${style}"
        aria-label="${s + 1}. ${GAMES[game].title}, ${status}" ${can ? '' : 'disabled'} ${current ? 'aria-current="step"' : ''}>
        ${art(game)}<span class="marker" aria-hidden="true">${marker}</span>
        ${current ? '<span class="pointer" aria-hidden="true"></span>' : ''}
      </button>`;
  }).join('');
  if (focus?.dataset?.stop) $(`#world [data-stop="${focus.dataset.stop}"]`)?.focus({ preventScroll: true });
  if (focus?.dataset?.id) $(`#land-letters [data-id="${focus.dataset.id}"]`)?.focus({ preventScroll: true });
}

function showMap(land) {
  show('map');
  viewLand = land;
  drawChips();
  drawMap();
  $('#go').focus({ preventScroll: true });
}

function visitLand(land) {
  if (!LANDS[land]) return;
  sfx.tap();
  if (landOpen(land)) beginLand(land);
  else showMap(land);
}

/* ---------- Playing ---------- */

async function startRun(game, letters, land, practice = false) {
  show('play');
  $('#play-title').textContent = GAMES[game].title;
  $('#play-scene').innerHTML = landscape(LANDS[land].scene);
  $('#host-camel').innerHTML = camel();
  $('#bubble-text').textContent = '';
  $('#hint').hidden = false;
  $('#hint').disabled = $('#hear').disabled = false;
  const mine = new Run(letters, land);
  mine.practice = practice;
  run = mine;
  $('#leave').focus({ preventScroll: true });
  await mine.hold(PLAY[game](mine));
  await mine.wait(250);
  mine.end();
  run = null;
}

function backAction(action, label) {
  leaveGame = action;
  ['#leave', '#prize-leave'].forEach((id) => $(id).setAttribute('aria-label', label));
}

async function playStop(land, stop) {
  if (!stopOpen(land, stop)) return;
  const again = isDone(land, stop);
  const wasDone = landDone(land);
  backAction(() => showMap(land), 'Back to the map');
  await startRun(LANDS[land].stops[stop], landLetters(land), land);
  save.done[stopKey(land, stop)] = true;
  storeSave();
  const finished = !wasDone && landDone(land);
  showPrize(land, stop, again, finished);
}

function returnToGames() {
  if (practiceHome) showHome(); else showMap(viewLand);
  openGames();
}

async function playFree(game) {
  const group = Number(practiceGroup);
  const known = metLetters();
  const pool = known.length ? known : landLetters(0);
  const letters = practiceGroup === '' ? shuffle(pool).sort((a, b) => skillOf(a) - skillOf(b)).slice(0, 4)
    : landLetters(group);
  const land = practiceGroup === '' ? Math.floor(letters[0].index / LETTERS_PER_LAND) : group;
  backAction(returnToGames, 'Back to games');
  await startRun(game, letters, land, true);
  prizeScreen('Well played!', land, 'More games', returnToGames);
  $('#prize-replay').hidden = false;
  $('#prize-replay').onclick = () => playFree(game);
  party(letters);
}

/* ---------- Prizes ---------- */

function prizeScreen(title, land, nextText, onNext) {
  show('prize');
  $('#prize-scene').innerHTML = landscape(LANDS[land]?.scene || 'party');
  $('#prize-title').textContent = title;
  $('#prize-note').textContent = '';
  $('#prize-replay').hidden = true;
  $('#prize-next').hidden = false;
  $('#prize-next-text').textContent = nextText;
  $('#prize-next').onclick = () => { sfx.tap(); onNext(); };
  $('#prize-next').focus({ preventScroll: true });
}

function showPrize(land, stop, again, finished) {
  const id = !again && PRIZES[stopKey(land, stop)];
  const title = finished ? 'Ribbon found!' : stop === 0 && !again ? 'Four new friends!' : 'Well done!';
  const next = finished ? 'Read on' : 'Map';
  prizeScreen(title, land, next, () => finished ? endLand(land) : showMap(land));
  const note = finished ? `The ${LANDS[land].ribbon} ribbon is yours!`
    : CHAPTERS[land].clues[stop] || 'Finish the other stops to find the ribbon.';
  if (!id) {
    if (finished) {
      $('#prize-stage').innerHTML = `<div class="ribbon-win" style="--ribbon:${LANDS[land].color}">${art('echo')}<span>${ribbonCount()} / 7</span></div>`;
      celebrate(42);
      sfx.fanfare();
    } else party(landLetters(land));
    $('#prize-note').textContent = again ? 'Tap a friend to hear its word.' : note;
    say(spoken(again ? title : note));
    return;
  }
  $('#prize-title').textContent = 'A gift for Jamool!';
  $('#prize-next').hidden = true;
  const gift = make(`<button type="button" class="gift" aria-label="Open the present">${art('gift')}</button>`);
  $('#prize-stage').replaceChildren(gift);
  $('#prize-note').textContent = 'Tap to open';
  say(spoken('A gift for Jamool! Tap to open.'));
  gift.onclick = () => {
    gift.disabled = true;
    burstOn(gift);
    save.wear[id.split('-')[0]] = id;
    storeSave();
    $('#prize-title').textContent = PRIZE_ART[id].name;
    $('#prize-stage').innerHTML = `<div class="new-prize">${prizeIcon(id)}</div><div class="proud">${camel('happy-camel')}</div>`;
    $('#prize-note').textContent = note;
    celebrate(32);
    sfx.fanfare();
    say(spoken(note));
    $('#prize-next').hidden = false;
    $('#prize-next').focus({ preventScroll: true });
  };
  gift.focus({ preventScroll: true });
}

function party(letters) {
  const crowd = letters.length > 4;
  const cast = make(`<div class="party${crowd ? ' crowd' : ''}" dir="rtl">
    ${crowd ? '' : `<div class="party-camel">${camel('happy-camel')}</div>`}
    ${letters.map((item, i) => `<button type="button" data-id="${item.id}" style="--i:${i}" aria-label="${item.name}">${friend(item, 'dancing')}</button>`).join('')}</div>`);
  cast.onclick = hearFriend;
  $('#prize-stage').replaceChildren(cast);
  celebrate(25);
  sfx.chime();
}

function hearFriend(event) {
  const button = event.target.closest('[data-id]');
  if (!button) return;
  const item = letterById(button.dataset.id);
  stopMusic?.();
  stopMusic = null;
  burstOn(button);
  say(letterClip(item), wordClip(item));
}

function enterFinale() {
  const pending = pendingEnding();
  if (pending >= 0) endLand(pending);
  else showFinale();
}

function showFinale() {
  const back = () => showMap(LANDS.length - 1);
  backAction(back, 'Back to the map');
  prizeScreen('All 28 friends are home!', null, 'Map', back);
  party(LETTERS);
  $('#prize-note').textContent = 'Tap any friend to hear its word.';
  if (soundOn) stopMusic = startMusic();
}

/* ---------- Practice and collection ---------- */

function openFriends() {
  $('#friends-tip').textContent = `${metLetters().length} of 28 found. Tap a letter to hear it and its word.`;
  $('#friends-grid').innerHTML = LETTERS.map((item) => {
    const met = isMet(item);
    return `<button type="button" data-id="${item.id}" class="${met ? 'met' : ''}" aria-label="${item.name}, ${item.english}${met ? ', collected' : ''}">
      ${met ? friend(item) : letterArt(item)}
      <strong>${item.name}</strong><span lang="ar">${item.word}</span>
      ${picture(item.index)}</button>`;
  }).join('');
  $('#friends-sheet').showModal();
}

function openGames() {
  practiceHome = !$('#home').hidden;
  $('#practice').innerHTML = '<option value="">My letters</option>' + LANDS.map((land, l) =>
    `<option value="${l}">${land.name} · ${landLetters(l).map((i) => i.letter).join(' ')}</option>`).join('');
  $('#practice').value = practiceGroup;
  $('#games-grid').innerHTML = Object.entries(GAMES).map(([id, game]) => `<button type="button" data-game="${id}">${art(id)}${game.title}</button>`).join('');
  $('#games-sheet').showModal();
}

function drawCloset(changed) {
  const owned = ownedPrizes();
  const tip = changed ? PRIZE_ART[changed].name : owned.length ? 'Tap a gift to try it on.' : 'Win gifts on the map!';
  $('#closet-tip').textContent = `${owned.length} of ${Object.keys(PRIZES).length} gifts. ${tip}`;
  $('#closet-camel').innerHTML = camel();
  $('#closet-grid').innerHTML = Object.values(PRIZES).map((id) => {
    const mine = owned.includes(id);
    const on = save.wear[id.split('-')[0]] === id;
    return `<button type="button" data-prize="${id}" ${mine ? '' : 'disabled'} aria-pressed="${on}" aria-label="${mine ? PRIZE_ART[id].name : 'A prize to find'}">${mine ? prizeIcon(id) : art('gift')}</button>`;
  }).join('');
}

function drawGrownUps() {
  const met = metLetters();
  const strong = met.filter((item) => skillOf(item) >= 3);
  $('#grown-summary').textContent = `${nameInText()}: ${met.length} of 28 letters met, ${strong.length} known well.`;
  $('#skill-grid').innerHTML = LETTERS.map((item) => `<span class="${isMet(item) || skillOf(item) ? (skillOf(item) >= 3 ? 'strong' : 'learning') : ''}" lang="ar" title="${item.name}">${item.letter}</span>`).join('');
  $('#all-open').checked = save.allOpen;
  $('#reset').textContent = 'Start over';
  $('#remove-player').textContent = 'Remove player';
  $('#remove-player').hidden = players.list.length < 2;
}

function openGrownUps() {
  $('#gate').hidden = false;
  $('#grown-body').hidden = true;
  $('#grown-sheet').showModal();
}

function setUpGate() {
  const hold = $('#hold');
  let timer = 0;
  const begin = (event) => {
    if (event.type === 'keydown' && (event.repeat || ![' ', 'Enter'].includes(event.key))) return;
    hold.classList.add('holding');
    window.clearTimeout(timer);
    timer = window.setTimeout(() => {
      hold.classList.remove('holding');
      $('#gate').hidden = true;
      $('#grown-body').hidden = false;
      drawGrownUps();
    }, 2000);
  };
  const stop = () => { hold.classList.remove('holding'); window.clearTimeout(timer); };
  ['pointerdown', 'keydown'].forEach((name) => hold.addEventListener(name, begin));
  ['pointerup', 'pointerleave', 'pointercancel', 'keyup', 'blur'].forEach((name) => hold.addEventListener(name, stop));
}

function setSound(on) {
  soundOn = on;
  try { localStorage.setItem('huroof-sound', on ? 'on' : 'off'); } catch { /* Private window. */ }
  document.querySelectorAll('.sound-toggle').forEach((button) => {
    button.innerHTML = symbol(on ? 'voice' : 'silent');
    button.setAttribute('aria-pressed', String(on));
    button.setAttribute('aria-label', on ? 'Mute sound' : 'Turn on sound');
  });
  if (!on) { hush(); stopMusic?.(); stopMusic = null; }
  if (run) { run.showTarget(!on); if (on) run.again(); }
  if (isReading() && on) readPage();
}

/* ---------- Wiring ---------- */
document.querySelectorAll('[data-symbol]').forEach((el) => { el.innerHTML = symbol(el.dataset.symbol); });
document.querySelectorAll('[data-art]').forEach((el) => el.replaceWith(make(art(el.dataset.art))));

document.addEventListener('click', () => { wakeEffects(); unlockVoices(); }, true);
document.querySelectorAll('.sheet').forEach((sheet) => {
  $('.close', sheet).addEventListener('click', () => sheet.close());
  // Tapping the dark area closes a sheet, but only when the tap also started there.
  let startedOutside = false;
  const outside = (event) => { const box = sheet.getBoundingClientRect(); return event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom; };
  sheet.addEventListener('pointerdown', (event) => { startedOutside = outside(event); });
  sheet.addEventListener('click', (event) => { if (startedOutside && event.detail && outside(event)) sheet.close(); });
  sheet.addEventListener('close', () => {
    // close fires later. Never cancel the first instruction of a newly started game.
    if (sheet.id === 'friends-sheet') hush();
    if (sheet.id === 'grown-sheet' && !$('#map').hidden) drawMap();
  });
});
document.querySelectorAll('.sound-toggle').forEach((button) => button.addEventListener('click', () => setSound(!soundOn)));

$('#start').addEventListener('click', () => {
  sfx.tap();
  if (players.list.length > 1 && !chosen) openPlayers(); else enterMap();
});
document.querySelectorAll('.open-players').forEach((chip) => chip.addEventListener('click', () => { sfx.tap(); openPlayers(); }));
$('#players-grid').addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (!button) return;
  sfx.tap();
  if (button.dataset.player) pickPlayer(Number(button.dataset.player));
  else editPlayer(players.list.find(({ id }) => id === Number(button.dataset.edit)) || null);
});
$('#faces').addEventListener('change', () => { sfx.pop(); hintName(); });
$('#player-back').addEventListener('click', () => { sfx.tap(); drawPlayers(); });
$('#player-form').addEventListener('submit', (event) => {
  event.preventDefault();
  const name = $('#player-name').value.trim();
  if (editing) { Object.assign(editing, { name, face: pickedFace() }); storePlayers(); } else addPlayer(name, pickedFace());
  sfx.chime();
  drawPlayers();
  drawChips();
  $(`[data-player="${(editing || players.list.at(-1)).id}"]`).focus();
});
$('#home-camel').onclick = () => {
  const item = letterById('jeem');
  sfx.boing();
  burstOn($('#home-camel'));
  say(letterClip(item), wordClip(item));
};
$('#back-home').onclick = showHome;
$('#world').onclick = (event) => {
  const stop = event.target.closest('.stop');
  if (!stop || stop.disabled) return;
  sfx.tap();
  playStop(viewLand, Number(stop.dataset.stop));
};
$('#next-land').onclick = () => visitLand(viewLand + 1);
$('#prev-land').onclick = () => visitLand(viewLand - 1);
$('#land-letters').onclick = hearFriend;
$('#friends-grid').onclick = hearFriend;
$('#practice').onchange = (event) => { practiceGroup = event.target.value; };
$('#hint').onclick = () => { sfx.tap(); run?.hint(); };
$('#leave').onclick = $('#prize-leave').onclick = () => { sfx.tap(); leaveGame(); };
$('#hear').onclick = () => { if (soundOn || run?.replayVisual) run?.again(); else setSound(true); };
$('#open-book').onclick = $('#open-story').onclick = $('#lands').onclick = openStories;
document.querySelectorAll('.open-friends').forEach((button) => { button.onclick = openFriends; });
document.querySelectorAll('.open-games').forEach((button) => { button.onclick = openGames; });
document.querySelectorAll('.open-grown').forEach((button) => { button.onclick = openGrownUps; });
$('#open-closet').addEventListener('click', () => { drawCloset(); $('#closet-sheet').showModal(); });
$('#games-grid').addEventListener('click', (event) => {
  const button = event.target.closest('[data-game]');
  if (!button) return;
  $('#games-sheet').close();
  playFree(button.dataset.game);
});
$('#closet-grid').addEventListener('click', (event) => {
  const button = event.target.closest('[data-prize]');
  if (!button) return;
  const id = button.dataset.prize;
  const slot = id.split('-')[0];
  if (save.wear[slot] === id) delete save.wear[slot]; else save.wear[slot] = id;
  storeSave();
  sfx.pop();
  drawCloset(id);
  $(`[data-prize="${id}"]`).focus({ preventScroll: true });
});
$('#all-open').addEventListener('change', (event) => { save.allOpen = event.target.checked; storeSave(); });
$('#reset').addEventListener('click', () => {
  const button = $('#reset');
  if (button.textContent === 'Start over') { button.textContent = `Erase ${nameInText()}’s progress?`; return; }
  save = blankSave();
  storeSave();
  $('#grown-sheet').close();
  showHome();
});
$('#remove-player').addEventListener('click', () => {
  const button = $('#remove-player');
  if (button.textContent === 'Remove player') { button.textContent = `Remove ${nameInText()} and their progress?`; return; }
  removePlayer(players.current);
  chosen = false;
  $('#grown-sheet').close();
  showHome();
});
document.addEventListener('visibilitychange', () => { if (document.hidden) { hush(); stopMusic?.(); stopMusic = null; } });
setUpGate();
window.speechSynthesis?.getVoices(); // Asks the browser to load its voices early.
document.addEventListener('keydown', (event) => {
  if ($('dialog[open]') || event.altKey || event.ctrlKey || event.metaKey) return;
  if (event.key === 'Escape') {
    if (isReading()) closeStory(false);
    else if (!$('#play').hidden || !$('#prize').hidden) leaveGame();
    else if (!$('#map').hidden) showHome();
  } else if (isReading()) {
    if (event.key === 'ArrowLeft') $('#story-prev').click();
    if (event.key === 'ArrowRight') $('#story-next').click();
  } else if (!$('#map').hidden) {
    if (event.key === 'ArrowLeft') $('#next-land').click();
    if (event.key === 'ArrowRight') $('#prev-land').click();
  }
});

try { soundOn = localStorage.getItem('huroof-sound') !== 'off'; } catch { /* Private window. */ }
setSound(soundOn);
showHome();
// Re-measure on slow connections without sending a player back to the start screen.
document.fonts.load('700 100px "Baloo Bhaijaan 2"', 'ابجد').then(() => {
  glyphSizes.clear();
  if (!$('#map').hidden) drawMap();
}).catch(() => {});
if (location.protocol !== 'file:') preloadClips();
