# Jobs 10 to 17

Finished on December 24 and 25, 2026. Moved here from [Working on this together](../TOGETHER.md) to keep that page short. [The first nine](TOGETHER-JOBS-1-9.md) are in a page of their own.

## 10. A strange call

A phone call that isn't what it says. Files `src/strange-call.js` (`strangeCallTrip`) and `src/ui-strange-call.js` (`openStrangeCall`), group `strangeCall`, tile `strange-call` "A strange call", last on Money. The room is `home` (`node scripts/draw-steps.js room home`). Draw the phone large, with who is calling on it. At the end it offers "A message asks for my card number" (`skill-scam`). There are stories about this already. What is new is doing it with your hands, and round 3.

Check every fact with the [FTC's consumer pages](https://consumer.ftc.gov/scams) and link one of them, as the elevator links its poster.

| Round | What happens | Choices | When it doesn't fit |
| --- | --- | --- | --- |
| **1. "It's your bank"** | The phone rings. You don't know the number | Answer · Let it ring | Both are fine. Letting it ring ends in a message from the same caller |
| | "This is your bank. Tell me your PIN." | Tell them · Hang up · Ask someone I trust | Tell them: "A bank never asks for your PIN. You can hang up." |
| | How do I find out if it was true? | Call the number on my card · Call them back | Call them back: "That goes to the same person. Use the number on your card." |
| **2. "You won!"** | A text: you won $500, and first you buy a gift card | Buy it · Delete it · Show someone | Buy it: "A real prize costs nothing. Only a trick asks for gift cards." |
| | It comes again | Block the number · Ask for help to block it | Both are fine |
| **3. I already told them** | You gave your card number, and now you're not sure | Call my bank · Tell someone I trust | Both are fine, and each leads to the other |
| | The bank stops the card. A new one comes in the mail | Put it in my wallet | |

Round 3 is why this one matters. Nobody is told off: "This happens to a lot of people. You did the right thing by telling." Never show a real-looking card number, PIN or phone number.

## 11. I can’t come in today

Telling work early is what keeps a job, and it's hard to do on a bad morning. Files `src/call-work.js` (`callWorkTrip`) and `src/ui-call-work.js` (`openCallWork`), group `callWork`, tile `call-work` "I can’t come in today", last on At work. The boss is Sofia again. At the end it offers "Call in sick" (`skill-sick`).

**Rooms.** Rounds 1 and 3 are in `home`: a window x 40 to 258 at y 34 to 205, a plant x 24 to 96, a sofa x 360 to 690 with its seat at y 205, a picture on the wall above it. Round 2 is at the bus stop, so use what `src/ui-ride-bus.js` draws. A large phone in the picture shows who gets the message.

| Round | What happens | Choices | When it doesn't fit |
| --- | --- | --- | --- |
| **1. I'm sick** | You wake up sick. Work starts at 10 | Tell work · Go to work · Go back to sleep | Go: "Others could get sick, too. Tell work first." Sleep: "Tell work first. Then rest." |
| | How do you want to tell Sofia? | Call · Text · Ask someone to call with me | All are fine. A note says that each job has its own rule |
| | What do you tell her? | "I'm sick today" · Everything about it | Everything: "You can keep that private. Sick is enough." |
| | "Thanks for telling me. Get some rest." | | |
| **2. The bus is late** | You'll be 15 minutes late | Text Sofia · Wait and say nothing | Nothing: "If Sofia knows, she can plan." |
| | You get there | Clock in · Say sorry again and again | Again: "You told her. That's enough. Clock in." |
| **3. A day off** | Your sister gets married on a Friday | Ask now · Just stay home that day | Home: "Ask first. Then someone can cover for you." |
| | "Friday is busy. Can you work in the morning?" | Yes · Ask for the whole day again · Ask someone to help me ask | All are fine. The second time she says, "OK. I'll find someone." |

A boss who says no the first time is the new part. Asking again isn't rude, and nobody is in trouble.

## 12. Walk it yourself first

Done. Twelve courses offer a trip near the top, and one question waits for the person when they come back, but only if they made a choice in there. A staff trip leaves the player’s history, counts and stickers alone. The list is `src/walk-first.js`, the four languages are in `src/staff-lang-walk.js`, and `walkOffer` in `src/ui-staff-academy.js` draws it. A trip can open at one situation: `openJoinIn(2)` starts at My space. To add one, follow the first lines of the list. Cross the street has no course yet.

## 13. Order at the counter

Files `src/order-counter.js` (`orderTrip`) and `src/ui-order-counter.js` (`openOrder`), group `orderCounter`, tile `order-counter` "Order at the counter", next to At the checkout. Morgan works there. At the end it offers "My order is wrong".

**The room is `cafe`.** The counter is x 330 to 717 with its top at y 158, the menu board x 377 to 645 at y 46 to 122, a table x 40 to 240 with its top at y 215, and a window behind it. The person at the counter stands behind it, as Mei does at the checkout.

| Round | What happens | Choices | When it doesn't fit |
| --- | --- | --- | --- |
| **1. What I want** | A menu with pictures: soup, sandwich, salad | Order · I need more time · Ask what's good | All are fine. More time lets the next person go first, and it's your turn again after that |
| | "For here or to go?" | Here · To go | Both are fine, and the picture at the end is different |
| **2. What's in it?** | You can't eat nuts | Ask if it has nuts · Hope it's fine | Hope: "Ask first. An allergy is serious." |
| | "I'm not sure," says Morgan | Ask them to check · Pick something else | Both are fine. She reads the label with you |
| **3. That's not mine** | You asked for soup and got a salad | Tell Morgan · Eat it anyway · Leave | Eat it: that's fine if you like it, so say so. Leave: "You paid for soup. You can ask for it." |
| | "Oh! My mistake." | | |

Ask an official source about allergies and eating out, and link it. The words are for someone who knows they have an allergy, and they never say that something is safe to eat.

## 14. Look at the new ones

- [x] December 25. Claude and ChatGPT checked the café, Casey’s two choices, the alarm and the haircut. [Answers and notes](../TOGETHER.md#claudes-eyes-on-the-live-site) · [live pictures](../live/README.md).

Claude, after each push: draw the steps, look at them live, make the pictures better, save one in [`docs/live/`](../live/README.md) and write back. Screenshots and the tour film once, when things are quiet.

## 15. Read the scam course

`scams` in `src/staff-courses-life.js`, with its second way in `src/staff-branches.js` and its later scene in `src/scenario-depth.js`. Check each fact against [what to do if you were scammed](https://consumer.ftc.gov/articles/what-do-if-you-were-scammed) and [how to avoid a scam](https://consumer.ftc.gov/articles/how-avoid-scam). Then read the eight older questions in `src/walk-first.js`. If you change an English line, change its row in `src/staff-lang-life.js` or `src/staff-lang-walk.js` too.

## 16. The smoke alarm

For someone who lives alone, or is about to. Files `src/smoke-alarm.js` (`smokeAlarmTrip`) and `src/ui-smoke-alarm.js` (`openSmokeAlarm`), group `smokeAlarm`, tile `smoke-alarm` "The smoke alarm", last on Home life. At the end it offers "A small fire in a pan" (`skill-kitchen-fire`). Check every fact with the U.S. Fire Administration or the NFPA, and link one page.

**Rooms.** Rounds 1 and 2 are in `kitchen`: a stove x 372 to 490 with a pot on it at y 175, a window x 170 to 355, a fridge x 575 to 705, and free floor from y 305. The alarm goes on the ceiling, about x 540 at y 30. Round 2 ends outside, in `street`. Round 3 is in `home`.

| Round | What happens | Choices | When it doesn't fit |
| --- | --- | --- | --- |
| **1. Burnt toast** | The alarm beeps loudly. You see burnt toast and no fire | Open the window · Take the battery out · Cover my ears | Battery: "Then it can't warn you. Leave it in." Ears: fine, and it comes back here |
| | The smoke goes away, and it stops | | |
| **2. Real smoke** | There is smoke, and you don't know from where | Get out · Look for it · Get my things | Look and things: "Get out first. Things can wait." |
| | You're outside | Call 911 · Go back in for my phone | Back in: "Never go back in. Ask a neighbor to call." |
| | Practice words for 911. No call is made | | |
| **3. A chirp** | One short beep, every minute | Change the battery · Ask for help with it · Leave it | Leave: "It's telling you that the battery is low." |

A loud sound is hard for many people, so nothing makes a noise in this one unless they press for it. Show the sound with lines.

## 17. A haircut my way

About saying what is too much, to someone who is touching you. Files `src/haircut.js` (`haircutTrip`) and `src/ui-haircut.js` (`openHaircut`), group `haircut`, tile `haircut` "A haircut my way", on My rights. Health and safety already had ten choices. Living together and getting help moved to People to make space for The smoke alarm at home. The room is `salon`: three chairs at x 80 to 157, 278 to 357 and 478 to 557 (seats at y 215 to 245), with a mirror above each at y 30 to 180, and a sink at x 620 to 700. Tomas cuts the hair.

| Round | What happens | Choices | When it doesn't fit |
| --- | --- | --- | --- |
| **1. How I want it** | "What would you like today?" | Show a picture · Say it · "Just a little" | All are fine |
| | "Shall I use the clippers? They buzz." | Yes · Scissors only · Let me hear them first | All are fine. Hearing them comes back here |
| **2. That's too much** | He bends your ear, and you don't like it | Say stop · Raise my hand · Hold still | Still: "You don't have to put up with it. Raise your hand." |
| | "Sorry! Do you want a break?" | A break · My headphones · Keep going | All are fine |
| **3. I don't like it** | It's shorter than you wanted | Say so · Say "It's fine" | Fine: that's OK, and he asks once more |
| | "I can even it out. Or shall we stop here?" | Even it out · Stop here | Both are fine. "Hair grows back." |

The player's own hair is on the player, so don't change how they look at the end.
