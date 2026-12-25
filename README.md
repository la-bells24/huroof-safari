# Huroof Safari

A playful Arabic alphabet sound game for children ages 4–8. Players hear an Arabic letter, tap the matching one, and help a camel cross the desert while filling a sticker book.

**Play:** https://la-bells24.github.io/huroof-safari/

## Run locally

Open `index.html` in a browser, or serve this folder with any static web server. No build step is required.

## Play

- Tap **Let's go!** Browsers only allow sound after a tap, so every game starts here.
- Listen, then tap the matching letter. Tap the big speaker to hear it again.
- A wrong tap plays that letter and then the right one. After two misses the answer wiggles.
- Three rounds in each game ask which picture starts with the letter.
- Each letter you find adds a sticker. Tap any letter in the sticker book to hear it. Stickers are saved on the device.

## On an iPad

The game fits an iPad Air screen in portrait or landscape without scrolling. For full screen, open it in Safari and choose **Share → Add to Home Screen**.

## Sounds

The game plays recordings of people from `audio/`, so it does not need an Arabic voice on the device. Each entry in `letters` in `app.js` has an `id` that matches `audio/letters/<id>.mp3` and `audio/words/<id>.mp3`. Speakers and licences are in [`audio/CREDITS.md`](audio/CREDITS.md).

## Accessibility

The game uses semantic buttons, visible focus states, live feedback, keyboard support, reduced-motion preferences, and responsive layouts for phones and tablets.
