// The sixth stop earns the land's ribbon. These challenges work without sound
// and without dragging. Wrong answers leave everything already solved in place.

/* ---------- Kite echo. Watch the flight, then repeat it in order. ---------- */

async function echoGame(run) {
  run.replayVisual = true;
  const kites = shuffle(run.letters);
  const colors = ['#fa6354', '#009eaa', '#9052cb', '#f2a323'];
  const field = make('<div class="kite-field"></div>');
  const trail = make('<div class="echo-trail" dir="rtl"></div>');
  run.arena.classList.add('echo');
  run.arena.append(trail, field);
  const buttons = kites.map((item, i) => {
    const button = make(`<button class="kite" data-id="${item.id}" aria-label="${item.name}" style="--kite:${colors[i]}" type="button">
      <span class="sail">${letterArt(item)}</span>
      <svg viewBox="0 0 100 60" aria-hidden="true"><path d="M48 0q45 9 10 27T82 55" stroke="#674022" stroke-width="2" fill="none"/>
        <path fill="var(--kite)" d="M50 7l34 3-1 13-32-4ZM33 24l30 20 6-11-30-19Z"/></svg></button>`);
    field.append(button);
    return button;
  });
  const rounds = run.land === 0 ? [2, 2, 3] : [2, 3, 4];
  for (const [r, length] of rounds.entries()) {
    run.progress(r, rounds.length);
    const sequence = shuffle(buttons).slice(0, length);
    let step = 0;
    let busy = false;
    let missed = false;
    const draw = () => {
      trail.innerHTML = sequence.map((button, i) => `<span class="${i < step ? 'filled' : ''}" style="--kite:${colors[buttons.indexOf(button)]}">${i < step ? letterArt(letterById(button.dataset.id)) : '·'}</span>`).join('');
    };
    draw();
    const display = async () => {
      if (busy || step === sequence.length) return;
      busy = true;
      $('#hint').disabled = $('#hear').disabled = true;
      buttons.forEach((button) => { button.disabled = true; button.classList.remove('hint'); });
      $('#bubble-text').textContent = 'Watch the kites…';
      run.showTarget(false);
      await run.wait(360);
      for (let i = step; i < length; i += 1) {
        const kite = sequence[i];
        const letter = letterById(kite.dataset.id);
        kite.classList.add('lit');
        trail.children[i].innerHTML = letterArt(letter);
        await run.hold(Promise.all([say(letterClip(letter)), pause(750)]));
        kite.classList.remove('lit');
        trail.children[i].textContent = '·';
        await run.wait(170);
      }
      $('#bubble-text').textContent = 'Tap the kites in the same order!';
      buttons.forEach((button) => { button.disabled = false; });
      $('#hint').disabled = $('#hear').disabled = false;
      busy = false;
    };
    run.again = display;
    run.hint = () => {
      if (busy || step === length) return;
      missed = true;
      sequence[step].classList.add('hint');
      say(letterClip(letterById(sequence[step].dataset.id)));
    };
    await run.hold(new Promise((resolve) => {
      buttons.forEach((button) => {
        button.onclick = () => {
          if (busy || step === length) return;
          if (button !== sequence[step]) {
            sfx.boing();
            hostMood('oops');
            $('#bubble-text').textContent = 'Try this kite next.';
            run.hint();
            return;
          }
          button.classList.remove('hint');
          const item = letterById(button.dataset.id);
          recordAnswer(item, !missed);
          missed = false;
          step += 1;
          draw();
          sfx.pop();
          burstOn(button);
          say(letterClip(item));
          $('#bubble-text').textContent = step === length ? 'You did it!' : 'Which kite came next?';
          if (step === length) resolve();
        };
      });
      display();
    }));
    run.progress(r + 1, rounds.length);
    hostMood('happy');
    await run.wait(820);
  }
}

/* ---------- Dot shop. Count the dots without changing the letter's outline. ---------- */

// Counts above the stroke are positive, below or inside are negative.
// Kaf's little kaf is part of its shape. It isn't a dot.
const DOTS = {
  baa: -1, taa: 2, thaa: 3, jeem: -1, khaa: 1, dhaal: 1, zaay: 1,
  sheen: 3, daad: 1, zhaa: 1, ghayn: 1, faa: 1, qaaf: 2, noon: 1, yaa: -2
};

// Draw the actual letter at the same scale on both cards. For a dotted
// letter keep just the largest connected stroke on the unfinished card.
// This also works on devices without special dotless Arabic characters.
function outlineCard(item) {
  if (!DOTS[item.id]) return make(letterArt(item));
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 240;
  canvas.setAttribute("aria-hidden", "true");
  const ctx = canvas.getContext('2d');
  const { size, x, y } = placeGlyph(item.letter, 50, 50, 78, 74, 88);
  ctx.scale(2.4, 2.4);
  ctx.font = `700 ${size}px ${ARABIC_FONT}`;
  ctx.fillStyle = '#2b2d5b';
  ctx.fillText(item.letter, x, y);
  const { width, height } = canvas;
  const pixels = ctx.getImageData(0, 0, width, height);
  const alpha = (pos) => pixels.data[4 * pos + 3];
  const seen = new Uint8Array(width * height);
  let body = [];
  for (let pos = 0; pos < seen.length; pos += 1) {
    if (seen[pos] || !alpha(pos)) continue;
    const part = [pos];
    seen[pos] = 1;
    for (let j = 0; j < part.length; j += 1) {
      const at = part[j];
      for (const p of [at - 1, at + 1, at - width, at + width]) {
        if (seen[p] || !alpha(p)) continue;
        seen[p] = 1;
        part.push(p);
      }
    }
    if (part.length > body.length) body = part;
  }
  const mask = ctx.createImageData(width, height);
  for (const p of body) {
    const offset = p * 4;
    mask.data.set(pixels.data.subarray(offset, offset + 4), offset);
  }
  ctx.putImageData(mask, 0, 0);
  return canvas;
}

function dotTile(number, inside) {
  const count = Math.abs(number);
  const text = !count ? 'No dots' : number < 0 ? inside ? '1 inside' : `${count} below` : `${count} above`;
  const position = number >= 0 ? '' : inside ? 'inside' : 'below';
  return make(`<button class="dot-tile" type="button" data-dots="${number}">
    <span class="dots-diagram ${position}" aria-hidden="true">
      <span class="stones">${'<i></i>'.repeat(count)}</span><b></b>
    </span><span>${text}</span></button>`);
}

async function dotsGame(run) {
  run.arena.classList.add('dots');
  const targets = run.practice ? shuffle(run.letters) : pickTargets(run, 6);
  for (const [i, item] of targets.entries()) {
    run.progress(i, targets.length);
    const needed = DOTS[item.id] || 0;
    const table = make(`<div class="dot-table">
      <div class="sample">${letterArt(item)}<span>${item.name}</span></div>
      ${symbol('forward')}
      <div class="work-piece"></div>
    </div>`);
    $('.work-piece', table).append(outlineCard(item));
    const options = make('<div class="dot-options"></div>');
    run.arena.replaceChildren(table, options);
    let missed = false;
    // Offer common confusions, including a dot on the wrong side.
    const choices = needed === 0 ? [0, 1, -1] : [needed, 0, needed === 3 ? 2 : -needed];
    const tiles = shuffle(choices).map((count) => dotTile(count, item.id === 'jeem'));
    options.append(...tiles);
    const answer = tiles.find((b) => Number(b.dataset.dots) === needed);
    run.ask('Which dots make the same letter?', item, { intro: i === 0 });
    run.hint = () => {
      if (answer.disabled) return;
      missed = true;
      answer.classList.add('hint');
      $('#bubble-text').textContent = answer.textContent.trim() + '. Tap here!';
    };
    await run.hold(new Promise((resolve) => {
      options.onclick = (event) => {
        const button = event.target.closest('button');
        if (!button || button.disabled) return;
        if (button !== answer) {
          sfx.boing();
          button.disabled = true;
          if (missed) run.hint();
          else $('#bubble-text').textContent = 'Look at the dots on the first letter.';
          missed = true;
          return;
        }
        tiles.forEach((tile) => { tile.disabled = true; });
        $('.work-piece', table).innerHTML = letterArt(item);
        $('.work-piece', table).classList.add('fixed');
        burstOn($('.work-piece', table));
        recordAnswer(item, !missed);
        resolve();
      };
    }));
    sfx.chime();
    run.progress(i + 1, targets.length);
    await run.hold(Promise.all([say(letterClip(item)), pause(760)]));
  }
}

/* ---------- Word maker. Find separate letters, then see them joined. ---------- */

const BREEZE = { word: 'نسيم', english: 'Naseem', index: 28 };
function wordsFor(run) {
  if (!run.practice) {
    if (run.land === 2) return ['khaa', 'daal'].map(letterById);
    if (run.land === 5) return ['qaaf', 'kaaf', 'laam'].map(letterById);
    if (run.land === 6) return [letterById('noon'), letterById('waaw'), BREEZE];
  }
  return shuffle(run.letters).slice(0, 3);
}

async function buildGame(run) {
  run.arena.classList.add('build');
  const words = wordsFor(run);
  for (const [round, word] of words.entries()) {
    run.progress(round, words.length);
    // Keep hamza and taa marbuta in the model word. They aren't separate
    // tiles in this 28-letter alphabet, so the game fills them in for us.
    const characters = Array.from(word.word);
    const letters = characters.map((char) => LETTERS.find((item) => item.letter === char));
    const model = make(`<div class="word-model">
      ${picture(word.index)}
      <div><strong lang="ar" dir="rtl">${word.word}</strong><small>${word.english}</small></div>
    </div>`);
    const line = make('<div class="word-line" dir="rtl"></div>');
    const rack = make('<div class="word-rack"></div>');
    run.arena.replaceChildren(model, line, rack);
    const slots = letters.map((letter, i) => {
      const slot = make(`<span class="word-slot${letter ? '' : ' filled'}">${letterArt({ letter: characters[i] })}</span>`);
      line.append(slot);
      return slot;
    });
    const tasks = letters.map((item, index) => ({ item, index })).filter(({ item }) => item);
    const buttons = shuffle(tasks).map(({ item }) => make(`<button class="word-tile" type="button" data-id="${item.id}" aria-label="${item.name}">${letterArt(item)}</button>`));
    rack.append(...buttons);
    const wordSounds = word === BREEZE ? tasks.map(({ item }) => letterClip(item)) : [wordClip(word)];
    for (const [i, { item, index }] of tasks.entries()) {
      slots[index].classList.add('current');
      let missed = false;
      $('#bubble-text').textContent = i ? 'Find the next letter.' : 'Start on the right. Match the letters!';
      run.target = item;
      run.showTarget(!soundOn);
      run.again = () => say(...wordSounds, 180, letterClip(item));
      if (i) say(letterClip(item)); else run.again();
      run.hint = () => {
        missed = true;
        run.showTarget(true);
        buttons.find((b) => !b.disabled && b.dataset.id === item.id)?.classList.add('hint');
      };
      await run.hold(new Promise((resolve) => {
        rack.onclick = (event) => {
          const tile = event.target.closest('button');
          if (!tile || tile.disabled) return;
          if (tile.dataset.id !== item.id) {
            hostMood('oops');
            sfx.boing();
            if (missed) run.hint();
            else run.showTarget(true);
            missed = true;
            say(letterClip(letterById(tile.dataset.id)), 100, letterClip(item));
            return;
          }
          rack.onclick = null;
          tile.disabled = true;
          tile.classList.remove('hint');
          slots[index].className = 'word-slot filled';
          burstOn(slots[index]);
          sfx.pop();
          recordAnswer(item, !missed);
          resolve();
        };
      }));
    }
    run.progress(round + 1, words.length);
    hostMood('happy');
    sfx.chime();
    $('#bubble-text').textContent = 'Now the letters are together!';
    run.target = null;
    run.showTarget(false);
    run.again = () => say(...wordSounds);
    run.hint = run.again;
    rack.innerHTML = `<strong class="joined" lang="ar" dir="rtl">${word.word}</strong>`;
    await run.hold(Promise.all([run.again(), pause(1300)]));
  }
}

Object.assign(PLAY, { echo: echoGame, dots: dotsGame, build: buildGame });
