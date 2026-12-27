# Huroof Safari

[Play Huroof Safari](https://la-bells24.github.io/huroof-safari/)

## Chinese edition

[Play Hanzi Safari](chinese/) teaches 28 beginner-friendly Mandarin characters with the same map-and-mini-game style.

## Run locally

Open `index.html` in a browser, or serve this folder with any static web server. No build step is required.

## How to play

The wind blew the letters away, and Jamool the camel brings them home.

- **A map with seven lands**, four letters and six stops in each land. The big Go button always opens the next stop. The journey runs right to left, like Arabic.
- **Ten games:** egg surprise, bubble pop, sand painting (tracing), feed Jamool, find the pairs, peekaboo pots, the letter train, kite echo, dot shop and word maker.
- **A 30-page illustrated story:** seven chapters follow Jamool from a sneeze at the oasis to a rainbow kite and the gentle breeze Naseem. Tap Story on the home screen to read the whole book, or open a chapter from the map. The book can be reread at any time.
- **28 letter friends** to collect, and 21 dress-up prizes for Jamool. Each stop always gives the same prize: no luck, no shop, no timers.
- **It adapts:** letters a child misses come back more often. Letters that sound alike are only offered together once a child knows them, if there are enough other letters to choose from.
- **Players:** up to six children can share a device. Each has a name, a picture and their own progress. Tap the player's picture on the first screen or the map to swap. It is all saved in the browser (`localStorage`) and never sent anywhere. Removing a player is behind the Grown-ups button.
- **Grown-ups** (hold the button for two seconds) shows progress and can open every land.
- **Controls are forgiving:** every activity has a Hint button, the sound button repeats instructions, and the games work with taps. Feed Jamool also accepts a drag. Kite Echo can replay the visual sequence while sound is muted.
- Instructions use the device's own English voice if it has one. The Arabic is always the recordings. If a recording cannot load, its letter appears as a clue.
- Sand painting checks that the whole letter is painted, dots included. It keeps the drawing when the device rotates. It does not teach stroke order.

Files: `data.js` (letters, lands, prizes, saved progress), `audio.js`, `art.js` (character drawings), `games.js` and `missions.js` (activities), `story.js` (the illustrated book), `main.js` (map, prizes, menus), and `styles.css` plus `games.css` (responsive layout). Characters, scenery, story art and picture cards are original.

## On an iPad

The game fits an iPad Air screen in portrait or landscape without scrolling. For full screen, open it in Safari and choose **Share → Add to Home Screen**.

## Sounds

The game uses Arabic recordings from `audio/`. Each letter in `data.js` has an ID that matches the file names in `audio/letters/` and `audio/words/`. Speakers and licences are in [`audio/CREDITS.md`](audio/CREDITS.md).

## Accessibility

The game uses semantic buttons, visible focus states, live feedback, keyboard support, reduced-motion preferences, and responsive layouts for phones and tablets.
