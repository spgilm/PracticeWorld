# AccessFlow integration direction

**History.** This was the plan. The visual schedule, First/then and the tools were merged on December 19, 2026, as My day and My tools. AccessFlow stays online, untouched.

PracticeWorld is the proposed destination shell. Keep both apps operational until
the integrated workflows have been verified; this document is a design direction,
not an implementation or authorization to copy real participant records.

## Ownership and migration order

| Feature | Existing ownership | Target seam |
| --- | --- | --- |
| Visual schedule | AccessFlow `scheduleDateHelpers.js`, `activityHelpers.js`, schedule commands | Pure schedule domain, with an explicit day/context and stable activity IDs; local adapter for PracticeWorld |
| First/Then | AccessFlow `getFirstThenActivities`, `memberDailyFocus`, `useFirstThenActions` | One shared projection with explicit successor policy; independent configuration and completion commands |
| AAC | AccessFlow `aacExpansion.js`, communication panels; PracticeWorld `activities.js`, `ui-aac.js`, `character.js` | One member-accessible vocabulary/composition surface with authored vs private speech provenance; context adapters for gameplay |
| Games | PracticeWorld feature domains, `session.js` and renderers | Keep existing gameplay and session lifecycle; add optional activity launch links by stable IDs |

1. Freeze behavior contracts in tests. The immediate next schedule item and
   the next unfinished item are different projections: do not silently unify
   the policy. Schedule completion is explicit and reversible, not inferred
   from opening or leaving a game.
2. Extract framework-independent schedule data and transitions with an injected
   ID/clock source where needed. Do not port React components directly into
   the existing classic-script shell. Use a thin browser adapter and verify
   domain parity before adding a new member-facing route.
3. Add a voluntary My day / First-Then view to the PracticeWorld home and allow
   a schedule entry to launch a known game without exposing game internals.
   Unknown or retired game IDs must remain readable and safely non-launchable.
4. Unify AAC entry IDs, labels and visual metadata behind a tested adapter.
   Keep the shared draft transient; a spoken phrase or game response must not
   automatically create a staff observation or send text to an online voice.
5. Verify scope isolation, accessible focus and scanning, refusal, break,
   deferral, recovery, reduced motion, local-only private speech and existing
   play-world tests before considering a unified release.

## Data and privacy

PracticeWorld remains fictional and local-first. AccessFlow has profile-scoped
dated schedules, configurable member preferences and separate staff documentation
history. Do not import care records, notes, clinical observations, or member
messages into PracticeWorld. Do not equate fictional gameplay with actual task
completion. Any later real-person deployment requires separate authorization,
privacy review and usability validation. No new paid services or deployment
are part of this cleanup.

The first consolidation centralizes authored-choice normalization and
follow-up row resolution in PracticeWorld, and schedule focus selection in
AccessFlow. Existing persistence formats and recorded dialogue are unchanged.

## First integrated demo

The home screen now launches the four existing quick activities from an ordered
day. The projection in day.js mirrors AccessFlow PR 2, with matching exhaustive
tests. The fixed reporting-basics v1 lesson uses AccessFlow's sample content.
These are local copies pending a shared package. Staff practice includes a
source-specific documentation exercise. It has no login or record storage.
Dated profiles, custom routines, staff permissions and durable training records
remain future work. The static build now contains 71 assets.

## Status — December 19, 2026: visual schedule merged

AccessFlow's core feature now lives in PracticeWorld as **My day** (`src/day.js`, `src/ui-day.js`):
the home page opens with a Now card, Next preview and Help / Talk / Calm; My day is a full page with
Schedule, First, then and One at a time views; every activity has picture steps shown one at a time,
and finishing the steps offers (never forces) Done. AccessFlow's ten task-analysis templates were
reworded for adults and extended to a 45-activity library in seven groups, plus person-made activities.
The day, view, done marks (same calendar day only) and person-made activities are saved in this
browser under `practiceworld.myday.v2.<profile>`; nothing leaves the device.

Decision: AccessFlow's staff record tools (logins, notes, bed checks, care plans, forms) are retired,
not ported. Staff-side work continues as fictional training. Remaining AccessFlow member tools to bring
over: help-request builder details, yes/no, body/pain map, feeling intensity, I'm stuck, schedule-change
request, About me, goals, check-ins, break plan, choice wheel and the laundry, lunch, outing and music games.

## Status — December 19, 2026: AccessFlow member tools merged

**My tools** (`src/my-tools.js`, `src/ui-my-tools.js`) carries over AccessFlow's remaining self-advocacy
tools: Yes / No, What hurts (body, sensation, how much, with an emergency prompt), How I feel with
strength, I'm stuck, Change my plan (a request, never an automatic schedule change), Break plan with an
extendable timer, Choice wheel, Check in, About me and My goals. Pictures are Mulberry Symbols. Messages are
shown and read aloud only; About me, goals and wheel choices are saved in the browser under
`practiceworld.mytools.v1`.

AccessFlow's phrases, feelings, sensory requests, core words and social repair already live in the shared
communication tools. Its laundry, lunch, outing and music play worlds are covered by PracticeWorld's
laundry, kitchen, town and recreation games. With My day and My tools in place, AccessFlow's member
features are fully represented; AccessFlow can be retired once its README points here.
