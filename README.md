# PracticeWorld

**Play, explore and learn at your own pace.** A fictional, cartoon-style community sandbox designed with people with intellectual and developmental disabilities (IDD) as primary players. Staff practice is separate. Fun and self-directed exploration are goals in their own right.

[Play PracticeWorld](https://practiceworld.onrender.com/) | [Start here: player guide](docs/USER_GUIDE.md) | [Documentation index](docs/README.md)

## What can I do?
- Staff: the **Staff academy** has nineteen short courses (person-centered support, communication partners, positive behavior support, teaching step by step, job coaching, objective documentation, abuse reporting, incident reports, medication, wheelchair and mobility-aid support, safe mealtimes, boundaries, trauma-informed support, privacy, seizure first aid, emergency preparedness, de-escalation without restraint, relationships and sexuality, and cultural humility), each with key points, a practice scene and a quick check. Reporting, incident and medication rules are cited for Massachusetts, Rhode Island, Connecticut, New Hampshire and New York, and a GitHub Actions check fails when any state's rules are more than 12 months old. Also: a **Note coach** that flags judgment words, a **Practice shift** (handoff, medication pass, dinner, a fall, a rights question and the end-of-shift note) and a printable **practice record** marked “practice, not certification”. Staff can switch the whole Staff academy, state rules included, to Spanish, Portuguese or Haitian Creole; the translations still need native-speaker review, and a CI check makes sure every phone number and legal citation matches the English. The player side is English only.
- Practice **work and community skills**: 68 short scenarios in groups such as getting a job, on the job, job tracks (food service, retail, custodial, office and landscaping), rights at work, getting along at work, money and errands, health, getting around, emergencies, friends and dating, and around town. Tools for work and life add an **Interview studio**, **Money practice**, **Travel training** with a bus map, **My meeting** and **How do they feel?**
- Use it your way: calm and dark themes, bigger buttons, slower speech with word highlighting, a supporter setup lock, printing, backup to a file and offline install.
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
