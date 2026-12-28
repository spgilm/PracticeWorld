# Phase 6: Living on my own (items 51–60)

*File names are as this plan had them. Where the code lives now is noted beside a name, and [the module reference](../MODULE_REFERENCE.md) lists every file as it is.*

Back to the [finished roadmap](../archive/ROADMAP-100-steps-2026-12.md). Shared conventions are at the top of [phase 1](phase-01-first-impression.md).

Routines in this phase use the My day format: activities in `src/day.js`, picture steps with symbols in `src/symbols.js`, "Add to My day" buttons and printable step cards. Every item ships its routines with symbol checks (`tests/symbols.test.js`) and a browser test that adds the routine to My day and steps through it.

---

## 51. Cooking 2.0

- **See:**
  - 10 picture recipes, from no-cook (sandwich, cereal, salad) to microwave and stovetop (scrambled eggs, pasta, quesadilla).
  - Each step has a picture and a safety check: pot handle turned in, oven mitts, knife away from you.
  - An optional gentle timer that never counts down in red.
  - Allergy reminders read from About me.
- **How:**
  - `recipes.js` holds the recipes: ingredients with symbols, steps, `safety` flags and a stove/microwave/no-cook level.
  - Recipes are built on the kitchen scene and `kitchen.js`.
  - The timer is optional and shows "Done" without alarms unless sound is on.
- **Files:**
  - New: `src/recipes.js`, `src/ui-recipes.js` (now `src/ui-living.js`)
  - Changed: `src/symbols.js`
- **Tests:**
  - Unit: every step has a symbol; every stove recipe has at least one safety step.
  - Browser: add a recipe to My day, step through it and print the cards.
- **Size:** L
- **Needs:** none

## 52. Laundry start to finish

- **See:** Sort (item 15), pick the machine setting, add soap, dry, fold and put away, plus a laundromat trip (paying, waiting, sharing machines).
- **How:** Routine data plus the sort engine with a laundry set, and a settings picker (cold, warm or delicate) with feedback.
- **Files:**
  - Changed: `src/day.js`, `src/symbols.js`, `src/game-sort.js` (laundry set), `src/job-community.js` (2 laundromat stories)
- **Tests:** Routine symbols; the sort set; the stories.
- **Size:** M
- **Needs:** 15

## 53. Cleaning routines

- **See:**
  - Six picture routines: dishes, wiping counters, bathroom, vacuuming, taking out trash, making the bed.
  - A weekly chore chart you can fill in and print.
- **How:**
  - `chores.js` holds the routines and a chart model (`{day: [choreIds]}`) saved in `practiceworld.chores.v1`.
  - Printing uses `printSheet` with a 7-day grid.
- **Files:**
  - New: `src/chores.js`, `src/ui-chores.js` (now `src/ui-living.js`)
  - Changed: `src/day.js`, `src/symbols.js`
- **Tests:**
  - Unit: chart validation.
  - Browser: add a chore to Tuesday, print, and the chore stays after a reload.
- **Size:** M
- **Needs:** none

## 54. Groceries start to finish

- **See:**
  1. Build a list from pictures.
  2. Check it against a budget.
  3. Shop in the existing market game.
  4. Pay.
  5. Put things away (fridge, freezer or cupboard), using the sort engine.
- **How:** `grocery-trip.js` ties together list → budget (`money.js`) → market (`market-play.js`) → put-away (`game-sort.js`). The list is saved for the trip.
- **Files:**
  - New: `src/grocery-trip.js`, `src/ui-grocery-trip.js` (now `src/ui-living.js`)
  - Changed: `src/market-play.js` (accepts a list)
- **Tests:**
  - Unit: budget math; the put-away set.
  - Browser: the full trip can be finished with the keyboard.
- **Size:** L
- **Needs:** 15

## 55. My medicine routine

- **See:**
  - A pill organizer game: fill a week's organizer from a pretend card with pretend names ("Morning pill A").
  - Practice remembering refills and asking the pharmacist (links to the pharmacy, item 31).
  - The banner says "Practice only. Follow your real medicine plan."
- **How:** `med-routine.js` holds the organizer model and a matching check. There are no real drug names or doses anywhere.
- **Files:**
  - New: `src/med-routine.js`, `src/ui-med-routine.js` (now `src/ui-living.js`)
- **Tests:**
  - Unit: the content has no real drug names (checked against an allowlist of pretend names); organizer checks.
  - Browser: fill a day and see feedback.
- **Size:** M
- **Needs:** 31

## 56. Personal care

- **See:** Respectful adult picture routines for showering, brushing teeth, shaving (face or legs), deodorant, washing hair and period care (pads), with privacy reminders such as "close the door" and "knock first".
- **How:** Routine data with new symbols. Pictures are clothed or abstract, never nude.
- **Files:**
  - Changed: `src/day.js`, `src/symbols.js`
- **Tests:** Symbol checks; a browser test adding "Brush my teeth" to My day.
- **Size:** M
- **Needs:** none

## 57. Home safety

- **See:** Stories and quick drills for:
  - a smoke alarm chirping (low battery) or beeping loudly (get out)
  - a knock at the door (stranger, delivery, maintenance with notice)
  - a locking-up checklist
  - a small kitchen fire (lid on, stove off, get out and call 911)
  - a power outage
- **How:** A story group plus a "Before bed" checklist routine.
- **Files:**
  - Changed: `src/job-community.js`, `src/day.js`, `src/symbols.js`
- **Tests:** Story checks (every fire story has a "get out" ending); the routine.
- **Size:** M
- **Needs:** none

## 58. Time skills

- **See:**
  - A clock game: set the hands, or read analog and digital in 5-minute steps.
  - A calendar practice.
  - Setting a phone alarm (pretend phone from item 42).
  - "When do I leave?": work backwards from a start time using travel times from Travel training.
- **How:** `time-skills.js` has `clockAngles(h, m)`, `toWords(h, m)` and `leaveBy(start, travelMinutes, buffer)`.
- **Files:**
  - New: `src/time-skills.js`, `src/ui-time-skills.js` (now `src/ui-living.js`)
- **Tests:**
  - Unit: the angles and the leave-by math, including crossing noon.
  - Browser: set 3:45 with the keyboard.
- **Size:** M
- **Needs:** 42

## 59. Money 2.0

- **See:**
  - A debit card and keeping your PIN private.
  - A pretend ATM: check balance, take out cash, cancel.
  - Paying a pretend bill.
  - A savings jar toward a goal.
  - Money scams (a "friend" asks for gift cards).
- **How:** Extends `money.js` and `ui-money.js` with new tabs: ATM state machine, bill pay and savings goal (`practiceworld.savings.v1`, pretend money).
- **Files:**
  - Changed: `src/money.js`, `src/ui-money.js`, `src/job-community.js` (scam stories)
- **Tests:**
  - Unit: ATM state transitions; can't take out more than the balance.
  - Browser: an ATM withdrawal and a cancel.
- **Size:** M
- **Needs:** none

## 60. Apartment life

- **See:** Stories about:
  - a loud neighbor
  - calling maintenance (using the phone from item 42)
  - rent day
  - having guests over
  - sharing space with a roommate
  - your rights when the landlord needs to come in
- **How:** A story group, plus a phone script link and a link to the apartment office (item 38).
- **Files:**
  - Changed: `src/job-community.js`
- **Tests:** The story checks.
- **Size:** M
- **Needs:** 38, 42
