# Phase 17: Work and money, for real (items 161–170)

*File names are as this plan had them. Where the code lives now is noted beside a name, and [the module reference](../MODULE_REFERENCE.md) lists every file as it is.*

Back to the [roadmap](../ROADMAP.md). Shared conventions are at the top of [phase 11](phase-11-first-two-minutes.md).

---

## 161. A whole work week

**Built December 22, 2026.**

- **See:** Five short days in one job: a schedule, a new coworker, a busy day, a day something goes wrong, and payday. The week you had shows in your pay and in a short talk with your supervisor.
- **How:** `work-week.js` links five runs of `workday-sim.js` and carries over what happened. The pay stub at the end uses `money.js`.
- **Files:**
  - New: `src/work-week.js`
  - Changed: `src/workday-sim.js`, `src/ui-work.js`, `src/money.js`
- **Tests:** Unit: hours and pay add up; a sick day never ends the job. Browser: stop on Wednesday and carry on later.
- **Size:** L
- **Needs:** 111

## 162. Hands-on job tasks

**Built December 22, 2026.**

- **See:** Do the job, not just talk about it. Ring up a sale and make change, bag groceries (heavy first), scan and shelve, sort a mail cart, pack an order to match its slip, set a table.
- **How:** `job-tasks.js` runs small tasks from data: items, places and rules. It builds on the sort engine, the money tools and the market scenes. A job coach view shows which steps needed help.
- **Files:**
  - New: `src/job-tasks.js`, `src/ui-job-tasks.js`
  - Changed: `src/game-sort.js`, `src/job-coach.js`, `src/places-art.js`
- **Tests:** Unit: each task has more than one right order where real life does; change is always correct. Browser: each task works by keyboard, touch and switch.
- **Size:** L
- **Needs:** 194

## 163. Five more jobs

**Built December 22, 2026.** The career cards lead to the new tracks and hands-on tasks.

- **See:** Library helper, laundry attendant, garden center worker, hospital food service, and recycling sorter. Each has three stories, a picture routine and one hands-on task.
- **How:** The careers list already names most of these. This adds the stories, routines, task data and two new scenes.
- **Files:** Changed: `src/job-community.js`, `src/day.js`, `src/careers.js`, `src/job-tasks.js`, `src/places-art.js`
- **Tests:** Story, symbol and routine checks. Unit: every career card leads to something to try.
- **Size:** L
- **Needs:** 111, 162

## 164. See yourself in an interview

**Built December 22, 2026.** In the Interview studio under “See myself”. Clips have their own store, apart from the step videos.

- **See:** A character interviewer asks questions out loud. Record your answers on video, watch them back and pick one thing you liked and one to try. Nobody else sees it.
- **How:** Uses the camera and `video-store.js`. Clips stay on the device, and are deleted after a week unless kept. Audio-only and no recording are also choices.
- **Files:**
  - New: `src/interview-studio.js`
  - Changed: `src/ui-interview.js`, `src/interview.js`, `src/video-store.js`
- **Tests:** Unit: size limits and the one-week clean-up. Browser: (mocked camera) record, watch, delete; saying no to the camera still gives the full practice.
- **Size:** M
- **Needs:** none
- **Watch:** Clips never sync and aren't in the supporter view.

## 165. Applying for a job online

**Built December 22, 2026.**

- **See:** A pretend job site: search, filter by distance and hours, make an account, upload the resume you built, answer screening questions, and get a reply: an interview, a no, or silence and how to follow up.
- **How:** `job-site.js` holds 12 made-up jobs and the form. It takes answers from `resume.js` and `job-application.js`.
- **Files:**
  - New: `src/job-site.js`, `src/ui-job-site.js` (now `src/ui-work-more.js`)
  - Changed: `src/job-application.js`, `src/resume.js`
- **Tests:** Unit: search and distance; saved answers fill in. Browser: a missing answer is pointed out in words next to the box.
- **Size:** M
- **Needs:** none

## 166. Telling work about my disability

**Built December 22, 2026.**

- **See:** "Do I want to tell?" with good and hard things on both sides, who to tell, and when. Then build a request: what's hard, what would help, and why it's worth it. Practice saying it.
- **How:** Uses the decide board (153) and letter builder (160). A list has 20 changes people really ask for, such as written steps, headphones or a later start.
- **Files:**
  - New: `src/work-supports.js`
  - Changed: `src/ui-work.js`, `src/job-community.js`
- **Tests:** Unit: not telling is treated as a fine choice; every support has a sentence.
- **Size:** M
- **Needs:** 153, 160
- **Watch:** Link to the Job Accommodation Network, and check the wording against its current pages when building.

## 167. Moving up, moving on

**Built December 22, 2026.**

- **See:** Six stories: asking for more hours, asking for a raise, trying a new task, giving notice, being let go, and starting over.
- **How:** New group. Being let go has a next-steps card: ask why, get the last paycheck, tell my coach, ask about benefits.
- **Files:** Changed: `src/job-community.js`, `src/careers.js`, `src/ui-print.js`
- **Tests:** Story checks, and every ending has a next step.
- **Size:** M
- **Needs:** 111

## 168. Pay, from first form to payday

**Built December 22, 2026.** The screens are in `ui-work-more.js`.

- **See:** The first-day papers with the boxes explained, direct deposit, a time clock (and what to do if you forget), overtime, and why the pay is smaller than expected.
- **How:** `pay-basics.js` has pretend forms with made-up answers already filled in, plus a clock-in game that uses `time-skills.js`.
- **Files:**
  - New: `src/pay-basics.js`
  - Changed: `src/ui-money.js`, `src/money.js`, `src/time-skills.js`
- **Tests:** Unit: hours, overtime and take-home pay. Browser: no box accepts a Social Security number.
- **Size:** M
- **Needs:** none
- **Watch:** Tax forms change every year. Teach the idea, link to the official page, and add it to the yearly check (100).

## 169. My own small business

**Built December 22, 2026.** Named “My market stall”.

- **See:** Grow from the lemonade stand to a market stall: pick something to make, set a price, buy supplies, sell on market day, count what's left and decide what to change.
- **How:** `small-business.js` extends `lemonade.js` with products, costs and simple savings. Nothing fails. A slow day is something to learn from.
- **Files:**
  - New: `src/small-business.js`, `src/ui-small-business.js`
  - Changed: `src/lemonade.js`, `src/ui-games.js`
- **Tests:** Unit: money in minus money out is always right; no path gets stuck. Browser: a full market day by keyboard.
- **Size:** M
- **Needs:** none

## 170. A day on the job

**Built December 22, 2026.**

- **See:** Follow someone through their real day in a job before trying it: morning, the busy part, a hard moment, what they like. Then say what you'd like and what you wouldn't.
- **How:** `job-shadow.js` gives ten careers six scene cards each. The answers help sort the career explorer.
- **Files:**
  - New: `src/job-shadow.js`
  - Changed: `src/careers.js`, `src/ui-work.js`, `src/interests.js`
- **Tests:** Unit: every day shows something good and something hard. Browser: "Not for me" changes the career list and can be undone.
- **Size:** M
- **Needs:** 163
