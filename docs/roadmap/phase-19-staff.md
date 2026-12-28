# Phase 19: Staff and supporters (items 181–190)

*File names are as this plan had them. Where the code lives now is noted beside a name, and [the module reference](../MODULE_REFERENCE.md) lists every file as it is.*

Back to the [roadmap](../ROADMAP.md). Shared conventions are at the top of [phase 11](phase-11-first-two-minutes.md).

Everything here is practice, not certification. Examples are fictional. Practice results never leave the device unless the person exports them.

---

## 181. The 2026 ethics code

**Built December 22, 2026.** Our own summary of the June 2026 code, with links to the courses and to NADSP.

- **See:** Every course says which part of the new national code for direct support professionals it practices. A short course walks through all nine parts with a dilemma for each.
- **Why now:** The National Alliance for Direct Support Professionals (NADSP) released a revised [Code of Ethics](https://nadsp.org/resources/the-nadsp-code-of-ethics/) in June 2026. The academy links to the code, but no one has compared the courses with the new version.
- **How:**
  - Read the 2026 code and compare it with every course that cites it.
  - The nine parts are Advocacy; Confidentiality and Privacy; Justice, Fairness, Equity, and Inclusion; Person-Centered Supports; Physical and Emotional Well-Being; Professionalism, Accountability and Growth; Relationships and Social Roles; Respect; Self-Determination and Choice.
  - Explain each in our own words, with a link. Don't copy the code's text.
- **Files:** Changed: `src/staff-academy.js`, `src/staff-lang-courses-c.js`, `src/ui-staff-academy.js`, `scripts/` (yearly check list)
- **Tests:** Unit: every course names at least one part, and every part has a course.
- **Size:** M
- **Needs:** none

## 182. Learning paths

**Built December 22, 2026.** There are three paths, and every course is in exactly one.

- **See:** Three paths: First week, First 90 days and Lead staff. Each is a short ordered list of courses, shifts and tools, with what's next. A path can be sent as a link.
- **How:** `learning-paths.js` holds the lists. Progress comes from the practice record. `academy-link.js` carries the path.
- **Files:**
  - New: `src/learning-paths.js`
  - Changed: `src/ui-staff-academy.js`, `src/academy-link.js`, `src/staff-lang-tools.js`
- **Tests:** Unit: every course is in a path; unknown IDs are ignored. Browser: open a path link in each language.
- **Size:** S
- **Needs:** 106

## 183. Six more courses: health and safety

**Built December 22, 2026.**

- **See:** Fall prevention; Skin care and pressure injuries; Lifting and protecting your back; Mental health and IDD together; Drinking enough and spotting dehydration; Recognizing pain in someone who doesn't use words.
- **How:** Same format: key points, a practice scene, a check, state notes where they exist, four languages and sources.
- **Files:** Changed: `src/staff-academy.js`, `src/course-scenes.js`, `src/staff-lang-courses-d.js` (new), `src/glossary.js`, `src/loader.js`
- **Tests:** The existing course checks: sources, translations, plain language and scenes.
- **Size:** L
- **Needs:** 106
- **Watch:** Each point needs a current source from a health agency or national body. Leave out anything that can't be sourced.

## 184. Six more courses: everyday support

**Built December 22, 2026.** The academy has 41 courses.

- **See:** Working with families; Assistive technology; Stepping back so skills grow; Supporting someone's faith and culture day to day; Social media and the people you support; Working alone safely.
- **How:** As in 183.
- **Files:** As in 183.
- **Tests:** As in 183.
- **Size:** L
- **Needs:** 106

## 185. Hard conversations for staff

**Built December 22, 2026.** Eight talks, in English and three languages that still need a review by a fluent speaker.

- **See:** Eight branching talks: a worried parent, a coworker who speaks for someone, a supervisor asking for a late note, a doctor who talks to you and not the person, a neighbor's complaint. After each one, see how it felt to the person being supported.
- **How:** Uses the story engine (111) with staff characters and four languages.
- **Files:**
  - New: `src/staff-talks.js`, `src/staff-lang-talks.js`
  - Changed: `src/ui-staff-academy.js`
- **Tests:** Story checks. Unit: in each talk, bringing the person into the conversation is possible and helps.
- **Size:** L
- **Needs:** 111

## 186. Watch, then write

**Built December 22, 2026.** Ten scenes.

- **See:** Watch a 30-second scene, then write what happened. The note coach marks opinions, guesses and missing facts, and shows a sample note. You can replay the scene.
- **How:** `observe.js` holds ten animated scenes with a list of what could be seen and heard. `doc-coach.js` checks the note against it.
- **Files:**
  - New: `src/observe.js`, `src/ui-observe.js` (now `src/ui-staff-practice.js`)
  - Changed: `src/doc-coach.js`, `src/course-scenes.js`
- **Tests:** Unit: good and poor sample notes get the right advice in four languages. Browser: every scene has a text version, so it works without seeing it.
- **Size:** M
- **Needs:** 125

## 187. Build a teaching plan

**Built December 22, 2026.**

- **See:** Break a skill into steps, choose how to help (words, gesture, show, hand over hand only with permission), practice with a character, and see help fade as they learn. Print the plan or send the steps to My day.
- **How:** `teaching-plan.js` starts from the 65 routines. A practice learner needs less help over five tries. The results are fictional.
- **Files:**
  - New: `src/teaching-plan.js`, `src/ui-teaching-plan.js` (now `src/ui-staff-practice.js`)
  - Changed: `src/day.js`, `src/job-coach.js`, `src/ui-print.js`
- **Tests:** Unit: help never jumps to the most hands-on kind; a "no" from the learner stops the try.
- **Size:** L
- **Needs:** none
- **Watch:** Practice data only. The screen says not to enter a real person's name or record.

## 188. Supporter corner

**Built December 22, 2026.**

- **See:** For families, friends and staff: how to use PracticeWorld with someone in 10 minutes. Each activity has three tips: before, during and after. There are ready-made plans, such as "Getting ready for a new job" and "First bus trip".
- **How:** `supporter-tips.js` holds tips by type of activity and eight plans that fill in My day and goals. The tips repeat one idea: the person chooses, and can stop.
- **Files:**
  - New: `src/supporter-tips.js`
  - Changed: `src/ui-supporter.js`, `src/share-setup.js`, `src/ui-print.js`
- **Tests:** Unit: every activity type has tips; plans only use things that exist. Browser: use a plan, then undo it.
- **Size:** M
- **Needs:** none

## 189. Settle the open state rules

**Built December 22, 2026.** Seventeen states were updated from official pages. Ten still have an open note, because the state's own page doesn't settle the question: AR, GA, IA, MI, NC, NV, OR, TX, UT and VT. The academy shows each note to staff.

- **See:** Fewer "ask your agency" notes. 22 states have at least one point marked "couldn't confirm" or "ask your agency".
- **How:**
  - Make a list of every open point: VT, DE, GA, NC, AR, TX, MI, IN, IL, IA, MO, ND, NE, KS, MT, UT, NM, AZ, NV, OR, WA and HI.
  - Look again at state agency sites, waivers and provider manuals. Record the page and date.
  - Where nothing official exists, keep the honest note.
- **Files:** Changed: `src/states/`, `src/staff-lang-rules.js`, `docs/STAFF_GUIDE.md`
- **Tests:** The rule checks: every claim has an official source and a date.
- **Size:** L
- **Needs:** none
- **Watch:** A wrong rule is worse than an open one.

## 190. The supervisor's toolkit

**Built December 22, 2026.**

- **See:** Extends the team dashboard: plan training for the next three months, print a sign-in sheet for a group session, run a 15-minute team huddle from a scenario card, and see which topics the team finds hard.
- **How:** `team-plan.js` works from the exported files the dashboard already reads. Huddle cards come from the courses and staff talks.
- **Files:**
  - New: `src/team-plan.js`
  - Changed: `src/ui-team-dashboard.js`, `src/team-dashboard.js`, `src/ui-print.js`
- **Tests:** Unit: plans hold codes only, never names. Browser: build, print and reload a plan.
- **Size:** M
- **Needs:** 182, 185
