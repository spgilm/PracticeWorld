# PracticeWorld
Accessible interactive simulations for direct support professionals (DSPs) and people practicing workplace communication.

## Play
Open index.html locally or serve this folder with a static HTTP server. GitHub Pages: repository Settings > Pages > Deploy from a branch > main > / (root) > Save. This project site does not modify the personal resume site. No Render service is needed.

## First release
- DSP Academy: five branching scenarios (choice, documentation, accessible support, technical troubleshooting and AAC communication-partner practice).
- Workplace Communication Lab: grocery store, café, library and retail contexts; text board, optional typed messages, optional browser speech, explicit pause/resume/end, respectful simulated responses.
- Native buttons, keyboard navigation, larger text, responsive layout. No grades or timers. No data storage, analytics or accounts.
- Deterministic graph engine and tests: `node --test tests/*.test.js` (Node 22).

Adapted from the earlier independent ShiftSim prototype; scenario themes preserved and expanded, not a byte-for-byte migration. The first version uses dependency-free HTML/CSS/JavaScript to avoid build and hosting prerequisites. React/TypeScript, spatial gameplay, switch scanning, independent living and community modules remain future work.

## Boundaries
All characters and situations are fictional. Not an AAC device replacement, clinical guidance, certification, employer policy or employability assessment. The partner is a simple rule-based simulation, not AI or natural-language understanding. Browser speech support varies; users can communicate without speech. No WCAG conformance claim; review with AAC users and qualified educators before real deployment. Never enter real participant information. Independent project; no Kibu affiliation claimed.

## Development
Work on main only, preserve the existing MIT license, and keep AccessFlow separate. CI runs Node tests. No paid services.

## Next
Verify CI and browser behavior, improve contextual dialogue and repair options, add configurable vocabulary and explicit manual switch scanning, then create interactive vocational tasks and a scenario editor. 
