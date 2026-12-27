/* Each game is an async function that ends when the child has finished it.
   Leaving early sets run.alive to false: every run.wait() then stays pending, so the game simply stops. */

class Run {
  constructor(letters, land) {
    this.letters = letters;
    this.land = land;
    this.alive = true;
    this.cleanups = [];
    this.arena = $('#arena');
    this.arena.replaceChildren();
    this.arena.className = 'arena';
    this.again = () => {};
  }

  end() {
    this.alive = false;
    this.cleanups.forEach((clean) => clean());
    this.cleanups = [];
    hush();
  }

  // Wraps any promise so nothing carries on after the child has left.
  hold(promise) {
    return new Promise((resolve) => { Promise.resolve(promise).then((value) => { if (this.alive) resolve(value); }); });
  }

  wait(ms) { return this.hold(pause(ms)); }

  // Shows the instruction, and says it aloud the first time. The speaker button repeats the sound.
  ask(text, item, { intro = false } = {}) {
    $('#bubble-text').textContent = text;
    this.target = item;
    this.showTarget(!soundOn);
    const clips = item ? [letterClip(item)] : [];
    this.again = () => say(...(item ? clips : [spoken(text)]));
    return this.hold(say(...(intro ? [spoken(text)] : []), ...clips));
  }

  // The letter itself is the clue when sound is off or a child is stuck.
  showTarget(show) {
    $('#bubble-letter').innerHTML = show && this.target ? letterArt(this.target) : '🔊';
  }

  progress(done, total) {
    $('#beads').innerHTML = Array.from({ length: total }, (_, i) => `<i class="${i < done ? 'full' : ''}"></i>`).join('');
    $('#beads').setAttribute('aria-label', `${done} of ${total} done`);
  }

  // Shows the letter's friend with its picture and word, then moves on.
  async reveal(item) {
    const card = make(`<div class="reveal" role="status">
      ${friend(item, 'dancing')}
      <div class="reveal-word"><span class="reveal-picture">${item.emoji}</span><b lang="ar" dir="rtl">${item.word}</b><span>${item.english}</span></div>
    </div>`);
    $('#play').append(card);
    this.cleanups.push(() => card.remove());
    hostMood('happy');
    sfx.chime();
    await this.wait(250);
    await this.hold(say(letterClip(item), wordClip(item)));
    await this.wait(450);
    card.remove();
  }
}

function hostMood(mood) {
  const host = $('#host-camel');
  host.classList.remove('happy', 'oops');
  void host.offsetWidth; // Restarts the animation.
  host.classList.add(mood);
}

// This land's letters first, plus a few shaky ones from earlier lands.
function pickTargets(run, count) {
  const earlier = metLetters().filter((item) => !run.letters.includes(item));
  const shaky = shuffle(earlier).sort((a, b) => skillOf(a) - skillOf(b));
  const review = shaky.slice(0, Math.floor(count / 3));
  const own = [];
  while (own.length < count - review.length) own.push(...shuffle(run.letters));
  const queue = shuffle([...own.slice(0, count - review.length), ...review]);
  for (let i = 1; i < queue.length; i += 1) {
    if (queue[i] !== queue[i - 1]) continue;
    const swap = queue.findIndex((item, j) => item !== queue[i] && queue[j - 1] !== queue[i] && queue[j + 1] !== queue[i]);
    if (swap >= 0) [queue[i], queue[swap]] = [queue[swap], queue[i]];
  }
  return queue;
}

function pickOptions(run, target, count, pictures = false) {
  const alike = SOUND_ALIKES.filter((group) => group.includes(target.id)).flat();
  const known = new Set([...run.letters, ...metLetters()]);
  const fits = (item) => item !== target && !(pictures && item.emoji === target.emoji);
  const easy = (item) => skillOf(target) >= 3 || !alike.includes(item.id);
  const pool = shuffle(LETTERS.filter(fits));
  const ranked = [
    ...pool.filter((item) => known.has(item) && easy(item)),
    ...pool.filter((item) => !known.has(item) && easy(item)),
    ...pool.filter((item) => !easy(item))
  ];
  const options = [target];
  ranked.forEach((item) => {
    if (options.length < count && !(pictures && options.some((other) => other.emoji === item.emoji))) options.push(item);
  });
  return shuffle(options);
}

function burst(x, y, colors = RAINBOW) {
  if (calm()) return;
  for (let i = 0; i < 12; i += 1) {
    const bit = make('<i class="burst-bit" aria-hidden="true"></i>');
    const angle = i / 12 * Math.PI * 2;
    const reach = 50 + Math.random() * 50;
    bit.style.cssText = `left:${x}px;top:${y}px;background:${colors[i % colors.length]};--x:${Math.cos(angle) * reach}px;--y:${Math.sin(angle) * reach}px`;
    document.body.append(bit);
    window.setTimeout(() => bit.remove(), 700);
  }
}

const burstOn = (element) => {
  const box = element.getBoundingClientRect();
  burst(box.left + box.width / 2, box.top + box.height / 2);
};

/* ---------- Egg surprise: meet four new letters ---------- */

async function hatchGame(run) {
  run.arena.classList.add('hatch');
  const shelf = make('<div class="shelf"></div>');
  const nest = make('<div class="nest"></div>');
  run.arena.append(nest, shelf);
  for (const [i, item] of run.letters.entries()) {
    run.progress(i, run.letters.length);
    const button = make(`<button class="big-egg" type="button" aria-label="Tap the egg">${egg(item)}</button>`);
    nest.replaceChildren(button);
    $('#bubble-text').textContent = 'Tap, tap, tap the egg!';
    run.target = null;
    run.showTarget(false);
    run.again = () => say(spoken('Tap, tap, tap the egg!'));
    if (i === 0) run.again();
    await run.hold(new Promise((resolve) => {
      let taps = 0;
      button.addEventListener('click', () => {
        taps += 1;
        sfx.crack();
        button.classList.remove('knock');
        void button.offsetWidth;
        button.classList.add('knock');
        if (taps < 3) button.innerHTML = egg(item, taps);
        if (taps === 3) { button.innerHTML = egg(item, 3); resolve(); }
      });
    }));
    await run.wait(260);
    sfx.hatch();
    burstOn(button);
    hostMood('happy');
    const born = make(`<button class="big-egg newborn" type="button" aria-label="${item.name}">${friend(item)}<span class="newborn-word"><span>${item.emoji}</span><b lang="ar" dir="rtl">${item.word}</b></span></button>`);
    nest.replaceChildren(born);
    $('#bubble-text').textContent = `It’s ${item.name}! Tap to say hello.`;
    run.again = () => say(letterClip(item), wordClip(item));
    let ready = false;
    const greeted = new Promise((resolve) => { born.addEventListener('click', () => { sfx.tap(); if (ready) resolve(); }); });
    await run.hold(say(letterClip(item), 250, letterClip(item), wordClip(item)));
    ready = true;
    born.classList.add('ready');
    born.focus({ preventScroll: true });
    await run.hold(greeted);
    say(letterClip(item));
    born.classList.add('leaving');
    await run.wait(330);
    const small = make(`<button type="button" aria-label="${item.name}">${friend(item)}</button>`);
    small.addEventListener('click', () => say(letterClip(item)));
    shelf.append(small);
    nest.replaceChildren();
    await run.wait(350);
  }
  run.progress(run.letters.length, run.letters.length);
}

/* ---------- Bubble pop ---------- */

async function popGame(run) {
  const NEED = 4;
  const targets = pickTargets(run, 3);
  run.arena.classList.add('sea');
  const still = calm();
  let bubbles = [];
  let target = null;
  let options = [];
  let hits = 0;
  let missed = false;
  let sinceSpawn = 9;
  let lastLane = -1;
  let onHit = () => {};
  let playing = false;

  const spawn = (item) => {
    const width = run.arena.clientWidth;
    const height = run.arena.clientHeight;
    const size = Math.max(74, Math.min(150, width / 4, height / 3));
    const lanes = Math.max(3, Math.floor(width / (size * 1.12)));
    const rows = Math.max(2, Math.floor(height / (size * 1.1)));
    let lane = 0;
    let row = 0;
    if (still) {
      const free = shuffle(Array.from({ length: lanes * rows }, (_, i) => i)).find((slot) => !bubbles.some((bubble) => bubble.slot === slot));
      if (free === undefined) return;
      lane = free % lanes;
      row = Math.floor(free / lanes);
    } else {
      // Only lanes whose last bubble has floated clear, so bubbles never overlap.
      const start = height + $('.host').offsetHeight;
      const clear = Array.from({ length: lanes }, (_, i) => i).filter((i) => i !== lastLane && !bubbles.some((bubble) => bubble.slot === i && bubble.y > start - size * 1.6));
      if (!clear.length) return;
      lane = pickOne(clear);
      lastLane = lane;
    }
    const laneWidth = width / lanes;
    const element = make(`<button class="bubble" type="button" aria-label="${item.name}" style="width:${size}px;height:${size}px;--tint:${COATS[Math.floor(Math.random() * 7)][0]}">${letterArt(item)}</button>`);
    const bubble = {
      element, item, size, slot: row * lanes + lane,
      x: laneWidth * lane + (laneWidth - size) / 2,
      y: still ? row * (height / rows) : height + $('.host').offsetHeight,
      speed: height / (6.5 + Math.random() * 2),
      phase: Math.random() * 6
    };
    element.style.transform = `translate(${bubble.x}px, ${bubble.y}px)`;
    element.addEventListener('click', () => tap(bubble));
    run.arena.append(element);
    bubbles.push(bubble);
  };

  const remove = (bubble) => {
    bubbles = bubbles.filter((other) => other !== bubble);
    bubble.element.remove();
  };

  const tap = (bubble) => {
    if (!playing || !bubbles.includes(bubble)) return;
    if (bubble.item !== target) {
      missed = true;
      run.misses += 1;
      sfx.boing();
      hostMood('oops');
      bubble.element.classList.add('nope');
      window.setTimeout(() => bubble.element.classList.remove('nope'), 500);
      if (run.misses > 1) run.showTarget(true);
      say(letterClip(bubble.item), 150, letterClip(target));
      return;
    }
    sfx.pop();
    burstOn(bubble.element);
    remove(bubble);
    hits += 1;
    onHit();
  };

  let before = performance.now();
  let frame = 0;
  const tick = (now) => {
    const step = Math.min(.05, (now - before) / 1000);
    before = now;
    if (playing) {
      sinceSpawn += step;
      const targetsUp = bubbles.filter((bubble) => bubble.item === target).length;
      const room = Math.max(5, Math.floor(run.arena.clientWidth / 130) + 2);
      if (sinceSpawn > .75 && bubbles.length < room) {
        sinceSpawn = 0;
        spawn(targetsUp < 1 || Math.random() < .35 ? target : pickOne(options));
      }
    }
    if (!still) {
      bubbles.forEach((bubble) => {
        bubble.y -= bubble.speed * step;
        bubble.phase += step * 1.8;
        bubble.element.style.transform = `translate(${bubble.x + Math.sin(bubble.phase) * 9}px, ${bubble.y}px)`;
        if (bubble.y < -bubble.size - 90) remove(bubble);
      });
    }
    frame = requestAnimationFrame(tick);
  };
  frame = requestAnimationFrame(tick);
  run.cleanups.push(() => cancelAnimationFrame(frame));

  for (const [i, item] of targets.entries()) {
    target = item;
    options = pickOptions(run, item, 4);
    hits = 0;
    missed = false;
    run.misses = 0;
    run.progress(i * NEED, targets.length * NEED);
    playing = true;
    run.ask('Pop the bubbles with this sound!', item, { intro: i === 0 });
    await run.hold(new Promise((resolve) => {
      onHit = () => {
        run.progress(i * NEED + hits, targets.length * NEED);
        if (hits >= NEED) resolve(); else say(letterClip(target));
      };
    }));
    playing = false;
    recordAnswer(item, !missed);
    [...bubbles].forEach((bubble) => { burstOn(bubble.element); remove(bubble); });
    await run.reveal(item);
  }
}

/* ---------- Sand painting: trace each letter with a finger ---------- */

async function traceGame(run) {
  run.arena.classList.add('trace');
  for (const [i, item] of run.letters.entries()) {
    run.progress(i, run.letters.length);
    run.ask('Paint the letter with your finger!', item, { intro: i === 0 });
    await run.hold(paintLetter(run, item, i));
    burstOn($('.sandbox', run.arena));
    sfx.chime();
    await run.wait(300);
    await run.reveal(item);
  }
  run.progress(run.letters.length, run.letters.length);
}

function paintLetter(run, item, turn) {
  return new Promise((resolve) => {
    const box = make(`<div class="sandbox"><canvas role="img" aria-label="The letter ${item.name}"></canvas><span class="finger" aria-hidden="true">👆</span><button class="magic" type="button" aria-label="Paint it for me">🪄</button></div>`);
    run.arena.replaceChildren(box);
    const canvas = $('canvas', box);
    const finger = $('.finger', box);
    const view = canvas.getContext('2d');
    const layer = () => document.createElement('canvas');
    let mask = layer();
    let paint = layer();
    let wet = layer();
    let size = 0;
    let scale = 1;
    let reach = 20;
    let cells = [];
    let parts = 0;
    let tally = []; // For each dot or stroke: how many cells it has, and how many are painted.
    let finished = false;
    let idle = 0;
    let hue = turn * 70;
    let fresh = null; // The area painted since the last frame.
    const fingers = new Map(); // Where each finger last was, so a resting palm never stops the painting finger.

    const setUp = () => {
      const width = canvas.clientWidth;
      if (!width || width === size || finished) return;
      size = width;
      scale = Math.min(2, window.devicePixelRatio || 1);
      [canvas, mask, paint, wet].forEach((sheet) => { sheet.width = size * scale; sheet.height = size * scale; });
      const ink = mask.getContext('2d');
      ink.scale(scale, scale);
      paint.getContext('2d').scale(scale, scale);
      const spot = placeGlyph(item.letter, size / 2, size / 2, size * .72, size * .66, size * .95);
      ink.font = `700 ${spot.size}px ${ARABIC_FONT}`;
      ink.fillText(item.letter, spot.x, spot.y);
      findCells(ink);
      draw();
    };

    // Splits the letter into small cells, and notes which dot or stroke each one belongs to.
    const findCells = (ink) => {
      const step = Math.max(4, size / 90);
      const across = Math.floor(size / step);
      const pixels = ink.getImageData(0, 0, mask.width, mask.height).data;
      const grid = new Map();
      for (let row = 0; row < across; row += 1) {
        for (let column = 0; column < across; column += 1) {
          const x = (column + .5) * step;
          const y = (row + .5) * step;
          const at = (Math.floor(y * scale) * mask.width + Math.floor(x * scale)) * 4 + 3;
          if (pixels[at] > 128) grid.set(`${column},${row}`, { x, y, column, row, part: -1, done: false });
        }
      }
      const around = ({ column, row }) => [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => grid.get(`${column + dx},${row + dy}`));
      parts = 0;
      cells = [...grid.values()];
      cells.forEach((cell) => {
        if (cell.part >= 0) return;
        const queue = [cell];
        cell.part = parts;
        while (queue.length) {
          around(queue.pop()).forEach((near) => { if (near && near.part < 0) { near.part = parts; queue.push(near); } });
        }
        parts += 1;
      });
      tally = Array.from({ length: parts }, () => ({ all: 0, done: 0 }));
      cells.forEach((cell) => { tally[cell.part].all += 1; });
      const edge = cells.filter((cell) => around(cell).includes(undefined)).length;
      reach = Math.max(size * .055, Math.min(size * .1, cells.length / Math.max(1, edge) * step * 1.7));
    };

    // Redraws one area, or the whole letter. Small areas keep up with a fast finger on a slow tablet.
    const draw = ({ left, top, right, bottom } = { left: 0, top: 0, right: size, bottom: size }) => {
      const x = Math.floor(left * scale);
      const y = Math.floor(top * scale);
      const area = [x, y, Math.ceil(right * scale) - x, Math.ceil(bottom * scale) - y];
      const sheet = wet.getContext('2d');
      [view, sheet].forEach((page) => { page.save(); page.beginPath(); page.rect(...area); page.clip(); page.clearRect(...area); });
      sheet.drawImage(paint, 0, 0);
      sheet.globalCompositeOperation = 'destination-in';
      sheet.drawImage(mask, 0, 0);
      view.globalAlpha = .2;
      view.drawImage(mask, 0, 0);
      view.globalAlpha = 1;
      view.drawImage(wet, 0, 0);
      [view, sheet].forEach((page) => page.restore());
    };

    // A finger can move many times between frames, but the screen only needs drawing once.
    const drawSoon = (from, to) => {
      if (!fresh) {
        fresh = { left: Infinity, top: Infinity, right: -Infinity, bottom: -Infinity };
        window.requestAnimationFrame(() => {
          const area = fresh;
          fresh = null;
          if (finished) return;
          draw(area);
          if (Math.random() < .3) sfx.sand();
        });
      }
      const edge = reach + 2;
      fresh.left = Math.min(fresh.left, from.x - edge, to.x - edge);
      fresh.top = Math.min(fresh.top, from.y - edge, to.y - edge);
      fresh.right = Math.max(fresh.right, from.x + edge, to.x + edge);
      fresh.bottom = Math.max(fresh.bottom, from.y + edge, to.y + edge);
    };

    const share = (part) => tally[part].done / tally[part].all;
    const painted = () => tally.reduce((sum, part) => sum + part.done, 0) / cells.length;

    const finish = () => {
      if (finished) return;
      finished = true;
      window.clearInterval(nudge);
      window.removeEventListener('resize', setUp);
      finger.hidden = true;
      const brush = paint.getContext('2d');
      const rainbow = brush.createLinearGradient(size * .85, 0, size * .15, 0);
      RAINBOW.forEach((color, i) => rainbow.addColorStop(i / (RAINBOW.length - 1), color));
      brush.fillStyle = rainbow;
      brush.fillRect(0, 0, size, size);
      draw();
      box.classList.add('finished');
      window.setTimeout(resolve, 500);
    };

    const stroke = (id, { x, y }) => {
      const from = fingers.get(id) || { x, y };
      fingers.set(id, { x, y });
      const brush = paint.getContext('2d');
      hue += Math.hypot(x - from.x, y - from.y) * .45;
      brush.strokeStyle = `hsl(${hue % 360} 85% 60%)`;
      brush.lineWidth = reach * 2;
      brush.lineCap = 'round';
      brush.beginPath();
      brush.moveTo(from.x, from.y);
      brush.lineTo(x + .01, y);
      brush.stroke();
      const lengthX = x - from.x;
      const lengthY = y - from.y;
      const length = lengthX * lengthX + lengthY * lengthY;
      cells.forEach((cell) => {
        if (cell.done) return;
        const along = length ? Math.max(0, Math.min(1, ((cell.x - from.x) * lengthX + (cell.y - from.y) * lengthY) / length)) : 0;
        if (Math.hypot(cell.x - from.x - along * lengthX, cell.y - from.y - along * lengthY) <= reach) { cell.done = true; tally[cell.part].done += 1; }
      });
      idle = 0;
      finger.hidden = true;
      drawSoon(from, { x, y });
      if (painted() > .9 && tally.every((_, part) => share(part) > .7)) finish();
    };

    const where = (event) => {
      const area = canvas.getBoundingClientRect();
      return { x: (event.clientX - area.left) * size / area.width, y: (event.clientY - area.top) * size / area.height };
    };
    // The whole box listens, so a drag that starts on the wooden frame paints too.
    box.addEventListener('pointerdown', (event) => {
      if (finished || event.target.closest('.magic')) return;
      event.preventDefault();
      box.setPointerCapture(event.pointerId);
      stroke(event.pointerId, where(event));
    });
    box.addEventListener('pointermove', (event) => {
      if (!fingers.has(event.pointerId)) return;
      const moves = event.getCoalescedEvents?.() || [];
      (moves.length ? moves : [event]).forEach((move) => { if (!finished) stroke(event.pointerId, where(move)); });
    });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((name) => box.addEventListener(name, (event) => { fingers.delete(event.pointerId); }));
    $('.magic', box).addEventListener('click', () => { sfx.tap(); finish(); });

    // After a quiet moment, a finger points at a part that still needs paint.
    const nudge = window.setInterval(() => {
      idle += 1;
      if (idle < 2 || fingers.size || finished || !cells.length) return;
      const order = Array.from({ length: parts }, (_, part) => part).sort((a, b) => share(a) - share(b));
      const left = cells.filter((cell) => cell.part === order[0] && !cell.done);
      const spot = left[Math.floor(left.length / 2)];
      if (!spot) return;
      finger.hidden = false;
      finger.style.left = `${spot.x / size * 100}%`;
      finger.style.top = `${spot.y / size * 100}%`;
    }, 1000);
    finger.hidden = true;
    window.addEventListener('resize', setUp);
    run.cleanups.push(() => { window.clearInterval(nudge); window.removeEventListener('resize', setUp); });
    setUp();
  });
}

/* ---------- Feed Jamool: drag or tap the right cookie ---------- */

async function feedGame(run) {
  const targets = pickTargets(run, 6);
  run.arena.classList.add('feed');
  $('#play').classList.add('no-host');
  run.cleanups.push(() => $('#play').classList.remove('no-host'));
  const eater = make(`<div class="eater">${camel()}</div>`);
  const tray = make('<div class="tray"></div>');
  run.arena.append(eater, tray);
  const body = $('.camel', eater);

  for (const [i, item] of targets.entries()) {
    const pictures = i % 3 === 2;
    run.progress(i, targets.length);
    let misses = 0;
    tray.innerHTML = '';
    const text = pictures ? 'Which picture starts with this sound?' : 'Yum! Feed me this letter!';
    const served = new Promise((resolve) => {
      let eating = false;
      pickOptions(run, item, i < 2 ? 3 : 4, pictures).forEach((option) => {
        const cookie = make(`<button class="cookie${pictures ? ' picture' : ''}" type="button" data-id="${option.id}" aria-label="${pictures ? option.english : option.name}">${pictures ? `<span>${option.emoji}</span>` : letterArt(option, '#5b3416')}</button>`);
        const offer = async () => {
          if (eating || cookie.disabled) return;
          eating = true;
          const mouth = eater.getBoundingClientRect();
          const rest = cookie.getBoundingClientRect();
          const moved = new DOMMatrix(getComputedStyle(cookie).transform);
          const goX = mouth.left + mouth.width * .24 - rest.left - rest.width / 2 + moved.e;
          const goY = mouth.top + mouth.height * .48 - rest.top - rest.height / 2 + moved.f;
          body.classList.add('open');
          cookie.classList.add('flying');
          cookie.style.transform = `translate(${goX}px, ${goY}px) scale(.45)`;
          await run.wait(330);
          if (option === item) {
            cookie.style.opacity = '0';
            sfx.munch();
            body.classList.remove('open');
            body.classList.add('chew');
            burst(mouth.left + mouth.width * .24, mouth.top + mouth.height * .5, ['#c98a4b', '#e8b877', '#8a5a2c']);
            await run.wait(620);
            body.classList.remove('chew');
            recordAnswer(item, misses === 0);
            resolve();
            return;
          }
          misses += 1;
          sfx.boing();
          body.classList.remove('open');
          body.classList.add('yuck');
          cookie.style.transform = '';
          say(pictures ? wordClip(option) : letterClip(option), 150, letterClip(item));
          await run.wait(420);
          body.classList.remove('yuck');
          cookie.classList.remove('flying');
          cookie.disabled = true;
          if (misses > 1) { tray.querySelector(`[data-id="${item.id}"]`).classList.add('hint'); run.showTarget(true); }
          eating = false;
        };
        let start = null;
        cookie.addEventListener('pointerdown', (event) => {
          if (eating || cookie.disabled) return;
          cookie.setPointerCapture(event.pointerId);
          start = { x: event.clientX, y: event.clientY, far: false };
        });
        cookie.addEventListener('pointermove', (event) => {
          if (!start) return;
          const dx = event.clientX - start.x;
          const dy = event.clientY - start.y;
          if (Math.hypot(dx, dy) > 10) start.far = true;
          if (start.far) { cookie.classList.add('held'); cookie.style.transform = `translate(${dx}px, ${dy}px) scale(1.08)`; body.classList.add('open'); }
        });
        const drop = (event) => {
          if (!start) return;
          const { far } = start;
          start = null;
          cookie.classList.remove('held');
          if (!far) { if (event.type === 'pointerup') offer(); return; }
          const area = eater.getBoundingClientRect();
          const near = event.type === 'pointerup' && event.clientX > area.left - 30 && event.clientX < area.right + 30 && event.clientY > area.top - 30 && event.clientY < area.bottom + 30;
          if (near) { offer(); return; }
          body.classList.remove('open');
          cookie.style.transform = '';
        };
        cookie.addEventListener('pointerup', drop);
        cookie.addEventListener('pointercancel', drop);
        // Keyboards and switch devices send a click with no pointer.
        cookie.addEventListener('click', (event) => { if (event.detail === 0) offer(); });
        tray.append(cookie);
      });
    });
    run.ask(text, item, { intro: i === 0 || i === 2 });
    await run.hold(served);
    await run.reveal(item);
  }
  run.progress(targets.length, targets.length);
}

/* ---------- Find the pairs: match each letter to its picture ---------- */

async function memoryGame(run) {
  const chosen = [];
  [...shuffle(run.letters), ...shuffle(metLetters()), ...shuffle(LETTERS)].forEach((item) => {
    if (chosen.length < 4 && !chosen.some((other) => other.emoji === item.emoji)) chosen.push(item);
  });
  run.arena.classList.add('memory');
  run.target = null;
  run.progress(0, chosen.length);
  const text = 'Match each letter to its picture!';
  const cards = shuffle(chosen.flatMap((item) => [{ item, side: 'letter' }, { item, side: 'picture' }]));
  let open = [];
  let found = 0;
  let busy = false;
  const won = new Promise((resolve) => {
    cards.forEach((card, i) => {
      card.element = make(`<button class="card" type="button" aria-label="Card ${i + 1}"><span class="card-inner"><span class="card-back" aria-hidden="true">🐾</span><span class="card-face">${card.side === 'letter' ? letterArt(card.item) : `<span>${card.item.emoji}</span>`}</span></span></button>`);
      card.element.addEventListener('click', async () => {
        if (busy || open.includes(card) || card.matched) return;
        open.push(card);
        sfx.flip();
        card.element.classList.add('up');
        card.element.setAttribute('aria-label', card.side === 'letter' ? card.item.name : card.item.english);
        const clip = card.side === 'letter' ? letterClip(card.item) : wordClip(card.item);
        if (open.length < 2) { say(clip); return; }
        busy = true;
        const [first, second] = open;
        await run.hold(Promise.race([say(clip), pause(1600)]));
        if (first.item === second.item) {
          found += 1;
          [first, second].forEach((one) => { one.matched = true; one.element.classList.add('matched'); burstOn(one.element); });
          run.progress(found, chosen.length);
          recordAnswer(card.item, true);
          hostMood('happy');
          sfx.chime();
          // Quick children can turn the next card while the word is still playing.
          const said = say(letterClip(card.item), wordClip(card.item));
          if (found === chosen.length) { await run.hold(said); resolve(); return; }
        } else {
          hostMood('oops');
          await run.wait(550);
          [first, second].forEach((one) => { one.element.classList.remove('up'); one.element.setAttribute('aria-label', `Card ${cards.indexOf(one) + 1}`); });
        }
        open = [];
        busy = false;
      });
      run.arena.append(card.element);
    });
  });
  run.ask(text, null, { intro: true });
  await run.hold(won);
}

/* ---------- Peekaboo pots ---------- */

async function peekGame(run) {
  const targets = pickTargets(run, 6);
  run.arena.classList.add('peek');
  const pots = Array.from({ length: 6 }, (_, i) => {
    const element = make(`<button class="pot" type="button" aria-label="Empty pot"><span class="pot-friend"></span><svg viewBox="0 0 200 150" aria-hidden="true"><path d="M34 14H166L158 38Q196 70 178 112Q166 146 100 146Q34 146 22 112Q4 70 42 38Z" fill="${['#d9734f', '#3f9d9b', '#c98a2f'][i % 3]}"/><rect x="26" y="6" width="148" height="22" rx="11" fill="${['#b95636', '#2c7d7b', '#a66e1c'][i % 3]}"/><path d="M34 84l16-14 16 14 16-14 16 14 16-14 16 14 16-14 16 14" stroke="#fff" stroke-width="7" fill="none" opacity=".65" stroke-linejoin="round"/></svg></button>`);
    run.arena.append(element);
    return { element, item: null };
  });
  const duck = (pot) => { pot.item = null; pot.element.classList.remove('up', 'nope'); pot.element.setAttribute('aria-label', 'Empty pot'); };

  for (const [i, item] of targets.entries()) {
    run.progress(i, targets.length);
    let misses = 0;
    let caught = false;
    let onCatch = () => {};
    const options = pickOptions(run, item, 3);
    pots.forEach((pot) => {
      pot.element.onclick = () => {
        if (!pot.item || caught) { sfx.tap(); return; }
        if (pot.item === item) { caught = true; onCatch(pot); return; }
        misses += 1;
        sfx.boing();
        hostMood('oops');
        pot.element.classList.add('nope');
        if (misses > 1) run.showTarget(true);
        say(letterClip(pot.item), 150, letterClip(item));
        const shown = pot.item;
        window.setTimeout(() => { if (pot.item === shown && !caught) duck(pot); }, 600);
      };
    });
    const catching = new Promise((resolve) => { onCatch = resolve; });
    run.ask('Who is making this sound? Tap them!', item, { intro: i === 0 });
    let pot = null;
    for (let wave = 0; !pot; wave += 1) {
      if (wave) say(letterClip(item));
      const hiding = shuffle(pots).slice(0, options.length);
      hiding.forEach((spot, n) => {
        spot.item = options[n];
        $('.pot-friend', spot.element).innerHTML = friend(options[n]);
        spot.element.setAttribute('aria-label', options[n].name);
        spot.element.classList.add('up');
      });
      // They stay up a little longer each time, so nobody is left behind.
      pot = await run.hold(Promise.race([catching, pause(4200 + wave * 1500)]));
      if (!pot) { pots.forEach(duck); pot = await run.hold(Promise.race([catching, pause(650)])); }
    }
    recordAnswer(item, misses === 0);
    burstOn(pot.element);
    pot.element.classList.add('caught');
    await run.reveal(item);
    pot.element.classList.remove('caught');
    pots.forEach(duck);
    await run.wait(350);
  }
  run.progress(targets.length, targets.length);
}

/* ---------- Letter train: put the missing letter back in order ---------- */

async function caravanGame(run) {
  const ROUNDS = 4;
  run.arena.classList.add('caravan');
  const missing = pickTargets(run, ROUNDS);
  for (const [i, item] of missing.entries()) {
    run.progress(i, ROUNDS);
    const first = Math.max(0, Math.min(LETTERS.length - 4, item.index - 1 - Math.floor(Math.random() * 2)));
    const line = LETTERS.slice(first, first + 4);
    const wagons = line.map((letter) => {
      const gap = letter === item;
      const color = COATS[letter.index % 7];
      const wagon = make(`<button class="wagon${gap ? ' gap' : ''}" type="button" style="--coat:${color[0]};--dark:${color[1]}" aria-label="${gap ? 'Missing letter' : letter.name}"><span class="wagon-box">${gap ? '<span class="question">?</span>' : letterArt(letter)}</span><span class="wheels" aria-hidden="true"><i></i><i></i></span></button>`);
      wagon.addEventListener('click', () => { if (!wagon.classList.contains('gap')) say(letterClip(letter)); });
      return wagon;
    });
    const track = make('<div class="train-row"><div class="train" dir="rtl"><span class="engine" aria-hidden="true"><svg viewBox="0 0 160 150"><rect x="20" y="62" width="104" height="56" rx="16" fill="#ff7f6e"/><rect x="80" y="20" width="56" height="98" rx="12" fill="#d9543f"/><rect x="92" y="34" width="32" height="30" rx="7" fill="#d8f3ff"/><rect x="34" y="30" width="22" height="38" rx="6" fill="#33355f"/><circle class="puff" cx="45" cy="14" r="12" fill="#fff"/><circle cx="22" cy="90" r="9" fill="#ffd84f"/><g fill="#33355f"><circle cx="46" cy="124" r="19"/><circle cx="104" cy="124" r="19"/></g><g fill="#fff"><circle cx="46" cy="124" r="7"/><circle cx="104" cy="124" r="7"/></g></svg></span></div></div>');
    $('.train', track).append(...wagons);
    const tray = make('<div class="tray small"></div>');
    run.arena.replaceChildren(track, tray);
    const bounce = (wagon) => () => { wagon.classList.remove('hop'); void wagon.offsetWidth; wagon.classList.add('hop'); };
    // Says the letters in order and leaves a drum beat where one is missing.
    const recite = () => line.flatMap((letter, n) => [bounce(wagons[n]), ...(letter === item && wagons[n].classList.contains('gap') ? [sfx.step, 420] : [letterClip(letter)])]);
    $('#bubble-text').textContent = 'Who is missing from the train?';
    run.target = item;
    run.showTarget(false);
    run.again = () => say(...recite());
    const others = shuffle(LETTERS.filter((option) => !line.includes(option) && !SOUND_ALIKES.some((group) => group.includes(option.id) && group.includes(item.id)))).slice(0, 2);
    let misses = 0;
    const filled = new Promise((resolve) => {
      shuffle([item, ...others]).forEach((option) => {
        const choice = make(`<button class="cookie ticket" type="button" data-id="${option.id}" aria-label="${option.name}">${letterArt(option)}</button>`);
        choice.addEventListener('click', () => {
          if (option === item) { resolve(choice); return; }
          misses += 1;
          sfx.boing();
          hostMood('oops');
          choice.disabled = true;
          say(letterClip(option), 200, ...recite());
          if (misses > 1 || tray.querySelectorAll(':enabled').length === 1) tray.querySelector(`[data-id="${item.id}"]`).classList.add('hint');
        });
        tray.append(choice);
      });
    });
    run.hold(say(...(i === 0 ? [spoken('Who is missing from the train?')] : []), ...recite()));
    const choice = await run.hold(filled);
    tray.style.pointerEvents = 'none';
    choice.style.visibility = 'hidden';
    recordAnswer(item, misses === 0);
    const home = wagons[line.indexOf(item)];
    home.classList.remove('gap');
    home.setAttribute('aria-label', item.name);
    $('.wagon-box', home).innerHTML = letterArt(item);
    burstOn(home);
    sfx.chime();
    hostMood('happy');
    await run.wait(450);
    await run.hold(say(...recite()));
    track.classList.add('leaving');
    sfx.whoosh();
    await run.wait(900);
  }
  run.progress(ROUNDS, ROUNDS);
}

/* ---------- Kite chase: choose the letter that rides the right breeze ---------- */

async function kiteGame(run) {
  const targets = pickTargets(run, 5);
  run.arena.classList.add('kite-game');
  for (const [i, item] of targets.entries()) {
    run.progress(i, targets.length);
    const options = pickOptions(run, item, 4);
    const field = make('<div class="kite-field"></div>');
    run.arena.replaceChildren(field);
    let misses = 0;
    let caught = null;
    options.forEach((option, n) => {
      const choice = make(`<button class="kite-choice" type="button" data-id="${option.id}" aria-label="${option.name}" style="--kite-delay:${n * -0.32}s"><span class="kite-shape" aria-hidden="true"></span>${letterArt(option)}</button>`);
      choice.addEventListener('click', () => {
        if (caught || choice.disabled) return;
        if (option === item) { caught = choice; return; }
        misses += 1;
        choice.disabled = true;
        choice.classList.add('missed');
        hostMood('oops');
        sfx.boing();
        say(letterClip(option), 130, letterClip(item));
        if (misses > 1 || field.querySelectorAll(':enabled').length === 1) field.querySelector(`[data-id="${item.id}"]`).classList.add('hint');
      });
      field.append(choice);
    });
    run.ask('Catch the kite with this sound!', item, { intro: i === 0 });
    await run.hold(new Promise((resolve) => {
      const wait = window.setInterval(() => { if (caught) { window.clearInterval(wait); resolve(); } }, 40);
      run.cleanups.push(() => window.clearInterval(wait));
    }));
    caught.classList.add('caught');
    recordAnswer(item, misses === 0);
    burstOn(caught);
    sfx.whoosh();
    await run.wait(360);
    await run.reveal(item);
  }
  run.progress(targets.length, targets.length);
}

const PLAY = { hatch: hatchGame, pop: popGame, trace: traceGame, feed: feedGame, memory: memoryGame, peek: peekGame, caravan: caravanGame, kite: kiteGame };
