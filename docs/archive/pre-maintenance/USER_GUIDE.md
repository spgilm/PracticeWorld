# PracticeWorld user guide

**[Play PracticeWorld](https://practiceworld.onrender.com/)** · [Project overview](../README.md)

## 1. Before you begin

You do not need an account. Use fictional names and messages only. Choose larger text, picture view or audio access as desired. There is no required sequence, score, timer or completion requirement. Use Pause practice, Take a break, End practice or Choose a scenario to stop or change activities. Breaks preserve applicable in-session state; starting a new home session or reloading may clear it.

## 2. Choose an experience

The home screen groups virtual worlds, everyday life skills, dynamic simulations, DSP Academy, interactive workplaces, hands-on practice and the Communication Lab. The student and staff roles have distinct scenarios and locations. You can use quick selection instead of carrying objects.

### Student town and staff residence

1. Choose Explore the student town or Explore the staff residence.
2. Select connected locations from the map. Some locations offer independent living activities.
3. Choose Explore on foot for a tile room. Use directional buttons, open tiles, or approach buttons. When the map is focused, arrow keys also move the avatar.
4. Approach a person to start an optional conversation. Return to exploration to retain the room and activity state. Some learner contextual offers can be skipped.
5. In game view, select a pictured object or person to expose relevant actions. Furniture blocks movement. Carry and placement actions are checked against the current room and role.

Staff practice is fictional consent education: when Jordan withdraws permission for a book, stop preparing it and use the available return actions. Do not treat these simulations as records of actual consent.

### Everyday life skills

| Activity | Example |
| --- | --- |
| Sandwich / fruit bowl | Select the sink, choose prepared ingredients and finish when ready. No real cooking or equipment. |
| Laundry | Select clothes, start the pretend washer, optionally explore the folding room and move chosen items from basket to table to drawer. |
| Tidying | Choose a book or cup and move it to storage. |
| Shopping | Choose items within ten practice dollars, review the basket, confirm if desired, then optionally unpack purchased items at the counter and move them to fictional storage. |
| Bus | Choose a destination, review it and board only if desired. No real transit directions or purchases. |
| Personal routine | Choose any of the authored routine activities, change your plan or leave. |

Hands-on mode lets you pick, carry, place, retrieve and return where supported. The pictured destination contains the placement control. Hear next step gives optional instructions; Hear scene contents describes authored inventory. A held item can prevent an incompatible action until placed or returned. The follow-up rooms use ordered stations, one carried item at a time. Closing or pausing preserves their progress; changing the base selection resets follow-up inventory to avoid stale items.

### Communication

Each dynamic or activity conversation provides suggested responses, typed replies and an AAC board. Select a word to build a sentence, undo or clear if desired, then explicitly communicate or speak it. Temporary words remain in memory. Manual scanning uses Next board control and Activate selected control, without a timer.

Pass 17 repair controls (introduced in the current development build; see checkpoint for verification):
- Hear that again slowly: replays an authored reply without submitting anything.
- Ask for another explanation: requests an authored alternative explanation.
- Correct a misunderstanding: acknowledges a communication correction without requiring the participant to repeat the same message.
- Stop this conversation: pauses the exchange; the activity remains available where supported.
- Conversation repair phrases / Activity communication repair: AAC categories with repeat, rephrase, correction and stop phrases.

Direct repair commands retain an unsent draft; ordinary explicit submission clears it according to the existing screen behavior. Unknown phrases may produce a generic clarification response. Characters cannot understand unrestricted language reliably.

## 3. Audio controls and troubleshooting

Start with audio enables optional automatic narration and focused-control reading. Read current dialogue, Replay audio and Stop audio are available in the quick toolbar. Audio settings exposes voice selection, speed, Listen mode, Read screen, Read my draft, manual spoken scanning and activity sound options.

If silent:
1. Check device media volume and output routing, then press Test sounds to check Web Audio separately from speech.
2. Use Test local voice; enable or install an offline English voice in device settings if unavailable.
3. Select a listed local voice and try again.
4. Optionally enable system voice for authored narration only, understanding the platform may process it online. Typed and AAC messages still require local voice.
5. Use the visual interface or turn off audio if preferred.

Listen mode reads without activating selected controls; switch it off to play. Audio preview is not an answer submission. Browser autoplay policy and operating system capabilities may prevent audio. Automated tests simulate playback requests; they cannot establish physical audibility.

## 4. Saving and privacy

Explicit Save fictional task state is limited to supported workplace worlds; it stores only fictional IDs in this browser. Restore opens paused. Delete saved practice removes the application's key. Other progress is in memory only; it is not synced or saved after reload. No private drafts, custom words or conversation transcript are written to storage. Use fictional information and clear the session before another participant uses the device.

See [privacy and accessibility](PRIVACY_ACCESSIBILITY.md) for limitations and [testing](TESTING.md) for verification scope.

The original general Communication repair board remains available alongside the new exact-phrase category.

### Voice failure isolation (Pass 18)
Test recorded voice plays a bundled, locally rendered MP3 saying Voice test without using speech synthesis. If it is audible but Test local voice is silent, media playback works and the speech API is the likely failing path. Enable Allow system voice for game narration only if acceptable, then use Test system voice; it bypasses explicit voice selection. Private speech never uses this route. Authored speech gets one default-route retry on a failed or stalled local request after opt-in. A recorded sample is not a general speech engine.

## Visual character stages
When talking with someone, tap the large illustrated character (Hear [name] speak) to hear the current authored line. The mouth moves only when speech reports that playback started; captions remain available at all times. Stop audio stops speech and mouth movement. Reduced motion disables repetitive movement. Nearby characters and your player avatar are visible in the town overview and interactive movement map. The original text, AAC and voluntary exit controls remain available.

### Perspective gameplay
Select Play in game view, then tap illustrated furniture or a person. The scene action panel lists only currently valid actions. Door controls travel to connected rooms and retain carried objects. The original movement grid and direction controls remain available. Picture view can be turned off at any time.

### Bundled character speech
Tap a character in a conversation to play their current line. If your device has no local English voice, a matching recording plays instead. In Audio settings choose Prefer bundled character voices to use recorded lines even on a device with installed voices. The captions remain available. Stop audio cancels both media and synthesis. This is a fixed library, not an engine that can speak arbitrary text. If a line has no recording, the existing voice policy and diagnostics apply.

If a local voice is installed but silent, choose **Play recorded dialogue** beside the character caption to bypass it immediately. This button appears only when that exact authored line is recorded. Conversation choices, pause and exit do not require a speech synthesis API.

The expanded bank now contains 197 authored recordings. Activity-partner help with single selected laundry or grocery items can describe the current station and next step using recorded speech. Larger combinations and arbitrary private text still use the existing local synthesis policy. Select Play recorded dialogue when offered.
