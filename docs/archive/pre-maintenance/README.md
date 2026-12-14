# PracticeWorld

**Learn through experience, at your own pace.**

PracticeWorld is an independent, browser-based educational simulation for people practicing everyday living, social communication, community participation and workplace skills, and for direct support professionals (DSPs) practicing respectful, person-centered support.

## Play PracticeWorld

**[Launch the live application](https://practiceworld.onrender.com/)**

[GitHub repository](https://github.com/spgilm/PracticeWorld) · [User guide](docs/USER_GUIDE.md) · [Architecture](docs/ARCHITECTURE.md) · [Privacy and accessibility](docs/PRIVACY_ACCESSIBILITY.md) · [Testing and verification](docs/TESTING.md) · [Development checkpoint](docs/CHECKPOINT.md)

No account, download, purchase or clinical data is required. Use the responsive website on a computer, tablet or phone. Actual device speech availability and assistive-technology compatibility vary; the project is a prototype, not a validated clinical tool.

## What you can practice

| Experience | Activities and interactions |
| --- | --- |
| Student town | Explore home, town square, grocery store, stockroom, checkout, bus stop and café meeting area; approach fictional people, inspect objects and choose optional activities. |
| Staff residence | Explore entry, living room, kitchen and quiet area; practice choice, respecting requests and responding when a fictional resident withdraws consent. |
| DSP Academy | Branching scenarios about autonomy, documentation, accessible support, troubleshooting and AAC communication partnership. |
| Workplace simulation | Grocery, café and library scenarios, stock tasks, conversation, optional observation, and practice requesting help or a break. |
| Student life | Seeded workplace, community and everyday conversations with fictional supervisors, coworkers, customers, neighbors and support partners. |
| Independent living | Prepare a sandwich or fruit bowl, do laundry, tidy a room, shop with ten practice dollars, review a practice bus destination, and choose a personal routine. |
| Follow-up rooms | After optional laundry or checkout, fold and store clean clothes or unpack and put away the items you chose; close and reopen within the session. |

### Interactive gameplay

Explore connected locations using accessible buttons or a discrete spatial grid. Approach people and furniture, inspect objects, carry one item, place it at a valid destination, retrieve or return it where supported, and continue at your own pace. Illustrated room scenes provide native hotspots and optional transfer animations. Gameplay state commits before visual effects. Reduced motion suppresses animation without removing functionality. This is stylized 2D simulation, not a 3D physics game.

### Communication

Choose an authored response, type your own message, or compose a sentence with a symbol-assisted AAC board. Switch methods, add temporary custom vocabulary, request help, decline, ask for more time, correct a misunderstanding or leave. Manual scanning is user-paced. Context-specific vocabulary describes fictional objects and activities.

Pass 17 adds explicit repeat/rephrase/repair commands, session-bounded communication metadata, draft-preserving direct repair controls and slower authored replay; the corrected feature CI passed in both browser engines. Characters are deterministic authored simulations, not generative AI, and may misunderstand unsupported phrases.

### Audio, accessibility and autonomy

Start with audio, replay a character, hear a choice without activating it, read the screen, listen to focused controls, explicitly read a draft or use spoken scanning. Optional local sound effects accompany accepted object actions. Picture view, larger text, native buttons, visible focus, touch-friendly layouts and reduced-motion support are available. Speech uses installed local English voices by default; an explicit opt-in allows system speech for authored narration only (the platform may use online synthesis). Private typed/AAC messages and general screen reading remain local-only. Pass 18 adds Test recorded voice, an independent spoken MP3 diagnostic, plus an explicit system-default voice test and a bounded opt-in authored-speech retry. See the user guide if speech is silent.

Every activity is optional. There are no grades, deadlines, required responses, or employment assessments. Never enter real client, medical, educational or employee information.

## Quick start

1. Open the [live application](https://practiceworld.onrender.com/).
2. Choose a role or activity; use picture view or audio if helpful.
3. In the student town or staff residence, choose a connected location or Explore on foot.
4. In an everyday activity, use quick selection or hands-on mode; carry and place illustrated objects.
5. Talk with a character if desired; choose text, AAC or suggested replies. Pause or end at any time.

See the [complete user guide](docs/USER_GUIDE.md) for step-by-step examples and audio troubleshooting.

## Run locally

Requirements: Node.js 22 for tests/build; a modern browser. The application itself has no runtime package dependencies.

```sh
git clone https://github.com/spgilm/PracticeWorld.git
cd PracticeWorld
node scripts/build.js
python3 -m http.server 8000 --directory dist
```

Open http://127.0.0.1:8000/. The build copies static assets and generates a deterministic SHA-256 manifest. For users with repository access, the source is also available directly from the repository. No API key or database is required.

## Development and verification

```sh
node --test tests/*.test.js
node scripts/build.js
```

Browser tests require the pinned Playwright and axe packages used in [.github/workflows/test.yml](.github/workflows/test.yml). See [testing instructions](docs/TESTING.md).

Last fully verified baseline: [CI 49207494197](https://github.com/spgilm/PracticeWorld/actions/runs/49207494197), with 1,162 unit tests, 141 Chromium tests and 48 additional WebKit executions, all passed. WebKit repeats selected cases. Pass 18 audio changes require separate verification; see the [checkpoint](docs/CHECKPOINT.md).

The source is dependency-free HTML/CSS/JavaScript with pure domain modules, feature-specific UI, original SVG/CSS art and browser-local audio. Detailed module contracts and performance evidence are in [architecture](docs/ARCHITECTURE.md). Earlier release notes are preserved verbatim in [history](docs/HISTORY.md) and should not be treated as current instructions.

## Limits and license

All characters, events and tasks are fictional. PracticeWorld is not a clinical AAC device, treatment, certification, real equipment instruction, safety assessment or employer policy. No clinical or accessibility certification is claimed. The application is independent of Kibu and AccessFlow. Physical-device audio, real iPad/Safari hardware and exact current live deployment require independent verification.

MIT licensed; see [LICENSE](LICENSE).

## Visual character stages (Pass 19)
Conversations now feature full-body original SVG characters in context-specific illustrated rooms, with large native tap-to-hear controls, visible captions, and mouth movement synchronized to speech start/stop events. Student town and residence location overviews show full-body characters before grid entry; spatial tiles use matching artwork and optional player outfits. Motion is optional; speech remains subject to device voice availability. See the current checkpoint for regression and deployment status.

## Perspective rooms (Pass 20)
The optional game view now includes a perspective illustration with interactive furniture, full-body characters, an actual carried-object icon and adjacent room doors. Existing spatial grid, keyboard controls, collision checks, consent and inventory remain authoritative. A build-time authored dialogue recording generator is under integration; see checkpoint for exact verification and coverage.

## Bundled character voices
154 original authored dialogue recordings generated locally with eSpeak and FFmpeg now cover all twelve ordinary and six contextual opening lines, many follow-ups, communication repair and common activity-partner responses. The browser uses a matching recording when no local English synthesis voice is available, or when Prefer bundled character voices is selected. Recordings use no installed voice, API or remote speech processing. Private drafts and unmatched dynamic narration are not synthesized by this finite bank. See [recording provenance](docs/DIALOGUE_RECORDINGS.json) and verification checkpoint.

### Independent voice update
The original 154 recordings are retained byte-for-byte; 43 supplemental recordings bring the authored library to 197. Added static consent/repair responses, activity resumption, washed-kitchen help and single-item folding/unpacking guidance. See [extension provenance](docs/DIALOGUE_EXTENSION.json) and [local voice engine research](docs/VOICE_ENGINE_RESEARCH.md). The Flite WebAssembly experiment remains source-only and is not part of the live application until its licensing and runtime gates are satisfied.
