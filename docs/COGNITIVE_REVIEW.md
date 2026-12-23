# Easier to understand: a review

Checked on December 22, 2026 against the eight objectives in the W3C guide [Making Content Usable for People with Cognitive and Learning Disabilities](https://www.w3.org/TR/coga-usable/).

**This is a desk review.** It was done by reading the screens and the code. No one with a cognitive disability has tested the app for this review. [A script for a 15-minute try-out](TRY_IT_SCRIPT.md) is ready for that.

| Objective | What the app does | What changed in this review | Still open |
| --- | --- | --- | --- |
| 1. Help people understand what things are and how to use them | Every tile has a picture and a name. The menu and Back are always in the same place. | One word for one action (below). | Some older town screens use longer labels. |
| 2. Help people find what they need | Search, "What was I doing?", Home shows what's next first. | "For supporters" is at the bottom of Home and in Settings. | Fixed on December 23: Home has five main choices, and the menu stays in one place ([the evaluation](UX-EVALUATION-2026-12-23.md)). |
| 3. Use clear words | Sentences are 20 words or fewer and average 12 or fewer. A test checks this. Stories have a shorter version. | Read-aloud buttons all say "Read aloud". | No one outside the project has rated the reading level. |
| 4. Help people avoid mistakes and fix them | Nothing is graded. Forms say what's missing in words. | **Undo for everything that's removed**, with no time limit. | Photos, videos and recordings ask first, because no copy is kept. |
| 5. Help people focus | Quiet space, reduced motion, sounds at your own level, no timers. | – | – |
| 6. Don't rely on memory | Steps stay on screen. Stories keep your place. No one has to remember a password. | Switch users can type with likely words offered first. | – |
| 7. Offer help and support | Guide, tour, Talk board on every screen, hints in stories. | Ten-minute plan and tips for supporters. | There is no person to ask inside the app. |
| 8. Support different ways of using it | Text size, colors, letters, speech, switches, one-tap choices. | Switch keyboard. | Voice control is tested only through accessible names. |

## One word, one meaning

`tests/button-words.test.js` checks the words on more than 800 buttons.

| Word | What it always means |
| --- | --- |
| Start | Begin something with steps |
| Open | Look at something that's already there |
| Play | Games, songs and stories |
| Try it | A practice version of a real thing |
| Next / Back to … | Move one screen |
| Keep / Save | Store it on this device |
| Remove | Take one thing out of a list |
| Delete | Get rid of something you made |
| Clear | Empty it, but keep the page |
| Undo | Put back the last thing |
| Read aloud | The device reads this screen |
| Stop | End it now. Always allowed |
| × | Close this window |

These words are not used on buttons: Submit, Continue, Proceed, Launch, Begin, Dismiss, Abort, Quit, Exit, Erase, Discard, Click.
