# Phase 16: Rights, relationships and community (items 151–160)

*File names are as this plan had them. Where the code lives now is noted beside a name, and [the module reference](../MODULE_REFERENCE.md) lists every file as it is.*

Back to the [roadmap](../ROADMAP.md). Shared conventions are at the top of [phase 11](phase-11-first-two-minutes.md).

---

## 151. Voting practice

**Built December 22, 2026.**

- **See:** The whole path: register, find the place, ask for help, use an accessible machine, mark a pretend ballot, fix a mistake and get a sticker. The ballot asks things like "Which mural should the park have?"
- **How:**
  - `voting.js` holds the ballot and steps. A town hall scene is added.
  - A short page explains that each state has its own rules and links to vote.gov.
- **Files:**
  - New: `src/voting.js`, `src/ui-voting.js` (now `src/ui-rights.js`)
  - Changed: `src/town-places.js`, `src/places-art.js`
- **Tests:** Unit: a ballot can be changed before it's cast; skipping a question is fine. Browser: finish by keyboard, switch and larger text.
- **Size:** M
- **Needs:** none
- **Watch:** No real parties, candidates or issues. Guardianship and voting differ by state, so the page says to ask the election office.

## 152. I run my meeting

**Built December 22, 2026.**

- **See:** Turn "My meeting" into something to present: big picture slides with one idea each. The person moves them on, plays a recorded message or hands over to someone. Afterwards, note who will do what.
- **How:** Uses `meeting.js` for the content and adds a present mode, plus a promise list with names and dates that can be printed.
- **Files:**
  - Changed: `src/meeting.js`, `src/ui-meeting.js`, `src/ui-print.js`
- **Tests:** Unit: promises are cleaned and saved. Browser: present full screen with one switch; X returns to editing.
- **Size:** M
- **Needs:** none

## 153. Help me decide

**Built December 22, 2026.**

- **See:** Pick a decision, put pictures in "good things" and "hard things", choose who to ask, and decide: yes, no, try it for a week, or not yet. You can change your mind later.
- **How:** `decide.js` holds the board and six examples, such as a new job, a roommate, a haircut and a trip. The staff course on supported decisions links to it.
- **Files:**
  - New: `src/decide.js`, `src/ui-decide.js` (now `src/ui-rights.js`)
  - Changed: `src/staff-academy.js`, `src/loader.js`
- **Tests:** Unit: the board never picks an answer or adds up a score. Browser: finish an example with pictures only.
- **Size:** M
- **Needs:** none

## 154. Dating, consent and breaking up

**Built December 22, 2026.**

- **See:** Eight stories for adults: asking what someone wants, hearing no, changing your mind, dating apps, meeting safely, jealousy, breaking up kindly and being broken up with.
- **How:** New stories in the friends group, some with both people's points of view. "Yes", "No" and "I'm not sure" are shown as clearly different answers.
- **Files:** Changed: `src/job-community.js`, `src/phone-sims.js`, `src/goals.js`
- **Tests:** Unit: every story has a clear no that is respected; no story treats silence as yes.
- **Size:** M
- **Needs:** 111
- **Watch:** Nothing sexual is shown or described. All characters are clearly adults.

## 155. Bullying and harassment

**Built December 22, 2026.**

- **See:** Six stories, at work, online, on the bus and in a program: noticing it, saying stop, getting away, telling someone, and being the person who helps. One is about someone who tells and isn't believed at first.
- **How:** New group with `needs` paths, so telling a second person always works. Links to the rights stories and the speak-up cards.
- **Files:** Changed: `src/job-community.js`, `src/advocacy-cards.js`
- **Tests:** Unit: every path reaches a person who helps; no feedback blames the player.
- **Size:** M
- **Needs:** 111

## 156. Talking with police and first responders

**Built December 22, 2026.**

- **See:** Four calm stories: an officer asks a question, being lost, a crash you saw, and a helper who comes to your home. Practice keeping hands in view, saying "I have a disability", showing a card and asking for a support person.
- **How:** One street scene and one home scene, plus a card to print. The staff side gets a matching tip sheet.
- **Files:** Changed: `src/job-community.js`, `src/advocacy-cards.js`, `src/ui-print.js`
- **Tests:** Unit: every story has a "show my card" choice and a safe end.
- **Size:** M
- **Needs:** 111
- **Watch:** This can bring up fear. A note comes first, and it's never suggested by itself. It says plainly that rules differ and that this isn't legal advice.

## 157. Family life

**Built December 22, 2026.**

- **See:** Six stories: telling family no, a visit that's too long, helping an aging parent, a brother or sister who takes over, holidays, and asking for more independence.
- **How:** New group with a home scene for family. Several endings are "we don't agree, and that's OK".
- **Files:** Changed: `src/job-community.js`, `src/places-art.js`
- **Tests:** The story checks, and at least two endings for each.
- **Size:** M
- **Needs:** 111

## 158. Celebrations

**Built December 22, 2026.**

- **See:** Choose what you celebrate and it shows in your town: birthdays, Lunar New Year, Eid, Diwali, Hanukkah, Christmas, Juneteenth, Pride, Día de los Muertos, or nothing. Plan a small party: invite, food, music, quiet corner, clean up.
- **How:** `celebrations.js` holds the list and decorations. Nothing is assumed: the town stays plain until you choose. Party planning uses the sort and list tools.
- **Files:**
  - New: `src/celebrations.js`, `src/ui-celebrations.js`
  - Changed: `src/town-events.js`, `src/places-outdoors.js`
- **Tests:** Unit: dates that move each year are right for 2027–2030; nothing shows by default.
- **Size:** M
- **Needs:** none
- **Watch:** Have the wording for each one checked against a source from that community.

## 159. Choosing where I live

**Built December 22, 2026.**

- **See:** Visit three homes: alone, with a roommate, and a shared home with staff. Mark what matters to you (quiet, pets, near the bus, my own bathroom), compare, and ask the questions that count.
- **How:** `home-choice.js` holds the homes and what matters. The decide board (153) does the comparing. Three stories cover meeting a possible roommate.
- **Files:**
  - New: `src/home-choice.js`
  - Changed: `src/ui-decide.js` (now `src/ui-rights.js`), `src/job-community.js`
- **Tests:** Unit: every home has good and hard things; none is marked best.
- **Size:** M
- **Needs:** 153

## 160. Write a letter, ask for change

**Built December 22, 2026.**

- **See:** Build a short letter or message with pictures and sentence starters: who it's for, what's wrong, what I want, thank you. Uses include a landlord, a boss, a program or a town leader. Print it, copy it or read it out loud.
- **How:** `letter-builder.js` puts the parts together. It never sends anything.
- **Files:**
  - New: `src/letter-builder.js`, `src/ui-letter-builder.js` (now `src/ui-rights.js`)
  - Changed: `src/ui-print.js`, `src/advocacy-cards.js`
- **Tests:** Unit: every mix of parts reads as full sentences. Browser: make and print one with pictures only.
- **Size:** S
- **Needs:** none
