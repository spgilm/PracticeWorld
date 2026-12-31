# 961–980 · When the connection drops

[All 500](../../ROADMAP-501-1000.md) / Staff practice, privacy and reliability / Wave 49

Tell someone what will open before they need it and keep their current place while the rest arrives.

**What to watch for**

Use a cold visit, a partial cache, a second visit and a changed revision. In Actions, interrupt both page and service worker requests. No paid hosting changes.

## What changed, December 31

**In Use without internet**

- **Check one activity** has the four pictures someone uses most, and a list with the rest. It says saved, partly saved or not saved, for the activity and everything it needs. **Save it first** puts it before the rest and says when it can be used.
- **Save what is missing** goes on where a download stopped. What is saved is written down along the way, so almost nothing is fetched twice.
- Before a download that may not fit, the window says how much it needs and how much is left, and offers only the four most used. On a device that is almost full, saving doesn’t start by itself.
- When the browser took files away, the window counts them and names the activities.
- After **Remove saved voices**, it says what still reads the words. Someone’s own recordings stay.
- Two tabs share one download, and closing one doesn’t stop the other.

**While something opens**

- The note says the name: “Opening Ride the bus…”. Another pick changes the name, and only the last one opens.
- **Stop** ends the wait, and a failure that comes later says nothing.
- **Try again** opens the same round, over the window someone came from. A picture that failed isn’t counted as used.
- Without internet, the note offers one other activity from the same page that is saved. Nothing opens by itself.

**Stories, voices, languages and photos**

- Without internet, each story and chapter says **Ready without internet** or **Needs internet**.
- When what happens next can’t load, the story stays open, and trying again carries the same facts.
- When a translation can’t load, the academy opens in English for now. A note in the chosen language offers it again, and then the same course opens in it. The saved language stays. The three short notes are pending native-speaker review.
- When a recording can’t be reached, the story says so once, and the device’s voice can read the words.
- A photo that isn’t there becomes a drawing of the same place, with the same words for a screen reader. Next to a drawing of that place, a line says so and nothing shows twice.

**Newer versions**

- Someone in the middle of something gets a quiet offer once it is over: **Open it now** or **Later**.
- An older page that asks for a file that is gone offers the same activity in the newest version. The address holds only its public name.
- The page and its first scripts are kept as one set in a place of their own. A new set counts only when all of it is there.

**Checked.** All nine jobs passed on 1ace4b6. The run before it found two mistakes in the new code: files the browser had taken away weren’t counted in the size of a download, and an activity that opened after Try again didn’t count as used.

**Seen live on 1ace4b6, December 31.** With the real service worker, Use without internet said that every activity is saved, showed the four pictures that person uses most, and answered “Fly a kite: saved. It opens without internet.”

**Not checked by a person.** The connection was dropped by a test, for the page and the service worker. How a phone behaves on a train, and how it takes files away when it is full, only a phone can show.

## Use without internet

[pwa.js](../../../src/pwa.js) · [ui-offline.js](../../../src/ui-offline.js) · [sw.js](../../../sw.js)

- [x] **961. Check one activity.** Select Ride the bus and see whether it and its required groups are available. A missing dependency makes the answer partial.
- [x] **962. Save my chosen activity first.** Prioritize one existing activity and its dependencies during offline saving. Show when that choice is usable without waiting for every file. *After 961.*
- [x] **963. Pick up a partial download.** Retry missing groups after an interruption. Already complete current-revision groups avoid another body download.
- [x] **964. Stay within available space.** Compare the selected download with a storage estimate. When space is unknown or low, offer a smaller selection or cancel.
- [x] **965. Clear downloaded voices alone.** Remove optional offline voice files and report the remaining playback choices. Preserve the core app, player data and recordings made locally.

## Opening something slowly

[loader.js](../../../src/loader.js) · [doors.js](../../../src/doors.js) · [ui-pages.js](../../../src/ui-pages.js)

- [x] **966. Which activity is loading?** Distinguish the last requested activity on a long wait. Selecting a second door updates the name without opening the first.
- [x] **967. Retry from the place I chose.** After a failed direct round load, offer the same round without replaying earlier ones or losing the source window.
- [x] **968. Give me an available alternative.** When a selected activity is missing offline, offer one cached choice from the same topic. Nothing opens automatically. *After 961.*
- [x] **969. Leave a wait quietly.** Offer a dismissible pending-load notice. After dismissal, late failures cannot interrupt the person’s new activity.
- [x] **970. Two tries, one opening.** Coalesce rapid retries after a failure. One successful attempt opens a single window and records one visit.

## Stories and staff languages

[story-packs.js](../../../src/story-packs.js) · [ui-story-player.js](../../../src/ui-story-player.js) · [ui-staff-academy.js](../../../src/ui-staff-academy.js) · [loader.js](../../../src/loader.js)

- [x] **971. Know which chapters are ready.** Show readiness per chapter before starting a sequence. A missing chapter never marks the whole sequence unavailable.
- [x] **972. Recover a missing branch.** When an optional continuation fails, keep the last decision visible. A successful retry carries the same fictional facts.
- [x] **973. Keep my language on retry.** A failed staff translation load offers retry in the selected language. Recovery returns to the same course and section.
- [x] **974. Read without the recording.** If narration is unavailable, finish the current story in text. A delayed download never starts after the reader leaves.
- [x] **975. A readable alternative to missing photos.** Replace an unavailable public photo with its matching illustration and label. Preserve the selected activity and focus.

## Updates and older tabs

[sw.js](../../../sw.js) · [pwa.js](../../../src/pwa.js) · [loader.js](../../../src/loader.js) · [doors.js](../../../src/doors.js)

- [x] **976. Wait for a natural break.** Offer an available update after the active turn. Deferring it leaves the in-progress task usable.
- [x] **977. Keep a coherent copy.** Interrupt a version change between core files. The previously complete copy remains usable until the replacement is complete.
- [x] **978. Explain a stale activity link.** If an older tab asks for an unavailable group, offer a current-version retry with the same public target and no private state.
- [x] **979. Two tabs share a download.** Start saving in two tabs. The second can observe progress without doubling group requests or canceling the first tab’s save.
- [x] **980. Offline readiness after eviction.** Remove one cached dependency after a successful save. The next readiness view names the affected choices and offers a targeted repair. *After 961.*

## Where to extend coverage

[offline.test.js](../../../tests/offline.test.js) · [loader.test.js](../../../tests/loader.test.js) · [doors.test.js](../../../tests/doors.test.js) · [story-packs.test.js](../../../tests/story-packs.test.js)

[offline.spec.js](../../../browser-tests/offline.spec.js) · [loading.spec.js](../../../browser-tests/loading.spec.js) · [story-packs.spec.js](../../../browser-tests/story-packs.spec.js)

[Review and completion rules](../../ROADMAP-501-1000.md#how-an-upgrade-earns-a-check) · [Shared handoff](../../TOGETHER.md)

[← Privacy on a shared device](48-shared-device.md) · [Better evidence from the tools we use →](50-quality.md)
