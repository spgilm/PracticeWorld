# PracticeWorld

**Play, explore and learn at your own pace.** A fictional, cartoon-style community sandbox designed with people with intellectual and developmental disabilities (IDD) as primary players. Staff practice is separate. Fun and self-directed exploration are goals in their own right.

[Play PracticeWorld](https://practiceworld.onrender.com/) | [Start here: player guide](docs/USER_GUIDE.md) | [Documentation index](docs/README.md)

## What can I do?
- Staff: the **Staff academy** has twelve short courses (person-centered support, communication partners, positive behavior support, teaching step by step, job coaching, objective documentation, abuse reporting, incident reports, medication, wheelchair and mobility-aid support, safe mealtimes and boundaries), each with key points, a practice scene and a quick check. Massachusetts rules (CPPD, formerly DPPC; DCF; Adult Protective Services; DDS; MAP) are kept separate so other states can be added.
- Practice **work and community skills**: 26 short scenarios on finding a job, interviews, first days, directions, mistakes, coworkers, customers, heavy lifting, calling in sick, pay, banking, medicine, doctors, food allergies, buses, shopping, the checkout, the laundromat, the library, a broken elevator, scams, strangers and personal space.
- Follow **My day**, the visual schedule carried over from AccessFlow: a big Now card with Next, picture steps one at a time, First / Then, and your own activities. It saves in this browser only.
- Use **My tools**: yes/no, what hurts, how I feel, I'm stuck, change my plan, a break timer, a choice wheel, check in, About me and goals. Messages show in big letters and can be read aloud.
- Start playing: choose a simple activity, talk with Morgan, visit a café or go bowling.
- Make a snack by stacking illustrated ingredients; plant, water and harvest a garden.
- Shop with fictional money, pack purchased groceries from your cupboard and make a picnic.
- Choose a fictional pet and interact using toys or care items.
- Explore the town, customize an avatar (including an age look, glasses, a cane or a communication device) and apartment, visit shops and recreational venues.
- Play golf, fish, compose music, collect illustrated photos and artwork.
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

Maintenance notes: feature renderers are separately organized; the current runtime manifest contains 71 assets. See the module reference and testing guide for source ownership and measured profiling methodology.

Picture symbols in `src/symbols/` are Mulberry Symbols by Steve Lee, CC BY-SA 4.0 (see that folder's LICENSE.md).
