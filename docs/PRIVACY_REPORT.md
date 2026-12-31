# Privacy: what is true, and the test that checks it

Roadmap items 456–470. December 22, 2026. [The data map](DATA_MAP.md) lists everything the app keeps. This is a portfolio project with made-up examples. It isn't meant for real people's records.

| What is true | Checked by |
| --- | --- |
| Everything the app keeps is listed in plain words, with a way to delete it | `tests/saved-things.test.js`, `tests/data-and-size.test.js` |
| What someone types in a story, on the talk board or in a staff note is never saved | `browser-tests/keep-and-close.spec.js` ("drafts") |
| Private words are read aloud only by a voice on the device, never by a recording or a network voice | `tests/audio-routing.test.js`, `browser-tests/audio-routing.spec.js` |
| Two players on one device don't see each other's things | `browser-tests/keep-and-close.spec.js` ("another player") |
| A guest visit leaves nothing behind, and the player's saves are back exactly as they were | `tests/shared-device.test.js`, `browser-tests/shared-device.spec.js` ("a guest plays") |
| An older tab stops when another one changes the player | `browser-tests/shared-device.spec.js` ("another tab") |
| Signing out without internet clears the sign-in here, and nothing old syncs for the next person | `tests/shared-device.test.js`, `browser-tests/shared-device.spec.js` ("signing out") |
| Without an account, ten kinds of screens ask no other site for anything. (Visit counting is off in tests; see below) | `browser-tests/keep-and-close.spec.js` ("no other site") |
| Only eight kinds of saves can go to an account. Health, pictures, stories and the talk board never do | `tests/sync.test.js`, `tests/data-and-size.test.js` |
| When two devices disagree, lists are joined. For anything else nothing moves until the person picks a copy, and the replaced one is kept | `tests/sync.test.js`, `tests/shared-device.test.js` |
| A backup can hold only some kinds, and one kind can come back alone. Before loading, it says what would be new, different and deleted, and it compares again when something changed since | `tests/data-and-size.test.js`, `tests/shared-device.test.js` |
| A broken, huge or unknown backup or link changes nothing | `tests/backup.test.js`, `tests/hostile-input.test.js` |
| When the browser is full or blocks saving, the app still works and says so | `browser-tests/keep-and-close.spec.js` ("storage full", "storage blocked") |
| No script from elsewhere can run | `browser-tests/security.spec.js` |
| A visit sends only the names of the features that were opened, from a fixed list, and each adds one to a number for that day. No name, cookie or address is stored. Do Not Track or "Don't count my visits" turns it off | `tests/visit-count.test.js`, `browser-tests/visit-count.spec.js` |

## Drafts

| Where | Closing it | Clear or discard | After a reload |
| --- | --- | --- | --- |
| Talk board message | stays while the app is open | Clear, with Undo | gone |
| "Say it my way" | gone | erase it | gone |
| Comic, picture, painting or story maker | gone, except what was kept. Going back to the list asks first | "All comics", "All pictures" | gone unless it was kept |
| Staff note, handoff or plan | gone | go back | gone. It can be printed |
| A note about a story | stays only after "Save my note" | "Delete my note" | stays if saved |

## Saved things from an older version

Each name ends in a number, such as `.v1`. A new shape gets a new number, and the reader for it (`clean` in each file) keeps only what it knows and drops the rest. `tests/hostile-input.test.js` gives each reader about 40 kinds of nonsense.

## Not checked

Nobody outside the project has reviewed this. The browser and the device have their own rules for what they keep and send.
