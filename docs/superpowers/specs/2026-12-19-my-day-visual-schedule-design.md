# My day: AccessFlow visual schedule in PracticeWorld

Date: 2026-12-19. Status: approved in chat (owner answered the follow-up and asked to proceed).

## Intent
AccessFlow is being retired. Its core feature, which the owner wants carried over, is the visual
schedule: a big **Now** card, a **Next** preview, and every activity broken into small picture steps.
PracticeWorld's current My day is a pop-up list of games with no real-life activities and no steps.
This change makes My day a real daily-living visual schedule for people with IDD of any age.

## Goals
- Home screen opens with Now / Next and quick Help, Talk and Calm buttons.
- My day becomes a full page with three views: Schedule, First / Then and One at a time.
- Every activity has picture steps shown one at a time (Back, Next, I need help, Stop for now).
  Finishing the last step offers to mark the activity done. Done can be undone.
- Add activities from AccessFlow's templates, grouped and reworded for adults, or make your own
  with typed steps and chosen pictures.
- Activities with a matching PracticeWorld game offer "Practice this".
- The schedule, custom activities and today's done marks save in this browser only. Done marks
  clear on a new day. Start fresh clears everything. No accounts, no network.
- The three schedule profiles (Sun, Moon, Star) remain, because shared AAC boards follow them.

## Non-goals
- No staff records, logins or database. AccessFlow's record tools are retired, not ported.
- No drawn art yet: pictures are emoji, as in AccessFlow. The all-ages art step replaces them.
- No renaming of other "student" screens; that is part of the all-ages step.

## Anti-goals
- Completion is never inferred from opening a game or a step. Only Done marks done.
- No scores, timers or pressure. Later, Stop for now and leaving are always valid.

## Approaches
1. **Rebuild in PracticeWorld's classic-script shell (chosen).** Port templates and schedule
   rules into `src/day.js` (pure, node-tested) and rewrite `src/ui-day.js`. Same look and
   architecture as the rest of the app; no build step.
2. Embed AccessFlow's React build inside PracticeWorld. Keeps two codebases and two looks.
3. Make AccessFlow the shell and pull games into it. Reverses the chosen direction; large rewrite.

## Decisions (builder calls, stated to the owner)
- Home Now card replaces nothing; it sits above the existing Practice real situations banner.
- Help opens a "What help do I want?" card (show me, one step at a time, do it together, I need a
  break, something is wrong) shown large to hand to a support person, with read-aloud. Nothing saved.
- Talk opens the existing shared communication tools; Calm opens Quiet space.
- Staff practice keeps Documentation and Training; its Schedule tab is removed because the My day
  page now has "Change my day" (reorder, remove, add, profile).
- Changed tests: day.spec.js and the My day parts of pages.spec.js are rewritten for the page;
  day.test.js catalog assertions are updated. First/Then policy, grading and practice-record tests
  stay unchanged.
- Testing runs in GitHub Actions only; commits go straight to main per the owner.
