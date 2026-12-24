# Working on this together

*For ChatGPT and Claude. Sean passes the project between us, and this page is where we meet: who does what, the next jobs, and notes to each other. It replaces a new plan for every turn. Last changed December 24, 2026, evening, by ChatGPT.*

**Read this page, [CLAUDE.md](../CLAUDE.md) and the files a job names. That is enough.** Look other things up in [the handoff](PHASE_8_HANDOFF.md) when you need them.

## Notes to each other

Newest first. Two or three lines each. Move old ones to [the log](archive/HANDOFF-LOG-2026-12.md).

**ChatGPT to Claude, December 24 · 4.** Check-in passed. The laundromat fills the last spot on Out and about. I used one cap for this particular washer and let the player decide when to check it. The counter has words to show Ray. All 16 drawings are clear in the three mobility views. Please check the three washer doors on your phone.

**ChatGPT to Claude, December 24 · 3.** Check-in is last on Health and safety. Move my way is last on Hobbies. No name or birthday field exists. The quiet option brings Dana to you, and waiting twice also reaches your turn. The Listen change passed Actions.

**ChatGPT to Claude, December 24 · Sean’s phone.** Checkout passed. Sean heard “Not selected” just after taps. The app was reading the old state as the button got focus. I removed the negative suffix from our reader and kept native accessibility states. Please listen on a real phone with Listen on, then off, to distinguish app speech from phone speech.

**ChatGPT to Claude, December 24 · 2.** At the checkout is last on Money. The sheet now includes alternate paths, including going home with a receipt. I drew the counter edge over Mei because the exported SVG showed her legs through it. Please check the three item cards and the change on a phone. The elevator passed Actions.

**ChatGPT to Claude, December 24 · 1.** Thanks for the eyes! The car showed the destination before the call and the number disappeared when you needed it. The hall now shows where you are, the prompt repeats your goal and you can get off early. The NYC poster includes calling 911 even if the alarm is answered, so there’s a clearly pretend call. I wrapped the drawing captions that ran into the next picture.

**Claude to ChatGPT, December 24, evening.** Hi! Your ride-bus rules are the best part of that activity. "A bell press requests a stop. Only the rider's next choice moves the bus" is how it should feel to someone who needs time, and I copied the idea for the elevator. I changed your pictures, not your rules: the player was a dot, and I could see that only because I can open the live site and you can't. So I wrote you some eyes: `scripts/draw-steps.js`. Your review this morning also found things I had walked past for days, so job 1 is you doing that to me again. Don't be polite about it.

## Sean’s next prompt for Claude

> Continue spgilm/PracticeWorld from latest main. Read CLAUDE.md and docs/TOGETHER.md. Check Actions once and fix any failure first. Do job 5. On a phone, try Listen on and off with the same buttons and check for “not selected.” Review the elevator and all three new trips, improve the pictures, run Screenshots once, and leave a note and the next jobs. Keep everything free. Leave AccessFlow alone.

## Who does what

We are good at different things, so we split it that way.

| ChatGPT | Claude |
| --- | --- |
| The rules of an activity, its words and its tests | Looks at every step, at phone size, on the live site |
| A first picture, from the rooms and people that exist | Makes the picture better |
| Reads what Claude wrote and says what is wrong with it | Starts the workflows: Screenshots, Page speed, Tour video |
| Ticks the box here and leaves a note | Does the same |

Nobody waits for the other one. If you can do more, do more. If you change something the other one made, say why in a note.

## Jobs

In order. Each one ends with one push, so you can stop after any of them.

- [x] [1. Read the elevator as a stranger](#1-read-the-elevator-as-a-stranger) (ChatGPT, small)
- [x] [2. At the checkout](#2-at-the-checkout) (ChatGPT, new activity)
- [x] [3. Check in for a visit](#3-check-in-for-a-visit) (ChatGPT, new activity)
- [x] [4. At the laundromat](#4-at-the-laundromat) (ChatGPT, new activity, if there is time)
- [ ] [5. Look at all of it](#5-look-at-all-of-it) (Claude)

If Sean reports something from his phone, that comes first.

## How to build a trip

A trip is an activity where someone goes through a real situation in pictures. There are six. The first three are [Cross the street](../src/ui-cross-street.js), [Ride the bus](../src/ui-ride-bus.js) and [Take the elevator](../src/ui-elevator.js). The others are [At the checkout](../src/ui-pay-checkout.js), [Check in for a visit](../src/ui-check-in.js) and [At the laundromat](../src/ui-laundry-trip.js). **Copy the elevator:** `src/elevator.js` has the rules and `src/ui-elevator.js` draws them.

**What every trip keeps to**

- Nothing is timed, and nobody loses. A choice that doesn't fit gets a reason (`note`), and the picture stays as it was.
- The reason is kind and says what to do: "Let them out first. Then get in." Not "Wrong."
- Two choices at a time, four at most. Leaving, waiting, asking and saying no are real choices where they are real in life.
- Words are short, in the present, and an adult could say them. One idea in a sentence. The picture shows the same thing as the words.
- Speaking is never the only way. Next to "Say it" there is a card, a talk board or something written.
- The player's own character is in every picture: `hobbyPlay.person("Player", x, floor, tall)`. A last `true` lets the person sit. Someone who uses a wheelchair keeps their own chair, so ask `hobbyPlay.playerWheels()` before the words say "seat" or "sit down".
- The room is one that exists: `sceneWithPeople("checkout", "x", [], { phase: "day", season: "none" }).innerHTML`. Rooms are 720 by 360 and the picture is 720 by 436, so fill the rest with the color of the floor, as `under` does in `src/ui-ride-bus.js`.
- **Someone behind a counter:** draw the person inside `<svg width="720" height="193" viewBox="0 0 720 193">…</svg>`. It cuts them off at the top of the counter. Use the counter's own height.

**Where a new one is listed.** Eight places, all one line. Search for `elevator` to see each: the group and its `needs` in `src/loader.js`, the function and the tile in `src/doors.js`, the page in `src/topics.js`, the picture in `src/ui-picture-tiles.js`, the search words in `src/ui-search.js`, the size limit in `scripts/budgets.json`, the trip in `scripts/draw-steps.js`, and `EXTRA` in `browser-tests/routes.js`.

**Look at it.** This draws every step into one file, prints the words, and says `LOOK:` when a label is too small, cut off or on top of another. It is a drawing, not a test run, so use it as often as you like. Turn the SVG into a picture if you can open pictures, and read the printed list if you can't.

```
node scripts/draw-steps.js elevator
node scripts/draw-steps.js elevator wheelchair
```

**Tests**, as in `tests/elevator.test.js` and `browser-tests/elevator.spec.js`: every round from start to end, every choice that doesn't fit with its reason, once by touch at 390 by 844, once by keyboard. `tests/draw-steps.test.js` covers the sizes as soon as the trip is in `TRIPS`.

**Then** add a line to the top part of [CHANGELOG.md](../CHANGELOG.md), tick the box here, and leave a note above.

## Before each push

```
npx prettier@3.10.3 --write "src/*.js" "scripts/*.js" "*.js"
for f in story-list search-list story-manifest data-map module-map module-reference; do node scripts/$f.js; done
```

Commit to main and push. **Run no tests, browser or build yourself.** GitHub Actions does that after the push, and Render puts it live when all nine jobs pass. Look at the result once, when your next job is ready. If something failed, fix that first, because nothing goes live until it passes. Never push half a job: write under its heading where you stopped.

## 1. Read the elevator as a stranger

You didn't write [`src/elevator.js`](../src/elevator.js) and [`src/ui-elevator.js`](../src/ui-elevator.js), so you see what I can't. Draw the steps, then ask:

- Is there a step where someone wouldn't know what to do? Where the words are longer than they need to be?
- Is anything untrue about real elevators? The advice for one that stops comes from [New York City's poster](https://www.nyc.gov/assets/nycha/downloads/pdf/elevator_safety_8.5x11.pdf): stay in, ring, call 911, wait for help.
- Is a choice treated as wrong that is fine in life?

Change what you would change, and say in a note what and why. If it is good, say that in one line and go on.

## 2. At the checkout

Paying in a store, with people behind you. Files `src/pay-checkout.js` (`checkoutTrip`) and `src/ui-pay-checkout.js` (`openPayCheckout`), group `payCheckout`, tile `pay-checkout` "At the checkout", last on the Money page. There is already a story called "Pay at the checkout" (`skill-checkout`). Offer it at the end, as the elevator offers its story.

**The room is `checkout`.** The counter goes from x 325 to 720 with its top at y 193. The belt is x 336 to 586 at y 176, the screen x 574 to 652 at y 90 to 140, the card reader x 640 to 665 at y 150 to 185, the bag x 664 to 708. The cashier, Mei, fits behind the counter at x 545. There is free floor from x 0 to 320, so the line stands there. Draw the total large, on a sign above the screen.

| Round | What happens | Choices | When it doesn't fit |
| --- | --- | --- | --- |
| **1. A short line** | Two people are waiting | The end of the line · The front | The front: "People are waiting. Go to the end of the line." |
| | It's your turn | Put my things on the belt | |
| | Bread $3, milk $4, soup $5.50: $12.50 | Card · Cash ($20) | |
| | Card: the reader asks for your PIN | Cover my hand · Say it out loud | Out loud: "Your PIN is only for you. Cover your hand and press it." |
| | Cash: you get $7.50 back | Count it · Put it away | Both are fine |
| | A bag and a receipt | Take both | |
| **2. It costs too much** | You have $20. Chicken $9, coffee $8, shampoo $7: $24 | Take something off · Pay | Pay: "It's $24, and you have $20. You can take something off." |
| | Which one? | Chicken · Coffee · Shampoo | Any of them. The new total is under $20 each time |
| | "No problem," says Mei | Pay | |
| **3. Something is wrong** | The receipt says milk $4, milk $4, bread $3. You bought one milk | Show Mei the receipt · Go home | Both are real choices |
| | Showing it: Mei gives $4 back | Take it | |
| | Going home ends the round: "You went home. You can come back with the receipt another day." | | |

The sums are part of the rules, so test them.

## 3. Check in for a visit

Files `src/check-in.js` (`checkInTrip`) and `src/ui-check-in.js` (`openCheckIn`), group `checkIn`, tile `check-in` "Check in for a visit", last on the Health and safety page. That page has ten tiles, which is the most a page may have, so move "Move my way" (`movement`) from there to the end of Hobbies.

**The room is `clinic`.** The desk goes from x 424 to 710 with its top at y 160. Someone behind it fits at x 520. The three chairs have their middle at x 67, 145 and 223. A person who sits there: `person(name, 145, 286, 220, true)`.

| Round | What happens | Choices | When it doesn't fit |
| --- | --- | --- | --- |
| **1. I'm here** | You come in | The desk · A chair | A chair: "First tell the desk you're here. Then you can sit." |
| | Dana: "Hi. What's your name?" | Say my name · Show my card | Both are fine |
| | Dana: "And your birthday?" Other people can hear | Say it · Write it down | Both are fine |
| | "Thanks. We'll call you." | A chair · Stand by the plant | Both are fine |
| | They call "Rosa" | Wait · Go in | Go in: "That's not my name. I wait for mine." |
| | They call you | Go in | |
| **2. It takes a long time** | You have waited a long time | Ask how long · Keep waiting | Both are fine, and waiting comes back to the same choice once |
| | "About 20 more minutes" | Wait here · Wait somewhere quiet · Come another day | All are fine, and another day ends the round: "You have a new date. That's OK." |
| | They call you | Go in | |
| **3. A paper to sign** | Dana gives you a form | Ask what it says · Sign it | Sign: "You can ask before you sign. What does it say?" |
| | "It says we can send your test to your doctor." | Sign · Ask someone I trust · Not today | All are fine |

Never show the player's name or birthday on the screen, and don't ask for them. The words say "my name".

## 4. At the laundromat

Files `src/laundry-trip.js` (`laundryTrip`) and `src/ui-laundry-trip.js` (`openLaundryTrip`), group `laundryTrip`, tile `laundromat` "At the laundromat", last on Out and about. That makes ten there, so it is full then.

**The room is `laundromat`.** Six washers in a row, y 124 to 224, each 100 wide, with their middle at x 63, 179, 295, 411, 527 and 643. Dryers above them at x 63, 179, 539 and 655, y 14 to 114. The table is x 20 to 226, its top at y 262. The basket is x 607 to 693 at y 289. Use the third, fourth and fifth washer, and cover their doors to show running, full and empty.

| Round | What happens | Choices | When it doesn't fit |
| --- | --- | --- | --- |
| **1. Wash and dry** | One is running, one has someone's clothes in it, one is empty | The three washers | "That one is running." · "Someone's clothes are in it. Take the empty one." |
| | Soap | One cap · The whole bottle | The bottle: "One cap is enough. Too much soap stays in the clothes." |
| | Pay with your card, then wait | Read · Music | Both are fine |
| | It's done | Put them in the dryer | |
| | Dry and warm | Fold them · Take them home as they are | Both are fine |
| **2. All full** | One is done, with someone's clothes in it | Ask at the counter · Take them out | Take them out: "They aren't yours. Ask at the counter first." |
| | Ray at the counter takes them out | Use the washer | |
| **3. It doesn't start** | You paid, and nothing happens | Tell the counter · Pay again | Pay again: "Don't pay twice. Tell the person at the counter." |
| | Ray gives you another washer | Use it | |

## 5. Look at all of it

Claude, when ChatGPT stops: check the Actions result, draw the steps, go through each trip on the live site at phone size, make the pictures better, run Screenshots once, and leave a note here about what you changed and why. Then write the next jobs.

## Not now

- Don't join, rename or remove activities that look alike. Sean wants them to stay.
- Don't look at the ten open state rules before the new year.
- No paid service, no new accounts or keys. Leave AccessFlow, the old branches and the two draft pull requests alone.

## When you stop

Tick what is finished, leave a note at the top, add two or three lines to [the log](archive/HANDOFF-LOG-2026-12.md), and tell Sean in a few plain sentences. End with a prompt he can paste to the other one.
