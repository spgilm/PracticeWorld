# 841–860 · Quiet space and listening

[All 500](../../ROADMAP-501-1000.md) / Outings, finding things and access / Wave 43

Make sound predictable and let people control what they hear at the moment they need it.

**What to watch for**

Use simulated speech for ordering and cancellation. Keep phone sound, intelligibility and assistive technology feedback as separate human observations.

## What changed, December 31

**In Quiet space**

- **Make it my way** is a second part to open. Hold a picture still, look at another moment of it, always start with one thing, dim the screen, or pick one of two dark colors for around it. The app’s own colors are back when Quiet closes.
- **Show a message** says “I need a break, please.” in large words. The activity stays covered, and closing the message goes back to Quiet.
- **Return with no sound** is there when Listen or gentle sounds are on. Nothing plays until someone asks for it.

**In a trip: More ways to listen**

- **Next bit** says one sentence at a time and colors it in the words above. **With no sound** moves through shorter phrases, and nothing goes to the voice.
- **Slower here** is for this trip only. **Hear what changed** is there when a step repeats some of the words before it, next to Hear all of it.
- **Hear answers first** says an answer on the first press and picks it on the second. It is in Settings, too, and works in stories.

**When a voice stops**

- After a Talk message, a story offers to go on from the sentence it stopped in. It doesn’t ask someone who pressed Stop reading.
- A recording that breaks off isn’t replaced by another voice without asking. Someone can play it again or use the device’s voice.
- Picking another voice cancels a line that was still loading.
- **Compare voices and speeds** in Check the voice has one line in two voices and at two speeds. Trying them changes nothing.

**In games and places**

- Bowling, mini golf and fishing each have **No sounds in this game** while gentle sounds are on.
- **What makes the sounds?** in The sound of each place puts a ring around the thing that makes a sound, and plays that sound alone. While the sound is on, Busier asks before it gets loud. The store shows the checkout now, so its beeps have a register.
- **Hear how it works** in the Beat maker stops the beat. The pads stay as they are, and only Play brings the beat back.

**What is kept.** `quiet-keep.v1`, `hear-first.v1` and `quiet-games.v1`, on this device. The slower speed, the place in the words and a silent return are gone when the window closes.

**Checked.** All nine jobs passed on 38ba9bd. In the run before it, on 025268e, one older test failed once: the first key press in the memory game was lost. The same test then passed 250 times in a row on a branch of its own, so the cause isn’t known. It now says where the keyboard was if it happens again.

**Seen live on 38ba9bd, December 31.** In Fly a kite, More ways to listen opened, With no sound stayed on, and Next bit showed “It’s Sunday.” in large words and colored it in the sentence above. How the voices sound still needs a person’s ears.

## Quiet space

[quiet-space.js](../../../src/quiet-space.js) · [ui-quiet-space.js](../../../src/ui-quiet-space.js)

- [x] **841. Return without a surprise.** Before uncovering a noisy activity, offer a silent return for that visit. Audio stays paused until requested.
- [x] **842. A still picture of my choice.** Freeze a selected calm scene at a chosen frame. The next visit can start from that frame without movement.
- [x] **843. Choose a shade for Quiet.** Try two low-glare background colors on the same still scene at a fixed brightness. Returning restores the activity’s original theme.
- [x] **844. A favorite that stays first.** Pin one calm scene for opening Quiet. Trying the rain scene once does not replace the pinned choice on the next visit.
- [x] **845. Show a break message privately.** Reveal a single authored break request while the covered activity stays hidden. Close it straight back to Quiet.

## Listen in a long activity

[audio.js](../../../src/audio.js) · [read-highlight.js](../../../src/read-highlight.js) · [ui-hobby-play.js](../../../src/ui-hobby-play.js)

- [x] **846. One sentence at a time.** Step through a long trip prompt sentence by sentence. Advancing playback never chooses an answer.
- [x] **847. Hear only what changed.** After a repeated scene, request the altered line and retain a way to hear the full prompt.
- [x] **848. A silent reading cursor.** Move the reading highlight by phrase with sound off. No speech job is queued when the cursor moves.
- [x] **849. Hear my highlighted choice first.** Preview the focused answer including its full accessible label. A second distinct action is needed to select it.
- [x] **850. Keep my pace for this activity.** Slow one scene’s playback and reset it on close. Other activities keep the existing voice speed.

## When speech is interrupted

[audio.js](../../../src/audio.js) · [recorded-voice.js](../../../src/recorded-voice.js) · [story-voice.js](../../../src/story-voice.js)

- [x] **851. Pause for another voice.** Pause a story for an authored Talk message. Offer to resume from the interrupted sentence only if the scene still matches.
- [x] **852. Show which voice is available.** Compare the preferred recorded line with the available device option before replay. Missing audio still has visible text.
- [x] **853. Recover from a cut-off recording.** When a clip stops midway, offer the same line from the beginning in text or a selected fallback voice.
- [x] **854. Cancel a delayed replay.** Mark a pending replay as canceled when the player changes the voice. Late clip arrival cannot start the old line.
- [x] **855. Check one line at two speeds.** Use the existing voice check to compare the same public phrase at two speeds. Neither preview commits a preference.

## Sound choices in play

[sound-fx.js](../../../src/sound-fx.js) · [place-sounds.js](../../../src/place-sounds.js) · [ui-place-sounds.js](../../../src/ui-place-sounds.js) · [ui-music-maker.js](../../../src/ui-music-maker.js) · [ui-bowling.js](../../../src/ui-bowling.js)

- [x] **856. Quiet just this game.** Silence effects for bowling alone. Requested spoken instructions remain available and other games keep their sound preferences.
- [x] **857. Preview one sound in isolation.** Choose a café sound with ambience off. Finishing the preview leaves all other tracks silent.
- [x] **858. A visual sound map.** Point from the caption to the object producing a sound. The object can still be found with audio disabled.
- [x] **859. An exit before the loud part.** Preview the upcoming busy setting in a place-sound sequence and skip it without starting a sample.
- [x] **860. Listen over the beat.** Pause the Beat maker loop for requested instructions. The pattern stays intact and only an explicit press restarts it.

## Where to extend coverage

[audio-access.test.js](../../../tests/audio-access.test.js) · [audio-recovery.test.js](../../../tests/audio-recovery.test.js) · [audio-routing.test.js](../../../tests/audio-routing.test.js) · [health.test.js](../../../tests/health.test.js)

[audio-access.spec.js](../../../browser-tests/audio-access.spec.js) · [audio-recovery.spec.js](../../../browser-tests/audio-recovery.spec.js) · [audio-routing.spec.js](../../../browser-tests/audio-routing.spec.js) · [mobile-audio.spec.js](../../../browser-tests/mobile-audio.spec.js)

[Review and completion rules](../../ROADMAP-501-1000.md#how-an-upgrade-earns-a-check) · [Shared handoff](../../TOGETHER.md)

[← Finding the right activity](42-finding-things.md) · [Touch, switch, keyboard and screen reader access →](44-access-controls.md)
