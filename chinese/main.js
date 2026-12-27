'use strict';

let landIndex = 0;
let session = null;
let helloTimer;
const sheet = $('#sheet');
const sheetBody = $('#sheet-body');

function setScreen(name) {
  clearTimeout(helloTimer);
  $('#hello').replaceChildren();
  if (sheet.open) sheet.close();
  if (session) session.stop();
  session = null;
  hush();
  $('#celebration').replaceChildren();
  $$('.screen').forEach(section => { section.hidden = section.id !== name; });
  if (name !== 'play') $('#arena').replaceChildren();
}
function drawControls() {
  const current = player();
  $$('[data-act="players"]').forEach(button => {
    button.innerHTML = `${face(current.face)}<b dir="auto">${escaped(playerName(current))}</b>${icon('down')}`;
    button.setAttribute('aria-label', `${playerName(current)} is playing. Choose player`);
  });
  $$('[data-act="sound"]').forEach(button => {
    button.innerHTML = icon(state.sound ? 'sound' : 'mute');
    button.setAttribute('aria-pressed', String(state.sound));
  });
  $('#start-label').textContent = nextLand() > -1 && Object.keys(current.done).length ? 'Continue' : 'Play';
}
function homeMessage(item) {
  clearTimeout(helloTimer);
  const bubble = $('#hello');
  if (item) {
    say(item);
    bubble.innerHTML = `${pinyin(item)} · ${item.meaning}`;
  } else {
    speak('Hello! I’m Lin.');
    bubble.textContent = 'Hello! I’m Lin.';
  }
  pop($('#home-lin'));
  helloTimer = setTimeout(() => bubble.replaceChildren(), 1800);
}

function setupHome() {
  $$('[data-icon]').forEach(el => { el.innerHTML = icon(el.dataset.icon); });
  $('.floating-tiles').innerHTML = HANZI.slice(0,3).map(item =>
    `<button class="talisman" data-sample="${item.id}" aria-label="${item.char}, ${item.pinyin}, ${item.meaning}">${ink(item)}</button>`
  ).join('') + icon('sparkle').repeat(3);
  $('#petals').innerHTML = Array.from({length: 9}, (_, i) =>
    `<i style="--x:${16 + (i * 53 % 98)}%;--period:${12 + i % 5}s;--delay:-${i * 3.4}s"></i>`
  ).join('');
  $('#home-lin').onclick = () => homeMessage();
  $$('[data-sample]').forEach(button => {
    button.onclick = () => {
      homeMessage(itemById(button.dataset.sample));
      burst(button);
    };
  });
  $('#start').onclick = () => showMap(Math.max(0, nextLand()));
  drawControls();
}
setupHome();
/* Trail navigation. The dots and buttons share one coordinate system per orientation. */
function scenery(el, land) {
  el.style.setProperty('--scene', `url("assets/${LANDS[land].art}.webp")`);
}
const portraitMap = matchMedia('(max-aspect-ratio: 9/10)');
function drawTrail() {
  const stops = LANDS[landIndex].stops;
  const current = firstStop(landIndex);
  const tall = portraitMap.matches;
  const points = tall ? [[24,84],[72,71],[32,48],[74,28],[30,9]]
    : [[12,67],[31,37],[50,66],[69,34],[88,56]];
  const path = tall
    ? 'M-7 80 Q6 86 24 84 C60 82 72 83 72 71 S32 62 32 48 S74 43 74 28 S30 27 30 9'
    : 'M-5 52 Q3 69 12 67 C21 66 22 37 31 37 S41 66 50 66 S60 34 69 34 S78 56 88 56';
  const line = `<svg class="route" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
    <path d="${path}"/><path d="${path}"/><path d="${path}"/></svg>`;
  $('#trail').innerHTML = line + stops.map((key, i) => {
    const done = isDone(landIndex, i), open = stopOpen(landIndex, i);
    const active = i === current && open;
    const [x,y] = points[i];
    const label = GAMES[key].title;
    return `<div class="place${active ? ' active' : ''}" style="left:${x}%;top:${y}%">
      ${active || (i === stops.length - 1 && current === -1) ? `<div class="walker">${panda()}</div>` : ''}
      <button class="stop${done ? ' done' : ''}" data-stop="${i}" data-land="${landIndex}"
        aria-label="${i + 1}. ${label}${done ? ', completed' : open ? '' : ', locked'}"
        ${active ? 'aria-current="step"' : ''} ${open ? '' : 'disabled'}>
        ${sprite(key)}<span class="number">${done ? icon('star') : open ? i + 1 : icon('lock')}</span>
      </button>
      <span class="stop-label">${label}</span>
    </div>`;
  }).join('');
}
function drawLand() {
  const land = LANDS[landIndex], current = firstStop(landIndex), next = nextLand();
  const locked = current >= 0 && !stopOpen(landIndex,current);
  scenery($('#map'), landIndex);
  $('#prev-land').disabled = landIndex === 0;
  $('#next-land').disabled = landIndex === LANDS.length - 1;
  $('#land-count').textContent = `Land ${landIndex + 1} of ${LANDS.length}`;
  $('#land-title').textContent = land.name;
  $('#land-list').setAttribute('aria-label', `${land.name}. Choose a land`);
  $('#land-chars').innerHTML = landChars(landIndex).map(item => miniCard(item, isDone(landIndex,0))).join('');
  drawTrail();
  const go = $('#next-button');
  let label = 'Next stop';
  if (locked) label = 'Back to my trail';
  else if (current === -1) label = next === -1 ? 'Celebrate!' : 'Next land';
  else if (current === 0) label = 'Let’s go!';
  go.innerHTML = icon('play') + `<span>${label}</span>`;
  $('#map-status').textContent = `${land.name}. ${Object.keys(player().done).length} of ${TOTAL} stops complete. ` +
    (locked ? 'Finish the earlier lands first.' : current === -1 ? 'Land complete.' : `Next is ${GAMES[land.stops[current]].title}.`);
}
function showMap(land = landIndex) {
  setScreen('map');
  landIndex = clamp(land, 0, LANDS.length - 1);
  drawControls();
  drawLand();
  $('#next-button').focus({preventScroll:true});
}

function advance() {
  const current = firstStop(landIndex);
  if (current >= 0 && stopOpen(landIndex,current)) startStop(current);
  else if (nextLand() >= 0) showMap(nextLand());
  else celebrateAll();
}
$('#prev-land').onclick = () => showMap(landIndex - 1);
$('#next-land').onclick = () => showMap(landIndex + 1);
$('#next-button').onclick = advance;
$('#land-list').onclick = showLands;
$('#trail').onclick = event => {
  const stop = event.target.closest('[data-stop]');
  if (stop) startStop(Number(stop.dataset.stop));
};
portraitMap.addEventListener('change', () => { if (!$('#map').hidden) drawTrail(); });

function startStop(index) {
  if (!stopOpen(landIndex, index)) return;
  if (index === 0 && !isDone(landIndex, 0) && !player().chapters[landIndex]) {
    showStory();
    return;
  }
  startActivity(LANDS[landIndex].stops[index], landChars(landIndex), index);
}
function startActivity(game, items, stop = null) {
  setScreen('play');
  scenery($('#play'), landIndex);
  $('#play-title').textContent = GAMES[game].title;
  $('#coach-lin').innerHTML = panda();
  const run = new Activity(game, items, stop);
  session = run;
  run.begin();
}
$('#leave').onclick = () => showMap();
$('#repeat').onclick = () => {
  if (!state.sound) setSound(true);
  else session?.repeat();
};

function miniCard(item, known = true) {
  return `<button class="mini-card" data-voice="${item.id}" aria-label="${item.char}, ${item.pinyin}, ${item.meaning}" ${known ? '' : 'disabled'}>
    ${glyph(item)}${known ? pinyin(item) : ''}
  </button>`;
}
function showReward(run) {
  if (session !== run) return;
  const {game, items, stopIndex: stop} = run;
  const free = stop === null, first = !free && !isDone(landIndex, stop);
  const prize = first ? prizeFor(stop) : -1;
  if (first) {
    player().done[keyFor(landIndex, stop)] = true;
    if (prize >= 0) player().wear[SLOTS[prize]] = landIndex;
    storeGame();
  }
  const all = nextLand() === -1 && first;
  const last = landDone(landIndex) && first;
  setScreen('finish');
  scenery($('#finish'),landIndex);
  const title = all ? 'You lit every lantern!' : last ? `${LANDS[landIndex].name} is glowing!` :
    first && game === 'meet' ? 'Four new characters!' : 'Well done!';
  const message = prize >= 0 ? `Lin won a ${REWARDS[landIndex][prize].toLowerCase()}!` :
    (free ? 'Practice complete' : `${Object.keys(player().done).length} of ${TOTAL} stops complete`);
  const choice = free || !first ? 'Back to map' : all ? 'Celebrate!' : last ? 'Next land' : 'Next stop';
  $('#prize').innerHTML = `<span class="rating">${icon('star').repeat(3)}</span><h1>${title}</h1>
    <p>${message}</p><div class="winnings">${panda()}<div class="new-items">${items.map(item => miniCard(item)).join('')}</div></div>
    <div class="actions">${first ? `<button class="round" id="reward-map" data-act="map" aria-label="Back to map">${icon('map')}</button>` : ''}
      <button class="go" id="finish-next">${choice}${icon('right')}</button></div>`;
  $('#finish-next').onclick = () => {
    if (all) celebrateAll();
    else if (last) showMap(nextLand());
    else if (first && firstStop(landIndex) === stop + 1) startStop(stop+1);
    else showMap();
  };
  $('#finish-next').focus({preventScroll:true});
  burst($('#prize'), 50);
  effect('win');
  speak(title);
}
function celebrateAll() {
  setScreen('finish');
  scenery($('#finish'),LANDS.length - 1);
  $('#prize').innerHTML = `<h1>The lantern festival!</h1>
    <p>You found all ${HANZI.length} characters and finished all ${TOTAL} stops.</p>
    <div class="all-chars">${HANZI.map(item => miniCard(item)).join('')}</div>
    <div class="actions"><button class="round" id="party-again" aria-label="Celebrate again">${icon('again')}</button>
    <button class="go" data-act="map">Back to map</button></div>`;
  const shower = () => { effect('win'); burst($('#prize'),70); };
  $('#party-again').onclick = shower;
  shower();
  $('#prize .go').focus({preventScroll:true});
}
/* A single native dialog manages focus, keyboard cancellation and scrolling. */
let gateTimer;
function clearGate() {
  clearTimeout(gateTimer);
  $('#hold-button')?.classList.remove('holding');
}
function dialog(title, html, kind = '', focus = '') {
  clearGate();
  hush();
  sheet.className = `paper ${kind}`;
  $('#sheet-title').textContent = title;
  sheetBody.innerHTML = html;
  if (!sheet.open) sheet.showModal();
  sheet.scrollTop = 0;
  (focus ? $(focus, sheet) : $('#close-sheet'))?.focus({preventScroll:true});
}
function closeSheet() {
  clearGate();
  hush();
  sheet.close();
}
$('#close-sheet').onclick = closeSheet;
sheet.addEventListener('cancel', () => { clearGate(); hush(); });
let outside = false;
const offSheet = e => {
  const r = sheet.getBoundingClientRect();
  return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
};
sheet.addEventListener('pointerdown', e => { outside = offSheet(e); });
sheet.addEventListener('click', e => { if (outside && e.detail && offSheet(e)) closeSheet(); });

function showStory() {
  const land = LANDS[landIndex], current = firstStop(landIndex);
  const canStart = current >= 0 && stopOpen(landIndex,current);
  if (canStart && !player().chapters[landIndex]) {
    player().chapters[landIndex] = true;
    storeGame();
  }
  dialog(land.name, `<div class="story-body">
    <div class="scene-card">${panda()}</div>
    <div><p class="kicker">Chapter ${landIndex + 1}</p><p>${land.story}</p>
    <div class="story-chars">${landChars(landIndex).map(item => miniCard(item)).join('')}</div></div>
  </div><div class="actions">${findVoice('en') ? `<button class="soft" id="narrate">${icon('sound')}Read aloud</button>` : ''}
    <button class="go" id="story-start">${canStart ? (current === 0 ? 'Light the lanterns' : 'Continue') : 'Back to map'}${icon('right')}</button></div>`, 'story-sheet', '#story-start');
  scenery($('.scene-card'),landIndex);
  $('#story-start').onclick = () => { closeSheet(); if (canStart) startStop(current); };
  const read = () => {
    if (!state.sound) setSound(true);
    speak(land.story);
  };
  if ($('#narrate')) $('#narrate').onclick = read;
  if (state.sound) speak(land.story);
}
function showLands() {
  dialog('Choose a land', `<div class="lands-list">${LANDS.map(land => {
    const done = land.stops.filter((_,i) => isDone(land.index,i)).length;
    const locked = !stopOpen(land.index,0);
    return `<button data-land-id="${land.index}" class="land-row" aria-current="${landIndex === land.index}">
      <span>${land.index + 1}</span><b>${land.name}</b>
      <span>${locked ? icon('lock') : icon('star') + done + ' / ' + land.stops.length}</span>
    </button>`;
  }).join('')}</div>`, 'compact');
  $$('[data-land-id]').forEach(el => { el.onclick = () => showMap(Number(el.dataset.landId)); });
}
function showGames() {
  const known = collected();
  dialog('Pick a game', `<p>Practise ${known.length ? 'the characters in your book' : 'the first four characters'}. Your place on the trail stays the same.</p>
    <div class="game-list">${Object.entries(GAMES).map(([id,game]) =>
      `<button data-game="${id}" aria-label="${game.title}">${sprite(id)}<b>${game.title}</b><small>${game.hint}</small></button>`
    ).join('')}</div>`, 'games-sheet');
  $$('[data-game]').forEach(button => {
    button.onclick = () => {
      const pool = known.length >= 4 ? known : landChars(0);
      const practice = shuffled(pool).sort((a,b) => skill(a)-skill(b)).slice(0,4);
      startActivity(button.dataset.game, practice);
    };
  });
}

function showBook() {
  const count = collected().length;
  dialog('My character book', `<p>${count} of ${HANZI.length} characters collected. ${count ? 'Tap one to hear it again.' : 'Light four lanterns to start your book.'}</p>
    <div class="book-grid">${HANZI.map(item => {
      const found = isDone(item.land,0);
      return `<button class="entry" data-entry="${item.id}" ${found ? '' : 'disabled'}>
        ${found ? picture(item) + glyph(item) + pinyin(item) + `<small>${item.meaning}</small>` : glyph(item) + icon('lock')}
      </button>`;
    }).join('')}</div>`, 'book-sheet');
  $$('[data-entry]').forEach(el => {
    el.onclick = () => {
      const item = itemById(el.dataset.entry);
      dialog(item.meaning, `<div class="book-page">${learningCard(item)}</div>
        <div class="actions">
          <button data-act="book" class="soft">${icon('left')} My book</button>
          <button class="go" id="write-one">${sprite('trace')} Write it</button>
        </div>`, 'compact');
      $('#write-one').onclick = () => startActivity('trace',[item]);
      say(item);
    };
  });
}
function showCloset() {
  const owned = Object.keys(REWARDS).reduce((sum,id) =>
    sum + [1,3,4].filter(stop => isDone(id,stop)).length, 0);
  dialog('Dress up Lin', `<p>${owned} of ${REWARDS.length * SLOTS.length} prizes. ${owned ? 'Tap a prize to put it on or take it off.' : 'Finish the second stop to earn a pin.'}</p>
    <div class="closet"><div id="model">${panda()}</div>
    <div class="wardrobe">${SLOTS.map((slot, index) =>
      `<h3>${['Pins','Glasses','Hats'][index]}</h3><div>${LANDS.map((land, l) => {
        const stop = [1,3,4][index], earned = isDone(l, stop);
        const label = earned ? REWARDS[l][index] : `Finish stop ${stop+1} in ${land.name}`;
        return `<button data-slot="${slot}" data-prize="${l}" aria-label="${label}" title="${label}"
          aria-pressed="${player().wear[slot] === l}" ${earned ? '' : 'disabled'}>
          ${earned ? prizeIcon(index,l) : icon('lock')}</button>`;
      }).join('')}</div>`
    ).join('')}</div></div>`, 'closet-sheet');
  $$('[data-slot]').forEach(el => {
    el.onclick = () => {
      const {slot,prize} = el.dataset;
      if (player().wear[slot] === Number(prize)) delete player().wear[slot];
      else player().wear[slot] = Number(prize);
      storeGame();
      effect('pop');
      $('#model').innerHTML = panda();
      $$('[data-slot]').forEach(b => b.setAttribute('aria-pressed', String(player().wear[b.dataset.slot] === Number(b.dataset.prize))));
      drawTrail();
    };
  });
}

function showPlayers() {
  dialog('Who is playing?', `<div class="player-grid">${state.players.map((p,i) =>
    `<div class="person">
      <button class="choose-player" data-player="${i}" aria-pressed="${state.active === i}">
        ${face(p.face)}<b dir="auto">${escaped(playerName(p))}</b><small>${icon('star')}${Object.keys(p.done).length}</small>
      </button>
      <button class="edit" data-edit="${i}" aria-label="Edit ${escaped(playerName(p))}">${icon('edit')}</button></div>`
  ).join('')}${state.players.length < MAX_PLAYERS ? `<button id="new-player">${icon('add')}New player</button>` : ''}</div>`,
  'players-sheet', `[data-player="${state.active}"]`);
  $$('[data-player]').forEach(button => { button.onclick = () => selectPlayer(Number(button.dataset.player)); });
  $$('[data-edit]').forEach(button => { button.onclick = () => editPlayer(Number(button.dataset.edit)); });
  if ($('#new-player')) $('#new-player').onclick = () => editPlayer();
}

function editPlayer(index) {
  const current = state.players[index];
  const selected = current?.face ?? FACES.findIndex((_,i) => !state.players.some(p => p.face === i));
  dialog(current ? 'Change player' : 'New player', `<form id="player-form">
    <label for="player-name">Name</label>
    <input id="player-name" maxlength="16" dir="auto" autocomplete="off" spellcheck="false" placeholder="${FACES[selected]}">
    <fieldset><legend>Pick a picture</legend>
      <div class="face-grid">${FACES.map((name,i) =>
        `<label><input type="radio" name="face" value="${i}" aria-label="${name}" ${selected === i ? 'checked' : ''}>${face(i)}</label>`
      ).join('')}</div>
    </fieldset><div class="actions">
      <button type="button" data-act="players" class="soft">Back</button>
      <button type="submit" class="go">Save</button>
    </div>
  </form>`, 'compact', '#player-name');
  const field = $('#player-name'), form = $('#player-form');
  field.value = current?.name || '';
  form.onchange = () => { field.placeholder = FACES[form.elements.face.value]; };
  form.onsubmit = event => {
    event.preventDefault();
    const name = field.value.trim().slice(0,16);
    const avatar = Number(form.elements.face.value);
    if (current) Object.assign(current,{name,face:avatar});
    else if (state.players.length < MAX_PLAYERS) state.players.push(makePlayer(avatar,name));
    selectPlayer(current ? index : state.players.length - 1);
  };
}
function selectPlayer(index) {
  state.active = index;
  storeGame();
  closeSheet();
  drawControls();
  if (!$('#map').hidden) showMap(Math.max(0,nextLand()));
}

function settings() {
  dialog('Settings', `<div class="settings-list">
    <button id="audio-setting">${icon(state.sound ? 'sound':'mute')} Sound <b>${state.sound ? 'On':'Off'}</b></button>
    <button data-act="players">${face(player().face)} Players ${icon('right')}</button>
    <button id="grown-button">${icon('lock')} Grown-ups ${icon('right')}</button>
    <a href="../index.html">${icon('home')} Play Arabic letters ${icon('right')}</a>
  </div><p class="note">${savedLocally ? 'Players and progress stay in this browser.' : 'Saving is blocked. Progress will only last for this visit.'}</p>`, 'compact');
  $('#audio-setting').onclick = () => {
    setSound(!state.sound);
    settings();
    $('#audio-setting').focus();
  };
  $('#grown-button').onclick = gate;
}

function gate() {
  dialog('For grown-ups', `<div class="gate"><p>Hold the button for two seconds to see progress and controls.</p>
    <button class="soft" id="hold-button"><span>Hold to open</span></button></div>`, 'compact','#hold-button');
  const hold = $('#hold-button');
  function begin(event) {
    if (event.type === 'keydown' && (event.repeat || !['Enter',' '].includes(event.key))) return;
    if (event.type === 'pointerdown' && (!event.isPrimary || event.button !== 0)) return;
    clearGate();
    hold.classList.add('holding');
    gateTimer = setTimeout(() => {
      if (sheet.open && hold.isConnected && !document.hidden) grownUps();
    }, 2000);
  }
  ['keydown','pointerdown'].forEach(key => hold.addEventListener(key,begin));
  ['keyup','pointerleave','pointerup','pointercancel','blur'].forEach(key => hold.addEventListener(key,clearGate));
  hold.oncontextmenu = event => event.preventDefault();
}
window.addEventListener('blur',clearGate);

function grownUps() {
  const known = collected();
  const strong = known.filter(item => skill(item) >= 3);
  dialog('For grown-ups', `<p><bdi>${escaped(playerName(player()))}</bdi> found ${known.length} of ${HANZI.length} characters. ${strong.length} are familiar.</p>
    <div class="skills">${HANZI.map(item =>
      `<span class="${strong.includes(item) ? 'familiar' : known.includes(item) ? 'learning' : ''}" title="${item.pinyin} · ${item.meaning}">${glyph(item)}</span>`
    ).join('')}</div>
    <p class="note">Green means familiar. Gold means still practising. White means the lantern is waiting.</p>
    <label class="switch"><input id="all-open" type="checkbox" ${player().allOpen ? 'checked' : ''}> Open every stop for this player</label>
    <div class="actions">
      <button class="soft danger" id="reset-button">Start over</button>
      ${state.players.length > 1 ? '<button class="soft danger" id="remove-player">Remove player</button>' : ''}
    </div>
    <p class="note">No accounts or purchases. <a href="credits.html">Audio, art and data credits</a></p>`, 'compact');
  $('#all-open').onchange = event => {
    player().allOpen = event.target.checked;
    storeGame();
    if (!$('#map').hidden) drawLand();
  };
  $('#reset-button').onclick = () => confirmReset(false);
  if ($('#remove-player')) $('#remove-player').onclick = () => confirmReset(true);
}

function confirmReset(remove) {
  const p = player();
  dialog(remove ? 'Remove player?' : 'Start over?', `<p>This will erase all progress and prizes for <bdi>${escaped(playerName(p))}</bdi>${remove ? ' and remove this player' : ''}. Other players will keep their progress.</p>
    <div class="actions"><button class="soft" id="cancel">Cancel</button>
      <button class="soft danger" id="confirm">${remove ? 'Remove player' : 'Erase progress'}</button></div>`,'compact','#cancel');
  $('#cancel').onclick = grownUps;
  $('#confirm').onclick = () => {
    if (remove && state.players.length > 1) {
      state.players.splice(state.active,1);
      state.active = 0;
    } else state.players[state.active] = makePlayer(p.face,p.name);
    storeGame();
    setScreen('home');
    drawControls();
    $('#start').focus();
  };
}

document.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button || button.disabled) return;
  if (button.dataset.voice) {
    if (!state.sound) setSound(true);
    say(itemById(button.dataset.voice));
    pop(button);
    return;
  }
  const actions = {
    players:showPlayers, settings, games:showGames, story:showStory, book:showBook, closet:showCloset,
    sound:() => setSound(!state.sound), map:() => showMap(),
    home:() => { setScreen('home'); drawControls(); $('#start').focus(); }
  };
  actions[button.dataset.act]?.();
});
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape' || sheet.open) return;
  if (!$('#map').hidden) { setScreen('home'); drawControls(); $('#start').focus(); }
  else if ($('#home').hidden) showMap();
});

document.addEventListener('click', e => {
  const key = e.target.closest('[data-word]')?.dataset.word;
  if (!key) return;
  if (!state.sound) setSound(true);
  speak(itemById(key).word, 'zh');
});
