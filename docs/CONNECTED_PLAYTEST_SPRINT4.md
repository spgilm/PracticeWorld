# Sprint 4 — playful editing and freedom to change one's mind

## Collaborative review
The 25-role model is a simulated review method (five pods with five perspectives each), not independent staff or human participant research.

| Pod | Review decision |
|---|---|
| Gameplay | Make existing free play richer before adding more menu-driven scenes: edit individual notes and food layers, reverse arrangements, offer more companion interactions. |
| Accessibility | Preserve native labeled controls, large targets, optional audio and reduced motion; exclude hidden disclosure controls from manual scanning. |
| IDD support | Do not require finishing a melody, serving food, harvesting plants, choosing a pet or paying. Allow changing one's mind without losing unrelated creations. |
| Engineering | Extend existing domain transitions without introducing a second state engine, new dependencies or recording changes. Keep wallet, collections and unrelated choices intact. |
| QA | Exercise actual domain modules over bounded combinations; preserve prior assertions and add browser coverage for narrow viewports, keyboard, pause and opt-out. |

## Direct engine playtests
The actual modules were evaluated during development, not mocked: 3,900 melody replacement cases across sequences up to four notes; 2,930 snack-layer removal cases across stacks up to four layers; 15 pet/toy combinations including cancel and pause; 15 crop/stage removal cases. These are bounded software simulations, not participant sessions. Seven new unit cases repeat these checks and add state-preservation regressions. Four browser scenarios cover new music, pets, garden and café interactions. New full CI is required before merge.

## Changes
- Music: labeled editable note tiles, reverse melody and undo last note; playback remains explicitly requested, no sound required for composing.
- Pets: ribbon play, quiet window watching, cancel a selected toy; shared companion pose support in both venues.
- Garden: remove and replant without mandatory harvest.
- Apartment: reset furniture positions without removing decorations or resetting preferences.
- Café: remove a selected ingredient layer or reverse a stack instead of clearing the plate.
- Manual scanning: skip buttons in hidden containers or closed disclosures and prevent activation of a stale hidden target.
- Responsive melody controls respect high contrast.
Existing recreation and environmental exploration are preserved; deeper new recreation games and destinations remain follow-up work. Actual participant-led accessibility testing is still necessary.

Prior verified CI 49647716818: 1,363 unit, 198 Chromium and 63 WebKit passed; zero unit failures/skips; identical 69-asset builds. Live observation was unsuccessful; feature branch is not deployed. No production deployment, paid service, or recording modification.
