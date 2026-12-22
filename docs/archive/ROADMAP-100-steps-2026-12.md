# PracticeWorld roadmap: items 1–100 (finished)

**Archived December 22, 2026.** The current plan is [items 101–200](../ROADMAP.md).

**December 21, 2026.** Phases 1–10 are built, except photo and video sync in item 82. See [progress, verification and what is left](../PHASE_8_HANDOFF.md). Confirm current main and live status before editing.

Planned December 20, 2026. Every item has a build-ready plan in [roadmap/](../roadmap/), one file per phase. The finished 25-step plan is in [archive/ROADMAP-25-steps-2026-12.md](ROADMAP-25-steps-2026-12.md).

**Goal:** make PracticeWorld full-featured, fun and impressive to open, while keeping it respectful of adults, accessible and free to run.

**Who visits:** PracticeWorld is a portfolio project. The likely visitors are potential employers, who will spend a few minutes looking around. So the plan favors:
- a strong first impression
- a demo that shows every feature without any setup
- making the engineering visible (tests, accessibility, architecture)

## Owner decisions (December 20, 2026)

- Plan every item to a build-ready level before building.
- Privacy changes are fine (accounts, sync, visit counts, on-device AI), as long as **nothing costs money**.
- No app stores and no custom domain, because both cost money. Real photos and video are in, from free sources only.
- Staff rules for **every state** and DC: Maine, Vermont, New Jersey and Pennsylvania first, then the rest in regional waves.
- The player (IDD) side stays English. Staff screens are in four languages.
- AccessFlow stays live and untouched.
- Audience (added later the same day): this is a portfolio project, and the likely users are potential employers. Bandwidth limits are unlikely to matter. Items that needed a real user base were swapped for portfolio items:
  - 80: Translation review tool → Supervisor dashboard
  - 83: Supporter link with consent → Demo mode
  - 87: Guides and printable pack → "How it's built" mode
  - 88: Feedback and testing kit → Case study page
  - 93: sign pictures dropped, demo video added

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
- With a handful of visitors, the bandwidth limit is not a real risk. A fast first load still matters for first impressions, so heavy files load on demand (item 1).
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

### [Phase 1: Front door and first impression](../roadmap/phase-01-first-impression.md)
1. Fast first load · 2. New front door · 3. Town guide Gus · 4. 60-second tour · 5. Art refresh · 6. Scenes that feel alive · 7. Day, night and seasons · 8. Sound design · 9. Bigger cast · 10. Avatar studio 2.0

### [Phase 2: Play and fun](../roadmap/phase-02-play.md)
11. Sticker book and calm celebrations · 12. A town that grows · 13. Memory match and Find it · 14. Bus route puzzle · 15. Sort it · 16. Lemonade stand · 17. Story chapters · 18. Weekly town events · 19. Pets 2.0 · 20. Photo album

### [Phase 3: Getting started and making it yours](../roadmap/phase-03-personal.md)
21. Who's using this? · 22. Interests · 23. Reading level and choice count · 24. Try this today · 25. Goals 2.0 · 26. Several players on one device · 27. Supporter view · 28. Share a setup · 29. Simple mode · 30. My own photos

### [Phase 4: More town](../roadmap/phase-04-town.md)
31. Pharmacy · 32. Hair salon and barber · 33. Gym · 34. Post office · 35. Sit-down restaurant · 36. Movie theater · 37. Community center · 38. Apartment office · 39. ID office · 40. Urgent care

### [Phase 5: Talking and connecting](../roadmap/phase-05-talking.md)
41. Conversation simulator · 42. Phone calls · 43. Video calls · 44. Texting · 45. Social media · 46. Tone of voice · 47. Plans and group talk · 48. Self-advocacy cards · 49. AAC board 2.0 · 50. On-device AI chat partner

### [Phase 6: Living on my own](../roadmap/phase-06-living.md)
51. Cooking 2.0 · 52. Laundry start to finish · 53. Cleaning routines · 54. Groceries start to finish · 55. My medicine routine · 56. Personal care · 57. Home safety · 58. Time skills · 59. Money 2.0 · 60. Apartment life

### [Phase 7: Work and careers](../roadmap/phase-07-work.md)
61. Career explorer · 62. Resume builder · 63. Job applications · 64. Five more job tracks · 65. A full workday · 66. Talking with a boss · 67. Work and benefits basics · 68. Volunteering · 69. Job coach mode · 70. Video modeling

### [Phase 8: Staff side 2.0](../roadmap/phase-08-staff.md)
71. State rules at scale · 72. States wave A (ME, VT, NJ, PA) · 73. Course pack 3a · 74. Course pack 3b · 75. More practice shifts · 76. Supervisor links · 77. Refresher and course certificates · 78. Animated course scenes · 79. Glossary and spoken translations · 80. Supervisor dashboard

### [Phase 9: Accounts, demo and showing the work](../roadmap/phase-09-accounts-reach.md)
81. Optional accounts with guest sign-in · 82. Cloud sync · 83. Demo mode · 84. Private visit counts · 85. Free photo pack · 86. About page and deep links · 87. "How it's built" mode · 88. Case study page · 89. States wave B · 90. States wave C

### [Phase 10: Access for everyone, every state and quality](../roadmap/phase-10-access-quality.md)
91. Switch scanning 2.0 and eye-gaze · 92. Keyboard shortcuts and accessibility audit · 93. More recorded voices and a demo video · 94. High contrast and reading-friendly text · 95. Fully offline and fast on old devices · 96. States wave D · 97. States wave E · 98. States wave F · 99. Plain-language and screenshot checks · 100. Yearly rule re-check bot

## Suggested order

1. **Phase 1**, for the first impression.
2. **The portfolio items right after it:**
   - 83: Demo mode, so every screen has something to show
   - 86: About page and deep links
   - 88: Case study page
   - 87: "How it's built" mode
3. **Phase 2** for fun.
4. **Item 26 (several players) early in Phase 3**, because it changes how everything is saved.
5. **Phases 4 to 7** in any order.
6. **Phase 8 items 71 and 72** before the later state waves.
7. **Items 81, 82 and 84 together**, as one accounts project.
8. **Phase 10** runs alongside, with accessibility checks every round.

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
