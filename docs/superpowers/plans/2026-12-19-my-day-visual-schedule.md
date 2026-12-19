# My day visual schedule Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace PracticeWorld's pop-up My day with AccessFlow's visual schedule: Now/Next, a full My day page, one-step-at-a-time picture steps, an activity library and make-your-own, saved in this browser.

**Architecture:** `src/day.js` stays the pure, node-tested domain (library, schedule rules, persistence). `src/ui-day.js` owns rendering (home Now card, My day page, steps, edit tools, help card). `src/app.js` gains a `my-day` mode and a top-level `launchPractice(id)`.

**Tech Stack:** Classic deferred browser scripts, `node:test`, Playwright (GitHub Actions only).

**Spec:** `docs/superpowers/specs/2026-12-19-my-day-visual-schedule-design.md`

## Global Constraints
- Owner rule: commit straight to `main`, push, then verify in GitHub Actions. No local test runs; `node --check` on changed files only.
- No network, accounts or analytics. Storage key `practiceworld.myday.v2.<profile>`; profiles Sun, Moon, Star.
- Completion only via Done (or the explicit "Mark done" after the last step). Never inferred.
- Style rule: no new numbered stylesheet section (structure test pins 32); add rules to section 32.
- Keep `dayWorkspace.open`, `dayWorkspace.showStaff`, `dayWorkspace.profile` (used by lessons, AAC, Quiet space).

## Review Focus
- Saved data from an older day: done marks must clear; order and custom activities must stay.
- Corrupt or hand-edited storage: unknown ids dropped, bad custom activities dropped, never a crash.
- Removing every activity: Now card and page show an empty state with "Change my day".
- Removing the activity whose steps are open: steps view returns to the page without error.
- Browser storage unavailable (private mode): page works, status says changes will not be kept.

---

### Task 1: Schedule domain (`src/day.js`)

**Files:** Modify `src/day.js`; Test `tests/day.test.js`

**Interfaces — Produces (on `dayKit` and `module.exports`):**
- `groups: [id,label][]`, `library: Activity[]` where `Activity={id,label,emoji,group,summary,steps:{label,emoji}[],practice?}`
- `pictures: [emoji,name][]`, `starterIds: string[]`, `practiceTargets: string[]`
- `initial(): Row[]` with `Row={id,label,emoji,steps,completed:false}`
- `find(id, custom=[]): Activity|undefined`
- `includeActivity(rows, removed, id, include, custom=[]) -> {rows,removed}`
- `change`, `getFirstThenActivities`, `moveActivity` (unchanged semantics)
- `makeCustom(label, emoji, steps, custom) -> Activity` (id `custom-N`, throws on empty label, 0 or >8 steps, label >40 chars, unknown picture)
- `stepAt(row, index) -> {index,total,step,first,last}` (index clamped)
- `dateKey(date) -> "YYYY-MM-DD"` (local)
- `savePlan(day, date) -> string`, `restorePlan(raw, date) -> {rows,removed:[],view,custom}`
- Unchanged: `catalog`, `games`, `choices`, `sampleModule`, `grade`, `sources`, `examples`, `record`

- [ ] Step 1: Update tests. Keep the First/Then exhaustive, grading, record and lesson/role-practice tests unchanged. Rewrite id-based tests for starter ids. Add: library integrity (unique ids, 3–8 steps, known group, practice link in `practiceTargets`, starter ids exist); `makeCustom` rejects bad input and assigns `custom-1`, `custom-2`; `stepAt` clamps; save/restore keeps order, view and same-day done, clears done on a new date, drops unknown ids and bad custom entries, returns starter day for invalid JSON.
- [ ] Step 2: Implement in `src/day.js`. Port AccessFlow's 10 templates (reworded for adults) plus new adult activities to ~40, grouped: morning, home, food, work, community, health, evening.
- [ ] Step 3: `node --check src/day.js tests/day.test.js`; commit to main.

### Task 2: My day UI and shell wiring

**Files:** Modify `src/ui-day.js`, `src/app.js`, `style.css`

**Interfaces — Consumes:** Task 1 API. **Produces:** `dayWorkspace.nowCard()`, `dayWorkspace.openMyDay()`, global `renderMyDay()`, top-level `launchPractice(id)` in app.js.

- [ ] Step 1: `ui-day.js`: per-profile state `{rows,removed,view,custom,editing,steps:{id,index}|null}`, auto-persist after each change; `nowCard()` (Now picture, label, Show steps, Done; Next strip; Help, Talk, Calm); `renderMyDay()` page with view switcher (Schedule / First / Then / One at a time), activity cards (Show steps, Done/Undo, Later, Practice this), "Change my day" edit mode (profile, Move up/down, Remove, library by group with Add, Make my own form, Start fresh); steps view (big picture, "Step n of m", Back, Next step, I need help, Read aloud, Stop for now, Mark done after last step); help card dialog.
- [ ] Step 2: `app.js`: add `my-day` to `render()` dispatch; move launch logic to top-level `launchPractice(id)` supporting existing ids plus `daily:<id>` and `kitchen:<id>`; My day tile calls `dayWorkspace.openMyDay()`; insert `dayWorkspace.nowCard()` above the practice banner on Home.
- [ ] Step 3: Remove the Schedule tab from Staff practice. Add `.vs-*` rules to stylesheet section 32 (large pictures, 48px controls, wrap at 320px, high-contrast and Fewer pictures respected).
- [ ] Step 4: `node --check` changed files; commit to main.

### Task 3: Browser tests and docs

**Files:** Modify `browser-tests/day.spec.js`, `browser-tests/pages.spec.js`, `docs/CONVERGENCE.md`, `docs/HISTORY.md`, `README.md`

- [ ] Step 1: Rewrite day.spec.js: Now card shows first starter activity; steps view walks to the last step and Mark done advances Now; Later moves an activity; Undo restores; Change my day adds a library activity and a custom one, both survive reload; done marks survive reload the same day; Practice this opens laundry; Help card shows choices; no horizontal overflow at 320px.
- [ ] Step 2: pages.spec.js: drop My day from the dialog-dismiss list and the staff Schedule tab; the reorder test moves to the page; the layout audit opens My day as a page.
- [ ] Step 3: Docs: CONVERGENCE status (schedule merged; AccessFlow record tools retired), README "What can I do", HISTORY line.
- [ ] Step 4: Commit and push to main; read the GitHub Actions run; fix until green.
