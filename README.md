# Huroof Adventure

[Play Huroof Adventure](https://la-bells24.github.io/huroof-safari/)

## Chinese edition

[Play Hanzi Safari](chinese/) teaches 28 beginner-friendly Mandarin characters with the same map-and-mini-game style.

## Run locally

Open `index.html` in a browser, or serve this folder with any static web server. No build step is required.

## How to play

The wind blew the letters away, and Jamool the camel brings them home.

- **A map with seven lands**, four letters each. The big Go button always opens the next stop. The journey runs right to left, like Arabic.
- **Seven games:** egg surprise, bubble pop, sand painting (tracing), feed Jamool, find the pairs, peekaboo pots and the letter train (alphabet order).
- **28 letter friends** to collect, and 21 dress-up prizes for Jamool. Each stop always gives the same prize: no luck, no shop, no timers.
- **It adapts:** letters a child misses come back more often. Letters that sound alike are only offered together once a child knows them, if there are enough other letters to choose from.
- **Players:** up to six children can share a device. Each has a name, a picture and their own progress. Tap the player's picture on the first screen or the map to swap. It is all saved in the browser (`localStorage`) and never sent anywhere. Removing a player is behind the Grown-ups button.
- **Grown-ups** (hold the button for two seconds) shows progress and can open every land.
- Instructions use the device's own English voice if it has one. The Arabic is always the recordings.
- Sand painting checks that the whole letter is painted, dots included. It does not teach stroke order.

Files: `data.js` (letters, lands, prizes, saved progress), `audio.js`, `art.js` (all drawings, in SVG), `games.js` (one function per game), `main.js` (map, prizes, menus). Characters and scenery are original.

## On an iPad

The game fits an iPad Air screen in portrait or landscape without scrolling. For full screen, open it in Safari and choose **Share → Add to Home Screen**.

## Sounds

The game uses Arabic recordings from `audio/`. Each letter in `data.js` has an ID that matches the file names in `audio/letters/` and `audio/words/`. Speakers and licences are in [`audio/CREDITS.md`](audio/CREDITS.md).

## Accessibility

The game uses semantic buttons, visible focus states, live feedback, keyboard support, reduced-motion preferences, and responsive layouts for phones and tablets.
