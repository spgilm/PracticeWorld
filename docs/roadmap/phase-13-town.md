# Phase 13: A town worth exploring (items 121–130)

*File names are as this plan had them. Where the code lives now is noted beside a name, and [the module reference](../MODULE_REFERENCE.md) lists every file as it is.*

Back to the [roadmap](../ROADMAP.md). Shared conventions are at the top of [phase 11](phase-11-first-two-minutes.md).

---

## 121. A street you can really walk

**Built December 22, 2026.** Four blocks and twenty doors, in `street.js` and `street-art.js`.

- **See:** Main Street becomes one long street of three blocks. Your character walks past shops that scroll by, with nearer things moving faster. People, bikes and buses pass. Tap a door to go in.
- **How:**
  - `street.js` holds the blocks, doors and walking position. The far, middle and near layers come from `places-outdoors.js`.
  - Arrow keys, big Left and Right buttons, or a list of doors all work.
  - Only the block in view is drawn.
- **Files:**
  - New: `src/street.js`, `src/ui-street.js`
  - Changed: `src/downtown.js`, `src/ui-downtown.js`, `src/places-outdoors.js`
- **Tests:**
  - Unit: every door can be reached and opens a real place.
  - Browser: the list of doors gives the same choices as walking; with reduced motion the view jumps block by block.
- **Size:** L
- **Needs:** 194

## 122. People with their own day

**Built December 22, 2026.** In `town-people.js`. Thirty neighbors since item 126.

- **See:** Townspeople are where they would be: Alex opens the store in the morning, Nia is at the park after lunch, the café is busy at noon. They greet you and mention the season or an event.
- **How:** `town-people.js` gives each of the main cast a place for each part of the day and season, plus three short greetings each. The street, park and shops ask it who is there.
- **Files:**
  - New: `src/town-people.js`
  - Changed: `src/ui-character.js`, `src/ui-street.js`, `src/sky.js`
- **Tests:** Unit: nobody is in two places; every open place has staff; greetings pass the plain-language check.
- **Size:** M
- **Needs:** 121

## 123. Weather to plan around

**Built December 22, 2026.**

- **See:** Rain, snow, wind, heat and fog in the outdoor scenes. Before a trip, choose what to wear and bring. The character then has the umbrella or the water bottle. A storm warning offers a safe change of plan.
- **How:** `weather.js` picks fictional weather from the date and season. `sky.js` and the outdoor scenes draw it. "What should I bring?" uses the sort engine.
- **Files:**
  - New: `src/weather.js`
  - Changed: `src/sky.js`, `src/places-outdoors.js`, `src/character-props.js`, `src/game-sort.js`
- **Tests:** Unit: no snow in summer; every weather has a sensible set to bring. Browser: falling rain stops with reduced motion.
- **Size:** M
- **Needs:** none

## 124. My apartment

**Built December 22, 2026.** Four rooms. A painting from the Paint studio can hang in the living room.

- **See:** A home of your own with a kitchen, bathroom, bedroom and living room. Choose furniture, colors and wall art. Tap the stove for recipes, the bed for My day, the closet for clothes and the phone for the practice phone.
- **How:** Extends the "Decorate your room" idea to four rooms with fixed places for things. Items open features that already exist.
- **Files:**
  - New: `src/apartment.js`, `src/ui-apartment.js`
  - Changed: `src/town-leisure.js`, `src/town-growth.js`, `src/places-art.js`
- **Tests:**
  - Unit: items fit their places; saved rooms are cleaned on load.
  - Browser: decorate with only the keyboard; every hot spot opens the right screen.
- **Size:** L
- **Needs:** 131 for the phone

## 125. Faces and hands that match the words

**Built December 22, 2026.** Faces and gestures are read from the words, so older stories have them, too.

- **See:** Characters blink, nod, shrug, point and look at whoever is talking. Mouths move while a voice line plays. Tired, worried, pleased and annoyed look clearly different.
- **How:** `acting.js` maps a line's mood to a face, a gesture and where the eyes go. Mouth shapes follow the word timings in `story-voice-index.js`.
- **Files:**
  - New: `src/acting.js`
  - Changed: `src/ui-character.js`, `src/story-voice.js`, `src/feelings.js`
- **Tests:** Unit: every mood has a face and a gesture. Browser: everything holds still with reduced motion, and the mood is also in the description a screen reader hears.
- **Size:** L
- **Needs:** 111

## 126. More people like me

**Built December 22, 2026.** Walker, crutches, a shorter arm, a prosthetic arm, five builds, Down syndrome, hijab, turban, kippah, kurta, sari, a cochlear implant, two hearing aid colors and a service dog. Six new neighbors use them.

- **See:** More choices in the avatar studio and the cast: walker, crutches, service dog beside a wheelchair, limb difference, larger and smaller builds, shorter height, Down syndrome features drawn with respect, hijab, turban, kippah, sari, and hearing aid colors.
- **How:** New options in `avatar.js`, drawn in every pose the scenes use. At least a third of the background people use some of them.
- **Files:** Changed: `src/avatar.js`, `src/ui-avatar.js`, `src/ui-character.js`, `src/character-props.js`
- **Tests:** Unit: every option draws in every pose without overlapping the props. Actions: a contact sheet of all options to look over.
- **Size:** L
- **Needs:** none
- **Watch:** Names stay plain and factual. Nothing is a joke or a costume.

## 127. New places: the bank and the thrift store

**Built December 22, 2026.**

- **See:** A bank branch (open an account, deposit cash, ask about a fee, replace a lost card) and a thrift store (find a size, check for damage, use a changing room, donate).
- **How:** Two entries in `town-places.js`, two interiors in `places-art.js`, and eight stories.
- **Files:** Changed: `src/town-places.js`, `src/places-art.js`, `src/job-community.js`, `src/interests.js`
- **Tests:** The story checks, and `routes.js` entries for both places.
- **Size:** M
- **Needs:** 111

## 128. New places: the train station and the ride service

**Built December 22, 2026.**

- **See:** A station (buy a ticket, find the platform, a late train, a quiet corner) and a door-to-door ride service for people with disabilities (book, wait in the pick-up window, a no-show, cancel).
- **How:** Two entries, two scenes and eight stories. The ride service adds a booking card that uses `time-skills.js` for the pick-up window.
- **Files:** Changed: `src/town-places.js`, `src/places-art.js`, `src/places-outdoors.js`, `src/travel.js`, `src/job-community.js`
- **Tests:** Unit: pick-up window math. Browser: book and cancel a ride.
- **Size:** M
- **Needs:** 111

## 129. The town map

**Built December 22, 2026.**

- **See:** One picture map of the town. Places you've been have a small flag. Tap a place to see who's there and what you can do, then go by foot, bus or ride.
- **How:** `town-map.js` holds positions and paths. It shares the stops in `travel.js` and replaces the mini-map. There's a list view with the same choices.
- **Files:**
  - New: `src/town-map.js`, `src/ui-town-map.js` (now `src/ui-street.js`)
  - Changed: `src/travel.js`, `src/ui-travel.js`, `src/ui-main-street.js`
- **Tests:** Unit: every place is on the map once and can be reached. Browser: the list and the map open the same places.
- **Size:** M
- **Needs:** 121, 127, 128

## 130. The sound of each place

**Built December 22, 2026.** It has its own screen, “The sound of each place”, with four levels and listening practice. It never starts without a tap, whatever the settings are.

- **See:** Soft background sound: a kitchen, rain, a bus, birds, a busy shop. "Busier" and "Quieter" let you practice with noise at your own level.
- **How:** Made with Web Audio in `sound-fx.js`, with no files to download. It's off until turned on, always quieter than speech, and stops with Quiet space.
- **Files:** Changed: `src/sound-fx.js`, `src/skillsound.js`, `src/ui-recreation.js`
- **Tests:** Unit: every place has a sound recipe; speech lowers it. Browser: silent by default, and Stop audio stops it.
- **Size:** M
- **Needs:** none
- **Watch:** Noise can be painful for some people. Never turn it on as part of a story without asking.
