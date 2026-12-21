# PracticeWorld

[Current engineering handoff](docs/PHASE_8_HANDOFF.md) · [Staff Academy guide](docs/STAFF_GUIDE.md) · [Roadmap](docs/ROADMAP.md)

**Play, explore and learn at your own pace.** A fictional, cartoon-style community sandbox designed with people with intellectual and developmental disabilities (IDD) as primary players. Staff practice is separate. Fun and self-directed exploration are goals in their own right.

[Play PracticeWorld](https://practiceworld.onrender.com/) | [Start here: player guide](docs/USER_GUIDE.md) | [Documentation index](docs/README.md)

## What can I do?
- The **Staff academy** has 29 searchable courses. Each includes key points, a branching scene and a quick check. Try [supporting a change in routine](https://practiceworld.onrender.com/#go=course:autism) or [correcting a visit record](https://practiceworld.onrender.com/#go=course:evv).
- Choose a state to view sources for reporting, incidents and medication support. The academy covers all nine Northeast states, plus Delaware, Florida, Georgia, Maryland, North Carolina, South Carolina, Virginia, Washington, DC and West Virginia.
- Use the **Note coach** to spot judgmental wording, choose a **Practice shift** (evening at home, overnight, day program, community outing or job site) or print a **practice record**. These activities do not provide certification.
- Supervisors can select **Create a practice link** to share a state and courses or print a team checklist. A link contains no names or results. Staff can open **My practice record** after completing a course to print a practice certificate or take an untimed refresher.
- Staff can search and learn in English, Spanish, Portuguese or Haitian Creole. Translations need native-speaker review. GitHub Actions checks the numbers and citations against the English text. Player activities stay in English.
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

Picture symbols in `src/symbols/` are Mulberry Symbols by Steve Lee, CC BY-SA 4.0 (see that folder's LICENSE.md). Photos in `media/photos/` are CC0 or public domain; `media/photos/credits.json` and [credits.html](credits.html) list each one.

### Staff practice tools

Open **Staff → Staff academy** for the glossary, course practice and team dashboard. Select **View sample team** to explore fictional records. Staff can download a practice file under **My practice record → Export team record**. Use a different code for each person and reuse their code on later exports. Import related files together. The newest snapshot per code wins. Imports are temporary and do not update personal records. Practice files contain training information, so share them privately. No notes, printed names or individual answers are included.
