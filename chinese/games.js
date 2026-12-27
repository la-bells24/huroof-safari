'use strict';

// Callbacks are scoped to a single turn. Leaving, replaying or changing player cancels them.
class Activity {
  constructor(game, items, stop) {
    this.game = game;
    this.stopIndex = stop;
    this.items = items;
    this.arena = $('#arena');
    this.round = 0;
    this.timers = new Set();
    this.controller = new AbortController();
    this.repeat = () => {};
    this.hint = () => {};
    this.queue = ['meet','trace','match'].includes(game) ? items : shuffled(items);
    // Practise one less familiar character alongside the four in this land.
    if (stop !== null && ['listen','feed','train','peek'].includes(game)) {
      const earlier = collected().filter(item => item.land < landIndex);
      const review = shuffled(earlier).sort((a,b) => skill(a)-skill(b))[0];
      if (review) this.queue.splice(2,0,review);
    }
  }
  later(fn, ms) {
    const timer = setTimeout(() => {
      this.timers.delete(timer);
      if (session === this) fn();
    }, ms);
    this.timers.add(timer);
  }
  stopTurn() {
    this.controller.abort();
    this.timers.forEach(timer => clearTimeout(timer));
    this.timers.clear();
    this.repeat = this.hint = () => {};
    this.target = null;
  }
  stop() { this.stopTurn(); }
  progress(count, total = this.queue.length) {
    $('#progress-dots').innerHTML = Array.from({length:total}, (_,i) =>
      `<i class="${i < count ? 'full' : ''}"></i>`).join('');
    $('#progress-dots').setAttribute('aria-label', `${count} of ${total} complete`);
  }
  prompt(message, item = null, speakNow = true) {
    $('#speech-text').textContent = message;
    this.repeat = item ? () => say(item) : () => speak(message);
    if (speakNow) this.repeat();
  }
  focusFirst() {
    const button = $('button:not(:disabled)',this.arena);
    (button || $('#repeat')).focus({preventScroll:true});
  }
  begin() {
    this.stopTurn();
    this.controller = new AbortController();
    this.locked = false;
    this.misses = 0;
    this.target = this.queue[this.round];
    this.arena.className = this.game;
    this.arena.replaceChildren();
    this.progress(this.round);
    ACTIVITIES[this.game](this);
    this.focusFirst();
  }
  next() {
    this.round++;
    if (this.round === this.queue.length) showReward(this);
    else this.begin();
  }
  // A wrong answer invites a retry. Nothing advances until the correct choice is made.
  answer(item, button, onCorrect) {
    if (this.locked || session !== this) return;
    const target = this.target;
    if (item !== target) {
      this.misses++;
      pop(button,'shake');
      effect('try');
      this.prompt('Try again. Listen for this one.',target);
      if (this.misses >= 2) this.hint();
      return;
    }
    this.locked = true;
    record(item,this.misses === 0);
    this.progress(this.round+1);
    this.prompt(`${item.char} means ${item.meaning}!`,item);
    button.classList.add('correct');
    burst(button);
    pop($('#coach-lin'));
    effect('pop');
    onCorrect?.();
    this.later(() => this.next(), state.sound ? 1350 : 790);
  }
}

function options(run) {
  // Keep rain and fish (and close sounds like san and shan) apart until familiar.
  const target = run.target;
  const pairs = [['yu3','yu2'],['san','shan'],['si','shi'],['shui','shu']];
  const close = pairs.find(group => group.includes(target.id)) || [];
  const pool = [...new Set([...run.items,...collected()])].filter(item => item !== target);
  const rank = item => {
    if (close.includes(item.id) && (skill(item) < 3 || skill(target) < 3)) return 2;
    return run.items.includes(item) ? 0 : 1;
  };
  const other = shuffled(pool).sort((a,b) => rank(a)-rank(b)).slice(0,3);
  return shuffled([target,...other]);
}

/* Light the lanterns. Each lesson stays on screen until the player moves on. */
function meetGame(run) {
  const {arena,items} = run;
  run.prompt('Tap a lantern to light it up!', null, run.round === 0);
  arena.innerHTML = `<div class="lanterns">${items.map(item => {
    const lit = run.found?.includes(item);
    return `<button class="lantern${lit ? ' lit' : ''}" data-light="${item.id}" aria-label="${lit ? item.meaning : 'Light lantern ' + (items.indexOf(item)+1)}" ${lit ? 'disabled' : ''}>
      ${sprite('meet')}<span>${lit ? glyph(item) : '?'}</span>
      ${lit ? `<small>${pinyin(item)}</small>` : ''}
    </button>`;
  }).join('')}</div>`;
  arena.onclick = event => {
    const btn = event.target.closest('[data-light]');
    if (!btn || btn.disabled || run.locked) return;
    const item = itemById(btn.dataset.light);
    run.locked = true;
    if (!run.found) run.found = [];
    run.found.push(item);
    burst(btn);
    effect('pop');
    run.prompt(`${item.char} means ${item.meaning}. Tap to listen!`, item);
    run.progress(run.round + 1);
    arena.innerHTML = `<div class="reveal">${learningCard(item)}
      <button class="go" id="next-card">${run.round === items.length-1 ? 'Finish' : 'Next lantern'}${icon('right')}</button></div>`;
    $('#next-card').onclick = () => run.next();
    $('#next-card').focus({preventScroll:true});
  };
  run.controller.signal.addEventListener('abort', () => { arena.onclick = null; });
}

function clue(run) {
  return `<button class="clue" data-voice="${run.target.id}">
    ${icon('sound')}${picture(run.target)}${pinyin(run.target)}<span class="hint-slot"></span>
  </button>`;
}
function giveHint(run) {
  if ($('.hint-slot',run.arena)) $('.hint-slot',run.arena).innerHTML = glyph(run.target);
  const answer = $(`[data-choice="${run.target.id}"]`,run.arena);
  answer?.classList.add('hint');
}
function connectChoices(run, success) {
  run.hint = () => giveHint(run);
  if (!state.sound && $('.hint-slot',run.arena)) $('.hint-slot',run.arena).innerHTML = glyph(run.target);
  $$('[data-choice]',run.arena).forEach(button => {
    button.onclick = () => run.answer(itemById(button.dataset.choice), button, () => success?.(button));
  });
}

function listenGame(run) {
  run.arena.innerHTML = `${clue(run)}
    <div class="bubble-field">${options(run).map(item =>
      `<button class="bubble" data-choice="${item.id}" aria-label="${item.char}">${glyph(item)}</button>`
    ).join('')}</div>`;
  connectChoices(run, () => giveHint(run));
  run.prompt('Pop the bubble that matches the sound.',run.target);
}

function feedGame(run) {
  const target = run.target;
  run.arena.innerHTML = `<div class="feed-lin">${panda()}
    <button class="order" data-voice="${target.id}" aria-label="Listen again">${glyph(target)}${pinyin(target)}</button></div>
    <div class="tray">${options(run).map(item =>
      `<button class="snack" data-choice="${item.id}">${picture(item)}<small>${item.meaning}</small></button>`
    ).join('')}</div>`;
  const lin = $('.feed-lin .panda');
  run.prompt('Give Lin the matching picture.',target);
  connectChoices(run, btn => {
    const a = btn.getBoundingClientRect(), b = lin.getBoundingClientRect();
    if (!calm()) btn.animate([{transform:'none'},{transform:`translate(${b.left+b.width*.46-a.left-a.width/2}px,${b.top+b.height*.41-a.top-a.height/2}px) scale(.2)`,opacity:0}],
      {duration:440,fill:'forwards',easing:'ease-in'});
    run.later(() => pop(lin),350);
  });
  // Tap and keyboard selection are equivalent to a successful drop.
  for (const btn of $$('.snack')) {
    let dragging = null, suppress = false;
    btn.onpointerdown = e => {
      if (!e.isPrimary || e.button !== 0 || run.locked) return;
      suppress = false;
      dragging = e;
      btn.setPointerCapture(e.pointerId);
    };
    btn.onpointermove = e => {
      if (!dragging || e.pointerId !== dragging.pointerId) return;
      const dx = e.clientX-dragging.clientX, dy = e.clientY-dragging.clientY;
      if (Math.hypot(dx,dy) > 10 || suppress) {
        suppress = true;
        btn.classList.add('held');
        btn.style.translate = `${dx}px ${dy}px`;
      }
    };
    const drop = e => {
      if (!dragging || e.pointerId !== dragging.pointerId) return;
      btn.classList.remove('held');
      btn.style.translate = '';
      dragging = null;
      const b = lin.getBoundingClientRect();
      if (suppress && e.type === 'pointerup' && e.clientX > b.left-10 && e.clientX < b.right+10 &&
          e.clientY > b.top-10 && e.clientY < b.bottom+10) btn.click();
    };
    btn.onpointerup = btn.onpointercancel = btn.onlostpointercapture = drop;
    btn.addEventListener('click', e => {
      if (suppress && e.detail) e.stopImmediatePropagation();
    }, true);
  }
}

/* Flip one face from each pair. The two halves are a picture and a written character. */
function matchGame(run) {
  const cards = shuffled(run.items.flatMap(item => [{item,writing:true},{item,writing:false}]));
  run.arena.innerHTML = `<div class="pairs">${cards.map(({item,writing},i) =>
    `<button class="card" data-index="${i}" aria-label="Hidden card ${i+1}"><span class="card-inner">
      <span class="back" aria-hidden="true">${icon('star')}</span>
      <span class="front" aria-hidden="true">${writing ? glyph(item) : picture(item)+`<small>${item.meaning}</small>`}</span>
    </span></button>`
  ).join('')}</div>`;
  const buttons = $$('.card');
  let first = null, pairs = 0;
  const tried = new Set();
  function flip(i,up) {
    const {item,writing} = cards[i];
    buttons[i].classList.toggle('turned',up);
    buttons[i].setAttribute('aria-label',up ? writing ? item.char : item.meaning : `Hidden card ${i+1}`);
  }
  run.prompt('Match each character to its picture.');
  buttons.forEach((button,index) => {
    button.onclick = () => {
      if (run.locked || index === first || button.disabled) return;
      const {item,writing} = cards[index];
      flip(index,true);
      effect('flip');
      run.prompt(writing ? 'Find its picture.' : 'Find its character.',item);
      if (first === null) { first = index; return; }
      const last = first;
      first = null;
      run.locked = true;
      if (cards[last].item === item) {
        pairs++;
        if (!tried.has(item)) record(item,true);
        run.progress(pairs);
        run.prompt(`${item.char} means ${item.meaning}!`,item,false);
        for (const b of [button,buttons[last]]) {
          b.classList.add('paired');
          b.disabled = true;
        }
        burst(button);
        run.later(() => {
          if (pairs === run.items.length) showReward(run);
          else {
            run.locked = false;
            if (!run.arena.contains(document.activeElement)) run.focusFirst();
          }
        }, pairs === run.items.length ? 1100 : 280);
      } else {
        tried.add(item); tried.add(cards[last].item);
        run.prompt('Have another look!',null,false);
        run.later(() => {
          flip(last,false); flip(index,false);
          run.locked = false;
          run.prompt('Match a character and a picture.',null,false);
        }, 1200);
      }
    };
  });
}

function peekGame(run) {
  const items = options(run);
  run.arena.innerHTML = `${clue(run)}
    <div class="thicket">${items.map((item,i) =>
      `<button class="peek-card" data-choice="${item.id}" aria-label="${item.char}" disabled>
        <span class="hider">${face(i+1)}${glyph(item)}</span>
        <span class="bamboo">${sprite('peek')}</span>
      </button>`
    ).join('')}</div>
    <button class="soft" id="cover">Hide them! ${icon('right')}</button>`;
  const hide = $('#cover'), grove = $('.thicket');
  const buttons = $$('.peek-card');
  let hidden = false;
  function toggle() {
    if (run.locked) return;
    hidden = !hidden;
    grove.classList.toggle('hidden',hidden);
    hide.innerHTML = hidden ? icon('again')+' Look again' : 'Hide them! '+icon('right');
    buttons.forEach((b,i) => {
      b.disabled = !hidden;
      b.setAttribute('aria-label', hidden ? `Behind bamboo ${i+1}` : items[i].char);
      b.classList.remove('hint','show');
    });
    run.prompt(hidden ? 'Where is it hiding?' : 'Remember where this character is.',run.target);
    if (hidden) buttons[0].focus({preventScroll:true});
  }
  hide.onclick = toggle;
  run.hint = () => {
    if (!hidden) return;
    buttons[items.indexOf(run.target)].classList.add('hint');
  };
  buttons.forEach((b,i) => {
    b.onclick = () => {
      if (!hidden || run.locked) return;
      b.classList.add('show');
      run.answer(items[i],b,() => { hide.disabled = true; });
      if (!run.locked) {
        b.setAttribute('aria-label',items[i].char);
        b.disabled = true;
      }
    };
  });
  $('.hint-slot').innerHTML = glyph(run.target);
  run.prompt('Remember this character, then tap Hide them!',run.target);
}

function trainGame(run) {
  const item = run.target;
  const word = [...item.word];
  const blank = word.indexOf(item.char);
  run.arena.innerHTML = `<button class="clue" data-voice="${item.id}" aria-label="Hear the missing character">
    ${icon('sound')}<span class="pinyin" lang="zh-Latn">${item.reading}</span><small>${item.example}</small><span class="hint-slot"></span>
  </button>
  <div class="train">${word.map((c,i) =>
    `<div class="wagon${i === blank ? ' gap' : ''}"><span class="hanzi" lang="zh-Hans">${i === blank ? '?' : c}</span></div>`
  ).join('')}${sprite('train')}</div>
  <div class="tickets">${options(run).map(choice =>
    `<button class="ticket" data-choice="${choice.id}">${glyph(choice)}${pinyin(choice)}</button>`
  ).join('')}</div>`;
  connectChoices(run, () => {
    $('.gap .hanzi').textContent = item.char;
    $('.gap').classList.add('complete');
    $('.train').classList.add('depart');
  });
  run.prompt('Which sound fills the empty car?',item);
}
/* The data uses a 1024-unit square, with y increasing up from a baseline of 900.
   A clip reveals the actual outline as the pointer follows the current median.
   Project the input through that same SVG transform, even after rotation or resize. */
function traceGame(run) {
  const item = run.target;
  const {strokes,medians} = STROKES[item.char];
  let step = 0, active = null, distance = 0, last, guiding = false;
  run.arena.innerHTML = `<div class="trace-board">
      <svg viewBox="0 0 1024 1024" role="img" aria-label="Trace ${item.char} from the dot">
        <path class="grid" d="M0 0L1024 1024M0 1024L1024 0M512 0V1024M0 512H1024"/>
        <g class="paper-space" transform="translate(0 900) scale(1 -1)">
          ${strokes.map(d => `<path class="outline" d="${d}"/>`).join('')}
          <g class="guide"></g>
        </g>
      </svg>
    </div>
    <div class="calligraphy">
      <button data-voice="${item.id}" class="ink-label">
        ${glyph(item)}<span>${pinyin(item)}<small>${item.meaning}</small></span>${icon('sound')}
      </button>
      <div class="stroke-n" aria-live="polite"></div>
      <button type="button" class="soft trace-help">${sprite('trace')} Help me</button>
    </div>`;
  const board = $('.trace-board'), paper = $('.paper-space'), guide = $('.guide');
  const help = $('.trace-help'), outlines = $$('.outline');
  let length, path, painted;
  function paint(n) {
    distance = Math.min(n,length);
    painted.setAttribute('stroke-dasharray', `${distance} ${length + 2}`);
    painted.setAttribute('opacity',distance > 0 ? '1' : '0');
  }
  function prepare() {
    const line = medians[step];
    const d = 'M' + line.map(([x,y]) => `${x} ${y}`).join('L');
    const start = line[0], end = line.at(-1);
    outlines[step].classList.add('current');
    $('.stroke-n').textContent = `Stroke ${step+1} of ${strokes.length}`;
    guide.innerHTML = `<defs>
        <clipPath id="ink-mask"><path d="${strokes[step]}"/></clipPath>
      </defs>
      <path d="${d}" class="median" />
      <g clip-path="url(#ink-mask)"><path class="brush" d="${d}" opacity="0"/></g>
      <circle class="end-mark" cx="${end[0]}" cy="${end[1]}" r="22"/>
      <circle class="start-mark" cx="${start[0]}" cy="${start[1]}" r="38"/>
      ${calm() ? '' : `<circle class="pointer-guide" r="25"><animateMotion dur="2.6s" repeatCount="indefinite"
        path="${d}" keyPoints="0;0;1;1" keyTimes="0;.14;.75;1" calcMode="linear"/></circle>`}`;
    path = $('.median');
    length = path.getTotalLength();
    painted = $('.brush');
    paint(0);
  }
  function completeStroke() {
    active = null;
    guiding = false;
    board.classList.remove('drawing');
    outlines[step].classList.replace('current','drawn');
    guide.replaceChildren();
    step++;
    if (step < strokes.length) {
      effect('tap');
      prepare();
      return;
    }
    help.disabled = true;
    run.locked = true;
    run.progress(run.round+1);
    effect('win');
    burst(board);
    $('.stroke-n').textContent = 'You did it!';
    run.prompt(`${item.char} means ${item.meaning}!`,item);
    run.later(() => run.next(), state.sound ? 1200 : 690);
  }
  function position(e) {
    return new DOMPoint(e.clientX,e.clientY).matrixTransform(paper.getScreenCTM().inverse());
  }
  const apart = (a,b) => Math.hypot(a.x-b.x,a.y-b.y);
  // Resample between pointer events, so a fast straight stroke still covers the line.
  // The small look-ahead window prevents jumping around a corner or drawing backwards.
  function move(e) {
    if (active !== e.pointerId || guiding || run.locked) return;
    const p = position(e);
    const parts = Math.max(1, Math.ceil(apart(last,p)/18));
    const tolerance = clamp(35000 / board.clientWidth,61,120);
    let best = distance;
    for (let i=1;i<=parts;i++) {
      const point = { x:last.x+(p.x-last.x)*i/parts, y:last.y+(p.y-last.y)*i/parts };
      let min = apart(point,path.getPointAtLength(best));
      const from = best;
      for (let a=from+8;a<from+50 && a<length+8;a+=8) {
        const error = apart(point,path.getPointAtLength(a));
        if (error <= tolerance && error < min) { best = Math.min(a,length); min = error; }
      }
    }
    paint(best);
    last = p;
    if (distance >= length - Math.min(52,length*.18) && apart(p,path.getPointAtLength(length)) < tolerance) {
      completeStroke();
    }
  }
  function release(e) {
    if (active !== e.pointerId) return;
    if (e.type === 'pointerup') move(e);
    if (active !== null) {
      active = null;
      board.classList.remove('drawing');
      paint(0);
      run.prompt('Start at the orange dot and follow the line.',item,false);
    }
  }
  board.onpointerdown = e => {
    if (!e.isPrimary || e.button !== 0 || active !== null || run.locked || guiding) return;
    e.preventDefault();
    const p = position(e);
    if (apart(p,path.getPointAtLength(0)) > clamp(42000 / board.clientWidth,80,130)) {
      pop(board,'shake');
      run.prompt('Start at the orange dot.',item,false);
      return;
    }
    active = e.pointerId;
    last = p;
    board.setPointerCapture(e.pointerId);
    board.classList.add('drawing');
    paint(1);
  };
  board.onpointermove = move;
  board.onpointercancel = board.onlostpointercapture = board.onpointerup = release;

  // An accessible, animated way through each stroke. This never awards an answer score.
  help.onclick = () => {
    if (guiding || active !== null || run.locked) return;
    guiding = true;
    board.classList.add('drawing');
    if (calm()) { completeStroke(); return; }
    const start = performance.now(), ms = clamp(length*1.3,370,1150);
    const animate = () => {
      const t = (performance.now()-start)/ms;
      if (t >= 1) { completeStroke(); return; }
      paint(t*length);
      run.later(animate,16);
    };
    animate();
  };
  prepare();
  run.prompt('Trace from the orange dot to the white dot.',item);
}
const ACTIVITIES = {
  meet: meetGame, listen: listenGame, match: matchGame, feed: feedGame,
  trace: traceGame, peek: peekGame, train: trainGame
};
