# Phase 7: Work and careers (items 61–70)

*File names are as this plan had them. Where the code lives now is noted beside a name, and [the module reference](../MODULE_REFERENCE.md) lists every file as it is.*

Back to the [finished roadmap](../archive/ROADMAP-100-steps-2026-12.md). Shared conventions are at the top of [phase 1](phase-01-first-impression.md).

---

## 61. Career explorer

- **See:** 20 illustrated job cards, such as:
  - cashier, stocker, dishwasher, prep cook, custodian, mailroom clerk, landscaper
  - hotel housekeeper, animal care helper, car wash attendant, library page, office assistant
  - packaging, recycling sorter, greeter, barista, laundry attendant, parking attendant, mover's helper, community garden worker

  Each card shows a picture of the workplace, "A day looks like…", the skills used and "Try it" links to job tracks and stories. Cards can be filtered by interests.
- **How:** `careers.js` holds the cards with tags, settings, skills and links. Card art reuses `placeArt` scenes.
- **Files:**
  - New: `src/careers.js`, `src/ui-careers.js` (now `src/ui-work.js`)
- **Tests:**
  - Unit: every link exists; every card has at least 3 skills and a scene.
  - Browser: filter by "animals"; open a card and follow "Try it".
- **Size:** M
- **Needs:** 22

## 62. Resume builder

- **See:** A step-by-step resume with pictures:
  1. Name (optional)
  2. Skills (pick chips)
  3. Experience (jobs, volunteering, school programs)
  4. References (optional)
  5. Print

  Nothing is required and nothing leaves the device unless sync is on.
- **How:** `resume.js` holds the model and `toPrintable(resume)`, saved in `practiceworld.resume.v1`. The print layout is one page.
- **Files:**
  - New: `src/resume.js`, `src/ui-resume.js` (now `src/ui-work.js`)
- **Tests:**
  - Unit: printing works with empty fields; long text is trimmed to fit one page.
  - Browser: build a resume and print it; it's still there after a reload.
- **Size:** M
- **Needs:** none

## 63. Job applications

- **See:**
  - A pretend online application: contact, availability grid, work history, references, "What if I don't know?" tips, and saving and coming back.
  - A paper application version to print and practice on.
- **How:** `job-application.js` holds the form schema and a validation that explains rather than blocks. The "Fill from my resume" button uses item 62.
- **Files:**
  - New: `src/job-application.js`, `src/ui-job-application.js` (now `src/ui-work.js`)
- **Tests:**
  - Unit: the validation messages are friendly; fill-from-resume maps the fields.
  - Browser: fill and "submit" (pretend), and see the confirmation.
- **Size:** M
- **Needs:** 62

## 64. Five more job tracks

- **See:** New tracks, each with a routine, 3 stories and a scene:
  - hotel housekeeping (hotel room scene)
  - animal care (kennel scene)
  - packaging (uses the warehouse scene)
  - car wash (new scene)
  - kitchen prep (kitchen scene)
- **How:** These are added to `tracks` in `job-community.js` with new routines in `day.js`. The new scenes go in `places-art.js`.
- **Files:**
  - Changed: `src/job-community.js`, `src/day.js`, `src/symbols.js`, `src/places-art.js`
- **Tests:**
  - The existing track and story checks.
  - The "On the job" track count goes up (update `browser-tests/job-community.spec.js`).
- **Size:** L
- **Needs:** 5

## 65. A full workday

- **See:** A full shift for the player:
  1. Get there (a travel leg using Travel training)
  2. Clock in
  3. 4 tasks from your chosen track
  4. A break
  5. A change (the supervisor asks for something new)
  6. Asking for help
  7. Clocking out

  Every step has picture choices and a short ending summary.
- **How:** `workday-sim.js` is built like `shift-sim.js`, with steps drawn from the chosen track and one good choice per step. The commute step uses `travelKit.plan`.
- **Files:**
  - New: `src/workday-sim.js`, `src/ui-workday-sim.js` (now `src/ui-work.js`)
- **Tests:**
  - Unit: every track gives a valid day; each step has one good choice.
  - Browser: finish a day with the keyboard.
- **Size:** L
- **Needs:** 64

## 66. Talking with a boss

- **See:** Stories about:
  - reporting a problem
  - asking for a day off
  - a schedule change you don't like
  - getting feedback (good and hard)
  - asking a question when you're confused
- **How:** A new story group with the boss character Pat.
- **Files:**
  - Changed: `src/job-community.js`
- **Tests:** The story checks.
- **Size:** M
- **Needs:** none

## 67. Work and benefits basics

- **See:**
  - Plain explainers: how a paycheck works, what taxes are taken out, and what happens with benefits when you work.
  - Each explainer has a big "Talk to a free benefits counselor before you change anything" card.
- **How:**
  - `benefits.js` holds short explainers. Every fact is cited to official sources (ssa.gov and Ticket to Work's free benefits counseling program), with a `checked` date.
  - The same 12-month date check as the state rules (`tests/staff-academy.test.js`) is extended to this file.
- **Files:**
  - New: `src/benefits.js`, `src/ui-benefits.js` (now `src/ui-work.js`)
  - Changed: the date-check test
- **Tests:**
  - Unit: every fact has a source and a checked date under 12 months old.
  - Browser: the explainers open and read aloud.
- **Size:** M
- **Needs:** none
- **Watch:** Benefits rules change every year. Research the current numbers when building, and say "ask a counselor" instead of giving advice.

## 68. Volunteering

- **See:** Stories at a food pantry, an animal shelter and a park cleanup, plus "How volunteering helps your resume" (links to item 62).
- **How:** A new story group, and the volunteer roles become resume entries.
- **Files:**
  - Changed: `src/job-community.js`, `src/resume.js`
- **Tests:** The story checks; a browser test adding a volunteer role to the resume.
- **Size:** M
- **Needs:** 62

## 69. Job coach mode

- **See:** A supporter picks a job track and the tasks to practice. The app makes a practice set and a printable checklist for the real job, with your own photos if added (item 30).
- **How:** `job-coach.js` has `buildSet(track, taskIds)` and `checklist(set, photos)`. Opening it needs the setup lock.
- **Files:**
  - New: `src/job-coach.js`, `src/ui-job-coach.js` (now `src/ui-work.js`)
- **Tests:**
  - Unit: the set has only the chosen tasks.
  - Browser: build a set, practice it and print the checklist.
- **Size:** M
- **Needs:** 30, 64

## 70. Video modeling

- **See:** Record a short video (up to 30 seconds) of a real task on the device, such as how to clock in at your job, and attach it to a My day step or a job task. Watch it with captions a supporter types. Videos stay on the device.
- **How:**
  - `video-store.js` uses IndexedDB like `photo-store.js`.
  - Recording uses the file picker with `capture` (works on phones) or `MediaRecorder` where available.
  - Each clip is capped at 15 MB, with a total cap of 200 MB checked with `navigator.storage.estimate()`.
  - Videos are left out of backups by default (a checkbox includes them).
  - They are only synced if sync is on and video sync is turned on.
- **Files:**
  - New: `src/video-store.js`, `src/ui-video-model.js` (now `src/ui-step-video.js`)
  - Changed: `src/ui-day.js`, `src/backup.js`
- **Tests:**
  - Unit (fake IndexedDB): the caps hold; store, get and delete work.
  - Browser: attach a small test video file to a step; it plays with captions and can be deleted.
- **Size:** M
- **Needs:** 30
- **Watch:** Video modeling is a well-known teaching method for many people with IDD. Explain to supporters to record only people who agree to be filmed.
