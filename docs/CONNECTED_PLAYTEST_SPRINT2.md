# Collaborative sprint 2 — illustrated belongings and grocery-to-kitchen
The 25 simulated specialist roles from CONNECTED_PLAYTEST_REVIEW.md reviewed this pass in five pods. These are review perspectives, not independent people or participant observations.

| Pod | Challenge and resulting decision |
|---|---|
| Player experience | Make shopping a continuous outing rather than a quiz. Preserve browsing, staying home, a quiet moment and saving food. |
| Accessibility | Dragging alone excludes some players; use picture-first native buttons, visible labels, optional narration and a read-only illustrated inventory disclosure. |
| IDD support | Checkout, eating and completion must remain voluntary. No real money, scores, forced eating or time limits. |
| Engineering | Reuse the existing journey engine, including pause, undo and replay. Separate the pending basket from purchased stock; transfer stock among bag, counter, plate and cupboard. |
| QA | Enumerate every forward path, reverse every edge and exercise keyboard, narrow-screen layout and disclosure behavior. Preserve all prior assertions and recording shards. |

Direct execution of the actual domain code initially highlighted a modeling issue: unpacking changed the scene but not the physical location of the grocery. The revised implementation explicitly transfers the item and prevents duplication. The existing town-day graph remains 19 nodes, 6,579 forward paths and 13,515 traversed transitions; the new grocery-day graph has 12 nodes, 23 complete forward paths, 46 traversed transitions and 14 paid ending paths. Undo restores every traversed predecessor. The grocery simulation checked stock conservation and location consistency. These are authored-path counts, not participant sessions.

The new adventure is fictional, session-local, independent of free-play money and inventory, and does not create actual purchases or retain participant records. Object illustrations are local SVG and decorative; buttons retain their visible accessible labels. No new dependencies, services or recordings. Five new unit cases and two browser cases were added; full regression and visual usability verification remain pending until CI is observed. Actual participant-led playtesting with consent remains necessary.

Prior CI 49643001550: 1,353 unit tests passed, zero failures/skips; identical 69-asset build manifests. Browser and WebKit were in progress at initial observation; live observation did not match the feature branch. No production deployment requested.
