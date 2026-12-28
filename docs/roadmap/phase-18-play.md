# Phase 18: Play, hobbies and making things (items 171–180)

*File names are as this plan had them. Where the code lives now is noted beside a name, and [the module reference](../MODULE_REFERENCE.md) lists every file as it is.*

Back to the [roadmap](../ROADMAP.md). Shared conventions are at the top of [phase 11](phase-11-first-two-minutes.md).

Nothing here has a timer, a score to beat or a way to lose. Everything works for one person, by keyboard, touch and switch.

---

## 171. Music maker

**Built December 22, 2026.**

- **See:** Tap big pads to build a beat, add bass and a tune, choose a mood and play it back. The band on the bandstand plays your song. Save it to your album.
- **How:** `music-maker.js` holds an eight-step pattern for six sounds. Web Audio makes them, so nothing is downloaded. Notes come from one scale, so it always sounds good.
- **Files:**
  - New: `src/music-maker.js`, `src/ui-music-maker.js`
  - Changed: `src/hobby-art.js`, `src/album.js`, `src/loader.js`
- **Tests:** Unit: patterns save and load; timing is even. Browser: build a beat by keyboard; Stop audio stops it; a light shows each beat for people who don't hear it.
- **Size:** L
- **Needs:** none

## 172. Paint studio

**Built December 22, 2026.** A picture is a list of strokes, drawn as SVG, so printing stays sharp.

- **See:** A real canvas with brushes, colors, shapes, stamps and undo. It includes line drawings to color, some made for grown-ups. Print it, save it or hang it in your apartment.
- **How:** `paint.js` keeps strokes as data, so undo and high-quality printing work. People who don't draw by hand can place stamps and fill shapes using buttons.
- **Files:**
  - New: `src/paint.js`, `src/ui-paint.js`
  - Changed: `src/hobby-art.js`, `src/photo-store.js`, `src/album.js`
- **Tests:** Unit: undo, redo and size limits. Browser: make a picture with only the keyboard; a page reload keeps it.
- **Size:** L
- **Needs:** none

## 173. Jigsaw puzzles

**Built December 22, 2026.**

- **See:** Town scenes, hobby scenes or your own photo as a puzzle with 6, 12, 24 or 48 pieces. Pieces click in when they're close. "Show me one" helps.
- **How:** `jigsaw.js` cuts any picture into pieces. Moving is by drag, or by picking a piece and then a space.
- **Files:**
  - New: `src/jigsaw.js`, `src/ui-jigsaw.js`
  - Changed: `src/ui-play-corner.js`, `src/photo-store.js`
- **Tests:** Unit: pieces always fit back together. Browser: finish six pieces by keyboard and by switch.
- **Size:** M
- **Needs:** none

## 174. Word and picture games

**Built December 22, 2026.** The pictures are emoji, not the symbol library.

- **See:** Three games: match a word to a picture, a small crossword with picture clues, and "odd one out". Word sets include town signs, kitchen, work and feelings.
- **How:** `word-games.js` uses the symbol library and the talk board's word list. The reading level setting picks shorter or longer words.
- **Files:**
  - New: `src/word-games.js`, `src/ui-word-games.js`
  - Changed: `src/symbols.js`, `src/ui-play-corner.js`
- **Tests:** Unit: every crossword can be solved and every clue has a picture. Browser: hints work with a screen reader.
- **Size:** M
- **Needs:** none

## 175. Play together

**Built December 22, 2026.** All four games are in `together.js`.

- **See:** Two people, one device: four in a row, a matching race without a clock, checkers and a question deck for getting to know each other. Practice "your turn", "good game" and stopping when you want to. A character can be the other player.
- **How:** `together.js` handles turns and names. Each game is a small rule file. The character plays kindly and says what it's thinking.
- **Files:**
  - New: `src/together.js`, `src/game-four.js` (now `src/together.js`), `src/game-checkers.js` (now `src/together.js`), `src/ui-together.js`
  - Changed: `src/game-memory.js`, `src/ui-play-corner.js`
- **Tests:** Unit: legal moves and endings; the character's moves are always legal. Browser: whose turn it is gets announced.
- **Size:** L
- **Needs:** none

## 176. Cook it on screen

**Built December 22, 2026.** The kitchen is drawn in `cook-along.js`.

- **See:** Cook a recipe in your kitchen: get things out, chop, stir, wait, serve. Ten more recipes, some from different cultures, some no-cook. Then make it for real with the picture steps.
- **How:** `cook-along.js` turns recipe steps into actions in the kitchen scene. Safety steps can't be skipped: wash hands, turn the handle in, turn off the stove.
- **Files:**
  - New: `src/cook-along.js`, `src/ui-cook-along.js`
  - Changed: `src/recipes.js`, `src/kitchen.js`, `src/symbols.js`
- **Tests:** Unit: every recipe can be finished; every stove recipe ends with the stove off; allergy warnings show for new recipes.
- **Size:** L
- **Needs:** 194

## 177. A garden that keeps growing

**Built December 22, 2026.** “My garden” is a new screen. The older community garden is unchanged. Selling fills a money jar.

- **See:** Plants grow between visits and change with the seasons. Pick, share with a neighbor, or sell at the market. If you're away for a month, a neighbor watered it.
- **How:** `garden.js` works out growth from the dates it was planted and visited. Nothing ever dies.
- **Files:**
  - New: `src/garden.js`
  - Changed: `src/ui-recreation.js`, `src/places-outdoors.js`, `src/small-business.js`
- **Tests:** Unit: growth with a fixed clock, across a season change and with the device's date set back.
- **Size:** M
- **Needs:** 169 for selling

## 178. Comic maker

**Built December 22, 2026.**

- **See:** Make a comic of up to six boxes: choose places, people, faces and speech bubbles. Tell what happened today, a joke or how you'd like something to go. Print it or share it.
- **How:** `comic.js` uses the same scenes and moods as the stories. A finished comic can start a story in the story maker (120).
- **Files:**
  - New: `src/comic.js`, `src/ui-comic.js`
  - Changed: `src/album.js`, `src/ui-print.js`
- **Tests:** Unit: save, share and load; text limits. Browser: every box has a text version for screen readers.
- **Size:** M
- **Needs:** 120, 125

## 179. A new surprise every day

**Built December 22, 2026.** The surprises are words and small pictures. There are no photos to guess.

- **See:** One small thing a day: a joke, a photo to guess, a question to ask someone, a song pattern, a town surprise. The town gets eight more events, such as a repair fair, movie in the park, chili cook-off and pet parade.
- **How:** `daily-surprise.js` picks from 120 items by date. Missing a day loses nothing, and past ones can be opened.
- **Files:**
  - New: `src/daily-surprise.js`
  - Changed: `src/town-events.js`, `src/ui-learner.js`
- **Tests:** Unit: no repeats within 60 days; all text passes the plain-language check.
- **Size:** M
- **Needs:** none

## 180. Pet school and new pets

**Built December 22, 2026.**

- **See:** Teach your pet to sit, wait, walk on a lead and spin, using treats and patience. New pets: rabbit, bird, guinea pig and turtle. Take your pet to the vet and the park.
- **How:** `pet-school.js` has short tries that always end well. The pet learns at your pace. New pets are drawn in `pet-care.js`.
- **Files:**
  - New: `src/pet-school.js`
  - Changed: `src/pet-care.js`, `src/ui-hobby.js`, `src/town-places.js`, `src/job-community.js`
- **Tests:** Unit: every pet has every pose. Browser: the pet's reaction is also said in words.
- **Size:** M
- **Needs:** none
