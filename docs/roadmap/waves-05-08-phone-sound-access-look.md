# Waves 5 to 8 · Phone, sound, access and look (items 261–320)

Started December 22, 2026. Much of this was built before. This page says what was already there, what is new, and what still needs a person.

## Wave 5 · Phone

| Item | State | Where |
| --- | --- | --- |
| 261 | **There before.** Every control on every screen is at least 44 pixels | `browser-tests/access-everywhere.spec.js` |
| 262 | **New.** "Close, talk board and quiet space at the bottom of each window, too". It is the end of the window, not a bar over it | `src/ui-day.js` |
| 263 | **New test.** A window on top of a window closes on its own, and the focus goes back | `browser-tests/keep-and-close.spec.js` |
| 264 | Windows are the browser's own `dialog`. Escape closes them everywhere. How Android's back gesture acts needs a real phone | `docs/DEVICE_CHECKLIST.md` |
| 265 | **There before.** Going back to a list puts the focus on the item that was open | `src/keep-place.js` |
| 266 | **New test.** Seven screens on a phone on its side | `browser-tests/comfort.spec.js` |
| 267 | **There before.** Larger text on a 320-pixel phone: nothing cut off, no split words | `browser-tests/access-everywhere.spec.js` |
| 268 | **There before.** Room for the notch and the home bar | `styles/01-base.css` |
| 269 | **New.** On Android Chrome the page gets shorter when the keyboard opens, so the box and its buttons stay above it. Needs a real phone | `index.html` |
| 270 | **There before.** Every drag or hold has a button way: sorting, painting, the jigsaw, the unlock hold (Space or Enter) | `docs/ACCESSIBILITY_REPORT.md` |
| 271 | **New test.** Sliding off a button does nothing | `browser-tests/comfort.spec.js` |
| 272 | **There before.** Directions are in words, too | `src/ui-street.js` |
| 273 | **There before.** Short groups, one open at a time | `src/ui-play-corner.js` |
| 274 | **New.** When a part can't load, the page stays and offers "Try again" | `src/doors.js` |
| 275 | **New.** The device checklist | `docs/DEVICE_CHECKLIST.md` |

## Wave 6 · Sound

| Item | State | Where |
| --- | --- | --- |
| 276 | Voice on Android Chrome: reported fixed by Sean on December 22. The other lines are open | `docs/DEVICE_CHECKLIST.md` |
| 277 | **New.** "Check the voice": what the browser says about the voice, whether it started and finished, and things to try. It never claims that someone heard it | `src/ui-comfort.js` |
| 278, 280, 281, 282, 290 | **There before.** Late voice lists, one voice at a time, pausing, speed limits, and what happens when speech fails | `browser-tests/audio-recovery.spec.js`, `mobile-audio.spec.js`, `tests/audio*.test.js` |
| 279 | **New test.** Twelve screens open without a sound | `browser-tests/comfort.spec.js` |
| 283, 284 | **There before.** Which buttons may use a recording, and that private words never do | `tests/audio-routing.test.js`, `browser-tests/dialogue-audit.spec.js` |
| 285 | **There before.** The staff pages say which voice will read, or that there is none | `src/ui-glossary.js` |
| 286 | **There before.** The word that is read and the person who speaks | `src/read-highlight.js`, `src/acting.js` |
| 287 | **There before.** Nothing depends on a sound: place sounds have words, and the music maker has lights. It can also shake the phone now (413) | `src/ui-place-sounds.js` |
| 288 | **New.** Taps, chimes and place sounds each have a switch. Reading aloud was separate already | `src/sound-fx.js` |
| 289 | **There before**, and a new test that no recording lost its story | `tests/data-and-size.test.js` |

## Wave 7 · Keyboard, switch and screen reader

| Item | State | Where |
| --- | --- | --- |
| 291 | **New page below:** where the focus goes | this page |
| 292, 293 | **There before.** axe on every screen; buttons, links and boxes are the browser's own | `browser-tests/axe-all.spec.js`, `tests/button-words.test.js` |
| 294 | **New.** "What to scan first": from the top, or the answers first | `src/scanner.js` |
| 295, 296 | **There before.** Scanning starts again after a change and never picks by itself. Text boxes open the switch keyboard | `src/ui-switch-keyboard.js` |
| 297 | **There before.** One polite message for a change | `src/keep-place.js` |
| 298–300 | **A script is ready. Nobody has done it yet.** | `docs/DEVICE_CHECKLIST.md` |
| 301 | **There before.** Picked, off and focused look different without color | `browser-tests/access-everywhere.spec.js` |
| 302, 303 | **There before.** The street, the map and the boards are in words, too | `src/ui-street.js`, `src/ui-together.js` |
| 304 | **There before.** Captions or text for each video | `src/ui-step-video.js` |
| 305 | **There before.** The checks run on every change, and the site doesn't change until they pass | `.github/workflows/test.yml` |

### Where the focus goes

| What | When it opens | When it closes |
| --- | --- | --- |
| A window from a tile, a page or a story | The window's title | The control that opened it |
| A new step in a story, a talk or a course | The new heading | – |
| Talk board, Play preferences | The title | The button that opened it |
| After an answer in an activity | "Next", when there is one | – |
| Something was deleted | The next thing in the list, with Undo below | – |
| "That could not load" | "Try again" | Where it was |

Escape and a tap outside close a window. In the paint, comic, picture and story makers, going back to the list asks first when something changed. Escape doesn’t ask.

## Wave 8 · Look

| Item | State | Where |
| --- | --- | --- |
| 306, 307, 309 | **There before.** Colors, type sizes, spacing and shared parts | `docs/STYLE_GUIDE.md` |
| 308 | **New.** How it ended comes first, then another way to go. The choices, the map and the endings found are folded under it | `src/ui-story-player.js` |
| 310 | **There before.** Quiet space has its own soft look, and the Calm theme has no movement | `src/ui-quiet-space.js` |
| 311 | **There before.** Pictures in the dark and high-contrast themes | `browser-tests/screens` |
| 312 | **There before.** "Fewer pictures" and "Short sentences" | `src/display.js`, `src/reading.js` |
| 313, 314 | **There before.** One avatar everywhere, with 16 things to change, mobility aids among them | `src/ui-avatar.js` |
| 315 | **New.** Each made-up person keeps the same pronoun. Three stories were wrong, and a test looks for it now. Nobody is asked for their own | `tests/one-pronoun.test.js` |
| 316 | **There before.** 30 adults of different ages and roles | `src/town-people.js` |
| 317 | **New.** Which picture fits a story | `docs/AUTHORING.md` |
| 318 | **New.** "Try a look before keeping it" | `src/ui-comfort.js` |
| 319 | **New.** "My favorites on the Play page": up to eight, in someone's own order, for that player only | `src/ui-comfort.js`, `src/ui-play-corner.js` |
| 320 | **There before.** 30 screens with saved pictures, some in dark and high contrast | `browser-tests/screens` |
