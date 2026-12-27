// Jamool and the rainbow kite. Chapter openings are short enough to play at a
// child's own pace. Each ending becomes a permanent page in that player's book.
const CHAPTERS = [
  {
    title: 'A very big sneeze',
    pages: [
      ['parade', 'The kite parade', 'Jamool the camel had 28 little neighbours. Each was an Arabic letter. Together they made a kite with seven bright ribbons.'],
      ['sneeze', 'Ah… ah… ACHOO!', 'A flower tickled the wind. One big sneeze sent the letters tumbling into their cosy eggs. The eggs and all seven ribbons blew away!'],
      ['eggs', 'Knock, knock!', 'Four eggs wiggled by the waterfall. “I know those knocks!” cried Jamool. “Help me wake my friends. We can follow their voices.”']
    ],
    clues: ['The eggs were warm. A red thread floated past.', 'Pop! A piece of ribbon peeked out of the foam.', 'Four sets of tracks led straight to the pond.', '“I can hear us twice!” said Baa.', 'The letters called. Something called back.'],
    ending: ['pond', 'An echo on the pond', 'Four friends hatched. They called across the pond. The hills called back. Up floated the red ribbon! “Sorry,” whispered a tiny voice. Wet tracks led into the dunes.']
  },
  {
    title: 'Dots in the sand',
    pages: [
      ['dunes', 'The ticking tent', 'Tick, tick, tick. In the hot sun, little dots bounced against a tent. “Those are our dots!” squeaked the letters. “Can you put them back?”'],
      ['tracks', 'A trail of tiny marks', 'Jamool bent down for a closer look. A bright dot sat in each footprint. Red, blue, yellow… At the very last one, the sand began to giggle.'],
      ['burrow', 'A nose in the sand', 'Up popped two big ears. A fox was balancing a dot on her nose! “Quick,” she whispered. “I think I’m going to…”']
    ],
    clues: ['Someone had swept the sand away from the eggs.', 'Pop! A dot bounced out of a pot.', 'One dot went above. One went below.', 'The train whistled and a flap of the tent lifted.', 'Three letters were waiting for their dots.'],
    ending: ['fox', 'The fox sneezes too', '“ACHOO!” The dots clicked into place. The orange ribbon slipped off the fox’s ear. “The wind went that way,” she said. “Follow the yellow flag!”']
  },
  {
    title: 'The backwards mill',
    pages: [
      ['mill', 'A rooster in a spin', 'The yellow flag was their ribbon! It was caught on a windmill. “My mill is spinning backwards!” cried a rooster.'],
      ['flour', 'Round and round', 'Poof! Flour flew out of a sack and landed on Jamool’s nose. “Don’t you dare sneeze,” said the rooster. Jamool held his breath.'],
      ['grain', 'Two magic words', '“This mill loves two words,” said the rooster. “Bread and rooster. Can you build them in Arabic? It might stop to listen.”']
    ],
    clues: ['A feather tickled Jamool’s nose.', '“No sneezing!” laughed the rooster.', 'Jamool drew a little mill in the sand.', 'The mill slowed. The breeze was listening.', 'Put the letters together. Start on the right.'],
    ending: ['rooster', 'Just one more turn', 'The letters lined up to spell both words. The mill stopped to listen! The rooster pulled the yellow ribbon free. A shy giggle came from the sea.']
  },
  {
    title: 'The shell that spoke',
    pages: [
      ['shell', 'A voice in a shell', 'A fish nudged a shell towards Jamool. “I wanted to fly your kite,” whispered the wind inside it. “But I blew too hard.” Jamool smiled. “Can we try together?”'],
      ['waves', 'The stranded boat', 'Out on the rocks, a boat with a green ribbon tipped from side to side. “I could blow it free!” said the wind. “Gently,” warned Jamool.'],
      ['puffs', 'Puff, puff, pause', 'The shell had an idea. It sang a pattern. Puff, puff, pause. “Listen first. Then take your turn.” Can you show the wind how?']
    ],
    clues: ['A green curl poked out from under a wave.', 'That wasn’t a leaf. It was the next ribbon!', 'Jamool drew a little boat with a big sail.', 'The boat needed a gentle puff of wind.', '“Copy me,” sang the shell. “Softly this time.”'],
    ending: ['boat', 'A little puff', 'The wind copied the shell. Puff, puff, pause. The boat bobbed free and sailed in with the green ribbon. “Do you have a name?” asked Jamool. The breeze went quiet.']
  },
  {
    title: 'A wish in the dark',
    pages: [
      ['night', 'A place by the fire', 'The moon rose. Jamool saved a spot by the fire. “Nobody sees me,” said the wind. “Nobody ever gave me a name.” A blue ribbon glittered high in the stars.'],
      ['lanterns', 'A pocket of starlight', 'The fox came back with three friends. Each carried a lantern. “Shall we shine a light on you?” she asked. “You can try,” said the wind.'],
      ['sky-note', 'The sky writes back', 'The light went straight through the wind. But look! The tip of Jamool’s scarf had caught a handful of tiny stars. Who could put the dots back?']
    ],
    clues: ['A spark drifted up to join the stars.', 'Two stars winked at the same time.', 'Jamool sketched a kite under the moon.', 'Little lights winked from the pots.', 'Look closely. Some stars are letter dots!'],
    ending: ['stars', 'A promise', 'The last dot lit up. Down slid the blue ribbon. “I see you in the way my scarf dances,” said Jamool. “Let’s find you a name.” The breeze snuggled in.']
  },
  {
    title: 'The name seller',
    pages: [
      ['market', 'One very small price', '“Names?” said the weaver. “I can make hundreds. All I need is a handful of letters. Help me mend these words, and I’ll tell you a secret.”'],
      ['market-baskets', 'The busy baskets', 'The market baskets were full of sounds. The baker needed Khaa for bread. The lemon seller needed Laam. Jamool listened before he reached in.'],
      ['market-loom', 'Letters hold hands', 'At the loom, the weaver placed one letter beside another. The shapes looked different together. A new word appeared in the cloth.']
    ],
    clues: ['A roll of indigo cloth began to unroll.', 'Jamool sniffed. Warm bread!', 'The weaver watched your letters take shape.', 'The breeze blew the dust from an old book.', 'The pictures were back. Now for the words.'],
    ending: ['weaver', 'The secret of the loom', '“Letters change shape when they hold hands,” said the weaver. She tied on the indigo ribbon. “Find the last four friends at the palace. They’ll help you make a name.”']
  },
  {
    title: 'A name for the wind',
    pages: [
      ['palace', 'The last four', 'Four eggs sat in a bed of jasmine. A violet ribbon curled around them. “What if I sneeze again?” asked the wind. “Then we’ll all say bless you,” said Jamool.'],
      ['palace-garden', 'A garden of friends', 'Crack, crack, crack, CRACK! The last four friends raced to the fountain. All 28 tried to say a name at once. “One at a time!” laughed Jamool.'],
      ['palace-listening', 'A name needs a listener', 'The wind waited very still. Noon stepped forward. Seen stood on his left. Then came Yaa and Meem. Jamool read from right to left.']
    ],
    clues: ['All 28 letters were together again.', 'The breeze lifted a flower out of a pot.', 'Four letters stepped forward to help.', 'Jamool saved one last cookie for the wind.', 'Noon, Seen, Yaa and Meem had an idea.'],
    ending: ['name', 'Hello, Naseem!', '“Naseem!” called the letters together. “It means a gentle breeze.” The wind tried it out. “Na-seem.” The violet ribbon fluttered into place.'],
  }
];
const FINALE = [
  ['flight', 'A kite for everyone', '“Ready, Naseem?” One gentle puff. The rainbow kite climbed above the palace. All 28 friends cheered. For the first time, everyone could see the wind.'],
  ['home', 'Knock, knock!', 'That night, two little taps woke Jamool. “Come out and play?” whispered Naseem. Jamool was already wearing his scarf.']
];
const WHOLE_STORY = CHAPTERS.flatMap(({ pages, ending }) => [...pages, ending]).concat(FINALE);

// One word to discover in each chapter. The picture opens the Arabic word
// even with sound off, and the same recordings are used throughout the games.
const STORY_WORDS = {
  parade: 'jeem', dunes: 'sheen', mill: 'daal', shell: 'seen', night: 'qaaf',
  'market-baskets': 'laam', palace: 'yaa'
};

function storyWord(image) {
  const button = $('#story-word');
  const item = letterById(STORY_WORDS[image]);
  button.hidden = !item;
  if (!item) return;
  button.innerHTML = `${picture(item.index)}<span hidden><b lang="ar" dir="rtl">${item.word}</b>${item.english}</span>${letterArt(item)}`;
  button.setAttribute('aria-label', `Discover ${item.english} in Arabic`);
  button.setAttribute('aria-expanded', 'false');
  button.onclick = () => {
    const word = button.children[1];
    word.hidden = !word.hidden;
    button.setAttribute('aria-expanded', String(!word.hidden));
    button.setAttribute('aria-label', word.hidden ? `Discover ${item.english} in Arabic` : `${item.name}, ${item.word}, ${item.english}`);
    if (!word.hidden) say(letterClip(item), wordClip(item));
    else hush();
  };
}

let book = null;
const isReading = () => !$('#chapter').hidden;
function readPage() {
  const [, title, text] = book.pages[book.index];
  say(spoken(title), spoken(text));
}

function turnPage(index) {
  book.index = index;
  const whole = book.pages === WHOLE_STORY;
  if (whole && save.bookmark !== index) {
    save.bookmark = index;
    storeSave();
  }
  const [image, title, text] = book.pages[index];
  const next = book.pages[index + 1];
  $('#story-art').src = `assets/story/${image}.webp`;
  storyWord(image);
  $('#chapter').style.setProperty('--paper', `url(assets/story/${image}.webp)`);
  $('#story-title').textContent = title;
  $('#story-text').textContent = text;
  $('#story-prev').hidden = index === 0;
  $('#page-count').textContent = `${index + 1} / ${book.pages.length}`;
  $('#story-next-text').textContent = next ? 'Next' : book.action;
  $('#story-skip').hidden = !next || whole;
  $('#story-first').hidden = !whole || !index;
  $('#story-title').focus({ preventScroll: true });
  $('#story-title').parentNode.scrollTop = 0;
  if (image === 'sneeze') sfx.whoosh();
  if (image === 'flight') celebrate(65);
  if (next) new Image().src = `assets/story/${next[0]}.webp`;
  readPage();
}

function story(pages, action, finish, back) {
  show('chapter');
  book = { pages, action, finish, back };
  turnPage(pages === WHOLE_STORY && save.bookmark < pages.length ? save.bookmark : 0);
}

// Reading for pleasure never unlocks a stop or consumes the adventure's intro.
$('#read-book').onclick = () => {
  sfx.tap();
  story(WHOLE_STORY, 'Home', () => {
    save.bookmark = 0;
    storeSave();
    showHome();
  }, showHome);
};

function closeStory(completed) {
  if (!book) return;
  const { finish, back } = book;
  book = null;
  hush();
  sfx.tap();
  if (completed) finish(); else back();
}

function beginLand(land, back = () => showMap(land)) {
  if (save.chapters[land]) { showMap(land); return; }
  story(CHAPTERS[land].pages, 'Explore', () => {
    save.chapters[land] = true;
    storeSave();
    showMap(land);
  }, back);
}

function endLand(land) {
  const next = nextStop();
  // A grown-up can open the map and play lands in any order. Revisit any
  // unfinished chapter endings before the one shared ending to the book.
  const pending = pendingEnding(land);
  const pages = [CHAPTERS[land].ending];
  if (!next && pending < 0) pages.push(...FINALE);
  story(pages, next || pending >= 0 ? 'Onward' : 'Celebrate', () => {
    save.endings[land] = true;
    storeSave();
    if (pending >= 0) endLand(pending);
    else if (next) beginLand(next.land);
    else showFinale();
  }, () => showMap(land));
}

function openStories() {
  $('#ribbon-track').innerHTML = art('echo') + `<strong>${ribbonCount()} of 7 ribbons</strong>`
    + LANDS.map((land, l) => `<i style="--ribbon:${landDone(l) ? land.color : '#cbd9de'}"></i>`).join('');
  $('#chapters').innerHTML = CHAPTERS.map(({ title }, l) => {
    const { name, scene } = LANDS[l];
    const available = landOpen(l);
    const progress = LANDS[l].stops.filter((_, s) => isDone(l, s)).length;
    return `<div class="chapter-row">
      <button type="button" data-read="${l}" ${available ? '' : 'disabled'} aria-label="${available ? 'Read' : 'Locked'} chapter ${l + 1}, ${title}">
        <img loading="lazy" src="assets/lands/${scene}.webp" alt="" />
        <span><small>${l + 1} · ${name}</small>${title}</span>
        ${symbol(available ? 'book' : 'lock')}
      </button>
      <button class="pill" type="button" data-visit="${l}" aria-label="Visit ${name}, ${progress} of 6" ${available ? '' : 'disabled'}>
        ${progress}/6 ${symbol('forward')}
      </button></div>`;
  }).join('');
  if (!nextStop()) $('#chapters').insertAdjacentHTML('beforeend', '<button type="button" class="pill ending" data-read="7">The kite parade · Finale</button>');
  $('#stories').showModal();
}

$('#chapters').addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (!button || button.disabled) return;
  $('#stories').close();
  if (button.hasAttribute('data-visit')) { beginLand(Number(button.dataset.visit)); return; }
  const land = Number(button.dataset.read);
  const returnToBook = () => { showMap(viewLand); openStories(); };
  if (land === LANDS.length) {
    story(FINALE, 'Celebrate', showFinale, returnToBook);
    return;
  }
  const pages = [...CHAPTERS[land].pages];
  if (landDone(land)) pages.push(CHAPTERS[land].ending);
  story(pages, 'Explore', () => {
    save.chapters[land] = true;
    storeSave();
    showMap(land);
  }, returnToBook);
});
$('#story-first').onclick = () => turnPage(0);
$('#story-prev').onclick = () => { if (book.index > 0) turnPage(book.index - 1); };
$('#story-next').onclick = () => {
  if (book.index + 1 < book.pages.length) turnPage(book.index + 1);
  else closeStory(true);
};
$('#story-read').onclick = () => { if (soundOn) readPage(); else setSound(true); };
$('#story-skip').onclick = () => closeStory(true);
$('#story-close').onclick = () => closeStory(false);

// Swiping the picture only changes pages. On the last page the child
// chooses when to leave the book or go to the map with the green button.
const illustration = $('.page-art');
let swipe = null;
illustration.addEventListener('pointerdown', (event) => {
  if (!event.isPrimary || event.target.closest('button')) { swipe = null; return; }
  swipe = { x: event.clientX, y: event.clientY, id: event.pointerId };
  illustration.setPointerCapture(event.pointerId);
});
illustration.addEventListener('pointercancel', () => { swipe = null; });
illustration.addEventListener('pointerup', (event) => {
  if (!swipe || swipe.id !== event.pointerId || !book) return;
  const dx = event.clientX - swipe.x;
  const dy = event.clientY - swipe.y;
  swipe = null;
  if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
  const index = book.index + (dx < 0 ? 1 : -1);
  if (book.pages[index]) turnPage(index);
});
