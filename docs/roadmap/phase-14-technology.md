# Phase 14: Phones, technology and staying safe online (items 131–140)

*File names are as this plan had them. Where the code lives now is noted beside a name, and [the module reference](../MODULE_REFERENCE.md) lists every file as it is.*

Back to the [roadmap](../ROADMAP.md). Shared conventions are at the top of [phase 11](phase-11-first-two-minutes.md).

Everything here is pretend. No screen asks for a real password, card number, code or account, and none looks like a real company's app.

---

## 131. The practice phone

**Built December 22, 2026.**

- **See:** A pretend phone with a home screen: Calls, Texts, Mail, Maps, Bank, Camera, Calendar and Settings. It ties the existing call, text and video practice together, and later items add apps to it.
- **How:** `practice-phone.js` holds the apps and unread marks. It opens the existing screens inside a phone frame. "Something arrives" sends one gentle practice message.
- **Files:**
  - New: `src/practice-phone.js`, `src/ui-practice-phone.js`
  - Changed: `src/phone-sims.js`, `src/ui-talk.js`, `src/loader.js`
- **Tests:** Unit: every app opens something. Browser: the Back and Home buttons always work, and "Practice phone" is always in view.
- **Size:** M
- **Needs:** none

## 132. Passwords and sign-in codes

**Built December 22, 2026.**

- **See:** Make a strong pretend password from three pictures. Keep it private when someone asks. Use a six-digit sign-in code, and learn that no one should ever ask you for it. See how a password manager helps.
- **How:** A short lesson, two stories ("A friend wants my password" and "Someone asks for my code") and a pretend sign-in screen.
- **Files:**
  - New: `src/sign-in-practice.js`
  - Changed: `src/ui-practice-phone.js`, `src/job-community.js`
- **Tests:** Unit: password strength messages. Browser: the box refuses to save or autofill, and nothing typed is kept.
- **Size:** M
- **Needs:** 131
- **Watch:** People may type a real password. The box is filled by tapping pictures, not typing.

## 133. Real or scam?

**Built December 22, 2026.** 30 messages.

- **See:** A mix of mail, texts, calls and pop-ups. Sort each into "Looks OK", "Not sure, ask someone" or "Scam". Each card then shows the clues. "Not sure" is always a good answer.
- **How:** `scam-check.js` holds 30 messages with their clues: hurry, prize, gift card, strange link, secret. It uses the sort engine. What to do after being tricked is included: stop, tell someone, call the bank.
- **Files:**
  - New: `src/scam-check.js`, `src/ui-scam-check.js` (now `src/ui-phone-apps.js`)
  - Changed: `src/game-sort.js`, `src/practice-phone.js`
- **Tests:** Unit: every scam has at least two clues; every safe message has none; asking someone is never marked wrong.
- **Size:** M
- **Needs:** 131
- **Watch:** Made-up company names only. Nothing blames the person who got tricked.

## 134. Fix it: phone and Wi-Fi

**Built December 22, 2026.**

- **See:** Common problems, one step at a time: no Wi-Fi, a flat battery, no sound, a frozen app, an update, a full phone. It also shows the settings that make a phone easier: larger text, captions, spoken screen and voice control.
- **How:** `fix-it.js` holds step trees with pictures. Each can be printed or added to My day, and each ends with "Ask for help".
- **Files:**
  - New: `src/fix-it.js`, `src/ui-fix-it.js` (now `src/ui-phone-apps.js`)
  - Changed: `src/symbols.js`, `src/ui-print.js`
- **Tests:** Unit: every path ends in fixed or ask for help, within six steps.
- **Size:** M
- **Needs:** none

## 135. Shopping online

**Built December 22, 2026.**

- **See:** A pretend shop: compare two items, read reviews, check the total with shipping, and change your mind before buying. Later, a package is wrong and you send it back.
- **How:** `online-shop.js` holds the items, cart and total. `money.js` does the math and `grocery-trip.js` lends its budget check.
- **Files:**
  - New: `src/online-shop.js`, `src/ui-online-shop.js` (now `src/ui-phone-apps.js`)
- **Tests:** Unit: totals, shipping and refunds. Browser: "Not today" is available on every step.
- **Size:** M
- **Needs:** 131

## 136. Free trials and subscriptions

**Built December 22, 2026.**

- **See:** Spot the small print, put the end date on a calendar, look at what you pay each month and cancel one. A story covers in-app purchases and asking for a refund.
- **How:** Adds a "What I pay for" list to the money tools, and three stories.
- **Files:** Changed: `src/money2.js`, `src/ui-money.js`, `src/job-community.js`
- **Tests:** Unit: monthly and yearly math; the reminder date.
- **Size:** S
- **Needs:** 131

## 137. The bank app

**Built December 22, 2026.**

- **See:** Check a balance, see a paycheck arrive by direct deposit, know debit from credit, send money to a friend safely, and notice a charge you don't know.
- **How:** `bank-app.js` keeps a pretend account that links to the pay stub, bills and savings jar. Paying a friend shows why the name must be checked first.
- **Files:**
  - New: `src/bank-app.js`, `src/ui-bank-app.js` (now `src/ui-phone-apps.js`)
  - Changed: `src/money2.js`, `src/practice-phone.js`
- **Tests:** Unit: the balance always adds up; a payment can't go below zero without a warning. Browser: report the strange charge.
- **Size:** M
- **Needs:** 131

## 138. Finding my way with a phone

**Built December 22, 2026.**

- **See:** Use a pretend map app: type a place, pick walking or bus, follow the steps, notice a wrong turn, and share where you are with someone you trust.
- **How:** Uses the town map (129) and `travel.plan()`. The blue dot moves when you say you've walked.
- **Files:**
  - Changed: `src/travel.js`, `src/ui-travel.js`, `src/practice-phone.js`
- **Tests:** Unit: a wrong turn gives a new route. Browser: directions also work as a list with no map.
- **Size:** M
- **Needs:** 129, 131

## 139. AI helpers and fake pictures

**Built December 22, 2026.**

- **See:** What an AI helper is good at and where it gets things wrong. Check an answer with a second source. Look at pictures, voices and videos that may be fake, and know what to do when "a friend" calls asking for money.
- **How:** A lesson with six examples, one conversation with a pretend helper that makes a mistake, and one story about a copied voice. All examples are written by hand.
- **Files:**
  - New: `src/ai-smarts.js`
  - Changed: `src/lessons.js`, `src/job-community.js`
- **Tests:** Unit: every example says how to check. Browser: the pretend helper is labelled as pretend.
- **Size:** M
- **Needs:** 131

## 140. What I share, and who sees it

**Built December 22, 2026.**

- **See:** Pick who can see a photo, a post and where you are. Practice "May I post this picture of you?" Turn location sharing off, block someone and ask for a post to come down.
- **How:** A sharing board with circles: just me, people I trust, everyone. Items are placed with the sort engine. Three stories go with it.
- **Files:**
  - New: `src/sharing-circles.js`
  - Changed: `src/phone-sims.js`, `src/job-community.js`, `src/game-sort.js`
- **Tests:** Unit: private items (address, codes, money) are never fine for "everyone". Browser: the board works with switches.
- **Size:** M
- **Needs:** 131
