# Privacy, access and choice

The rules PracticeWorld keeps, and why. What is true today and which test checks it: [privacy report](PRIVACY_REPORT.md) and [accessibility report](ACCESSIBILITY_REPORT.md). Every single thing the app keeps: [data map](DATA_MAP.md).

This is a portfolio project with made-up examples. Don't put real names, health records or work records in it.

## What may leave the device

| What | When | What goes |
| --- | --- | --- |
| **Nothing** | By default | The site's own files are downloaded. Voices, translations and photos come from jsDelivr |
| **Sync** | Someone signs in and turns on "Keep my stuff on my other devices" | My day (with the activities and short words someone wrote for it), display settings, stickers, goals, academy progress and the resume of the player in use. A category without a tick stays on the device. At most 100 KB |
| **Photo copies** | They also turn on "Also save my photos". Not for guests | The photos on My day steps, made smaller, in a folder only that account can open. At most 20 MB |
| **Visit counts** | Once a visit, unless Do Not Track or "Don't count my visits" is on | The names of the parts that were opened, from a fixed list. No name, cookie or address |
| **A link someone makes** | They share a story, comic, course list or setup | What is in the link. It sits after the `#`, which browsers don't send to the server |

Each account reaches only its own rows, guests included. The rules are in `supabase/migrations/`. "Delete my account" removes the account and every copy.

**Never leaves the device:** talk board messages, what someone types in a story, health cards, the body map, calm plan, decisions, letters, paintings, comics, stories, the garden, videos, interview recordings, staff notes, and team files a supervisor opens.

## Voices

What we wrote can be read by a recording or by any voice on the device. What a person typed or put on the talk board is read only by a voice that runs on the device. `src/audio.js` keeps the two apart.

## The camera, the microphone and the computer partner

- **Interview recordings** start only after the browser has asked for permission. A second take stays in memory alongside the first until you choose one or leave. The camera records its own view. Picture notes stay on the screen. A chosen clip stays in this browser for a week unless you keep it longer. Expired clips are cleared when you open See myself. A random local label connects new clips to the current player. It is listed with your own pictures and videos in What is saved here. A backup can include that label but never the recording. Older clips without a label are still shared under Older recordings shared on this device. Player switching has no password.
- **The computer practice partner** is off until a supporter turns it on. It runs on the device, needs a one-time download, and forgets the talk when the window closes.

## Practice applications

Trying a sample leaves your resume alone. Copying changes only the boxes you choose. Choose references one at a time. The practice job site forgets the answers when you leave the form. **Save for later** stores just a made-up job ID in this player's browser data. The separate **Job application (pretend)** keeps its draft on this device, including any references you chose. Neither form sends anything to an employer.

## Shared devices

Nothing saved in a browser is locked. Anyone who uses the browser can see it. "Who's playing?" keeps players apart but has no password.

- The window covers what was open and turns Listen off. It names the kinds of work that would close, never their words.
- A **guest visit** puts the player's things away and starts empty. Ending it deletes the guest's saves, photos, videos and recordings. Being left out of the visit count goes along.
- When another tab changes the player, the older tab is covered and can't save into the wrong player's things.
- Deleted things wait for Undo in the memory of that window only. Closing it, or the tab, makes the deletion final.
- **Sign out** takes the sign-in off the device even when the account service can't be reached. The service still has the old sign-in on its side until it runs out, but nothing on this device can use it.
- A choice to sync belongs to one account. Another person who signs in starts with Sync off.

## Staff records

Course dates and shift results stay in the browser. A team file is made only when the staff member asks for it. It holds a code that they choose, their state, finished courses and up to 30 shift results. It has no name, no notes and no single answers. A code can still point to someone, so files and printouts should be handled as private.

## Access

- Real buttons and fields everywhere, so a keyboard, a screen reader and a switch all work.
- Color, a picture or a sound is never the only way something is said.
- Nothing needs dragging, two fingers, speed or a steady hand.
- Movement and sound can be off. The device's own setting for less movement counts, too.
- The talk board and Quiet space are never more than two presses away.

## Choice

- "No", "stop", "not now" and "I changed my mind" are always real answers.
- There are no timers to beat, no streaks, no points and no way to lose.
- The player is an adult, and is spoken to as one.
- Staff training is kept apart from play, and says so.

## What this is not

Not medical or legal advice, not a certified communication aid, not a way to measure someone, and not an emergency service. Checks by a computer are evidence, not proof. Nobody with an intellectual or developmental disability has tested it yet.

The longer page with older details is in [the archive](archive/PRIVACY_ACCESSIBILITY-2026-12.md).
