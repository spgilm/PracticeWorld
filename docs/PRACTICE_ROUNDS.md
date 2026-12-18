# Practice rounds

Open My apartment to discover six illustrated room entrances with their current order status. Edit practice plan optionally selects any rooms and retains the list when leaving; Clear practice plan removes only the list. The list is never a required sequence or automatic launch. The market shift also opens Shipping dock and Checkout counter. Laundry, transit and restaurant service link to the corresponding practice rooms. Back to previous activity preserves the original activity and restores keyboard focus to the practice-room entrance (or its heading if the entrance is unavailable). These are optional rehearsals. They never charge the town wallet, dispatch actual inventory, change an active customer ticket or mark a ride complete.

| Room | What to practice |
| --- | --- |
| Shipping dock | Pick the requested quantity by bin code, match packaging, seal and route the parcel. |
| Linen service | Collect a batch, follow its wash and dry labels and choose storage. |
| Guest room | Knock, honor a deferral or collect used linen, match cleaning tools, replenish supplies and return the cart. |
| Bus journey | Match a line, tap a pass, track intermediate stops, request a stop and exit. |
| Dining room | Set places, choose a drink, honor a changed side, deliver and bring the check. |
| Checkout counter | Scan items, identify tender, calculate change and honor a receipt preference. |

## Controls and storage

Choose two or three objects before the first action. Undo to the beginning to switch difficulty during a round. Extended orders can add units, intermediate stops and fractional prices. Larger objects, Hide scenery and Hide object pictures are independent per room and restore focus to their own controls after changes. Authored pictograms accompany the original object labels without signaling a correct choice. The compact instruction card presents the full prompt, step and quantity before scenery. When order-change confirmation is open, manual scanning cycles only through Keep current order and Confirm; otherwise normal board order resumes. Take a break and the global pause command pause only the current practice room. While paused, participants can resume at the saved instruction, return to the originating activity, or return to town using native buttons and voluntary manual scanning. A room left during a break remains paused until the participant explicitly resumes it. Other rooms and venue activities remain available. Show a clue and Hide clue toggle only the current instruction; the choice survives redraws and breaks in that room, but resets at step or order changes. Restart this order and Skip this order require explicit confirmation, with Keep current order focused first. Restart retains the seed and difficulty; skip advances the seed without completing the abandoned order. Communication and help opens the session-wide AAC board from active or paused rooms; closing restores focus to that room's equivalent control. Shared messages can be spoken privately, and Request a break leaves the shared board available during the break. Read instruction routes only the authored order prompt and generated progress through system narration; personal communication drafts continue to use private local-only speech. Checkout change choices are distinct nonnegative fictional currency amounts, including exact payment. Native buttons support keyboard and manual scanning. Review my actions lists successful actions only. Undo also works after completion.

The personal world owns progress and visual preferences in memory. Returning to a room resumes its order. Resetting the session discards these settings and order histories. No user-entered text goes into order generation. There is no score, timer, analytics event or persistence.

## Reproduction and maintenance

For a reported order, use the room key, displayed number and difficulty with the same revision. For example, run `node -p 'require("./src/practice-rounds").start("warehouse", 123, true)'`. Replay this order reuses the seed. Next order advances it deterministically. Each completed action stores the prior step and quantity for undo. The immutable task list is shared across transitions.

- `src/practice-rounds.js` owns order construction, choices and reversal.
- `src/round-art.js` caches six original SVG backdrops lazily. Copies contain no participant state.
- `src/ui-rounds.js` presents native actions through the personal venue shell.
- `src/speech-engine.js` contains voice selection, chunking and cancellation. The browser adapter in `src/audio.js` retains the historical CommonJS entry point and handles private text, screen traversal and playback.

Run `node --test tests/*.test.js`, then `node scripts/build.js` and serve dist on 127.0.0.1 port 8000. Run `npx playwright test browser-tests --workers=1`. The focused file is `browser-tests/practice-rounds.spec.js`. The existing WebKit selection is defined in the checks workflow. Run `node scripts/compare-profiles.js 5360595 CANDIDATE_SHA` from a clean checkout with port 8000 free. The existing paired workload measures the shared shell, not the new rooms.
