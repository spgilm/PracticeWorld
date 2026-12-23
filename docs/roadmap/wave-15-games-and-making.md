# Wave 15 · Games and making things (items 411–425)

Started December 22, 2026.

| Item | What it is | Where |
| --- | --- | --- |
| 411, 420 | **Café for two.** One person reads the order, the other makes it, then they swap. No clock and no score; either one can take a break. Before another round, both people say yes. One "stop" is enough. All the two-player games ask this way now. | `src/together.js`, `src/ui-together.js` |
| 412 | **The stall:** what the weather will be, what people have asked for, and "Sell something else" between market days. The money and the days stay. | `src/small-business.js`, `src/ui-small-business.js` |
| 413 | **Music:** "Feel the beat" shakes the phone on each beat with a sound, on phones that can. The lights were there before. | `src/ui-music-maker.js` |
| 414 | **Jigsaw:** 6, 12, 24 or 48 pieces, piece names, "Show me one" and "See the picture". These were built before this wave. | `src/ui-jigsaw.js` |
| 415 | **Comics:** another ending, kept and shared with the comic. "Turn it into a story" makes it a second way to go. | `src/comic.js`, `src/ui-comic.js` |
| 416 | **Paint:** five line sizes. Arrows and "Put it here" (no dragging) were there before. | `src/paint.js` |
| 417 | **Garden:** look at another season, one small thing to do about today's weather, and take a plant out with Undo. Nothing dies. | `src/garden.js`, `src/ui-garden.js` |
| 418 | **Pets:** "Just sit with my pet". It counts for nothing, and no pet ever minds that someone was away. | `src/pet-care.js`, `src/ui-personal.js` |
| 419 | **Main Street:** "Follow some clues". Each clue has a landmark and "Show me", and any clue can be skipped. | `src/street.js`, `src/ui-street.js` |
| 421 | **Picture maker:** a place, a season, a time of day, up to three people and up to six things in nine spots. No dragging. | `src/scene-maker.js`, `src/ui-scene-maker.js` |
| 422 | **First letters:** a picture, the word said aloud or shown, and three letters. No levels. | `src/word-games.js`, `src/ui-word-games.js` |
| 423 | **"Pick something for me"** shows one thing at a time. "An idea for today" can be turned off for good in My preferences. | `src/suggest.js`, `src/ui-interests.js` |
| 424 | The new screens are in `browser-tests/routes.js`, so the access, switch, zoom and contrast checks open them. | `browser-tests/games-and-making.spec.js` |
| 425 | **Save as a picture file** makes a PNG on the device from the same picture that is on the screen. Nothing is sent. | `src/ui-scene-maker.js` |

The pictures use emoji for the things, so they look a little different on each kind of phone.
