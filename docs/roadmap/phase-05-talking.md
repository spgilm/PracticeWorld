# Phase 5: Talking and connecting (items 41–50)

*File names are as this plan had them. Where the code lives now is noted beside a name, and [the module reference](../MODULE_REFERENCE.md) lists every file as it is.*

Back to the [finished roadmap](../archive/ROADMAP-100-steps-2026-12.md). Shared conventions are at the top of [phase 1](phase-01-first-impression.md).

---

## 41. Conversation simulator

- **See:**
  - Longer back-and-forth conversations of 10–20 turns, with cues such as "Your turn", "Listen" and "They changed the topic".
  - Six conversations: lunch with a coworker, a neighbor in the hall, a new friend at the community center, a family phone call, small talk on the bus, and a store clerk.
  - At the end, a "conversation map" shows the path you took.
- **How:**
  - `convo.js` holds dialogue graphs: nodes with a speaker, line, cue and choices.
  - It is engine-compatible, so the existing story checks work on it.
  - Lines show in speech bubbles over `sceneWithPeople`, with feeling faces from Phase 4 of the earlier plan.
- **Files:**
  - New: `src/convo.js`, `src/ui-convo.js` (now `src/ui-talk.js`)
- **Tests:**
  - Unit:
    - Every graph is connected.
    - Each graph has at least 3 endings.
    - Every node has a cue.
    - Speakers are cast members.
  - Browser: a full conversation can be finished with the keyboard; the map lists the path.
- **Size:** L
- **Needs:** none

## 42. Phone calls

- **See:** A pretend phone rings. Answer or decline. Calls include:
  - an appointment reminder
  - a job interview call
  - a wrong number
  - a scam call asking for your bank information
  - calling to make an appointment yourself
  - leaving a voicemail, and listening to one

  Lines are read aloud, with captions.
- **How:**
  - `phone-sim.js` holds call scripts in the engine format, plus phone states: ringing, talking, voicemail.
  - The ringtone uses `sound-fx.js` (item 8).
- **Files:**
  - New: `src/phone-sim.js` (now `src/phone-sims.js`), `src/ui-phone.js` (now `src/ui-talk.js`) (a phone frame component reused by items 43–45)
- **Tests:**
  - Unit: the scripts pass the story checks; every scam call has a "hang up and tell someone" path.
  - Browser: answer, finish the call and see the ending; decline leads to the voicemail path.
- **Size:** M
- **Needs:** 8

## 43. Video calls

- **See:** A pretend video call window showing cast members. Practice:
  - muting and unmuting
  - turning the camera on and off (pretend: no real camera)
  - waiting your turn and raising your hand
  - saying goodbye

  Scenes: a team meeting, a telehealth visit (links to the earlier telehealth story) and a family call.
- **How:** It reuses the phone frame from item 42 with a video layout. Buttons change pretend state only.
- **Files:**
  - New: `src/video-call.js` (now `src/ui-talk.js`), `src/ui-video-call.js` (now `src/ui-talk.js`)
- **Tests:**
  - Unit: the scripts pass the story checks.
  - Browser: mute shows the muted icon; raise hand puts you in the speaking order.
- **Size:** M
- **Needs:** 42

## 44. Texting

- **See:** A pretend phone with message threads from a friend, a coworker, a supervisor, a group chat and unknown numbers. Practice:
  - picking a reply and what each emoji means
  - when it's okay not to reply right away
  - spotting scam texts (a prize, your bank, a package) and deleting and reporting them
- **How:**
  - `texting.js` holds threads in the engine format, plus emoji meaning cards (built-in emoji, no images).
  - Scam threads always include "Don't tap links" and "Tell someone you trust".
- **Files:**
  - New: `src/texting.js` (now `src/ui-talk.js`), `src/ui-texting.js` (now `src/ui-talk.js`)
- **Tests:**
  - Unit: the threads pass the story checks; every scam thread has a safe ending.
  - Browser: reply in a thread; delete and report a scam text.
- **Size:** M
- **Needs:** 42

## 45. Social media

- **See:** "TownSquare", a pretend social app. Practice:
  - posting with "who can see this"
  - a mean comment (block, report, tell someone)
  - a friend request from a stranger
  - sharing photos of other people only with permission
  - noticing when you've been scrolling a long time
- **How:** `social-sim.js` holds a feed and scenarios in the engine format. Everything is fictional, with no real platform names or logos.
- **Files:**
  - New: `src/social-sim.js` (now `src/ui-talk.js`), `src/ui-social-sim.js` (now `src/ui-talk.js`)
- **Tests:**
  - Unit: the scenarios pass the story checks.
  - Browser: blocking and reporting a mean comment reaches the "you stayed safe" ending.
- **Size:** M
- **Needs:** 42

## 46. Tone of voice

- **See:** Hear the same words said in different ways ("Nice job") and pick what the speaker meant: kind, annoyed, joking or sad. The face shows a matching feeling. A caption describes the tone, so Deaf and hard-of-hearing players can play too.
- **How:**
  - `tone.js` holds items: `{text, tone, rate, pitch, face}`.
  - Speech uses `speechSynthesis` with set pitch and rate, plus the `setExpression` faces.
  - "Look again" feedback works like How do they feel?
- **Files:**
  - New: `src/tone.js`, `src/ui-tone.js` (now `src/ui-talk.js`)
- **Tests:**
  - Unit: pitch and rate stay in safe ranges; every tone has a face and a caption.
  - Browser: the right pick shows "Yes…"; a wrong pick shows "Listen again…".
- **Size:** S
- **Needs:** none

## 47. Plans and group talk

- **See:**
  - Stories about making plans with friends: inviting, saying yes, saying no kindly, canceling and rescheduling.
  - Group scenes with three people, where you practice joining in, waiting your turn and changing the subject.
- **How:** A new story group in `job-community.js`, with three-person scenes and turn cues reused from item 41.
- **Files:**
  - Changed: `src/job-community.js`
- **Tests:** The story checks; browser: one story reaches an ending.
- **Size:** M
- **Needs:** 41

## 48. Self-advocacy cards

- **See:** 40 cards with a picture and a short phrase each, such as "I need a break", "Please say that slower", "Can you show me?", "I don't understand" and "I use a communication device". Mark favorites, show one in big letters (like My tools) and print wallet-size cards.
- **How:** `advocacy-cards.js` holds the card data and symbols. Big display reuses the My tools message view. Printing uses `printSheet` with a card grid.
- **Files:**
  - New: `src/advocacy-cards.js`, `src/ui-advocacy-cards.js` (now `src/ui-talk.js`)
- **Tests:**
  - Unit: every card has a symbol and is under 8 words.
  - Browser: show big, read aloud, print.
- **Size:** S
- **Needs:** none

## 49. AAC board 2.0

- **See:**
  - A core vocabulary board of about 60 common words, colored by word type.
  - Phrase sets for each place (café, store, bus, work, doctor).
  - "Make my own board" with symbols or your own photos (item 30).
  - Tapping speaks right away. A message bar builds sentences.
- **How:**
  - Extends `src/ui-aac.js` with board data in `src/aac-boards.js`.
  - Symbols come from the Mulberry set already in use (CC BY-SA 4.0).
  - Custom boards are saved in `practiceworld.aac-boards.v1`.
- **Files:**
  - New: `src/aac-boards.js`
  - Changed: `src/ui-aac.js`, `src/symbols.js`
- **Tests:**
  - Unit: every core word has a symbol; custom boards validate.
  - Browser:
    - Arrow keys move through the grid.
    - Building and speaking a sentence works.
    - A custom board survives a reload.
- **Size:** L
- **Needs:** 30

## 50. On-device AI chat partner

- **See:**
  - An optional "Practice partner" that a supporter turns on. Pick a scene (order at the café, chat with a coworker, ask for help at the store) and type or tap to talk.
  - Replies are short and kind.
  - It is clearly labeled "a computer practice partner", always has a Stop button and never saves the chat.
- **How:**
  - Runs entirely on the device with the free WebLLM library (loaded from jsDelivr). The model comes from Hugging Face, so nothing passes through Render.
  - Model: Qwen2.5-0.5B-Instruct, about 280 MB, for devices with WebGPU. It is downloaded once with a size warning and a "Download" button.
  - Without WebGPU, the partner falls back to the conversation simulator (item 41).
  - `ai-partner.js` builds a fixed scene prompt (role, place, 1–2 sentence replies, plain words, kind, stay on topic, never ask for personal information).
  - `filterReply(text)` blocks unsafe topics with a word list. A blocked reply is replaced with "Let's get back to the café" and stays on topic.
  - Turns are capped at 20 and each reply at 40 words.
- **Files:**
  - New: `src/ai-partner.js`, `src/ui-ai-partner.js` (now `src/ui-talk.js`)
  - Changed: `src/ui-recreation.js` (supporter switch, off by default)
- **Tests:**
  - Unit:
    - The prompt builder keeps the rules for every scene.
    - The filter blocks the listed words and trims long replies.
    - The turn cap holds.
  - Browser: in Chromium without WebGPU, the fallback shows the conversation simulator. The real model isn't run in CI because it's too large.
- **Size:** L
- **Needs:** 41
- **Watch:** Small models can still say odd things. Keep it supporter-enabled, test with staff first and keep the off switch behind the setup lock. Phones without WebGPU or enough memory get the fallback.
