# 941–960 · Privacy on a shared device

[All 500](../../ROADMAP-501-1000.md) / Staff practice, privacy and reliability / Wave 48

Make it clear what is temporary, what belongs to this player and what would be replaced before an action is taken.

**What to watch for**

Try two fictional profiles, a blocked storage write and an old backup. Inspect the permitted data list. Do not expand cloud sync, enable it by default or collect real details.

## Who’s playing?

[profiles.js](../../../src/profiles.js) · [ui-profiles.js](../../../src/ui-profiles.js) · [session.js](../../../src/session.js)

- [ ] **941. A neutral handoff screen.** Cover the previous player’s activity before showing profile choices. Cancel returns privately without playing prior audio.
- [ ] **942. Two profiles with the same label.** Distinguish them with chosen symbols in both the picker and confirmation. No private progress is needed to identify them.
- [ ] **943. Before I switch players.** List the kinds of unsaved work that would close, with no content preview. Cancel returns to the same draft.
- [ ] **944. A fresh practice visit.** Offer a temporary guest visit inside the existing profile picker. Leaving discards guest changes and restores the saved player unchanged.
- [ ] **945. Check which profile I’m editing.** Show the target symbol when changing a profile’s display preferences. A concurrent profile change cancels a stale confirmation.

## What is saved here

[saved-things.js](../../../src/saved-things.js) · [ui-saved-things.js](../../../src/ui-saved-things.js) · [video-store.js](../../../src/video-store.js) · [photo-store.js](../../../src/photo-store.js)

- [ ] **946. What is shared on this device?** Separate settings used by everyone from items belonging to one player. Explain the scope before removal.
- [ ] **947. Where did the space go?** Separate local recordings, photos and text saves by store. Report unknown sizes explicitly without opening private media.
- [ ] **948. What will remain after this?** Preview related items that will remain after deleting a category. Cancel keeps all categories unchanged.
- [ ] **949. Remove just one saved creation.** Choose one local item from a category and remove it. An available undo restores only that item and its references.
- [ ] **950. What does Undo cover?** For a mixed selection, identify anything that cannot be restored before confirming. Do not promise recovery of external files.

## Back up or move my data

[backup.js](../../../src/backup.js) · [ui-backup.js](../../../src/ui-backup.js) · [saved-things.js](../../../src/saved-things.js)

- [ ] **951. A restore preview that stays current.** Change a local category after previewing a backup. Require a fresh comparison before overwriting the newer local value.
- [ ] **952. Bring back one category.** From a full compatible backup, restore one supported category and leave the rest, including sign-in state, alone.
- [ ] **953. Catch missing media.** Identify a saved routine whose local media cannot travel with the file. Preview the symbol fallback before import.
- [ ] **954. Verify recovery after a failed restore.** If an interrupted restore also hits an error during rollback, identify affected categories and retain a local recovery option without claiming success.
- [ ] **955. Explain an old format.** Show the detected file generation and compatible sections. Unknown future formats leave existing data untouched.

## Optional account sync

[sync.js](../../../src/sync.js) · [account.js](../../../src/account.js) · [ui-account.js](../../../src/ui-account.js)

- [ ] **956. Inspect a pending change.** Show which allowed categories await sync and let the player hold one back. Only the other approved categories can leave the device.
- [ ] **957. Preview before reconnecting.** When both copies changed offline, compare authorized category timestamps and let the person pause before replacing anything.
- [ ] **958. Keep photos out this time.** Allow an otherwise permitted sync to omit photos for one session. Turning it back on requires a clear action.
- [ ] **959. An offline sign-out.** Separate a cleared local session from the status of the remote sign-out request. No old queued write can run for the next player.
- [ ] **960. What did my last sync skip?** Show skipped category names and reasons locally. Keep the report free of text, media, addresses and account identifiers.

## Where to extend coverage

[backup.test.js](../../../tests/backup.test.js) · [saved-things.test.js](../../../tests/saved-things.test.js) · [sync.test.js](../../../tests/sync.test.js) · [session-structure.test.js](../../../tests/session-structure.test.js)

[saved-things.spec.js](../../../browser-tests/saved-things.spec.js) · [session-profile.spec.js](../../../browser-tests/session-profile.spec.js) · [sync.spec.js](../../../browser-tests/sync.spec.js) · [account.spec.js](../../../browser-tests/account.spec.js)

[Review and completion rules](../../ROADMAP-501-1000.md#how-an-upgrade-earns-a-check) · [Shared handoff](../../TOGETHER.md)

[← Better notes and team learning](47-staff-tools.md) · [When the connection drops →](49-offline.md)
