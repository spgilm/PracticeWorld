# 941–960 · Privacy on a shared device

[All 500](../../ROADMAP-501-1000.md) / Staff practice, privacy and reliability / Wave 48

Make it clear what is temporary, what belongs to this player and what would be replaced before an action is taken.

**What to watch for**

Try two fictional profiles, a blocked storage write and an old backup. Inspect the permitted data list. Do not expand cloud sync, enable it by default or collect real details.

## What changed, December 31

**In Who’s playing?**

- What was open before is covered, and Listen turns off, so the next person sees and hears nothing of it. Going back brings the same words and no sound.
- Before a switch, the window says what would close without being saved: an activity, words in a box, a talk board message, a camera. It never shows what is in them.
- **A guest, just for now** starts with nothing saved. Ending the visit deletes what the guest did, with their pictures and recordings, and the player has everything back as it was. A guest can’t make a backup, and Sync waits.
- Two players who look the same get their number after the name. **Change a name or picture** makes them different, and a taken name and picture together are refused.
- With more than one player, Settings and the setup questions say whose they are. If another tab changes the player, this tab is covered, and a question that was open no longer does anything.

**In What is saved here**

- A deleted kind stays in the list with **Undo** next to it until the window closes. The question before it says what stays: photos on steps, stickers from stories, the copy in an account.
- **Delete just one** takes off one painting, comic, song or memory page, and Undo puts it back in the same place, with its photo.
- **Delete several at once** says first what Undo can bring back and what is gone for good. Photos, videos and recordings can be deleted here now.
- **Where the space goes** has a line for each place. No photo is opened, so its size is “not known”.
- What is the same for everyone has its own part: the list of players, the sign-in and the app’s own files.

**In Back up or move my data**

- Each kind in a file has a tick. Bring back one and leave the rest, and the sign-in never changes.
- If something here changed after the file was opened, there is a new comparison before anything is replaced.
- Photos and videos aren’t in a file. The window counts the ones that are missing and shows the symbols their steps will have.
- If a file doesn’t fit and the way back fails too, the window names what isn’t back, keeps it, and offers another try or a file.
- **About this file** has its format, its date and what this version doesn’t use. A file from a newer version changes nothing.

**In Account**

- Six ticks say what goes to the account. Without a tick it goes neither up nor down.
- When the same thing changed here and in the account, Sync asks which one to keep. Until then both stay.
- **Keep photos out for now** stops photos until someone lets them in again.
- **Sign out** works without internet. The message says apart that the account service wasn’t told. Someone who signs in later doesn’t get the first person’s Sync.
- **What the last sync did** lists names and reasons. It isn’t saved.

**Checked.** Every new test for this page passed on [0ceab2d](https://github.com/spgilm/PracticeWorld/commit/0ceab2d). One older test failed there, and it found a mistake that had nothing to do with this page: a state’s rules could show before their translation had arrived. That is fixed, with a test of its own.

**Seen live on 1ace4b6, December 31.** Who’s playing? covered Settings and Home completely. A guest visit started, showed **Playing: Guest** and **End the visit** on Home, and ended with the player’s own pictures back in their places. The guest had to answer the welcome questions first, so a guest comes straight to Home now.

**What it doesn’t do.** Nothing here is locked. A person who uses this browser can pick any player. A covered window is for politeness and for less confusion, not for secrets.

## Who’s playing?

[profiles.js](../../../src/profiles.js) · [ui-profiles.js](../../../src/ui-profiles.js) · [session.js](../../../src/session.js)

- [x] **941. A neutral handoff screen.** Cover the previous player’s activity before showing profile choices. Cancel returns privately without playing prior audio.
- [x] **942. Two profiles with the same label.** Distinguish them with chosen symbols in both the picker and confirmation. No private progress is needed to identify them.
- [x] **943. Before I switch players.** List the kinds of unsaved work that would close, with no content preview. Cancel returns to the same draft.
- [x] **944. A fresh practice visit.** Offer a temporary guest visit inside the existing profile picker. Leaving discards guest changes and restores the saved player unchanged.
- [x] **945. Check which profile I’m editing.** Show the target symbol when changing a profile’s display preferences. A concurrent profile change cancels a stale confirmation.

## What is saved here

[saved-things.js](../../../src/saved-things.js) · [ui-saved-things.js](../../../src/ui-saved-things.js) · [video-store.js](../../../src/video-store.js) · [photo-store.js](../../../src/photo-store.js)

- [x] **946. What is shared on this device?** Separate settings used by everyone from items belonging to one player. Explain the scope before removal.
- [x] **947. Where did the space go?** Separate local recordings, photos and text saves by store. Report unknown sizes explicitly without opening private media.
- [x] **948. What will remain after this?** Preview related items that will remain after deleting a category. Cancel keeps all categories unchanged.
- [x] **949. Remove just one saved creation.** Choose one local item from a category and remove it. An available undo restores only that item and its references.
- [x] **950. What does Undo cover?** For a mixed selection, identify anything that cannot be restored before confirming. Do not promise recovery of external files.

## Back up or move my data

[backup.js](../../../src/backup.js) · [ui-backup.js](../../../src/ui-backup.js) · [saved-things.js](../../../src/saved-things.js)

- [x] **951. A restore preview that stays current.** Change a local category after previewing a backup. Require a fresh comparison before overwriting the newer local value.
- [x] **952. Bring back one category.** From a full compatible backup, restore one supported category and leave the rest, including sign-in state, alone.
- [x] **953. Catch missing media.** Identify a saved routine whose local media cannot travel with the file. Preview the symbol fallback before import.
- [x] **954. Verify recovery after a failed restore.** If an interrupted restore also hits an error during rollback, identify affected categories and retain a local recovery option without claiming success.
- [x] **955. Explain an old format.** Show the detected file generation and compatible sections. Unknown future formats leave existing data untouched.

## Optional account sync

[sync.js](../../../src/sync.js) · [account.js](../../../src/account.js) · [ui-account.js](../../../src/ui-account.js)

- [x] **956. Inspect a pending change.** Show which allowed categories await sync and let the player hold one back. Only the other approved categories can leave the device.
- [x] **957. Preview before reconnecting.** When both copies changed offline, compare authorized category timestamps and let the person pause before replacing anything.
- [x] **958. Keep photos out this time.** Allow an otherwise permitted sync to omit photos for one session. Turning it back on requires a clear action.
- [x] **959. An offline sign-out.** Separate a cleared local session from the status of the remote sign-out request. No old queued write can run for the next player.
- [x] **960. What did my last sync skip?** Show skipped category names and reasons locally. Keep the report free of text, media, addresses and account identifiers.

## Where to extend coverage

[shared-device.test.js](../../../tests/shared-device.test.js) · [backup.test.js](../../../tests/backup.test.js) · [saved-things.test.js](../../../tests/saved-things.test.js) · [sync.test.js](../../../tests/sync.test.js) · [session-structure.test.js](../../../tests/session-structure.test.js)

[shared-device.spec.js](../../../browser-tests/shared-device.spec.js) · [saved-things.spec.js](../../../browser-tests/saved-things.spec.js) · [session-profile.spec.js](../../../browser-tests/session-profile.spec.js) · [sync.spec.js](../../../browser-tests/sync.spec.js) · [account.spec.js](../../../browser-tests/account.spec.js)

[Review and completion rules](../../ROADMAP-501-1000.md#how-an-upgrade-earns-a-check) · [Shared handoff](../../TOGETHER.md)

[← Better notes and team learning](47-staff-tools.md) · [When the connection drops →](49-offline.md)
