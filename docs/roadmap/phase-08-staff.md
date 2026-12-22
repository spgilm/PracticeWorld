# Phase 8: Staff side 2.0 (items 71–80)

Back to the [finished roadmap](../archive/ROADMAP-100-steps-2026-12.md). Shared conventions are at the top of [phase 1](phase-01-first-impression.md).

Every staff string goes through `staffT` with Spanish, Portuguese and Haitian Creole rows. `tests/staff-language.test.js` fails if a translation is missing or changes a number, citation, time or placeholder.

## The same research pattern for every state

Every state wave (items 72, 89, 90, 96, 97 and 98) uses these steps:

1. **Research from official pages only** (state agency .gov sites and state statute or regulation sites). For each state, find:
   - who must report abuse or neglect of people with IDD, and to which agency
   - the hotline numbers and hours
   - the deadlines for oral and written reports
   - adult protective services for people 60 and over
   - child protective services
   - how the developmental disabilities agency reports incidents
   - who may give medication, and the training or certification required
2. **Write the rules** in the same shape as Massachusetts: `{name, region, rules:{abuse, incidents, medication}, sources, checked}`. Cite each source in `sources`. If a rule can't be confirmed from an official page, say "follow your agency's policy" rather than guessing.
3. **Translate** every new line into all three languages. Numbers and citations stay exactly as in English.
4. **Test:** every state has all three rule types, sources and a checked date under 12 months old, and its hotline numbers appear in the abuse rules (an exact list of numbers in the test).
5. **Size:** L per wave.

---

## 71. State rules at scale

- **See:**
  - The "Rules for" picker groups states by region, with a search box.
  - The chosen state is remembered (already built).
  - The state list says "51 of 51" once all waves are done.
- **How:**
  - States move out of `staff-academy.js` into `src/states/<code>.js`, one file per state, loaded with `loadScript` (item 1) only when picked.
  - Each state's translation rows live in `src/states/<code>-lang.js`, loaded with it.
  - `states/index.js` lists `{code, name, region, checked}` so the picker works without loading every state.
- **Files:**
  - New: `src/states/index.js`, `src/states/*.js`
  - Changed: `src/staff-academy.js`, `src/ui-staff-academy.js`, `tests/staff-academy.test.js`, `tests/staff-language.test.js` (load every state file in Node)
- **Tests:**
  - Unit: the index matches the files; every state passes the rules, date and translation checks.
  - Browser: pick New York from a fresh load; the rules load on demand.
- **Size:** M
- **Needs:** 1

## 72. States wave A: Maine, Vermont, New Jersey, Pennsylvania

- **See:** These four states appear in the picker with full rules in four languages.
- **How:** The research pattern above.
- **Files:**
  - New: `src/states/ME.js`, `VT.js`, `NJ.js`, `PA.js` and their `-lang` files
- **Tests:** As in the pattern, with each state's hotline numbers listed in the test.
- **Size:** L
- **Needs:** 71

## 73. Course pack 3a

Implemented with item 74. Search the translated title or summary in Staff academy. Clearing the search restores the full list. The translations still need native-speaker review.

- **See:** Five new courses:
  - aging and dementia in people with IDD
  - autism supports
  - sensory needs
  - supported decision-making
  - alternatives to guardianship

  Each has key points, a practice scene with at least 3 endings, 3 checks (with the right answer in different positions) and cited sources.
- **How:** Courses are added with `course(...)` and checks with `mix(...)`. Sources come only from government, university or national disability organization pages. All lines are translated.
- **Files:**
  - Changed: `src/staff-academy.js`, `src/staff-lang-courses-c.js` (new rows), `browser-tests/staff-academy.spec.js` (course count)
- **Tests:** The existing course checks and translation checks.
- **Size:** L
- **Needs:** none

## 74. Course pack 3b

Implemented with item 73. Each practice scene includes a recovery path.

- **See:** Five more courses:
  - community inclusion
  - vehicle and transportation safety
  - infection control
  - electronic documentation and visit verification (EVV)
  - grief and loss
- **How / Files / Tests:** Same as item 73.
- **Size:** L
- **Needs:** 73

## 75. More practice shifts

Implemented. Staff → Staff academy → Practice shift. Each setting has a separate score summary on this device. Notes and individual choices are not saved. The existing evening record stays in place.

Safety references include [CDC seizure first aid](https://www.cdc.gov/epilepsy/first-aid-for-seizures/index.html) and [USFA home escape planning](https://www.usfa.fema.gov/prevention/home-fires/prepare-for-fire/home-fire-escape-plans/).

- **See:** Pick a shift:
  - **Evening at home** (today's shift)
  - **Overnight:** sleep checks, a fire alarm, a person who can't sleep
  - **Day program:** a group activity, a seizure, a ride that doesn't show
  - **Community outing:** someone gets separated, a bus change
  - **Job site:** job coaching, a conflict with a coworker

  Each ends with a note checked by the Note coach.
- **How:**
  - `shift-sim.js` changes from one `steps` list to `shifts: [{id, title, steps, note}]`. The current shift becomes `evening`.
  - Scores are saved per shift.
- **Files:**
  - Changed: `src/shift-sim.js`, `src/ui-staff-tools.js`, translation rows
  - New: `src/staff-lang-shifts.js`
- **Tests:**
  - Unit: every shift has one good choice per step and 3 or more facts in its note.
  - Browser: run the overnight shift to the end.
- **Size:** L
- **Needs:** none

## 76. Supervisor links

Implemented in Staff → Staff academy → Create a practice link. Select the state and courses, then review, copy or print. The link carries course IDs and the state only. Opening a link does not overwrite saved state preferences. Names are filled in on paper. No completion information is sent back.

- **See:**
  - A supervisor picks courses and a state and gets a link (`…#academy=courses:seizure,privacy&state=NY`).
  - Staff who open it see "Your assigned practice" at the top of the academy.
  - A printable team checklist has the course list and blank name lines.
  - No accounts are needed. With accounts (item 81), the link can also be saved.
- **How:** `academy-link.js` has `encode` and `decode`, validated against known course ids and state codes.
- **Files:**
  - New: `src/academy-link.js`
  - Changed: `src/ui-staff-academy.js`
- **Tests:**
  - Unit: round-trip; unknown ids are dropped.
  - Browser: opening a link shows the assigned list; print works.
- **Size:** S
- **Needs:** none

## 77. Refresher and course certificates

Implemented under My practice record. Refreshers show up to ten unique prompts with feedback, one at a time. A smaller completed pool produces a shorter review. Only the last finish date is retained for refreshers. A certificate distinguishes the recorded practice date from the print date.

- **See:**
  - "5-minute refresher": 10 questions mixed from courses already finished. Only the date it was done is kept.
  - Each finished course gets a printable "Certificate of practice" saying "Practice only. Not a certification."
- **How:** `refresher.js` has `pick(completedCourses, seed)`. The certificate is a `printSheet` layout with the course title, date and the notice.
- **Files:**
  - New: `src/refresher.js`
  - Changed: `src/ui-staff-tools.js`
- **Tests:**
  - Unit: only finished courses are used; no repeats.
  - Browser: take a refresher; print a certificate that includes "not a certification".
- **Size:** M
- **Needs:** none

## 78. Animated course scenes

Implemented with a six-second illustrated cue on each opening scene. Skip focuses the first response. All choices stay usable. Text-first, simple and reduced-motion views omit the cue.

- **See:** Each course's practice scene opens with a short (5–8 second) animated moment, such as Dana typing on her device or Walt reaching for a hot dog. It can be skipped and is off under reduce motion.
- **How:** Uses the item 6 animation classes plus a small timeline per course (CSS keyframes with delays). No video files.
- **Files:**
  - Changed: `src/ui-staff-academy.js`, `style.css`
- **Tests:** Browser: the animation runs normally, is absent with reduce motion, and Skip moves focus to the first choice.
- **Size:** M
- **Needs:** 6

## 79. Glossary and spoken translations

Implemented with 80 searchable entries linked to courses. The notice uses the same local voices as narration. Translations still need native-speaker review.

- **See:**
  - About 80 staff terms (MAP, ISP, mandated reporter, PRN, incident, restraint…) with plain definitions in all four languages.
  - Read aloud uses a Spanish, Portuguese or Haitian Creole voice when the device has one, and says so when it doesn't.
- **How:**
  - `glossary.js` holds the terms with links to courses.
  - `practiceLanguage.read` already picks the voice; this item adds a visible "Voice: Spanish (this device)" or "No Spanish voice on this device. Reading in English" line.
- **Files:**
  - New: `src/glossary.js`, `src/ui-glossary.js`
  - Changed: `src/i18n.js`
- **Tests:**
  - Unit: every term is translated and every course link exists.
  - Browser: search the glossary; the voice notice shows.
- **Size:** M
- **Needs:** none

## 80. Supervisor dashboard

Implemented under Staff academy → Team dashboard. The newest snapshot per team code is used. Import batches replace the view and are never saved. Export under My practice record → Export team record. Only completed course IDs, the selected state, an export timestamp, a team code and up to 30 recent shift results are shared. New shift completions retain a rolling history on this device. Earlier best scores cannot reconstruct individual attempts.

- **See:**
  - A supervisor view for a team's practice:
    - which courses each person has done
    - practice shift results over time
    - which state rules the team uses
    - topics the team hasn't touched yet
  - It is shown with demo data (item 83) and printable.
  - With real use, a staff member can export their practice record file and a supervisor can import several of them. Everything stays local.
- **How:**
  - `team-dashboard.js` combines imported practice record files (a JSON export added to the existing practice record) into per-course and per-person counts.
  - Charts are simple accessible SVG bar charts, with the same numbers in a table.
- **Files:**
  - New: `src/team-dashboard.js`, `src/ui-team-dashboard.js`
  - Changed: `src/ui-staff-tools.js` (record export)
- **Tests:**
  - Unit: combining records, including duplicates and unknown courses.
  - Browser:
    - Import 3 demo records.
    - Chart and table agree.
    - Print works.
    - Axe finds no violations.
- **Size:** M
- **Needs:** 83
