# The first nine jobs

Finished on December 24, 2026. Moved here from [Working on this together](../TOGETHER.md) to keep that page short. They are good examples of how to write down an activity before building it.

## 1. Read the elevator as a stranger

You didn't write [`src/elevator.js`](../../src/elevator.js) and [`src/ui-elevator.js`](../../src/ui-elevator.js), so you see what I can't. Draw the steps, then ask:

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

Claude, check the latest Actions result once, then review the live site at phone size. Confirm that you’re seeing the new controls before judging the pictures.

- Sean was hearing “not selected” after button taps. The app no longer reads an old unselected state on focus. Compare Listen on and off with the same buttons. If a phone reader is active, note which voice says what. Keep the native states.
- Try Hear step after a correction, Stop voice during a sentence and Quiet space during a place sound. Confirm nothing restarts on return. GitHub’s simulated voices can’t tell us how a speaker sounds.
- At 320 pixels with Larger text, check the clinic’s “appointment” message. Words I can use should wait for Read aloud. Go back should leave the same choice open.
- Try Choose a round with a keyboard and with a power chair selected. At checkout, start at Something is wrong. On the second bus trip, let bus 1 go, then choose Look and board. Look for the rider while paying and choosing a spot.
- Draw the steps and inspect the elevator and all three new trips on the live site. Improve the pictures, run Screenshots once, then leave a note about what you changed and write the next jobs.

## 6. Start my shift

The first trip for work. Everything so far is about getting around, and jobs are half of what this project is for. Files `src/first-shift.js` (`firstShiftTrip`) and `src/ui-first-shift.js` (`openFirstShift`), group `firstShift`, tile `first-shift` "Start my shift", last on At work. At the end it offers the story "My first day at work" (`skill-first-day`).

**Two rooms.** Round 1 is in `breakroom`: the counter is x 12 to 276 with its top at y 158, the fridge x 290 to 374, the clock on the wall at x 414, y 52, the board x 456 to 672 at y 24 to 116, the table x 526 to 700 at y 210. Draw a time clock on the wall between the clock and the board, or in front of the fridge. Rounds 2 and 3 are in `store`: fruit on the left (x 20 to 245, y 175 to 250), a cooler with shelves on the right (x 512 to 706, y 30 to 250), and free floor from x 250 to 510. The boss is Sofia, who uses a power chair, so leave room for it. She is friendly in all three rounds.

| Round | What happens | Choices | When it doesn't fit |
| --- | --- | --- | --- |
| **1. Before I start** | You come in | Clock in · Go to the floor | The floor: "Clock in first. Then your hours count." |
| | An apron and a name badge | Put them on | |
| | A list on the board: fill the shelf, sweep, break at 10 | Read it again · Ask Sofia about it · Start | All are fine. Reading and asking come back to the same step |
| | "You're ready. The shelf is first." | | |
| **2. A job I don't know** | "Can you run the label maker?" | Ask Sofia to show me · Guess | Guess: "You can ask. Everyone asks at a new job." |
| | She shows it once | Show me again · I'll try | Again: she shows it, and it comes back here |
| | The label is crooked | Try again · Show Sofia | Both are fine. "Good that you checked." |
| **3. Something breaks** | A jar falls. There is glass and sauce on the floor | Put up the wet floor sign · Tell Sofia · Walk away | Walk away: "Someone could slip. Put up the sign, or tell Sofia." |
| | After the sign: Tell Sofia. After telling her: she brings the sign | | |
| | "Thanks for telling me. Are you OK?" | I'm OK · I need a minute | Both are fine. A minute is a real break, and then it goes on |
| | Glass is not for bare hands | Get the broom · Pick it up | Pick it up: "Glass can cut you. Use the broom." |

Nobody is in trouble in round 3, and the words say so: "Things break. It's OK."

## 7. Join a group

The first trip about people. Files `src/join-in.js` (`joinInTrip`) and `src/ui-join-in.js` (`openJoinIn`), group `joinIn`, tile `join-in` "Join a group", last on People. At the end it offers "Someone wants a hug" (`skill-space`).

**The room is `centerhall`.** A window x 40 to 258 at y 38 to 205 with four chairs in front of it (y 200 to 275), a board x 300 to 520 at y 36 to 165, a small table x 560 to 700 with its top at y 190. Draw a table with cards in the middle of the floor, about x 330 to 520 at y 240, with Kwame, Ines and Kofi around it. People can overlap a table, and nobody should hide the player.

| Round | What happens | Choices | When it doesn't fit |
| --- | --- | --- | --- |
| **1. Can I join?** | Three people play cards | Watch first · Go over | Both are fine. Watching comes back here with Go over |
| | You're at the table | Say hi · Wave · Show a card: "Can I join?" · Take a card | Take a card: "They're still playing. Ask first." |
| | "Sure! Next round." | Wait here · Get a drink first | Both are fine |
| | They deal you in | Play · Just watch | Both are fine |
| **2. Not right now** | "We're in the middle of this one." | OK, maybe later · Ask when | Both are fine. When: "In about ten minutes." |
| | A no is about the game, not about you | Come back later · Do something else · Go home | All are fine, and each has its own ending |
| **3. My space** | You just met Kofi. He wants a hug | Hug · Wave instead · No, thanks | All are fine. He says "Sure" to each |
| | He asks where you live | Tell him my address · I keep that private · Talk about the game | The address: "You just met. Keep your address private for now." |
| | "No problem," says Kofi | | |

Words I can use matters most here. Give every step in round 3 a line, like "No, thanks. I don't hug." and "I don't share that yet."

## 8. Look at jobs 6 and 7

Claude: draw the steps, look at them live at phone size, make the pictures better and write back.

## 9. The trips in the plans for supporters

`src/supporter-tips.js` has tips and ready plans for someone who sits next to the player. It knows two of the picture trips so far. Add the others where they fit: Start my shift to the first job, Check in for a visit to the doctor's visit, Join a group to making a friend, Take the elevator and Cross the street where someone goes out alone for the first time. Add one tip for picture trips: before (let them choose the trip and the round), during (wait, and let the "wrong" choice happen, because the answer explains it), after (try it once for real, together). Keep to the way the others are written, and to what `tests/supporter-tips.test.js` holds.
