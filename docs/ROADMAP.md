# PracticeWorld roadmap: the next 100 upgrades

Planned December 20, 2026. Every item has a build-ready plan in [roadmap/](roadmap/), one file per phase. The finished 25-step plan is in [archive/ROADMAP-25-steps-2026-12.md](archive/ROADMAP-25-steps-2026-12.md).

**Goal:** make PracticeWorld full-featured and fun enough that people want to open it, while keeping it respectful of adults, accessible and free to run.

## Owner decisions (December 20, 2026)

- Plan every item to a build-ready level before building.
- Privacy changes are fine (accounts, sync, visit counts, on-device AI), as long as **nothing costs money**.
- No app stores and no custom domain, because both cost money. Real photos and video are in, from free sources only.
- Staff rules for **every state** and DC: Maine, Vermont, New Jersey and Pennsylvania first, then the rest in regional waves.
- The player (IDD) side stays English. Staff screens are in four languages.
- AccessFlow stays live and untouched.

## Free-only limits every item must respect

| Service | Free allowance | What happens at the limit |
|---|---|---|
| Render static site | 5 GB outbound bandwidth and 500 build minutes a month, shared across the workspace | With no payment method, free services are suspended for the rest of the month (no bill) |
| Supabase Free | 2 active projects (the two AccessFlow projects are paused and don't count), 500 MB database, 1 GB files, 5 GB egress, 50,000 monthly active users | Projects pause after 1 week with no activity |
| GitHub Actions | Free for this public repo | None for normal use |
| jsDelivr CDN | Serves files from public GitHub repos for free | None for normal use |
| Hugging Face | Hosts open model files for free | None for normal use |

Rules that follow from these:

- Keep no payment method on Render or Supabase, so a limit pauses things instead of billing.
- The first visit should transfer at most 1.5 MB. Everything heavy (voice clips, translations, photos, AI models) loads on demand from jsDelivr or Hugging Face, not from Render.
- Group small fixes into fewer pushes when possible, because each push uses Render build minutes.

## Rules that stay in place

- Fun never depends on being "right". Stickers and rewards are for trying, exploring and finishing. There are no streaks to lose, no countdowns and no leaderboards.
- Everything is fictional. Real photos and videos come only from the person's own device or from public-domain sources, and stay on the device unless the person turns on sync.
- Pictures first and plain words, with a grown-up, friendly look.
- Every new screen works with a keyboard, a screen reader, switch scanning, reduce motion and Quiet space.
- Every item ships with unit tests and browser tests run in GitHub Actions, then a live check on Render.

## How each item is described

Each item in the phase files lists:
- **See:** what people see
- **How:** how it works
- **Files:** what changes
- **Tests:** how it's tested in GitHub Actions
- **Size:** S = small, M = about one working session, L = several sessions
- **Needs:** items it depends on
- **Watch:** risks, when there are any

## The 100

### [Phase 1: Front door and first impression](roadmap/phase-01-first-impression.md)
1. Bandwidth diet and free CDN · 2. New front door · 3. Town guide Gus · 4. 60-second tour · 5. Art refresh · 6. Scenes that feel alive · 7. Day, night and seasons · 8. Sound design · 9. Bigger cast · 10. Avatar studio 2.0

### [Phase 2: Play and fun](roadmap/phase-02-play.md)
11. Sticker book and calm celebrations · 12. A town that grows · 13. Memory match and Find it · 14. Bus route puzzle · 15. Sort it · 16. Lemonade stand · 17. Story chapters · 18. Weekly town events · 19. Pets 2.0 · 20. Photo album

### [Phase 3: Getting started and making it yours](roadmap/phase-03-personal.md)
21. Who's using this? · 22. Interests · 23. Reading level and choice count · 24. Try this today · 25. Goals 2.0 · 26. Several players on one device · 27. Supporter view · 28. Share a setup · 29. Simple mode · 30. My own photos

### [Phase 4: More town](roadmap/phase-04-town.md)
31. Pharmacy · 32. Hair salon and barber · 33. Gym · 34. Post office · 35. Sit-down restaurant · 36. Movie theater · 37. Community center · 38. Apartment office · 39. ID office · 40. Urgent care

### [Phase 5: Talking and connecting](roadmap/phase-05-talking.md)
41. Conversation simulator · 42. Phone calls · 43. Video calls · 44. Texting · 45. Social media · 46. Tone of voice · 47. Plans and group talk · 48. Self-advocacy cards · 49. AAC board 2.0 · 50. On-device AI chat partner

### [Phase 6: Living on my own](roadmap/phase-06-living.md)
51. Cooking 2.0 · 52. Laundry start to finish · 53. Cleaning routines · 54. Groceries start to finish · 55. My medicine routine · 56. Personal care · 57. Home safety · 58. Time skills · 59. Money 2.0 · 60. Apartment life

### [Phase 7: Work and careers](roadmap/phase-07-work.md)
61. Career explorer · 62. Resume builder · 63. Job applications · 64. Five more job tracks · 65. A full workday · 66. Talking with a boss · 67. Work and benefits basics · 68. Volunteering · 69. Job coach mode · 70. Video modeling

### [Phase 8: Staff side 2.0](roadmap/phase-08-staff.md)
71. State rules at scale · 72. States wave A (ME, VT, NJ, PA) · 73. Course pack 3a · 74. Course pack 3b · 75. More practice shifts · 76. Supervisor links · 77. Refresher and course certificates · 78. Animated course scenes · 79. Glossary and spoken translations · 80. Translation review tool

### [Phase 9: Accounts, real photos and reach](roadmap/phase-09-accounts-reach.md)
81. Optional accounts · 82. Cloud sync · 83. Supporter link with consent · 84. Private visit counts · 85. Free photo pack · 86. About page and deep links · 87. Guides and printable pack · 88. Feedback and self-advocate testing kit · 89. States wave B · 90. States wave C

### [Phase 10: Access for everyone, every state and quality](roadmap/phase-10-access-quality.md)
91. Switch scanning 2.0 and eye-gaze · 92. Keyboard shortcuts and accessibility audit · 93. More recorded voices and sign pictures · 94. High contrast and reading-friendly text · 95. Fully offline and fast on old devices · 96. States wave D · 97. States wave E · 98. States wave F · 99. Plain-language and screenshot checks · 100. Yearly rule re-check bot

## Suggested order

1. **Item 1 first.** It keeps the site inside the free bandwidth so it doesn't get suspended.
2. **Phases 1 and 2** next, for first impression and fun.
3. **Item 26 (several players) early in Phase 3**, because it changes how everything is saved.
4. **Phases 4 to 7** in any order.
5. **Phase 8 items 71 and 72** before the later state waves.
6. **Items 81 to 84 together**, as one accounts project.
7. **Phases 9 and 10** run alongside, with accessibility checks every round.

## State waves

| Wave | Item | States |
|---|---|---|
| Done | — | MA, RI, CT, NH, NY |
| A | 72 | ME, VT, NJ, PA |
| B | 89 | DE, MD, DC, VA, WV, NC, SC, GA, FL |
| C | 90 | AL, MS, TN, KY, AR, LA, TX, OK |
| D | 96 | OH, MI, IN, IL, WI, MN, IA, MO |
| E | 97 | ND, SD, NE, KS, MT, WY, CO, UT, ID |
| F | 98 | NM, AZ, NV, CA, OR, WA, AK, HI |
