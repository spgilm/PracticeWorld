# Phase 12: Stories that go deeper (items 111–120)

*File names are as this plan had them. Where the code lives now is noted beside a name, and [the module reference](../MODULE_REFERENCE.md) lists every file as it is.*

Back to the [roadmap](../ROADMAP.md). Shared conventions are at the top of [phase 11](phase-11-first-two-minutes.md).

Today there are 151 stories. Each has 6 to 8 steps, and most have one main path. This phase makes them react more, gives more than one good way through, and brings practice back later.

---

## 111. Stories that remember

**Built December 22, 2026.**

- **See:** What you say changes what happens. A coworker you helped offers help later. If you ask for a quieter table, the scene changes. Most stories get two or three good endings.
- **How:**
  - `story-engine.js` adds optional fields to a step: `sets` (something to remember), `needs` (only show when true), `mood` and `time`.
  - Old stories work unchanged.
  - Twelve popular stories are rewritten first: first day, customer help, coworker teasing, feedback, doctor, restaurant, late bus, new friend, first date, repair request, food pantry and lunch rush.
  - Stories move out of the first load into an on-demand group, which frees about 160 KB.
- **Files:**
  - New: `src/story-engine.js` (now `src/engine.js`)
  - Changed: `src/job-community.js`, `src/ui-job-community.js`, `src/loader.js`
- **Tests:**
  - Unit: every step can be reached; no story can get stuck; every `needs` has a matching `sets`; all 151 stories still pass.
  - Browser: two different paths reach two different endings.
- **Size:** L
- **Needs:** 194

## 112. Pick how much help

**Built December 22, 2026.**

- **See:** Three ways to play any story:
  - **With help:** a hint and a picture on each choice.
  - **On my own:** no hints.
  - **Like real life:** something unexpected happens, such as noise, a wrong name or a rushed reply.
- **How:**
  - `story-levels.js` changes how a story is shown, and picks one surprise that suits the place.
  - The choice is saved for each person and can change mid-story.
  - Choice order is mixed, so the good answer isn't always first.
- **Files:**
  - New: `src/story-levels.js`
  - Changed: `src/ui-job-community.js`, `src/reading.js`, `src/settings-registry.js`
- **Tests:**
  - Unit: surprises never block an ending; mixing the order is even over 1,000 runs.
  - Browser: changing the level keeps your step.
- **Size:** M
- **Needs:** 111

## 113. Try it another way

**Built December 22, 2026.**

- **See:** At the end, a picture path of what you chose. Tap any step to go back there and try something else. "What if I say no?" is always one of the paths worth trying.
- **How:** The engine keeps the steps taken. `ui-story-path.js` (now in `src/ui-story-player.js`) draws them as small scene cards. Going back restores what the story remembered at that point.
- **Files:**
  - New: `src/ui-story-path.js` (now `src/ui-story-player.js`)
  - Changed: `src/story-engine.js` (now `src/engine.js`), `src/ui-job-community.js`
- **Tests:**
  - Unit: going back and choosing again gives the same result as a fresh run.
  - Browser: the path reads as an ordered list and works with switches.
- **Size:** M
- **Needs:** 111

## 114. Say it my way

**Built December 22, 2026.**

- **See:** In any story, answer in your own words: type, build it on the talk board, or speak. The character answers what you meant. If it isn't sure, it asks kindly and shows the choices again.
- **How:**
  - `character.intent()` and a short list of phrases per choice match the reply to the closest choice.
  - Speaking uses the browser's speech recognition where there is one. It's off until turned on.
- **Files:**
  - New: `src/say-it.js`
  - Changed: `src/character.js`, `src/ui-job-community.js`, `src/convo.js`, `src/aac-boards.js`
- **Tests:**
  - Unit: 200 sample replies reach the expected choice; unclear ones ask again and never guess.
  - Browser: a typed, a built and a (mocked) spoken reply each move the story on.
- **Size:** L
- **Needs:** 103, 111
- **Watch:** Some browsers send speech to a company to turn it into text. The screen says so before the microphone is used.

## 115. Story chapters: Getting around on my own

**Built December 22, 2026.** The chapters are in `chapters-more.js`. A card or a picture of the map from chapter 1 helps in chapter 4.

- **See:** Five connected chapters: planning a first trip with a coach, riding with someone, riding alone, a detour, and teaching a friend the route.
- **How:** A new arc in `chapters.js`, using the map in `travel.js` and the bus, street and station scenes. Choices carry over: a card you made in chapter 1 helps in chapter 4.
- **Files:** Changed: `src/chapters.js`, `src/ui-chapters.js`, `src/travel.js`
- **Tests:** Unit: flags carry over; each chapter can be replayed. Browser: chapter 4 changes with the chapter 1 choice.
- **Size:** M
- **Needs:** 111

## 116. Story chapters: A new friendship

**Built December 22, 2026.** The texts are told in the story. A button at the end opens the texting practice.

- **See:** Five chapters: meeting at a club, texting, making plans, a misunderstanding and repairing it, and a birthday.
- **How:** Uses the text, call and conversation screens inside the arc. Saying no, needing space and ending a friendship are all respected endings.
- **Files:** Changed: `src/chapters.js`, `src/phone-sims.js`, `src/convo.js`
- **Tests:** Unit: every chapter has an ending where the player says no or not now. Browser: the text thread remembers the chapter before.
- **Size:** M
- **Needs:** 111

## 117. Story chapters: My health, my say

**Built December 22, 2026.** A visit card made in the health tools counts, so the doctor has read it.

- **See:** Five chapters: noticing something is wrong, booking a visit, telling the doctor, choosing between two options, and following up.
- **How:** The body map and question card (141, 142) made in chapter 1 are used in chapter 3. A support person can be there, and the player decides when they speak.
- **Files:** Changed: `src/chapters.js`, `src/places-art.js`
- **Tests:** Unit: the doctor always speaks to the player first; the card carries over.
- **Size:** M
- **Needs:** 111, 141, 142
- **Watch:** No real medical advice. Symptoms stay ordinary, and the story ends with asking a real clinician.

## 118. Story chapters: Speaking up

**Built December 22, 2026.**

- **See:** Five chapters: something isn't fair, finding others who agree, planning what to say, the meeting, and what changed.
- **How:** Uses the speak-up cards and the letter builder (160). The result is partly good, partly "keep trying", as in real life.
- **Files:** Changed: `src/chapters.js`, `src/advocacy-cards.js`
- **Tests:** Unit: cards picked in chapter 3 appear in chapter 4; every path ends with something gained.
- **Size:** M
- **Needs:** 111, 160

## 119. Practice comes back later

**Built December 22, 2026.**

- **See:** A few days after a story, "Want to try this again?" appears on Home with a new version: another place, another person, different words. "Not now" hides it. There are no streaks, scores or overdue items.
- **How:**
  - `come-back.js` suggests a skill again after about 2, 7 and 21 days. Choosing "too easy" or "too hard" changes that.
  - Each skill lists two or three stories that practice it in different places.
- **Files:**
  - New: `src/come-back.js`
  - Changed: `src/suggest.js`, `src/job-community.js` (skill tags), `src/ui-learner.js`
- **Tests:** Unit: the gaps with a fixed clock; never more than one suggestion a day; "Not now" is remembered.
- **Size:** M
- **Needs:** 111

## 120. Story maker

**Built December 22, 2026.** Up to 8 parts and 20 stories. Parts only lead forward, so every story ends.

- **See:** Make a story about your own life. Pick a place, people and what they say, add choices and what happens next, then play it. Share it with a link or QR code, or print it as a picture story. A supporter can build one the day before a real event, such as "Tuesday: my dentist visit".
- **How:**
  - Stories use the same format as built-in ones, so the engine, voices, levels and checks all work.
  - Four templates give a start: going somewhere new, asking for something, saying no, and a change of plan.
  - Links hold the story in the part after "#", which isn't sent to the server.
- **Files:**
  - New: `src/story-maker.js`, `src/ui-story-maker.js`
  - Changed: `src/share-setup.js`, `src/ui-print.js`, `src/loader.js`
- **Tests:**
  - Unit: a story survives save, share and load; broken or huge links are refused safely; shared text is shown as text, never as code.
  - Browser: make a four-step story with only the keyboard, play it and print it.
- **Size:** L
- **Needs:** 111
- **Watch:** Stories may name real people. The share screen says who will be able to read it and suggests first names only.


## December 22 follow-up: scenario depth

Optional curated transfer complications now extend 424 authored practice sources, including each academy branching course and staff talk, without changing existing recordings, prior outcomes or completion IDs. The follow-up graph is independent and bounded (three optional decisions, four endings, meaningful support vs independent pathways, exit at every step). CI tests derive the expected catalog from source definitions and traverse each new graph. Mobile narration uses the existing authored path; custom personal text remains local. Physical-device verification and native language review remain pending. The [next 300 items](../ROADMAP-201-500.md) prioritize deeper node-specific paths and content/graph integrity.
