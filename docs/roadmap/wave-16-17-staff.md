# Waves 16 and 17 · Staff academy (items 426–455)

Started December 22, 2026. Training practice only, not a certification. The Spanish, Brazilian Portuguese and Haitian Creole text is machine-assisted. **No native speaker has reviewed it.**

| Item | What it is | Where |
| --- | --- | --- |
| 426 | **All 41 course follow-ups have their own two replies.** They used the same two sentences before. Seventeen openings were rewritten, too. | `src/scenario-depth.js` |
| 427, 448 | **Hand over the shift:** what you saw, what you were told, what is still open. The sorted page is the handoff. A finished practice shift has one, too ("Read the handoff"). | `src/staff-desk.js`, `src/shift-sim.js` |
| 428 | Talk: **A shower, and a no** (a yes that changes, stopping, another time) | `src/staff-talks-more.js` |
| 429 | Task: **Saw it, was told it, or guessed it?** "Watch, then write" (186) has the observation practice. | `src/staff-desk.js` |
| 430 | Task: **Fix a note the honest way** (one line through it, a late entry, each witness writes alone) | `src/staff-desk.js` |
| 431 | Talk: **"She means yes"** (a guess about a talk board) | `src/staff-talks-more.js` |
| 432 | Task: **Is this mine to do?** | `src/staff-desk.js` |
| 433 | Talk: **His aunt wants to know** | `src/staff-talks-more.js` |
| 434 | Talk: **Too much help.** "Build a teaching plan" (187) has the prompt levels. | `src/staff-talks-more.js` |
| 435 | Talk: **He asked for a break** | `src/staff-talks-more.js` |
| 436 | Task: **What could change around him?** (the place, how we talk, what he likes; no reason is given as a fact) | `src/staff-desk.js` |
| 437 | Task: **After a fall: what comes when?** | `src/staff-desk.js` |
| 438 | Talk: **Walt's own list** (his agenda first; say it, show it or save it for later) | `src/staff-talks-more.js` |
| 439 | **Sources and reviews:** the sources of each course and when the facts were checked. `scripts/rule-recheck.js` tests the links and warns before a date gets too old. | `src/ui-staff-desk.js` |
| 440 | A test checks that every screen with a staff score says "not a certification". | `tests/wave-16-staff.test.js` |
| 441 | **Count the lines:** how many lines each language has and how many are missing. A test fails for a missing, double or left-over row. | `src/source-register.js` |
| 442 | **Save a review sheet:** a spreadsheet for a fluent speaker, with room for better words. Finished reviews go in `reviews` in `src/source-register.js` by role, never by name. It is empty now. | `src/source-register.js` |
| 443 | The new text is short, and the plain-language test covers it. The long course text is not rewritten. | `tests/` |
| 444 | The line at the top of the academy says which voice will read, or that there is none. This was built before. | `src/ui-glossary.js` |
| 445 | Every second answer, follow-up and later shift line is in the translation test. | `tests/staff-language.test.js` |
| 446 | The language can be changed inside a course. The same course and part open again. | `src/ui-staff-academy.js` |
| 447 | **A shift remembers:** a later step starts with what an earlier choice led to. | `src/shift-sim.js` |
| 449 | Task: **Change a plan, keep the old one** (every version stays) | `src/staff-desk.js` |
| 450 | "Watch, then write" can be watched again, stepped through or read. There is no countdown. This was built before (186). | `src/ui-staff-practice.js` |
| 451 | Talk: **A talk with a new coworker** | `src/staff-talks-more.js` |
| 452 | A path says that any order is fine, and "Skip this for now" moves on without marking anything. | `src/ui-learning-paths.js` |
| 453 | **Open questions:** every state line that says "We could not confirm", with its date and official links | `src/ui-staff-desk.js` |
| 454 | A test checks that only the list of finished courses can sync, and only for someone who signed in. | `tests/wave-16-staff.test.js` |
| 455 | The new screens are in `browser-tests/routes.js`, so the access, zoom, contrast and switch checks open them. A person with a screen reader has not tried them. | `browser-tests/staff-desk.spec.js` |

Three courses had no source before (documentation, teaching and job coaching). They have one now. Checked December 22, 2026: [University of Minnesota, documentation](https://publications.ici.umn.edu/frontline-initiative/5-4/doing-documentation-write) and [VCU, documentation](https://dsporientation.partnership.vcu.edu/section-iii/documentation-whats-your-role/), for one line through a mistake, initials and dated late entries.

## Still open

- Native-speaker review of all three languages (442).
- A person who uses a screen reader (455).
