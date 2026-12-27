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
    this.arena.inert = false;
    this.arena.className = 'arena';
    this.again = () => {};
    this.hint = () => {
      if (!this.target) return;
      this.showTarget(true);
      $('#bubble-text').textContent = `This is ${this.target.name}.`;
      say(letterClip(this.target));
    };
  }

  end() {
    this.alive = false;
    this.cleanups.forEach((clean) => clean());
    this.cleanups = [];
    this.arena.inert = true;
    hush();
  }

  // Wraps any promise so nothing carries on after the child has left.
  hold(promise) {
    return new Promise((resolve, reject) => {
      Promise.resolve(promise).then((value) => { if (this.alive) resolve(value); }, reject);
    });
  }

  wait(ms) { return this.hold(pause(ms)); }

  // Shows the instruction, and says it aloud the first time. The speaker button repeats the sound.
  ask(text, item, { intro = false } = {}) {
    $('#bubble-text').textContent = text;
    this.target = item;
    this.showTarget(!soundOn);
    const clips = item ? [letterClip(item)] : [];
    const prompt = async (...parts) => {
      const result = say(...parts);
      const turn = voiceTurn;
      if (!await result && this.alive && this.target === item && item && turn === voiceTurn) {
        this.showTarget(true);
      }
    };
    this.again = () => prompt(...(item ? clips : [spoken(text)]));
    return this.hold(prompt(...(intro ? [spoken(text)] : []), ...clips));
  }

  // The letter itself is the clue when sound is off or a child is stuck.
  showTarget(show) {
    if (this.replayVisual) {
      $('#bubble-letter').innerHTML = symbol('again');
      $('#hear').setAttribute('aria-label', 'Watch the kites again');
      return;
    }
    const reveal = show && this.target;
    $('#bubble-letter').innerHTML = reveal ? letterArt(this.target) : symbol(soundOn ? 'voice' : 'silent');
    const label = soundOn ? 'Hear it again' : 'Turn on sound and listen';
    $('#hear').setAttribute('aria-label', reveal ? `${label}. ${this.target.name}` : label);
  }

  progress(done, total) {
    $('#beads').innerHTML = Array.from({ length: total }, (_, i) => `<i class="${i < done ? 'full' : ''}"></i>`).join('');
    $('#beads').setAttribute('aria-label', `${done} of ${total} done`);
  }

  // Shows the letter's friend with its picture and word, then moves on.
  async reveal(item) {
    const card = make(`<button type="button" class="reveal" aria-label="${item.name}, ${item.english}. Continue">
      ${friend(item, 'dancing')}
      <div class="reveal-word">${picture(item.index)}<b lang="ar" dir="rtl">${item.word}</b><span>${item.english}</span></div>
      <span class="reveal-next">${symbol('forward')}</span>
    </button>`);
    $('#play').append(card);
    this.arena.inert = true;
    this.cleanups.push(() => card.remove());
    $('#hint').hidden = true;
    hostMood('happy');
    sfx.chime();
    // The child can linger for the whole word, or tap to keep playing.
    const proceed = new Promise((resolve) => { card.onclick = resolve; });
    card.focus({ preventScroll: true });
    await this.hold(Promise.race([proceed, Promise.all([say(letterClip(item), wordClip(item)), pause(1280)])]));
    hush();
    this.arena.inert = false;
    $('#hint').hidden = false;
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
  const earlier = run.practice ? [] : metLetters().filter((item) => !run.letters.includes(item));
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

function pickOptions(run, target, count) {
  const alike = SOUND_ALIKES.filter((group) => group.includes(target.id)).flat();
  const known = new Set(run.practice ? run.letters : [...run.letters, ...metLetters()]);
  const fits = (item) => item !== target;
  const easy = (item) => skillOf(target) >= 3 || !alike.includes(item.id);
  const pool = shuffle(LETTERS.filter(fits));
  const ranked = [
    ...pool.filter((item) => known.has(item) && (run.practice || easy(item))),
    ...pool.filter((item) => !known.has(item) && easy(item)),
    ...pool.filter((item) => !easy(item) && !(run.practice && known.has(item)))
  ];
  const options = [target];
  ranked.forEach((item) => {
    if (options.length < count) options.push(item);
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

/* ---------- Egg surprise. Choose any egg, meet its friend, collect them all. ---------- */

async function hatchGame(run) {
  run.arena.classList.add('hatch');
  const nest = make('<div class="nest" dir="rtl"></div>');
  run.arena.append(nest);
  const eggs = run.letters.map((item, i) => {
    const button = make(`<button class="big-egg" type="button" data-id="${item.id}" aria-label="Open egg ${i + 1}">${egg(item)}</button>`);
    nest.append(button);
    return button;
  });
  for (let i = 0; i < eggs.length; i += 1) {
    run.progress(i, eggs.length);
    run.ask(i ? 'Pick another egg!' : 'Tap an egg to wake a friend!', null, { intro: !i });
    const available = eggs.filter((button) => !button.classList.contains('awake'));
    run.hint = () => { available[0].classList.add('hint'); };
    const chosen = await run.hold(new Promise((resolve) => {
      available.forEach((button) => {
        button.onclick = () => {
          nest.inert = true;
          button.innerHTML = egg(letterById(button.dataset.id), true);
          button.classList.add('knock');
          sfx.crack();
          resolve(button);
        };
      });
    }));
    const item = letterById(chosen.dataset.id);
    await run.wait(200);
    sfx.hatch();
    burstOn(chosen);
    hostMood('happy');
    const born = make(`<button class="newborn" type="button" aria-label="Say hello to ${item.name}">
      <span class="new-friend">${friend(item, 'dancing')}<strong class="outlined">${item.name}</strong></span>
      <span class="newborn-word">${picture(item.index)}<b lang="ar" dir="rtl">${item.word}</b><span>${item.english}</span></span>
    </button>`);
    nest.hidden = true;
    run.arena.append(born);
    $('#bubble-text').textContent = `It’s ${item.name}! Tap to say hello.`;
    run.target = item;
    run.showTarget(true);
    run.hint = () => { born.classList.add('hint'); };
    run.again = () => say(letterClip(item), wordClip(item));
    run.again();
    born.focus({ preventScroll: true });
    // Listen immediately. An early greeting counts, even on a slow connection.
    await run.hold(new Promise((resolve) => { born.onclick = resolve; }));
    sfx.pop();
    burstOn(born);
    born.remove();
    chosen.className = 'big-egg awake';
    chosen.innerHTML = friend(item);
    chosen.setAttribute('aria-label', `${item.name}, ${item.english}`);
    chosen.onclick = () => { burstOn(chosen); say(letterClip(item), wordClip(item)); };
    nest.hidden = false;
    nest.inert = false;
    nest.querySelector('.hint')?.classList.remove('hint');
    nest.querySelector('button:not(.awake)')?.focus({ preventScroll: true });
  }
  run.progress(eggs.length, eggs.length);
  run.hint = () => {};
  await run.wait(430);
}

/* ---------- Bubble pop. Two matches are always within reach. ---------- */

async function popGame(run) {
  run.arena.classList.add('sea');
  const targets = shuffle(run.letters);
  const field = make('<div class="bubble-field"></div>');
  run.arena.append(field);
  for (const [i, item] of targets.entries()) {
    const options = pickOptions(run, item, 4);
    const extra = pickOne(options.filter((other) => other !== item));
    let hits = 0;
    let missed = false;
    const progress = () => run.progress(i * 2 + hits, targets.length * 2);
    progress();
    field.replaceChildren();
    const bubbles = shuffle([...options, item, extra]).map((option, n) => {
      const tint = COATS[(n + i) % COATS.length][0];
      const button = make(`<button type="button" class="bubble" style="--tint:${tint};--i:${n}" aria-label="${option.name}" data-id="${option.id}">
        <span>${letterArt(option)}</span></button>`);
      field.append(button);
      return button;
    });
    run.ask('Pop both matching bubbles!', item, { intro: !i });
    const matches = (b) => b.dataset.id === item.id;
    run.hint = () => {
      missed = true;
      run.showTarget(true);
      bubbles.filter((b) => matches(b) && !b.disabled).forEach((b) => b.classList.add('hint'));
      $('#bubble-text').textContent = `Find ${item.name}.`;
    };
    await run.hold(new Promise((resolve) => {
      field.onclick = (event) => {
        const button = event.target.closest('button');
        if (!button || button.disabled || hits === 2) return;
        if (!matches(button)) {
          sfx.boing();
          hostMood('oops');
          button.disabled = true;
          button.classList.add('nope');
          say(letterClip(letterById(button.dataset.id)), 140, letterClip(item));
          if (missed) run.hint();
          else run.showTarget(true);
          missed = true;
          return;
        }
        button.disabled = true;
        button.className = 'bubble popped';
        sfx.pop();
        burstOn(button);
        hits += 1;
        progress();
        if (hits === 2) resolve();
        else {
          say(letterClip(item));
          $('#bubble-text').textContent = `One more ${item.name}!`;
        }
      };
    }));
    field.onclick = null;
    recordAnswer(item, !missed);
    await run.wait(180);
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
    const mask = layer();
    const paint = layer();
    const wet = layer();
    // Keep the drawing and the hit map in the same coordinates even when
    // the device turns or its address bar moves. CSS sizes the square.
    const size = 512;
    const scale = 2;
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
          if (finished || !run.alive) return;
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
    run.hint = () => {
      if (fingers.size || finished || !cells.length) return;
      const order = Array.from({ length: parts }, (_, part) => part).sort((a, b) => share(a) - share(b));
      const left = cells.filter((cell) => cell.part === order[0] && !cell.done);
      const spot = left[Math.floor(left.length / 2)];
      if (!spot) return;
      finger.hidden = false;
      finger.style.left = `${spot.x / size * 100}%`;
      finger.style.top = `${spot.y / size * 100}%`;
    };
    const nudge = window.setInterval(() => {
      idle += 1;
      if (idle >= 2) run.hint();
    }, 1000);
    finger.hidden = true;
    run.cleanups.push(() => window.clearInterval(nudge));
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
    const text = pictures ? 'Which Arabic word starts with this letter?' : 'Tap or drag the right cookie!';
    const served = new Promise((resolve) => {
      let eating = false;
      pickOptions(run, item, i < 2 ? 3 : 4).forEach((option) => {
        const cookie = make(`<button class="cookie${pictures ? ' picture' : ''}" type="button" data-id="${option.id}" aria-label="${pictures ? option.english : option.name}">${pictures ? picture(option.index) : picture(31) + letterArt(option, '#542c0d')}</button>`);
        const offer = async () => {
          if (eating || cookie.disabled) return;
          eating = true;
          const mouth = eater.getBoundingClientRect();
          const rest = cookie.getBoundingClientRect();
          const moved = new DOMMatrix(getComputedStyle(cookie).transform === 'none' ? undefined : getComputedStyle(cookie).transform);
          const goX = mouth.left + mouth.width * .4 - rest.left - rest.width / 2 + moved.e;
          const goY = mouth.top + mouth.height * .36 - rest.top - rest.height / 2 + moved.f;
          body.classList.add('open');
          cookie.classList.add('flying');
          cookie.style.transform = `translate(${goX}px, ${goY}px) scale(.45)`;
          await run.wait(330);
          if (option === item) {
            cookie.style.opacity = '0';
            sfx.munch();
            body.classList.remove('open');
            body.classList.add('chew');
            burst(mouth.left + mouth.width * .4, mouth.top + mouth.height * .36, ['#c98a4b', '#e8b877', '#8a5a2c']);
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
          if (misses > 1) run.hint(); else run.showTarget(true);
          eating = false;
        };
        let start = null;
        cookie.addEventListener('pointerdown', (event) => {
          if (eating || cookie.disabled || start || !event.isPrimary) return;
          cookie.setPointerCapture(event.pointerId);
          start = { x: event.clientX, y: event.clientY, far: false, id: event.pointerId };
        });
        cookie.addEventListener('pointermove', (event) => {
          if (!start || start.id !== event.pointerId) return;
          const dx = event.clientX - start.x;
          const dy = event.clientY - start.y;
          if (Math.hypot(dx, dy) > 10) start.far = true;
          if (start.far) { cookie.classList.add('held'); cookie.style.transform = `translate(${dx}px, ${dy}px) scale(1.08)`; body.classList.add('open'); }
        });
        const drop = (event) => {
          if (!start || start.id !== event.pointerId) return;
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
        cookie.addEventListener('lostpointercapture', drop);
        // Keyboards and switch devices send a click with no pointer.
        cookie.addEventListener('click', (event) => { if (event.detail === 0) offer(); });
        tray.append(cookie);
      });
    });
    run.ask(text, item, { intro: i === 0 || i === 2 });
    run.hint = () => {
      misses += 1;
      run.showTarget(true);
      tray.querySelector(`[data-id="${item.id}"]`).classList.add('hint');
      $('#bubble-text').textContent = pictures ? `${item.word} — ${item.english}.` : `Feed me ${item.name}!`;
    };
    await run.hold(served);
    await run.reveal(item);
  }
  run.progress(targets.length, targets.length);
}

/* ---------- Find the pairs: match each letter to its picture ---------- */

async function memoryGame(run) {
  const chosen = [];
  [...shuffle(run.letters), ...shuffle(metLetters()), ...shuffle(LETTERS)].forEach((item) => {
    if (chosen.length < 4 && !chosen.includes(item)) chosen.push(item);
  });
  run.arena.classList.add('memory');
  const grid = make('<div class="card-grid"></div>');
  run.arena.append(grid);
  run.target = null;
  run.progress(0, chosen.length);
  const text = 'Match each letter to its picture!';
  run.hint = () => {
    if (busy || found === chosen.length) return;
    const item = (open[0] || cards.find((c) => !c.matched)).item;
    run.target = item;
    run.showTarget(true);
    $('#bubble-text').textContent = `${item.name} goes with ${item.english}.`;
    cards.forEach((card) => {
      card.element.classList.toggle('hint', card.item === item);
      if (card.item === item) card.helped = true;
    });
    say(letterClip(item), wordClip(item));
  };
  const cards = shuffle(chosen.flatMap((item) => [{ item, side: 'letter' }, { item, side: 'picture' }]));
  let open = [];
  let found = 0;
  let busy = false;
  const won = new Promise((resolve) => {
    cards.forEach((card, i) => {
      card.element = make(`<button class="card" type="button" aria-label="Card ${i + 1}"><span class="card-inner"><span class="card-back" aria-hidden="true">${art('star')}</span><span class="card-face">${card.side === 'letter' ? letterArt(card.item) : picture(card.item.index)}</span></span></button>`);
      card.element.addEventListener('click', async () => {
        if (busy || open.includes(card) || card.matched) return;
        open.push(card);
        sfx.flip();
        card.element.classList.add('up');
        card.element.setAttribute('aria-label', card.side === 'letter' ? card.item.name : card.item.english);
        const clip = card.side === 'letter' ? letterClip(card.item) : wordClip(card.item);
        if (open.length < 2) {
          $('#bubble-text').textContent = card.side === 'letter' ? `Find the picture for ${card.item.name}.` : `Find the first letter of ${card.item.word}.`;
          say(clip);
          return;
        }
        busy = true;
        const [first, second] = open;
        await run.hold(Promise.all([Promise.race([say(clip), pause(1150)]), pause(390)]));
        run.target = null;
        run.showTarget(false);
        cards.forEach((one) => one.element.classList.remove('hint'));
        $('#bubble-text').textContent = text;
        if (first.item === second.item) {
          found += 1;
          [first, second].forEach((one) => { one.matched = true; one.element.disabled = true; one.element.classList.add('matched'); burstOn(one.element); });
          run.progress(found, chosen.length);
          recordAnswer(card.item, !first.helped && !second.helped);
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
      grid.append(card.element);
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
    const element = make(`<button class="pot" type="button" aria-label="Empty pot" style="--hue:${[0,155,320][i%3]}deg"><span class="pot-friend"></span>${picture(29)}</button>`);
    run.arena.append(element);
    return { element, item: null };
  });
  const duck = (pot) => { pot.item = null; pot.element.classList.remove('up', 'nope', 'hint'); pot.element.setAttribute('aria-label', 'Empty pot'); };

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
        if (misses > 1) run.hint(); else run.showTarget(true);
        say(letterClip(pot.item), 150, letterClip(item));
        const shown = pot.item;
        window.setTimeout(() => { if (pot.item === shown && !caught) duck(pot); }, 600);
      };
    });
    const catching = new Promise((resolve) => { onCatch = resolve; });
    run.ask('Find the matching letter!', item, { intro: i === 0 });
    let helped = false;
    run.hint = () => {
      helped = true;
      run.showTarget(true);
      $('#bubble-text').textContent = `Look for ${item.name}!`;
      pots.find((spot) => spot.item === item)?.element.classList.add('hint');
    };
    let pot = null;
    for (let wave = 0; !pot; wave += 1) {
      if (wave) say(letterClip(item));
      const hiding = shuffle(pots).slice(0, options.length);
      hiding.forEach((spot, n) => {
        spot.item = options[n];
        $('.pot-friend', spot.element).innerHTML = friend(options[n]);
        spot.element.setAttribute('aria-label', options[n].name);
        spot.element.classList.add('up');
        if (helped && spot.item === item) spot.element.classList.add('hint');
      });
      // They stay up a little longer each time, so nobody is left behind.
      pot = await run.hold(calm() || helped || wave >= 2 ? catching : Promise.race([catching, pause(5000 + wave * 1800)]));
      if (!pot) { pots.forEach(duck); pot = await run.hold(Promise.race([catching, pause(650)])); }
    }
    recordAnswer(item, !helped && misses === 0);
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
    run.showTarget(!soundOn);
    run.again = () => say(...recite());
    const others = shuffle(LETTERS.filter((option) => !line.includes(option) && !SOUND_ALIKES.some((group) => group.includes(option.id) && group.includes(item.id)))).slice(0, 2);
    let misses = 0;
    run.hint = () => {
      misses += 1;
      run.showTarget(true);
      tray.querySelector(`[data-id="${item.id}"]`)?.classList.add('hint');
      $('#bubble-text').textContent = `${item.name} goes in the gap.`;
    };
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
          if (misses > 1) run.hint();
        });
        tray.append(choice);
      });
    });
    run.hold(say(...(i === 0 ? [spoken('Who is missing from the train?')] : []), ...recite()));
    const choice = await run.hold(filled);
    tray.inert = true;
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
    await run.wait(calm() ? 150 : 800);
  }
  run.progress(ROUNDS, ROUNDS);
}

const PLAY = { hatch: hatchGame, pop: popGame, trace: traceGame, feed: feedGame, memory: memoryGame, peek: peekGame, caravan: caravanGame };
