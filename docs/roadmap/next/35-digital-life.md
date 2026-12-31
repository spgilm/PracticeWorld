# 681–700 · Messaging, calls and shared screens

[All 500](../../ROADMAP-501-1000.md) / Communication, relationships and work / Wave 35

Give people a safe way to practise mistakes that happen between sending something and getting a response.

**What to watch for**

Keep every thread, image, device and contact simulated. Check a full session without any system permission request, external send or credential field.

## What was built, December 31

Claude built all twenty. Before the push they were drawn step by step (standing and in a power chair) and looked at in the app: on a phone at 390 and 320 wide, in dark, in high contrast and with Larger text.

| Items | Where | What to try |
| --- | --- | --- |
| 681–685 | Texting, under **When a message goes wrong** | Two people called Sam, a message that waits for a signal, one that went to Pat instead of Dana, an answer for one person of a group, and a picture that didn’t arrive. |
| 686–688 | Can they see my screen?, rounds 4 to 6 | My screen and what Nia sees, next to each other. Someone new joins. Then Nia shares hers and wants to press the button herself. |
| 689, 690 | Video calls, under **When a call goes wrong** | A caption that says 2:50 and a chat that says 2:15. A call that drops, with a row that says what is on before you go back in. |
| 691, 692, 694, 695 | Practice phone, **Fix it**, When the phone changes | A setting that moved, a yes for one picture, a question that is too old, and a new look to try. |
| 693 | Practice phone, **Passwords** | My old phone is gone: ask Dana, use the paper in the drawer, or leave it locked. |
| 696, 697 | Should I answer?, rounds 4 and 5 | Nia says yes to the picture and Kwame says no. Then fewer people can see a post, and nine have seen it already. |
| 698–700 | Where is my phone?, rounds 4 to 6 | Someone talks with their phone and it’s gone. Two blue phones look the same. The phone was in the other bag, and three people think it’s lost. |

**Decisions.** The new rounds stand after the old ones, so every old round keeps its number and its link. The short practices don’t count as stories: they have no follow-up, no sticker and no place in the activity log, because each is only a few presses long. Whatever isn’t sent, isn’t seen or is too old has a dashed edge and says so in words. Item 694 has no clock: the question gets too old when someone presses Later. Two choices get a reason instead of a next step, both about Nia’s own screen. One more is posting a picture after Kwame said no.

**What is saved.** Nothing. Each practice starts from its first step every time.

**Live, December 31.** The public site at [eb9da4d](https://github.com/spgilm/PracticeWorld/commit/eb9da4dec25e11e116f5fdfe6dbaf519c76c3b22), by touch on a phone at 390 wide: the message to the right Sam, one delivered message after Try again, back in the group with an empty box, a call without sharing after it dropped, Text size in its new place, an old question that changes nothing, and all eight new rounds a step or two in. Read aloud wasn’t listened to there. The rest is walked by the browser tests.

## Texting

[phone-sims.js](../../../src/phone-sims.js) · [ui-talk.js](../../../src/ui-talk.js)

- [x] **681. Two contacts called Sam.** Compare a picture and a previous message to pick the thread. Changing recipients clears the outgoing preview.
- [x] **682. A message stays in the outbox.** Show a failed send and allow retry or removal. Reconnecting after a retry produces one delivered copy.
- [x] **683. Wrong person replied.** A mistaken recipient answers. Ask them to disregard the message without suggesting the original disappeared.
- [x] **684. Reply to the sender alone.** Switch from the group to a direct reply. The visible audience and simulated delivery match even after Back.
- [x] **685. The picture never arrived.** A reply mentions a missing attachment. Resend a fictional picture or use an authored description and see the recipient’s response.

## Video calls and screen sharing

[share-screen.js](../../../src/share-screen.js) · [ui-share-screen.js](../../../src/ui-share-screen.js) · [phone-sims.js](../../../src/phone-sims.js) · [ui-talk.js](../../../src/ui-talk.js)

- [x] **686. What Nia can see.** Compare a local movie window and Nia’s view side by side. Switching windows leaves a private tab out of her view.
- [x] **687. Another person joins.** Pause the fictional share when the audience changes. Resume for the new audience or continue the call without sharing.
- [x] **688. Help without taking over.** Nia shares her screen. Ask before pointing out a control and leave the final press to her.
- [x] **689. A caption gets the time wrong.** Compare a caption with a typed correction. Confirm the intended time without needing to hear the call.
- [x] **690. Reconnect with the camera off.** Drop and rejoin a practice call. Mute, camera and sharing states are shown before reentry and sharing needs new permission.

## Practice phone settings

[practice-phone.js](../../../src/practice-phone.js) · [ui-practice-phone.js](../../../src/ui-practice-phone.js) · [ui-phone-apps.js](../../../src/ui-phone-apps.js) · [fix-it.js](../../../src/fix-it.js)

- [x] **691. An update moves a setting.** Compare old and new menu pictures and find the same setting by name. Only the simulated screen changes.
- [x] **692. A permission for one use.** Grant access to one pretend picture. A second selection needs its own decision and no real picker opens.
- [x] **693. A recovery option is gone.** An old phone is unavailable. Choose another fictional recovery method or leave the practice account locked without typing a code.
- [x] **694. A confirmation took too long.** Let a simulated change expire by choosing Later. A stale confirmation cannot overwrite a newer setting.
- [x] **695. Back out of an update.** Preview changes to text size and contrast before an update. Cancel restores both previous settings.

## Photo sharing and lost phones

[should-answer.js](../../../src/should-answer.js) · [sharing-circles.js](../../../src/sharing-circles.js) · [lost-phone.js](../../../src/lost-phone.js) · [ui-lost-phone.js](../../../src/ui-lost-phone.js)

- [x] **696. Ask everyone in the photo.** Two people answer differently. Leave out the person who declined or keep the photo private.
- [x] **697. A smaller audience later.** Change a pretend post from a group to a few friends. The explanation distinguishes earlier viewers from future access.
- [x] **698. A missing phone is my voice.** When the lost phone also holds communication tools, use a backup picture strip to describe it without speaking.
- [x] **699. Two identical phone cases.** Compare a second fictional identifying detail with lost property. A mismatch leaves the claim open without asking for a passcode.
- [x] **700. Found after I reported it.** Return to the earlier fictional report and mark the phone found. Separate unfinished follow-ups remain visible.

## Where to extend coverage

[mixups.test.js](../../../tests/mixups.test.js) · [practice-phone.test.js](../../../tests/practice-phone.test.js) · [share-screen.test.js](../../../tests/share-screen.test.js) · [should-answer.test.js](../../../tests/should-answer.test.js) · [lost-phone.test.js](../../../tests/lost-phone.test.js)

[mixups.spec.js](../../../browser-tests/mixups.spec.js) · [practice-phone.spec.js](../../../browser-tests/practice-phone.spec.js) · [share-screen.spec.js](../../../browser-tests/share-screen.spec.js) · [should-answer.spec.js](../../../browser-tests/should-answer.spec.js) · [lost-phone.spec.js](../../../browser-tests/lost-phone.spec.js)

[Review and completion rules](../../ROADMAP-501-1000.md#how-an-upgrade-earns-a-check) · [Shared handoff](../../TOGETHER.md)

[← Work, handoffs and pay](34-on-shift.md) · [My day when plans change →](36-my-day.md)
