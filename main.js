/* Screens, the map, prizes and the sheets. */

let run = null;
let stopMusic = null;
const LAND_ART = ['oasis', 'dunes', 'farm', 'beach', 'night', 'market', 'palace'];

function show(id) {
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
  $('#home-scene').innerHTML = scenery(0);
  $('#home-camel').innerHTML = camel();
  const met = metLetters();
  // Before the story, everyone is home. Afterwards, only the friends you have found.
  const cast = save.story ? shuffle(met).slice(0, 5) : [0, 3, 9, 15, 25].map((i) => LETTERS[i]);
  $('#home-friends').innerHTML = cast.map((item, i) => `<span style="--i:${i}">${friend(item)}</span>`).join('');
  const next = nextStop();
  $('.home-subtitle').textContent = next ? (save.story ? `The wind is waiting. ${28 - met.length} letter friends are still out there.` : 'Bring 28 letter friends home with Jamool.') : 'Every letter is home. The safari is complete!';
}

async function tellStory() {
  const start = $('#home-start');
  start.hidden = true;
  const line = async (text) => {
    $('#story').textContent = text;
    await Promise.all([say(spoken(text)), pause(1900)]);
  };
  await line('This is Jamool, the kindest camel in the desert.');
  await line('His letter friends love to sing their Arabic sounds.');
  $('#home-friends').classList.add('blown');
  sfx.whoosh();
  await line('Oh no! A bright wind blew the letters away!');
  await line('They are hiding across seven magical lands.');
  await line('Let’s follow the trail and bring every friend home!');
  $('#home-friends').classList.remove('blown');
  $('#story').textContent = '';
  start.hidden = false;
  save.story = true;
  storeSave();
}

function chapterFor(land) { return STORY_CHAPTERS[Math.max(0, Math.min(STORY_CHAPTERS.length - 1, land))]; }

function readChapter(land) {
  const chapter = chapterFor(land);
  say(spoken(`${chapter.title}. ${chapter.body} ${chapter.mission}`));
}

function openChapter(land, force = false) {
  if (!force && save.chapters[land]) return;
  const chapter = chapterFor(land);
  save.chapters[land] = true;
  storeSave();
  $('#chapter-label').textContent = `Chapter ${land + 1} · ${LANDS[land].name}`;
  $('#story-title').textContent = chapter.title;
  $('#story-body').textContent = chapter.body;
  $('#story-mission').textContent = `Your mission · ${chapter.mission}`;
  $('#story-start').textContent = land === 0 ? 'Start the search →' : `Enter ${LANDS[land].name} →`;
  $('#story-sheet').showModal();
  $('#story-start').focus({ preventScroll: true });
  readChapter(land);
}

function openStoryChapters() {
  const next = nextStop();
  openChapter(next ? next.land : LANDS.length - 1, true);
}

// The story comes first for a new player, then the map.
async function enterMap() {
  if (!save.story) {
    if ($('#home').hidden) showHome();
    await tellStory();
  }
  showMap();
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
    chip.innerHTML = playerLabel(currentPlayer());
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
      <button class="player-edit" type="button" data-edit="${player.id}" aria-label="Change ${safeText(playerName(player))}’s name or picture"><span aria-hidden="true">✏️</span></button>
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
  if (id !== players.current) switchPlayer(id);
  // Closing the sheet stops any sound, so start once it has closed.
  $('#players-sheet').addEventListener('close', enterMap, { once: true });
  $('#players-sheet').close();
}

/* ---------- Map ---------- */

function drawMap() {
  const next = nextStop();
  $('#world').innerHTML = LANDS.map((land, l) => {
    const open = landOpen(l);
    return `<section class="land${open ? '' : ' closed'}" data-land="${l}" aria-label="${land.name}" dir="ltr">
      ${scenery(l, true)}
      <div class="land-sign"><h2>${land.name}</h2><div>${landLetters(l).map((item) => (isMet(item) ? friend(item) : `<svg class="friend" viewBox="0 0 200 224" aria-hidden="true"><path d="M100 24C150 24 176 88 176 134C176 182 144 208 100 208C56 208 24 182 24 134C24 88 50 24 100 24Z" fill="#fff" opacity=".75"/>${glyph(item.letter, 100, 128, 80, 80, 90, '#9aa3b8')}</svg>`)).join('')}</div></div>
      ${land.stops.map((game, s) => {
        const [x, y] = STOP_SPOTS[s];
        const done = isDone(l, s);
        const current = next && next.land === l && next.stop === s;
        const can = stopOpen(l, s);
        return `<button class="stop${done ? ' done' : ''}${current ? ' current' : ''}${s === 4 ? ' last' : ''}" type="button" data-land="${l}" data-stop="${s}" style="left:${x / 8.8}%;top:${y / 8}%" ${can ? '' : 'disabled'} aria-label="${GAMES[game].title}${done ? ', done' : can ? '' : ', not open yet'}"><span aria-hidden="true">${GAMES[game].icon}</span>${done ? '<em aria-hidden="true">⭐</em>' : ''}</button>`;
      }).join('')}
    </section>`;
  }).join('') + '<div class="walker" id="walker" aria-hidden="true"></div>';
  $('#walker').innerHTML = camel();
  $('#open-friends').innerHTML = friend(metLetters().at(-1) || LETTERS[1]);
  $('#go-text').textContent = next ? 'Next stop' : 'Party!';
}

// Where a stop sits inside the scrolling world, measured from its left edge.
function placeWalker({ land, stop }, animate) {
  const world = $('#world');
  const button = $(`.stop[data-land="${land}"][data-stop="${stop}"]`);
  const walker = $('#walker');
  const area = world.getBoundingClientRect();
  const box = button.getBoundingClientRect();
  // In a right-to-left scroller, "right" offsets grow towards the end of the journey.
  const right = area.right - (box.left + box.width / 2) - world.scrollLeft;
  walker.style.transition = animate && !calm() ? '' : 'none';
  walker.classList.toggle('walking', animate && !calm());
  walker.style.right = `${right}px`;
  walker.style.top = `${box.top + box.height / 2 - area.top}px`;
  world.scrollTo({ left: Math.min(0, world.clientWidth / 2 - right), behavior: animate && !calm() ? 'smooth' : 'auto' });
  window.setTimeout(() => walker.classList.remove('walking'), 1300);
}

const lastStop = { land: LANDS.length - 1, stop: 4 };

function showMap(from) {
  run?.end();
  run = null;
  stopMusic?.();
  stopMusic = null;
  hush();
  $('.reveal')?.remove();
  show('map');
  drawChips();
  drawMap();
  const next = nextStop() || lastStop;
  placeWalker(from || next, false);
  const met = metLetters().length;
  $('#quest-progress').textContent = `${met} / 28 letter friends home`;
  if (nextStop()) {
    const nextLand = LANDS[nextStop().land];
    $('#quest-next').textContent = `${GAMES[nextLand.stops[nextStop().stop]].title} is next in ${nextLand.name}.`;
  } else {
    $('#quest-next').textContent = 'The whole alphabet is home. Time for a party!';
  }
  if (nextStop() && nextStop().stop === 0 && !save.chapters[nextStop().land]) {
    window.setTimeout(() => { if (!$('#map').hidden) openChapter(nextStop().land); }, 520);
  }
  if (from && (from.land !== next.land || from.stop !== next.stop)) {
    window.setTimeout(() => {
      if ($('#map').hidden) return;
      placeWalker(next, true);
      [0, 250, 500, 750].forEach((ms) => window.setTimeout(sfx.step, ms));
    }, 350);
  }
  $('#go').focus({ preventScroll: true });
}

/* ---------- Playing ---------- */

async function startRun(game, letters, land) {
  run?.end();
  $('.reveal')?.remove();
  show('play');
  $('#play-title').textContent = GAMES[game].title;
  $('#play-land').textContent = LANDS[land].name;
  $('#play-game').textContent = GAMES[game].title;
  $('#play-scene').innerHTML = `<img class="land-art" src="assets/lands/${LAND_ART[land]}.webp" alt="" />${scenery(land)}`;
  $('#play').classList.toggle('night', land === 4);
  $('#host-camel').innerHTML = camel();
  $('#bubble-text').textContent = '';
  const mine = new Run(letters, land);
  run = mine;
  await mine.hold(PLAY[game](mine));
  await mine.wait(250);
  mine.end();
  run = null;
}

async function playStop(land, stop) {
  const again = isDone(land, stop);
  await startRun(LANDS[land].stops[stop], landLetters(land), land);
  save.done[`${land}-${stop}`] = true;
  storeSave();
  showPrize(land, stop, again);
}

async function playFree(game) {
  const known = metLetters();
  const letters = shuffle(known.length >= 4 ? known : LETTERS.slice(0, 4)).sort((a, b) => skillOf(a) - skillOf(b)).slice(0, 4);
  const land = Math.floor(pickOne(letters).index / LETTERS_PER_LAND);
  await startRun(game, letters, land);
  showParty(letters, land, 'Well done!', null);
}

/* ---------- Prizes and parties ---------- */

function showPrizeScreen(title, land, from) {
  show('prize');
  $('#prize-title').textContent = title;
  $('#prize-scene').innerHTML = scenery(land);
  $('#prize').classList.toggle('night', land === 4);
  $('#prize-next').onclick = () => { sfx.tap(); showMap(from); };
  $('#prize-next').hidden = false;
}

function showPrize(land, stop, again) {
  const from = { land, stop };
  const id = PRIZES[`${land}-${stop}`];
  const lastOne = stop === LANDS[land].stops.length - 1;
  if (again || !id) {
    showParty(landLetters(land), land, stop === 0 && !again ? 'Four new friends!' : 'Hooray!', from);
    return;
  }
  showPrizeScreen('A present for Jamool!', land, from);
  const next = $('#prize-next');
  next.hidden = true;
  const gift = make('<button class="gift" type="button" aria-label="Open the present"><svg viewBox="0 0 200 200" aria-hidden="true"><rect x="28" y="82" width="144" height="104" rx="12" fill="#ff7f6e"/><rect x="86" y="82" width="28" height="104" fill="#ffd84f"/><g class="lid"><rect x="16" y="54" width="168" height="38" rx="10" fill="#e2574c"/><rect x="86" y="54" width="28" height="38" fill="#ffe27a"/><path d="M100 54Q50 60 52 28Q76 6 100 54Q124 6 148 28Q150 60 100 54Z" fill="#ffd84f" stroke="#e39e12" stroke-width="5"/></g></svg></button>');
  $('#prize-stage').replaceChildren(gift);
  say(spoken('A present for Jamool! Open it!'));
  gift.addEventListener('click', async () => {
    gift.disabled = true;
    gift.classList.add('opening');
    sfx.hatch();
    await pause(550);
    if ($('#prize').hidden) return;
    save.wear[id.split('-')[0]] = id;
    storeSave();
    $('#prize-title').textContent = `${PRIZE_ART[id].name}!`;
    $('#prize-stage').innerHTML = `<div class="new-prize">${prizeIcon(id)}</div><div class="proud">${camel('happy-camel')}</div>`;
    celebrate(40);
    sfx.fanfare();
    window.setTimeout(() => { if (!$('#prize').hidden) say(spoken(`Wow! ${PRIZE_ART[id].name}!`)); }, 900);
    next.hidden = false;
    if (lastOne) next.onclick = () => { sfx.tap(); showParty(landLetters(land), land, nextStop() ? `${LANDS[land].name} is home again!` : 'All the letters are home!', from); };
    next.focus({ preventScroll: true });
  }, { once: true });
  gift.focus({ preventScroll: true });
}

// A little dance. Tap a friend to hear its letter and word.
function showParty(letters, land, title, from) {
  showPrizeScreen(title, land, from);
  const party = make(`<div class="party${letters.length > 4 ? ' crowd' : ''}" dir="rtl"><div class="party-camel">${camel('happy-camel')}</div>${letters.map((item, i) => `<button type="button" data-id="${item.id}" style="--i:${i}" aria-label="${item.name}">${friend(item, 'dancing')}</button>`).join('')}</div>`);
  party.addEventListener('click', (event) => {
    const button = event.target.closest('[data-id]');
    if (!button) return;
    const item = letterById(button.dataset.id);
    stopMusic?.();
    stopMusic = null;
    burstOn(button);
    say(letterClip(item), wordClip(item));
  });
  $('#prize-stage').replaceChildren(party);
  celebrate(30);
  say(spoken(title));
  stopMusic?.();
  stopMusic = startMusic();
  $('#prize-next').focus({ preventScroll: true });
}

/* ---------- Sheets ---------- */

function openFriends() {
  $('#friends-grid').innerHTML = LETTERS.map((item) => {
    const met = isMet(item);
    return `<button type="button" data-id="${item.id}" class="${met ? 'met' : ''}" aria-label="${item.name}${met ? `, ${item.english}` : ', still lost'}">${met ? friend(item) : egg(item)}<span lang="ar">${met ? `${item.word} ${item.emoji}` : item.letter}</span></button>`;
  }).join('');
  $('#friends-sheet').showModal();
}

function openGames() {
  $('#games-grid').innerHTML = Object.entries(GAMES).filter(([id]) => id !== 'hatch').map(([id, game]) => `<button type="button" data-game="${id}"><span aria-hidden="true">${game.icon}</span>${game.title}</button>`).join('');
  $('#games-sheet').showModal();
}

function drawCloset() {
  const owned = ownedPrizes();
  $('#closet-camel').innerHTML = camel();
  $('#closet-grid').innerHTML = Object.values(PRIZES).map((id) => {
    const mine = owned.includes(id);
    const on = save.wear[id.split('-')[0]] === id;
    return `<button type="button" data-prize="${id}" ${mine ? '' : 'disabled'} aria-pressed="${on}" aria-label="${mine ? PRIZE_ART[id].name : 'A prize to find'}">${mine ? prizeIcon(id) : '<span aria-hidden="true">🎁</span>'}</button>`;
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
  document.querySelectorAll('.sound-toggle').forEach((button) => {
    button.textContent = on ? '🔊' : '🔇';
    button.setAttribute('aria-pressed', String(on));
  });
  if (!on) hush();
  if (run) { run.showTarget(!on); if (on) run.again(); }
}

/* ---------- Wiring ---------- */

document.addEventListener('click', () => { wakeEffects(); unlockVoices(); }, true);
document.querySelectorAll('.sheet').forEach((sheet) => {
  $('.close', sheet).addEventListener('click', () => sheet.close());
  // Tapping the dark area closes a sheet, but only when the tap also started there.
  let startedOutside = false;
  const outside = (event) => { const box = sheet.getBoundingClientRect(); return event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom; };
  sheet.addEventListener('pointerdown', (event) => { startedOutside = outside(event); });
  sheet.addEventListener('click', (event) => { if (startedOutside && event.detail && outside(event)) sheet.close(); });
  sheet.addEventListener('close', () => { hush(); if (!$('#map').hidden) showMap(); });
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
$('#home-camel').addEventListener('click', () => {
  sfx.boing();
  const body = $('.camel', $('#home-camel'));
  body.classList.remove('happy-camel');
  void body.getBoundingClientRect();
  body.classList.add('happy-camel');
});
$('#world').addEventListener('click', (event) => {
  const stop = event.target.closest('.stop');
  if (!stop) return;
  sfx.tap();
  playStop(Number(stop.dataset.land), Number(stop.dataset.stop));
});
$('#go').addEventListener('click', () => {
  sfx.tap();
  const next = nextStop();
  if (next) playStop(next.land, next.stop); else showParty(LETTERS, LANDS.length - 1, 'All the letters are home!', lastStop);
});
$('#leave').addEventListener('click', () => { sfx.tap(); showMap(); });
$('#hear').addEventListener('click', () => { if (!soundOn) setSound(true); else run?.again(); });
$('#open-friends').addEventListener('click', openFriends);
$('#open-story').addEventListener('click', () => { sfx.tap(); openStoryChapters(); });
$('#open-games').addEventListener('click', openGames);
$('#open-closet').addEventListener('click', () => { drawCloset(); $('#closet-sheet').showModal(); });
$('#open-grown-ups').addEventListener('click', openGrownUps);
$('#story-read').addEventListener('click', () => { sfx.tap(); readChapter(Number($('#chapter-label').textContent.match(/Chapter (\d+)/)?.[1] || 1) - 1); });
$('#story-start').addEventListener('click', () => { sfx.tap(); hush(); $('#story-sheet').close(); });
$('#friends-grid').addEventListener('click', (event) => {
  const button = event.target.closest('[data-id]');
  if (!button) return;
  const item = letterById(button.dataset.id);
  say(letterClip(item), ...(isMet(item) ? [wordClip(item)] : []));
});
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
  drawCloset();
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
window.addEventListener('resize', () => { if (!$('#map').hidden) placeWalker(nextStop() || lastStop, false); });
document.addEventListener('visibilitychange', () => { if (document.hidden) { hush(); stopMusic?.(); stopMusic = null; } });
setUpGate();
window.speechSynthesis?.getVoices(); // Asks the browser to load its voices early.
preloadClips();

// Letters are measured to centre them, so wait briefly for the font.
Promise.race([document.fonts.load('700 100px "Baloo Bhaijaan 2"', 'ابجد').catch(() => {}), pause(2500)]).then(showHome);
