# 961–980 · When the connection drops

[All 500](../../ROADMAP-501-1000.md) / Staff practice, privacy and reliability / Wave 49

Tell someone what will open before they need it and keep their current place while the rest arrives.

**What to watch for**

Use a cold visit, a partial cache, a second visit and a changed revision. In Actions, interrupt both page and service worker requests. No paid hosting changes.

## Use without internet

[pwa.js](../../../src/pwa.js) · [ui-offline.js](../../../src/ui-offline.js) · [sw.js](../../../sw.js)

- [ ] **961. Check one activity.** Select Ride the bus and see whether it and its required groups are available. A missing dependency makes the answer partial.
- [ ] **962. Save my chosen activity first.** Prioritize one existing activity and its dependencies during offline saving. Show when that choice is usable without waiting for every file. *After 961.*
- [ ] **963. Pick up a partial download.** Retry missing groups after an interruption. Already complete current-revision groups avoid another body download.
- [ ] **964. Stay within available space.** Compare the selected download with a storage estimate. When space is unknown or low, offer a smaller selection or cancel.
- [ ] **965. Clear downloaded voices alone.** Remove optional offline voice files and report the remaining playback choices. Preserve the core app, player data and recordings made locally.

## Opening something slowly

[loader.js](../../../src/loader.js) · [doors.js](../../../src/doors.js) · [ui-pages.js](../../../src/ui-pages.js)

- [ ] **966. Which activity is loading?** Distinguish the last requested activity on a long wait. Selecting a second door updates the name without opening the first.
- [ ] **967. Retry from the place I chose.** After a failed direct round load, offer the same round without replaying earlier ones or losing the source window.
- [ ] **968. Give me an available alternative.** When a selected activity is missing offline, offer one cached choice from the same topic. Nothing opens automatically. *After 961.*
- [ ] **969. Leave a wait quietly.** Offer a dismissible pending-load notice. After dismissal, late failures cannot interrupt the person’s new activity.
- [ ] **970. Two tries, one opening.** Coalesce rapid retries after a failure. One successful attempt opens a single window and records one visit.

## Stories and staff languages

[story-packs.js](../../../src/story-packs.js) · [ui-story-player.js](../../../src/ui-story-player.js) · [ui-staff-academy.js](../../../src/ui-staff-academy.js) · [loader.js](../../../src/loader.js)

- [ ] **971. Know which chapters are ready.** Show readiness per chapter before starting a sequence. A missing chapter never marks the whole sequence unavailable.
- [ ] **972. Recover a missing branch.** When an optional continuation fails, keep the last decision visible. A successful retry carries the same fictional facts.
- [ ] **973. Keep my language on retry.** A failed staff translation load offers retry in the selected language. Recovery returns to the same course and section.
- [ ] **974. Read without the recording.** If narration is unavailable, finish the current story in text. A delayed download never starts after the reader leaves.
- [ ] **975. A readable alternative to missing photos.** Replace an unavailable public photo with its matching illustration and label. Preserve the selected activity and focus.

## Updates and older tabs

[sw.js](../../../sw.js) · [pwa.js](../../../src/pwa.js) · [loader.js](../../../src/loader.js) · [doors.js](../../../src/doors.js)

- [ ] **976. Wait for a natural break.** Offer an available update after the active turn. Deferring it leaves the in-progress task usable.
- [ ] **977. Keep a coherent copy.** Interrupt a version change between core files. The previously complete copy remains usable until the replacement is complete.
- [ ] **978. Explain a stale activity link.** If an older tab asks for an unavailable group, offer a current-version retry with the same public target and no private state.
- [ ] **979. Two tabs share a download.** Start saving in two tabs. The second can observe progress without doubling group requests or canceling the first tab’s save.
- [ ] **980. Offline readiness after eviction.** Remove one cached dependency after a successful save. The next readiness view names the affected choices and offers a targeted repair. *After 961.*

## Where to extend coverage

[offline.test.js](../../../tests/offline.test.js) · [loader.test.js](../../../tests/loader.test.js) · [doors.test.js](../../../tests/doors.test.js) · [story-packs.test.js](../../../tests/story-packs.test.js)

[offline.spec.js](../../../browser-tests/offline.spec.js) · [loading.spec.js](../../../browser-tests/loading.spec.js) · [story-packs.spec.js](../../../browser-tests/story-packs.spec.js)

[Review and completion rules](../../ROADMAP-501-1000.md#how-an-upgrade-earns-a-check) · [Shared handoff](../../TOGETHER.md)

[← Privacy on a shared device](48-shared-device.md) · [Better evidence from the tools we use →](50-quality.md)
