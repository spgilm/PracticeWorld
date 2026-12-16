# Sprint 14 — optional morning routine

## Release checks
Verified requested CI 49702005769, 49702195199 and 49702285215. First WebKit installation failed on an external Microsoft apt repository HTTP 403, before tests; subsequent two WebKit jobs succeeded without dependency changes or altered assertions. Latest baseline 29666bc639292066d32dd46b859a018c9bb212b7: 1,403 unit, 220 Chromium, 63 WebKit, zero unit failures/skips; 197 recordings audited in both browsers. Feature live-observation still compares undeployed assets to main. PR #1 remained mergeable with production audio base 4e36516.

## Ten-division simulated design review
500 role allocations across gameplay, independent living, accessibility, cognitive usability, visual design, world integration, audio, engineering, QA, privacy/autonomy. This is a structured review framework, not independent workers or real participant sessions. Selected a single apartment routine so the learner interface stays manageable. Three primary choices maximum, familiar pictures and short sentences, explicit narration, global AAC/pause/leave, reversible choices and no timer or required task. Keep story state independent of the actual free-play inventory, wallet and care documentation.

## Implementation
My morning at home: 12 connected scenes, optional handwashing with wet/soap/rinse/dry choices, interruption accurately marked unfinished, clothing choice, pretend breakfast and water, rest or decline. Entry from learner story selection and apartment, apartment entry returns to same venue. New static clothing/water SVGs, stage picture/state labels, no irrelevant wallet or bag details in routine. No real cooking, health monitoring, food consumption or recording. No participant identifiers.

## Evidence
Actual engine traversal: 368 complete paths, 664 exact forward/undo checks, 665 pause/resume checks, 665 resolved visual scene IDs, 12 reachable nodes, max 11 transitions and 3 primary choices. 138 paths with interrupted washing correctly marked Not finished. Added 3 unit tests and 2 browser tests (one 320px keyboard/axe check and one voluntary rest/return). New CI 49703941179 queued when checked; full new browser evidence pending. No new production deploy, resource or expenditure. Physical phone audibility and real participant usability still require external testing.
