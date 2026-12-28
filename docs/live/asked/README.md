# The pictures you asked for

Look ran on b8c9829. Each picture says where it came from. The list is [ask.json](../ask.json). A new list replaces these.

## hall

![Karaoke night](hall.jpg)

- Picture from the workflow copy.
- 320 by 844, Larger text, Listen on. Requested `tile:karaoke`, then `[data-tap=hall]`, `key:Tab`.
- Replay in ask.json with `{"picture":"hall","open":"tile:karaoke","press":["[data-tap=hall]","key:Tab"],"waitFor":"","width":320,"height":844,"larger":true,"contrast":false,"dark":false,"live":false,"listen":true,"arms":"","mobility":""}`.
- Completed actions: `hall` → `key:Tab`.
- Step 2 · key:Tab · focus on Talk board.
- The words: You have a quiet spot in the hall. You can see your friends through the glass.
- Touch areas in pixels: Next 129×48
- Focus is on: Talk
- The app asked the voice to read: “Listening is on. Home. You can choose: Practice. Play. Go to town. Pick something for me. See more. Move to a button to hear its name. Press Stop, at the top, when you want quiet.” · “It’s karaoke night at the café with Nia, Omar and Kwame. Want to pick a song, just watch or go to the quieter hall?” · “You have a quiet spot in the hall. You can see your friends through the glass.” · “Talk board”
- Nothing spills out or looks tight.

## hall-power-chair

![Karaoke night](hall-power-chair.jpg)

- Picture from the workflow copy.
- 320 by 844, Larger text, Listen on, the player uses a power chair. Requested `tile:karaoke`, then `[data-tap=hall]`, `key:Tab`.
- Replay in ask.json with `{"picture":"hall-power-chair","open":"tile:karaoke","press":["[data-tap=hall]","key:Tab"],"waitFor":"","width":320,"height":844,"larger":true,"contrast":false,"dark":false,"live":false,"listen":true,"arms":"","mobility":"power-chair"}`.
- Completed actions: `hall` → `key:Tab`.
- Step 2 · key:Tab · focus on Talk board.
- The words: You have a quiet spot in the hall. You can see your friends through the glass.
- Touch areas in pixels: Next 129×48
- Focus is on: Talk
- The app asked the voice to read: “Listening is on. Home. You can choose: Practice. Play. Go to town. Pick something for me. See more. Move to a button to hear its name. Press Stop, at the top, when you want quiet.” · “It’s karaoke night at the café with Nia, Omar and Kwame. Want to pick a song, just watch or go to the quieter hall?” · “You have a quiet spot in the hall. You can see your friends through the glass.” · “Talk board”
- Nothing spills out or looks tight.

### Compare the same route

| Standing | power-chair |
| --- | --- |
| ![Standing](hall.jpg) | ![Seated](hall-power-chair.jpg) |

The picture actions and their names agree at every step.

## sign

![The sign](sign.jpg)

- Picture from the workflow copy.
- 320 by 844, Larger text, high contrast. Requested `tile:pool-day`, then `[data-tap=stall]`, `Read the sign`, `key:Tab`.
- Replay in ask.json with `{"picture":"sign","open":"tile:pool-day","press":["[data-tap=stall]","Read the sign","key:Tab"],"waitFor":"","width":320,"height":844,"larger":true,"contrast":true,"dark":false,"live":false,"listen":false,"arms":"","mobility":""}`.
- Completed actions: `stall` → `Read the sign` → `key:Tab`.
- Step 3 · key:Tab · focus on Talk board.
- Focus is on: Talk
- The app asked the voice for nothing.
- Nothing spills out or looks tight.

## sofia-note

![A day at the pool](sofia-note.jpg)

- Picture from the workflow copy.
- 768 by 1024. Requested `tile:pool-day`, then `.trip-rounds summary`, `Time to go`, `[data-tap=out]`, `[data-tap=lift]`, `[data-tap=desk]`, `[data-tap=note]`.
- Replay in ask.json with `{"picture":"sofia-note","open":"tile:pool-day","press":[".trip-rounds summary","Time to go","[data-tap=out]","[data-tap=lift]","[data-tap=desk]","[data-tap=note]"],"waitFor":"","width":768,"height":1024,"larger":false,"contrast":false,"dark":false,"live":false,"listen":false,"arms":"","mobility":""}`.
- Completed actions: `.trip-rounds summary` → `Time to go` → `out` → `lift` → `desk` → `note`.
- The words: “Sure,” says Sofia, and she hands the worker her note herself. The worker reads it and gets the key. Five minutes later, Sofia is in the water.
- Touch areas in pixels: Again 252×94
- Focus is on: the window itself
- The app asked the voice for nothing.
- Nothing spills out or looks tight.

## sofia-note-wheelchair

![A day at the pool](sofia-note-wheelchair.jpg)

- Picture from the workflow copy.
- 768 by 1024, the player uses a wheelchair. Requested `tile:pool-day`, then `.trip-rounds summary`, `Time to go`, `[data-tap=out]`, `[data-tap=lift]`, `[data-tap=desk]`, `[data-tap=note]`.
- Replay in ask.json with `{"picture":"sofia-note-wheelchair","open":"tile:pool-day","press":[".trip-rounds summary","Time to go","[data-tap=out]","[data-tap=lift]","[data-tap=desk]","[data-tap=note]"],"waitFor":"","width":768,"height":1024,"larger":false,"contrast":false,"dark":false,"live":false,"listen":false,"arms":"","mobility":"wheelchair"}`.
- Completed actions: `.trip-rounds summary` → `Time to go` → `out` → `lift` → `desk` → `note`.
- The words: “Sure,” says Sofia, and she hands the worker her note herself. The worker reads it and gets the key. Five minutes later, Sofia is in the water.
- Touch areas in pixels: Again 252×94
- Focus is on: the window itself
- The app asked the voice for nothing.
- Nothing spills out or looks tight.

### Compare the same route

| Standing | wheelchair |
| --- | --- |
| ![Standing](sofia-note.jpg) | ![Seated](sofia-note-wheelchair.jpg) |

The picture actions and their names agree at every step.

## kite-keys

![Fly a kite](kite-keys.jpg)

- Picture from the workflow copy.
- 390 by 844, dark look. Requested `tile:fly-kite`, then `.hobby-keys summary`, `key:Tab`, `key:Enter`.
- Replay in ask.json with `{"picture":"kite-keys","open":"tile:fly-kite","press":[".hobby-keys summary","key:Tab","key:Enter"],"waitFor":"","width":390,"height":844,"larger":false,"contrast":false,"dark":true,"live":false,"listen":false,"arms":"","mobility":""}`.
- Completed actions: `.hobby-keys summary` → `key:Tab` → `key:Enter (field)`.
- Step 2 · key:Tab · focus on field.
- Step 3 · key:Enter (field) · focus on wait.
- The words: The field is wide, with open sky. But the leaves hardly move. Is there enough wind?
- Touch areas in pixels: Wait 82×59 · A snack 117×59 · Try now 119×59
- Focus is on: Wait for more wind
- The app asked the voice for nothing.
- Nothing spills out or looks tight.
