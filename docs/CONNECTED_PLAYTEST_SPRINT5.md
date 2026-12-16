# Sprint 5 — picture matching, companion spaces and phone audio

## Collaborative review
Five pods of five simulated specialist perspectives, not independent staff or actual participant observations.

| Pod | Challenge and resolution |
|---|---|
| Gameplay | Add a repeatable picture arcade instead of another scripted task; offer four board sizes and three arrangements, optional reveal and explicit retry. |
| Accessibility | Do not force memorization, audio, precise dragging or timed response. Retain native buttons, names, visible labels and reduced-motion compatibility; allow manual scanning to open visible summaries without selecting concealed controls. |
| IDD support | Matching, revealing all pictures, looking around, restarting and leaving are equally valid. Companion settings remain optional and free. |
| Engineering | Reuse recreation/personal state; preserve all existing recording shards. Phone audio prefers existing bundled clips on coarse-pointer devices, offers a direct diagnostic gesture and permits one speech fallback before recording playback starts. Private speech remains local-only; system narration stays opt-in. |
| QA | Exhaustively test ordered tile pairs across all boards; test companion space/pose preservation and guarded recording fallback. Add three targeted browser scenarios including simulated touch audio; do not claim physical device verification. |

## Executed evidence
Actual recreation module: 12 configurations (4/6/8/12 tiles x 3 layouts), 690 ordered pairs, each board solved with explicit matching; mismatches clear only by player action. Actual personal-world module: 45 companion/pose/space combinations, unchanged wallet and behavior. Actual dialogue-bank player exercised with a synthetic exact-lookup fixture and mocked media: one pre-start rejection fallback, no duplicate fallback after error, no fallback after playback started, no stale fallback after cancellation. Mocked events do not establish actual audibility or device compatibility.

Five new unit tests and three browser scenarios committed, pending CI. Prior run 49651178715 remained queued when checked. Last completed verified baseline 49647716818: 1,363 unit, 198 Chromium, 63 WebKit, 0 unit failures/skips. No confirmed source-test failure was available to repair at observation.

## Phone audio
New Fix phone audio button prefers existing bundled recordings and requests the recorded diagnostic directly on a click. Touch-first default is user-adjustable. Exact authored clips remain first choice when selected. If a clip fails before playing, an available local speech voice (or already opted-in system voice) can be attempted, with recursion blocked. Unrecorded text still requires a working speech voice. Physical media volume, OS speech engine, Bluetooth routing and browser restrictions cannot be verified from this environment. On the currently deployed version, Test recorded voice and Test local voice already isolate the two pathways. New fixes are on the development branch and not live.

No additional paid service, new media asset or deployment. Deepened festivals, environmental object discovery, extra instruments, decorating, gardening and food gameplay remain follow-up scope beyond the prior sprint improvements.
