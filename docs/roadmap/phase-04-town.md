# Phase 4: More town (items 31–40)

Back to the [finished roadmap](../archive/ROADMAP-100-steps-2026-12.md). Shared conventions are at the top of [phase 1](phase-01-first-impression.md).

## The same build pattern for every new place

Each place in this phase is built the same way, so each item below lists only what is special about it.

- **Art:** a new scene kind in `src/places-art.js` (indoor list, aliases), drawn with the item 5 helpers and the day/night support from item 7.
- **Town:** a pin on the town map and a room in Town · Explore (`src/explore.js`, `src/ui-explore.js`) with an "In this room" list and things to do.
- **Stories:** 4 stories in a new group in `src/job-community.js`. Each has at least 3 endings, people in every scene, a repair route and a supported route, and `short` text (item 23).
- **Routine:** where it fits, a picture routine in `src/day.js` with symbols in `src/symbols.js`, and "Add to My day" in the place.
- **Extras:** a sticker (item 11), interest tags (item 22) and a "Gus says" tip (item 3).
- **Tests:**
  - The existing story checks (outcomes, unique ids and titles) and symbol checks.
  - A unit test that the scene renders with no `id=` attributes and stays under the size limit.
  - A browser test that opens the place from the map, runs one story to an ending and adds the routine to My day.
- **Size:** M each, unless noted.
- **Needs:** 5 and 11 to look and reward the same as everything else.

---

## 31. Pharmacy

- **Scene:** a counter with a "Pick up" sign, shelves and a waiting chairs area.
- **Stories:**
  - Picking up a prescription (they ask for your date of birth)
  - Asking the pharmacist a question about when to take it
  - Your prescription isn't ready yet
  - Waiting your turn when the line is long
- **Routine:** "Pick up my medicine."

## 32. Hair salon and barber

- **Scene:** chairs with mirrors, a sink and a wall of styles.
- **Stories:**
  - Saying what you want (with an option to show a photo from item 30)
  - Small talk while getting a haircut
  - You don't like how it looks: saying so kindly
  - Paying and tipping
- **Routine:** "Get a haircut."

## 33. Gym

- **Scene:** a front desk, treadmills, weights and a cleaning spray station.
- **Stories:**
  - Signing in at the desk
  - Asking how a machine works
  - Someone is using the machine you want
  - Wiping down equipment
  - Privacy in the locker room
- **Routine:** "Go to the gym."

## 34. Post office

- **Scene:** a counter, a scale, P.O. boxes and a "Take a number" sign.
- **Stories:**
  - Mailing a package
  - Buying stamps
  - Picking up a package with a delivery slip
  - Mail that looks suspicious (do not open, tell someone)

## 35. Sit-down restaurant

- **Scene:** booths, a host stand and a menu board.
- **Stories:**
  - Getting seated, including waiting on a wait list
  - Ordering and asking about allergies (linked to About me allergies)
  - The order is wrong
  - Splitting the bill and leaving a tip (uses `money.js`)
- **Routine:** "Eat at a restaurant."
- **Size:** L. It has the most stories and needs the tip math.

## 36. Movie theater

- **Scene:** a ticket counter, a snack bar and dim seats with a screen.
- **Stories:**
  - Buying tickets and finding your seat
  - Quiet rules during the movie
  - Someone near you is talking loudly
  - The snack line and paying
- **Routine:** "Go to a movie."

## 37. Community center

- **Scene:** a bulletin board, a sign-up sheet and a multipurpose room.
- **Stories:**
  - Joining a club
  - Writing your name on a sign-up sheet
  - The first day of a class
  - Meeting someone new and swapping contact info safely
- **Extra:** the weekly events from item 18 can happen here.

## 38. Apartment office

- **Scene:** a leasing office desk, a rent drop box and a notice board.
- **Stories:**
  - Paying rent and getting a receipt
  - Asking for a repair
  - Reading a notice taped on your door
  - The landlord wants to come in (notice and your rights)
- **Extra:** links forward to Apartment life (item 60).

## 39. ID office

- **Scene:** a numbered ticket machine, service windows and a photo spot.
- **Stories:**
  - Taking a number and waiting
  - Filling out the form
  - Having your photo taken
  - You forgot a document
- **Note:** this uses a general "ID office", not one state's agency, so it fits everywhere.

## 40. Urgent care

- **Scene:** a check-in desk, a waiting room and an exam room.
- **Stories:**
  - Checking in
  - Explaining what's wrong (links to My tools "What hurts")
  - A long wait
  - Understanding the care instructions afterward
- **Note:** practice only. It shows a "For a real emergency, call 911" line, and stays away from medical advice.
