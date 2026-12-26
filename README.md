# Huroof Safari

A playful Arabic alphabet sound game for children ages 4–8. Players hear an Arabic letter, tap the matching one, and help a camel cross the desert while filling a sticker book.

There are two versions, and both stay playable:

- **Huroof Adventure** (new): https://la-bells24.github.io/huroof-safari/adventure/
- **Huroof Safari** (the classic game): https://la-bells24.github.io/huroof-safari/ (also saved as the git tag `classic-v1`)

## Run locally

Open `index.html` in a browser, or serve this folder with any static web server. No build step is required.

## Huroof Adventure (`adventure/`)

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

## Huroof Safari, the classic game

- Tap **Let's go!** Browsers only allow sound after a tap, so every game starts here.
- Listen, then tap the matching letter. Tap the big speaker to hear it again.
- A wrong tap plays that letter and then the right one. After two misses the answer wiggles.
- Three rounds in each game ask which picture starts with the letter.
- Each letter you find adds a sticker. Tap any letter in the sticker book to hear it. Stickers are saved on the device.

## On an iPad

The game fits an iPad Air screen in portrait or landscape without scrolling. For full screen, open it in Safari and choose **Share → Add to Home Screen**.

## Sounds

Both games play recordings of people from `audio/`, so the Arabic does not need an Arabic voice on the device. Each entry in `letters` in `app.js` (and `LETTERS` in `adventure/data.js`) has an `id` that matches `audio/letters/<id>.mp3` and `audio/words/<id>.mp3`. Speakers and licences are in [`audio/CREDITS.md`](audio/CREDITS.md).

## Accessibility

The game uses semantic buttons, visible focus states, live feedback, keyboard support, reduced-motion preferences, and responsive layouts for phones and tablets.
