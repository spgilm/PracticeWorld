# 681–700 · Messaging, calls and shared screens

[All 500](../../ROADMAP-501-1000.md) / Communication, relationships and work / Wave 35

Give people a safe way to practise mistakes that happen between sending something and getting a response.

**What to watch for**

Keep every thread, image, device and contact simulated. Check a full session without any system permission request, external send or credential field.

## Texting

[phone-sims.js](../../../src/phone-sims.js) · [ui-talk.js](../../../src/ui-talk.js)

- [ ] **681. Two contacts called Sam.** Compare a picture and a previous message to pick the thread. Changing recipients clears the outgoing preview.
- [ ] **682. A message stays in the outbox.** Show a failed send and allow retry or removal. Reconnecting after a retry produces one delivered copy.
- [ ] **683. Wrong person replied.** A mistaken recipient answers. Ask them to disregard the message without suggesting the original disappeared.
- [ ] **684. Reply to the sender alone.** Switch from the group to a direct reply. The visible audience and simulated delivery match even after Back.
- [ ] **685. The picture never arrived.** A reply mentions a missing attachment. Resend a fictional picture or use an authored description and see the recipient’s response.

## Video calls and screen sharing

[share-screen.js](../../../src/share-screen.js) · [ui-share-screen.js](../../../src/ui-share-screen.js) · [phone-sims.js](../../../src/phone-sims.js) · [ui-talk.js](../../../src/ui-talk.js)

- [ ] **686. What Nia can see.** Compare a local movie window and Nia’s view side by side. Switching windows leaves a private tab out of her view.
- [ ] **687. Another person joins.** Pause the fictional share when the audience changes. Resume for the new audience or continue the call without sharing.
- [ ] **688. Help without taking over.** Nia shares her screen. Ask before pointing out a control and leave the final press to her.
- [ ] **689. A caption gets the time wrong.** Compare a caption with a typed correction. Confirm the intended time without needing to hear the call.
- [ ] **690. Reconnect with the camera off.** Drop and rejoin a practice call. Mute, camera and sharing states are shown before reentry and sharing needs new permission.

## Practice phone settings

[practice-phone.js](../../../src/practice-phone.js) · [ui-practice-phone.js](../../../src/ui-practice-phone.js) · [ui-phone-apps.js](../../../src/ui-phone-apps.js) · [fix-it.js](../../../src/fix-it.js)

- [ ] **691. An update moves a setting.** Compare old and new menu pictures and find the same setting by name. Only the simulated screen changes.
- [ ] **692. A permission for one use.** Grant access to one pretend picture. A second selection needs its own decision and no real picker opens.
- [ ] **693. A recovery option is gone.** An old phone is unavailable. Choose another fictional recovery method or leave the practice account locked without typing a code.
- [ ] **694. A confirmation took too long.** Let a simulated change expire by choosing Later. A stale confirmation cannot overwrite a newer setting.
- [ ] **695. Back out of an update.** Preview changes to text size and contrast before an update. Cancel restores both previous settings.

## Photo sharing and lost phones

[should-answer.js](../../../src/should-answer.js) · [sharing-circles.js](../../../src/sharing-circles.js) · [lost-phone.js](../../../src/lost-phone.js) · [ui-lost-phone.js](../../../src/ui-lost-phone.js)

- [ ] **696. Ask everyone in the photo.** Two people answer differently. Leave out the person who declined or keep the photo private.
- [ ] **697. A smaller audience later.** Change a pretend post from a group to a few friends. The explanation distinguishes earlier viewers from future access.
- [ ] **698. A missing phone is my voice.** When the lost phone also holds communication tools, use a backup picture strip to describe it without speaking.
- [ ] **699. Two identical phone cases.** Compare a second fictional identifying detail with lost property. A mismatch leaves the claim open without asking for a passcode.
- [ ] **700. Found after I reported it.** Return to the earlier fictional report and mark the phone found. Separate unfinished follow-ups remain visible.

## Where to extend coverage

[practice-phone.test.js](../../../tests/practice-phone.test.js) · [share-screen.test.js](../../../tests/share-screen.test.js) · [should-answer.test.js](../../../tests/should-answer.test.js) · [lost-phone.test.js](../../../tests/lost-phone.test.js)

[practice-phone.spec.js](../../../browser-tests/practice-phone.spec.js) · [share-screen.spec.js](../../../browser-tests/share-screen.spec.js) · [should-answer.spec.js](../../../browser-tests/should-answer.spec.js) · [lost-phone.spec.js](../../../browser-tests/lost-phone.spec.js)

[Review and completion rules](../../ROADMAP-501-1000.md#how-an-upgrade-earns-a-check) · [Shared handoff](../../TOGETHER.md)

[← Work, handoffs and pay](34-on-shift.md) · [My day when plans change →](36-my-day.md)
