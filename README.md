# PracticeWorld

**Play, explore and learn at your own pace.** A fictional, cartoon-style community sandbox designed with people with intellectual and developmental disabilities (IDD) as primary players. Staff practice is separate. Fun and self-directed exploration are goals in their own right.

[Play PracticeWorld](https://practiceworld.onrender.com/) | [Start here: player guide](docs/USER_GUIDE.md) | [Documentation index](docs/README.md)

## What can I do?
- Start playing: choose a simple activity, talk with Morgan, visit a café or go bowling.
- Make a snack by stacking illustrated ingredients; plant, water and harvest a garden.
- Practice restaurant service: welcome customers, clarify orders, prepare food and drinks, review the order and optionally deliver it to a numbered table.
- Shop with fictional money, pack purchased groceries from your cupboard and make a picnic.
- Choose a fictional pet and interact using toys or care items.
- Explore the town, customize an avatar and apartment, visit shops and recreational venues.
- Practice supermarket work: stock deliveries, pick customer orders, scan products and count change using whole-dollar or mixed-coin prices.
- Play golf, fish, compose and save melodies, choose a gentle or standard playback pace, and collect illustrated photos and artwork. Reopen a gallery painting as an independent studio copy.
- Choose contextual replies, use AAC, or request a break; staff can select separate support scenarios.

## Run locally
Node 22 is used for development. The app is static HTML, CSS and classic deferred JavaScript; no production npm dependencies or account are needed.
```sh
node --test tests/*.test.js
node scripts/build.js
python3 -m http.server 8000 --directory dist
```
Open http://localhost:8000. Browser test installation and exact commands are in [TESTING.md](docs/TESTING.md).

## Design and privacy
All money, purchases, equipment, people and food are fictional. Activities have no mandatory score or timer; choices, refusal, pauses and exits are valid. Optional local narration, reduced motion, large controls, shared AAC and configurable appearance support access. Avatar saving and workplace saves are explicit and device-local. No participant record or clinical assessment belongs here.

## Development
See [architecture](docs/ARCHITECTURE.md), [module reference](docs/MODULE_REFERENCE.md), [maintenance guide](docs/MAINTENANCE.md), [privacy and accessibility](docs/PRIVACY_ACCESSIBILITY.md), [checkpoint](docs/CHECKPOINT.md) and [history](docs/HISTORY.md).
Prototype only: not a validated clinical or AAC replacement, not a claim of WCAG conformance or independent IDD usability. Real participant and assistive-device testing is required. [MIT license](LICENSE); recorded-audio provenance is documented separately.

Maintenance notes: feature renderers are separately organized; the current runtime manifest contains 70 assets. See the module reference and testing guide for source ownership and measured profiling methodology.

[Practice rounds and regression instructions](docs/PRACTICE_ROUNDS.md)
