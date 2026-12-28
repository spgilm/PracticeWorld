# Phase 15: Health and feeling well (items 141–150)

*File names are as this plan had them. Where the code lives now is noted beside a name, and [the module reference](../MODULE_REFERENCE.md) lists every file as it is.*

Back to the [roadmap](../ROADMAP.md). Shared conventions are at the top of [phase 11](phase-11-first-two-minutes.md).

Rules for this phase:
- It practices talking about health. It doesn't give medical advice, name conditions or suggest treatment.
- Nothing counts calories, weight or body size, and nothing sets targets.
- What a person writes stays on their device. It isn't synced and doesn't show in the supporter view unless they choose to print or show it.

---

## 141. Show where it hurts

**Built December 22, 2026.**

- **See:** A body picture, front and back. Tap where it hurts, then pick what it feels like (sharp, sore, itchy, tight), when it started and how much, using faces or words. Show it full screen or print it for a real visit.
- **How:** `body-map.js` holds the areas and words. The picture is a plain figure in neutral clothes, with a list of body parts for people who don't use the picture.
- **Files:**
  - New: `src/body-map.js`, `src/ui-body-map.js` (now `src/ui-health.js`)
  - Changed: `src/ui-print.js`, `src/aac-boards.js`
- **Tests:** Unit: every area has a name on both sides. Browser: the list and picture give the same card; nothing is saved unless "Keep this" is chosen.
- **Size:** M
- **Needs:** none
- **Watch:** Chest pain, trouble breathing and similar choices show "Tell someone now or call 911" first.

## 142. My visit card and hospital card

**Built December 22, 2026.**

- **See:** Two cards to fill in with pictures. The visit card has my questions and what I want to talk about. The hospital card has how I communicate, what helps me, what upsets me, and who to call.
- **How:** Starts from "About me" in `my-tools.js`. The person picks what goes on each card. Prints on one page.
- **Files:**
  - New: `src/health-cards.js`
  - Changed: `src/ui-my-tools.js`, `src/ui-print.js`
- **Tests:** Unit: empty parts are left out; fits one page at the largest text. Browser: fill in, print and clear.
- **Size:** M
- **Needs:** none

## 143. Three new visits: eyes, a blood test and a vaccine

**Built December 22, 2026.** The three visits are also picture routines in My day. A story now offers its routine when it ends.

- **See:** What each visit looks like, step by step, with real photos where free ones exist. You can ask for a break, a numbing cream, a support person or another day.
- **How:** Three stories, three step-by-step previews that can be added to My day, and one eye clinic scene.
- **Files:** Changed: `src/job-community.js`, `src/places-art.js`, `src/day.js`, `src/photo-pack.js`, `scripts/fetch-photos.js`
- **Tests:** Unit: every visit has a way to pause and a way to say no.
- **Size:** M
- **Needs:** 111
- **Watch:** No needles shown close up. The preview says what is coming before each picture.

## 144. A stay in the hospital

**Built December 22, 2026.** Three chapters in `chapters-more.js`. A hospital card changes a line in each one.

- **See:** Three short chapters: getting ready and packing, a night on the ward (call button, noise, strangers) and going home with instructions.
- **How:** A short arc in `chapters.js` with one new scene. The hospital card from 142 changes how staff speak to you.
- **Files:** Changed: `src/chapters.js`, `src/places-art.js`
- **Tests:** Unit: the card changes at least two scenes; every chapter has a way to ask for help.
- **Size:** M
- **Needs:** 111, 142

## 145. Reading a food label

**Built December 22, 2026.**

- **See:** Find what matters on a label: is my allergy in it, is it still good, how do I store it, how long do I cook it? Practice at the store shelf and in your own fridge.
- **How:** `food-labels.js` holds 12 made-up products. The allergy check uses `recipes.allergiesFrom`. Calories and weight are not part of it.
- **Files:**
  - New: `src/food-labels.js`, `src/ui-food-labels.js` (now `src/ui-health.js`)
  - Changed: `src/recipes.js`, `src/ui-living.js`
- **Tests:** Unit: every allergy in a product is on its label; dates compare correctly.
- **Size:** M
- **Needs:** none

## 146. Move my way

**Built December 22, 2026.**

- **See:** Short, friendly movement: stretches, chair moves, dancing, a walk around the block. Your character does each move. Pick standing or seated and slow or lively. Stop whenever you like.
- **How:** `movement.js` holds 16 moves as poses for the character. Music is made with Web Audio. It doesn't count, time or score anything.
- **Files:**
  - New: `src/movement.js`, `src/ui-movement.js`
  - Changed: `src/ui-character.js`, `src/sound-fx.js`
- **Tests:** Unit: every move has a seated version. Browser: with reduced motion each move is two still pictures.
- **Size:** L
- **Needs:** none

## 147. Winding down

**Built December 22, 2026.** It is a screen of its own.

- **See:** Build an evening routine from pictures: put the phone away, dim the lights, wash, read, breathe. The screen turns warm and quiet as you go. A story covers a noisy night and asking for quiet.
- **How:** A My day template plus a "Good night" view that uses the evening sky and the quiet sounds.
- **Files:** Changed: `src/day.js`, `src/ui-day.js`, `src/sky.js`, `src/job-community.js`
- **Tests:** Browser: the template adds five steps and the view passes contrast in every theme.
- **Size:** S
- **Needs:** none

## 148. My calm plan

**Built December 22, 2026.**

- **See:** A picture plan with four parts: what bothers me, how I look when it builds up, what helps me, and what I want people to do. Practice using it in two stories. Show it full screen or print it as a wallet card.
- **How:** `calm-plan.js` builds on the feelings check. The person writes it and owns it. Supporters see tips on helping without taking over.
- **Files:**
  - New: `src/calm-plan.js`
  - Changed: `src/feelings.js`, `src/ui-feelings.js`, `src/ui-print.js`
- **Tests:** Unit: cleaned on load, with a text limit. Browser: fill it in with pictures only.
- **Size:** M
- **Needs:** none
- **Watch:** If someone picks that they might hurt themselves or are being hurt, show how to reach a person right away: someone they trust, 988 or 911.

## 149. Big changes and loss

**Built December 22, 2026.** The memory page has its own file.

- **See:** Six gentle stories: a favorite staff person leaves, moving, a pet dies, someone in the family dies, a friend moves away, a program closes. There's a memory page for photos and words.
- **How:** Stories with no right answer: every feeling is fine. The memory page uses `photo-store.js`. The staff course on grief links to them.
- **Files:** Changed: `src/job-community.js`, `src/album.js`, `src/staff-academy.js`
- **Tests:** Unit: no feedback line judges a feeling; words are plain ("died", not "went to sleep"). Browser: these stories are never suggested on Home by themselves.
- **Size:** M
- **Needs:** 111

## 150. A better Quiet space

**Built December 22, 2026.**

- **See:** Choose what helps: slow breathing shapes, floating lights, rain, a fish tank, a sorting tray, or nothing at all. Dim the screen. Leave when you're ready.
- **How:** `quiet-space.js` holds eight calm activities drawn on canvas or with Web Audio. The last choice is remembered. It opens from every screen and returns to the same spot.
- **Files:**
  - New: `src/quiet-space.js`, `src/ui-quiet-space.js`
  - Changed: `src/app.js`, `src/sound-fx.js`
- **Tests:** Browser: opens in a story and returns to the same step; every activity works by keyboard and holds still with reduced motion; nothing flashes.
- **Size:** M
- **Needs:** none
