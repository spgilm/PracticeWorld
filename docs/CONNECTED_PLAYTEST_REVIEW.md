# Collaborative simulated playtest: town adventure
## Method and limitations
Twenty-five specialist perspectives were organized into five review pods. These are simulated review roles, not independent agents or real participants. The executable evidence comes from traversal of the actual adventure JavaScript. Hypothetical accessibility observations inform design and test hypotheses, not claims about people with IDD. No real participant data, diagnosis, assessment, or usability certification is involved.

| Pod | Five perspectives | Cross-pod decision |
|---|---|---|
| Player experience | gameplay designer; narrative designer; interaction designer; world designer; creative director | Preserve enjoyable free time, not compulsory progression. Accessibility agreed that an explicit departure is clearer than a disguised finish. |
| Accessibility | accessibility lead; AAC specialist; low-literacy UX reviewer; keyboard/switch reviewer; sensory-access reviewer | Preserve three primary choices, but offer a secondary park page instead of concealing belongings. Labels remain authoritative and symbols decorative. |
| IDD support | self-advocacy reviewer; person-centered planning reviewer; direct-support practice reviewer; independent-living skills reviewer; dignity/privacy reviewer | Both packed and purchased objects remain selectable. Enjoying the scenery is a valid activity with no required duration or achievement. |
| Engineering | domain-model engineer; front-end engineer; SVG artist; state-integrity reviewer; performance reviewer | Reuse the existing journey state and local art pipeline. Add two finite nodes, no timers, recording changes, network requests or new persistence. |
| Quality | playtest facilitator; graph test engineer; browser automation engineer; regression reviewer; release reviewer | Replay every forward path, reverse every edge, verify keyboard focus and accessible names; hold release until existing CI passes. |

## Simulated playtest findings
Baseline commit b917be65128fd5420659dcce9797845da34bb664: 1,348 unit, 194 Chromium, 63 WebKit passed in CI 49641363543. Direct execution of the baseline journey graph visited 6,243 complete forward paths (10,701 traversed transitions, maximum 15 choices). In 168 park arrivals with both a sandwich and a packed object, the packed object was not selectable. Enjoy the view transitioned directly to finish. Bus and park artwork used generic town scenery.

Revised domain execution: 6,579 complete forward paths, 13,515 traversed transitions, maximum 17 choices, 19 reachable nodes. All 168 dual-belonging park arrivals now offer both objects; 2,142 visits to the new view scene remain unfinished until a later explicit departure. Every traversed edge reversed to its exact previous state; all visited states had at most three choices and a balance between zero and five. Counts describe paths through a deterministic authored graph, not unique humans or statistically sampled usability sessions.

## Implemented changes
- Preserve access to either packed or purchased item, with optional More park choices retaining birdwatching and going home.
- Provide a separate untimed park view scene; leaving remains voluntary.
- Distinct locally drawn park and bus illustrations and decorative pictograms for key actions.
- New unit playtest regressions and mobile keyboard browser test; preserve earlier tests and all 197 recordings. Existing browser CI and historical WebKit subset must be reconciled for the latest commit before merge.

## Further hypotheses to test
Actual participant-led playtesting with consent, opt-out, support as requested, and no inference about ability from completion: find the backpack, select objects without reading, find pause/AAC, choose an alternate path, enjoy a scene without a task, navigate with a preferred access method. Record only agreed non-identifying usability observations. Consider grocery-to-kitchen gameplay and optional visual journal next, subject to those findings.
