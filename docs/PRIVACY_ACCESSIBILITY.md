# Privacy, accessibility and autonomy

## Data boundaries
| Data | Location and lifetime |
|---|---|
| AAC and typed messages, custom words | Transient browser memory; never recorded or saved by the avatar/workplace storage routes. Clear or end the session as applicable. |
| Fictional wallet, purchases, stock, snacks, picnics, gardens, pets, social choices | Session memory; no real payment or personal identifiers. |
| Avatar | Allowlisted fictional appearance values; explicit Remember on this device writes practiceworld.avatar.v1 in localStorage. Forget removes the saved record. Not encrypted; shared browser users may see it. |
| Workplace save | Explicit versioned allowlisted fictional task state, not a participant record. |
| Character dialogue | Authored branches and bounded state, not unrestricted AI or a clinical assessment. |
| Audio | Local voices by default; 197 embedded authored clips. Explicit authored system fallback may use platform online speech. Private typed/AAC messages never use this route. |
| Hosting | Hosting/browser may process connection metadata. No independent provider privacy guarantee. |
| Optional account (item 81) | Off by default. Nothing loads until someone opens Account (optional) or a sign-in is already saved. The Supabase library loads from jsDelivr, pinned with an integrity hash. The sign-in session is stored under `pw-account-session`, outside the `practiceworld.*` keys, so backup files, demo mode and player switching never copy it. Guest sign-in creates an anonymous account with no email. Tables `profiles` and `sync_blobs` use row-level security: each account reads and writes only its own rows (see `supabase/migrations` and `supabase/tests/rls.sql`). Each player's cloud copy is capped at 100 KB. Delete my account removes the account and its cloud copy; things on the device stay. Supabase keeps its own short-lived request logs. |
| Sync (item 82) | Off until a signed-in person turns on "Keep my stuff on my other devices". Syncs only the active player's My day, display settings, stickers, goals, Staff academy progress and resume (`src/sync.js` KEYS). Last write wins per save; stickers and finished courses merge. When a newer copy replaces this device's own change, one copy is kept under `pw-sync-kept` so "Bring back" can undo it. Paused in demo mode. Sync bookkeeping lives under `pw-sync-*`, outside backups. |
| Photo copies (item 198) | Off until a person who is signed in with an email also turns on "Also save my photos" (`src/photo-sync.js`). It copies only the photos on My day steps, already made smaller, to a private Supabase Storage folder (`pw-photos`) that only that account can open. Limits are set on the server: 200 KB a photo, 20 MB and 400 photos a person, and no new photos for anyone once the bucket holds 800 MB. Guests can't use it. Taking a photo off a step also deletes its copy. Syncing never deletes a photo from a device. "Delete my saved photos" and "Delete my account" delete every copy. |
| Visit counts (item 84) | Once per browser session, the names of the parts opened (a fixed allowlist in `src/visit-count.js` and `supabase/migrations/004_counts.sql`) add 1 to `daily_counts(day, feature)`. No user id, cookie, device fingerprint or IP address is stored with the counts. Not sent with Do Not Track, Global Privacy Control, the "Don't count my visits" switch, or under automated testing. Totals are public on `stats.html`. Anyone can call the counting function, so totals can be inflated; they are a rough portfolio signal, not a measurement. |
| Never synced | Memory page photos, videos, interview recordings, health cards, the calm plan, notes, drafts, AAC and talk board messages, names typed for printing, demo data and backups, imported team dashboard files. |

No account is required. There are no tracking analytics (only the anonymous counts above), external AI runtime, camera, microphone recording or participant record collection. Do not enter real names, medical, educational or workplace records. Research Flite is not included in production; see [research](VOICE_ENGINE_RESEARCH.md).

## Accessible design
Provide readable labels, large native buttons, visible focus, responsive layouts, manual scanning, AAC, optional local narration, simplified scenery, contrast, larger text, optional hints, and device/user reduced motion. Color and decorative art must not be the only representation of a state. Support keyboard alternatives to taps and avoid precision dragging requirements. Do not make spoken input or output compulsory.

## Autonomy
No mandatory completion, timed pet care, punishment, compliance rewards or real money. Decline, skip, change choice, pause, leave and choose another activity are valid outcomes. Preserve age-respectful presentation, player role and meaningful responses. Staff training must not be confused with the learner's perspective.

## Validation boundary
Browser tests and axe checks are regression evidence, not proof of WCAG compliance or actual usability with people with IDD. Conduct voluntary participant and assistive technology testing before adoption. No simulation controls real food, heat, medicine, vehicles or equipment. Not clinical guidance, employment assessment, a certified AAC tool or emergency support.

[Historical details](archive/pre-maintenance/PRIVACY_ACCESSIBILITY.md) preserve previous audio and data-handling notes.

## Refactor boundary

Shared AAC rendering is now in ui-aac.js, but drafts and vocabulary remain session-local. The extracted renderer does not add persistence, network requests or speech routes. The synthetic performance test uses authored fictional choices, not participant data. Shared focus recovery does not infer intent or alter gameplay state.

Session extraction retains the existing explicit reset and pause policy; no new state storage or message retention is introduced. The repeated profile uses only fixed authored choices and synthetic browser counters, not personal records or real participant telemetry.

## Staff Academy practice records · December 2026

Staff completion IDs and dates, selected state, language, shift summaries and up to 30 recent results per shift are stored in this browser. A refresher stores its last finish date. Assignment fragments only identify courses and a state. Printed names, staff note drafts and individual answers are excluded from the team export. The downloadable file is optional and uses a team code, export timestamp, state, completed courses and up to 30 recent shift results overall. A code may still identify someone. Keep files and printed reports private. Dashboard imports remain in the view and do not update personal records. See [staff guide](STAFF_GUIDE.md) and [data boundaries](PHASE_8_HANDOFF.md#data-boundaries).

The course cue is optional and respects reduced motion. Staff narration checks for a local matching voice, then local English. A notice explains unavailable speech. The glossary includes translated search, related lessons and focus restoration. Charts include table values. Automated checks cannot replace human language and assistive technology review.
