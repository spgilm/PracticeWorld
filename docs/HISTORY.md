# Development history

The full earlier history and checkpoint logs are preserved verbatim in [archive/pre-maintenance/HISTORY.md](archive/pre-maintenance/HISTORY.md) and [archive/pre-maintenance/CHECKPOINT.md](archive/pre-maintenance/CHECKPOINT.md).

## Subsequent evolution
- From the 1,188-test audio baseline, PracticeWorld expanded with role-stable adventures, town activities, personal apartment, garden, bowling, creative studio, fictional pets, community events and collections.
- Recreation added transport, golf, fishing, original note composition, fictional photography, wardrobe and a gallery.
- Downtown introduced direct interior entrances and optional movement animation, six furnishing zones, café seating and voluntary shared music.
- Learner feedback prompted a simplified start, consistent speaker roles and contextual dialogue branches rather than generic questions.
- AccessFlow-inspired cartoon visual styling added an illustrated dashboard, portrait, AAC tiles and site-wide theme.
- Avatar customization introduced eight appearance categories and optional local persistence.
- Hands-on snack creation, plant interactions and bowling illustrations led to connected shopping, cupboard, picnic and pet play.
- December 14 maintenance: current documentation separated from archival material, with explicit module ownership and release evidence. See [CHECKPOINT](CHECKPOINT.md) for precise verified state.

This narrative is a summary, not a replacement for exact CI logs. No actual participant usability validation is claimed.

- Maintenance pass 2: extracted four renderer modules, consolidated authored-audio and redraw-focus helpers, numbered stylesheet sections without altering CSS rules, expanded function contracts and added script-order, ownership and synthetic browser profiling checks. See the current checkpoint for exact evidence.

- Maintenance pass 3: extracted legacy DSP/Communication Lab and session lifecycle; expanded market and activity contracts, mapped CSS components, and added repeated interaction/retained-heap profiling and lifecycle checks.

- December 19: AccessFlow's visual schedule merged as My day (Now/Next home card, full page, one-step-at-a-time picture steps, 45-activity adult library and make-your-own, saved in the browser). Staff practice's schedule tab moved to My day's Change my day.
- December 19: All-ages pass. Student wording replaced across the app; My day uses Mulberry adult AAC symbols (CC BY-SA 4.0); the cast spans ages with glasses, white hair, a cane and a communication device; avatars gain an Age look; place cards and practice thumbnails show people.
- December 19: Work and community practice: 20 branching scenarios in five groups with people in every scene, a repair route and a supported route in each, and My day "Practice this" links for shifts, folding, banking, the doctor and the pharmacy.
- December 19: Staff academy with ten courses (Learn, Practice, Check) and a Massachusetts rules layer verified against mass.gov and cppdmass.gov on December 19, 2026, including the June 12, 2026 rename of DPPC to CPPD. Completed course ids are kept in the browser only.
- December 19: My tools merged from AccessFlow (yes/no, what hurts, how I feel, I'm stuck, change my plan, break plan, choice wheel, check in, About me, goals), opened from the Now card and My day.
- December 20: Wheelchair users: a seated pose with a front-view chair, a new cast member (Lee) in work, clinic and job scenes, and a Mobility choice in the avatar studio. New bank and clinic backdrops; compact welcome banner on phones.
- December 20: Close-ups and portraits keep seated wheelchair users in frame; practice scenes keep the art's 2:1 shape and anchor to the floor so feet and wheels show.
- December 20: Town and game art: grocery aisle, checkout lane, stockroom, garden and laundromat scenes; town map cards and the café, supermarket, cupboard, picnic and garden games show people; sandwich, fruit bowl and cereal tiles have their own pictures. Six new work and community stories (a new Around town group) and two staff academy courses (wheelchair and mobility-aid support; safe mealtimes, sources checked December 20, 2026).
- December 20: Town · Explore redesigned into sections: where you are (Talk next to the scene), walking around (status row, direction pad, In this room list), things to do here, Go somewhere (nearby places first; farther ones say which stop leads there) and My things. All control names kept for keyboard, switch and screen reader routes.
- December 20: The 25-step upgrade. Phase 1: smaller game-view mini-map, backup and restore to a file, printing (My day, steps, About me), offline install. Phase 2: five job tracks with routines, rights at work, getting along at work, Interview studio and Money practice. Phase 3: travel training with a bus map, emergencies, health self-advocacy, friends and dating, online safety and My meeting. Phase 4: feeling faces and How do they feel?, Spanish, Portuguese and Haitian Creole for main screens (needs native-speaker review), voice and word highlighting, calm and dark themes, supporter setup lock. Phase 5: Rhode Island, Connecticut, New Hampshire and New York rules (checked December 20, 2026), seven new staff courses, the Note coach, the Practice shift and a printable practice record, plus a CI check for rule dates older than 12 months. AccessFlow is left as it is, by the owner's choice.
- December 20: Languages moved to the staff side by the owner's choice. The player side is English only again. The Staff academy (all 19 courses, state rules, Note coach, Practice shift and practice record) can be switched to Spanish, Portuguese or Haitian Creole from a Language menu inside it; the Note coach catches judgment words in each language. CI checks that every staff string has all three translations and that phone numbers, legal citations, times and placeholders match the English exactly. Translations need native-speaker review.
- December 20: Planned the next 100 upgrades in build-ready detail (docs/ROADMAP.md and docs/roadmap/). Owner decisions: free services only, privacy changes allowed, real photos and video from free sources, staff rules for every state and DC. Found that Render's free static plan now includes 5 GB of bandwidth a month, so step 1 moves voice clips and translations to on-demand loading from jsDelivr.
- December 20: Re-aimed the 100-step plan at its real audience. PracticeWorld is a portfolio project, so the likely visitors are potential employers. Bandwidth is no longer a worry, and five items that needed a real user base became portfolio items: demo mode, a "How it's built" mode, a case study page, a supervisor dashboard and a demo video.

- December 21, 2026. Completed the Phase 8 implementation through the local supervisor dashboard. See the [handoff](PHASE_8_HANDOFF.md) for commit links, QA evidence, remaining deployment gaps and Phase 9 priorities.

- December 22, 2026. Planned items 101–200 in build-ready detail ([roadmap](ROADMAP.md)). The finished items 1–100 moved to the [archive](archive/ROADMAP-100-steps-2026-12.md).

- December 22, 2026. Built items 101–106 and 111–181 of the second hundred: stories that remember, a story maker, a practice phone, health and rights tools, a street to walk, an apartment, five more jobs, a work week, a job site, a paint studio, puzzles, games for two, cooking on screen, a garden, comics and pet school. See the [handoff](PHASE_8_HANDOFF.md).

- December 22, 2026. Version 2: finished the second hundred apart from four items that are partly built or waiting. Added learning paths, 12 staff courses, hard conversations, a supporter corner, a switch keyboard, screen reader checks, photo copies for people who turn them on, feature pages, clips and a What's new page. Laid out all source files, split the styles and added lint and type checks. See the [changelog](../CHANGELOG.md).
