# Visual overhaul, part 1: one look Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Give every screen one look from a small set of shared values, starting with the frame, the common parts, Home and story windows, then hand the other screens to ChatGPT in groups.

**Architecture:** A new last style file, `styles/12-one-look.css`, holds the shared values on `:root` and restyles the parts every screen uses. Because it loads last, it wins over earlier rules of the same strength; selectors name the common classes directly instead of using `!important`, so high contrast (which uses `!important`) still wins. Screens then move onto the values group by group, deleting their old colors as they go.

**Tech Stack:** Plain CSS, built into one `style.css` by `scripts/styles.js`; dark colors made by `scripts/dark-theme.js`; Node tests in `tests/`; checks only in GitHub Actions.

**Spec:** [docs/superpowers/specs/2026-12-28-visual-overhaul-design.md](../specs/2026-12-28-visual-overhaul-design.md)

## Global Constraints

- No local test, browser test or build runs. Tests run in GitHub Actions; read the result once per push (CLAUDE.md).
- Text at least 4.5:1, body text close to 7:1, edges of controls at least 3:1 (spec rule 6).
- Buttons at least 48 by 48 pixels, at least 8 pixels apart (spec rule 4).
- Atkinson Hyperlegible for all text; at least 18 pixels on a phone; line height 1.5; paragraphs at most about 60 letters wide (spec rule 5).
- One filled teal button per group; others light (spec rule 2). Chosen and done show a check or thick edge and a word, not only color (spec rule 3).
- The tools at the top, the menu at the bottom and four pictures a page do not move (spec, Not in this work).
- No `!important` in `12-one-look.css`, so High contrast keeps winning. No `fill` or `stroke` there, so pictures keep their colors.
- Every theme keeps working: Standard, Match my device, Calm, Dark, High contrast; and Bigger buttons, Reading-friendly font, Reduce motion, Fewer pictures, roomy and wider letters or lines.
- Run Prettier only on changed scripts; CSS is not Prettier-checked. After adding a file run `node scripts/module-map.js` and `node scripts/module-reference.js` only if it is a script (a CSS file needs neither).

## Shared values (exact)

| Name | Value | Used for |
|---|---|---|
| `--look-ink` | `#13284a` | Words, the top bar |
| `--look-paper` | `#f7f5f0` | The page |
| `--look-surface` | `#ffffff` | Cards, windows, light buttons |
| `--look-calm` | `#44546a` | Second-level words (notes) |
| `--look-line` | `#76849a` | Edges of buttons and boxes |
| `--look-main` | `#0a6a5f` | The main button, links |
| `--look-main-hover` | `#07544b` | Main button on hover |
| `--look-main-soft` | `#e2f1ed` | Chosen, pressed, current |
| `--look-warm` | `#f2a48c` | Highlights (Now, new) with ink words |
| `--look-warm-soft` | `#fdebe4` | Soft highlight behind ink words |
| `--look-focus` | `#9c4a00` | Focus ring, 4px, 3px outside |
| `--look-radius` | `14px` | Every card, button, window |
| `--look-shadow` | `0 1px 2px #13284a14, 0 4px 14px #13284a12` | Cards and windows only |
| `--look-gap` | `12px` | Space between things |
| Text sizes | `--look-text-s 1rem`, `--look-text-m 1.125rem`, `--look-text-l 1.375rem`, `--look-text-xl 1.75rem`, `--look-text-xxl 2.25rem` | Notes, body and buttons, card titles, page titles, Home question |

## Review Focus

1. **High contrast and Calm themes.** A user who chose them must see their theme, not the new colors. Test: `12-one-look.css` has no `!important` and every rule for the main button also appears under `html.theme-calm` in the earlier files (checked live).
2. **Switch scanning.** The `.scan-row` and `.scan-now` outlines must stay visible over the new focus ring and filled buttons. Test: the new file never sets `outline` on `.scan-row` or `.scan-now`, and the existing color-blind scan test still passes.
3. **Disabled buttons.** Today they fade to 60%, below 4.5:1. They should stay readable and show they can't be pressed. Test: no `opacity` below 1 on `button:disabled` in the new file; disabled uses `--look-calm` words and a dashed edge.
4. **Larger text and wider letters.** Buttons must grow, not cut words. Test: the new file sets no fixed `height` or `width` on buttons, only `min-height`.
5. **Pictures.** Drawings keep their colors in every theme. Test: no `fill`/`stroke` in the new file; `scripts/dark-theme.js` output keeps the same picture classes in `KEEP`.

---

### Task 1: The shared values, the font and the page

**Files:**
- Create: `styles/12-one-look.css`
- Modify: `index.html` (add `<link rel="stylesheet" href="styles/12-one-look.css">` after `11-pages.css`)
- Create: `tests/one-look.test.js`
- Modify: `docs/STYLE_GUIDE.md` (a row for `12-one-look.css`, "twelve files")

**Interfaces:**
- Produces: the custom properties in the table above, on `:root`; later tasks and every screen use only these names.

- [ ] **Step 1: Write `tests/one-look.test.js`**

Opening comment line, then tests that read `styles/12-one-look.css` and the joined CSS (`require("../scripts/styles.js").read(root)`):
- `"every shared value is defined once"`: each name in the table appears exactly once as `name:` in the new file.
- `"words, edges and the focus ring pass contrast on every surface"`: using the WCAG ratio from `tests/contrast.test.js`: ink and calm ≥ 4.5 (ink ≥ 7) on paper, surface, main-soft, warm-soft; ink ≥ 4.5 on warm; surface ≥ 4.5 on main and main-hover; main ≥ 4.5 on paper and surface; line ≥ 3 on paper and surface; focus ≥ 3 on paper, surface and main-soft.
- `"the new look leaves the themes and pictures alone"`: the file has no `!important`, no `fill:` and no `stroke:`; no `opacity:` below 1 inside a `button:disabled` rule.
- `"nothing moves by itself"`: the file has no `animation` and no `transition` (spec rule 9).
- `"buttons grow with their words"`: no `height:` or `width:` (only `min-height`/`min-width`) in any rule whose selector includes `button`; the base button rule has `min-height:48px`.

- [ ] **Step 2: Write the file `styles/12-one-look.css`**

Opening comment saying what it is for and that it loads last. Then:
- `:root` with every value in the table.
- `body`: `background: var(--look-paper)`, `color: var(--look-ink)`, `font-family: "Atkinson Hyperlegible", system-ui, sans-serif`, `font-size: var(--look-text-m)`, `line-height: 1.5`.
- `button, input, select, textarea`: `font-family: inherit`.
- `p, li, dd` inside `.panel`, `dialog` and `.vs-note`: `max-width: 60ch` (paragraphs only, never buttons).
- Move the two `@font-face` rules unchanged into this file from `06-comfort.css` (delete them there), so the font loads for everyone. `body.easy-font` stays as it is.

- [ ] **Step 3: Link the file in `index.html` and update `docs/STYLE_GUIDE.md`**

`tests/maintenance-structure.test.js` checks the page lists `styles.files(root)` in order, so the link goes last.

- [ ] **Step 4: Commit**

```bash
git add styles/12-one-look.css styles/06-comfort.css index.html tests/one-look.test.js docs/STYLE_GUIDE.md
git commit -m "One look, step 1: the shared values, one readable font and a warm page"
```

### Task 2: The frame

**Files:**
- Modify: `styles/11-pages.css` (the frame's own rules: header, `.header-tools`, `.main-menu`, Back, page title)
- Test: `tests/one-look.test.js`

**Interfaces:**
- Consumes: Task 1's values.

- [ ] **Step 1: Add the test `"the frame uses the shared values"`**: in `11-pages.css`, the `body:not(.high-contrast-play)>header` background is `var(--look-ink)`, the `.main-menu` background is `var(--look-surface)`, and the current menu item (`[aria-current="page"]`) uses `var(--look-main)` with a visible word underline or thick top edge, not color alone.

- [ ] **Step 2: Restyle the frame in place**

Replace the frame's hard-coded colors with the values. Keep every size and position. Top tools: light words on ink, edges `#ffffff40`, the on state a filled `--look-main-soft` with ink words. Menu: surface, a 1px `--look-line` top edge, the current item a filled `--look-main` pill with white words and its word underlined. Back: a light button with an arrow and the word.

- [ ] **Step 3: Commit** `"One look, step 2: the frame"`

### Task 3: Buttons, cards, windows and tabs

**Files:**
- Modify: `styles/12-one-look.css`
- Test: `tests/one-look.test.js`

**Interfaces:**
- Produces: four button roles every screen uses. Main: `.vs-primary, .primary, button[aria-current="step"]`. Other: `button` and `.lesson-answer, .lesson-entry, .day-actions button`. Close: `.close-x` and the window X. Chosen: `[aria-pressed="true"], [aria-selected="true"]`. Cards: `.panel, .big-card, .vs-card`. Windows: `dialog.pw-workspace, dialog.lessons`.

- [ ] **Step 1: Add tests**: `"one main button look"` (the main selector list sets background `var(--look-main)` and color `var(--look-surface)` once); `"chosen shows more than color"` (the chosen rule sets a `border-width` of at least 3px and a `::after` check mark `"✓"`); `"cards are not boxes in boxes"` (a card inside a card loses its edge and shadow: a rule for `:is(.panel,.big-card,.vs-card) :is(.panel,.big-card,.vs-card)` with `border:0` and `box-shadow:none`).

- [ ] **Step 2: Write the rules**

At the strength the earlier files use (for example `.vs-page button.vs-primary`, `dialog.pw-workspace button.vs-primary`), so this file wins by coming last:
- Other buttons: surface, 2px `--look-line` edge, ink words, `--look-radius`, `min-height:48px`, centered words; hover `--look-main-soft`.
- Main: filled `--look-main`, white words, no edge change; hover `--look-main-hover`.
- Chosen: `--look-main-soft`, 3px `--look-main` edge, a `✓` before the words.
- Disabled: surface, dashed `--look-line` edge, `--look-calm` words, `opacity:1`.
- Focus: `outline:4px solid var(--look-focus); outline-offset:3px` on every focusable.
- Cards and windows: surface, 1px `--look-line` at 40%, `--look-radius`, `--look-shadow`; nested cards flat.
- Tabs (`pageChoices`): the bar loses its tinted box; the chosen tab uses the chosen look.
- Notes (`.vs-note`): `--look-calm`, `--look-text-s`.

- [ ] **Step 3: Commit** `"One look, step 3: buttons, cards, windows and tabs"`

### Task 4: Home

**Files:**
- Modify: `styles/12-one-look.css` (Home rules); `src/ui-pages.js` only if the welcome picture needs a wrapper for the words over it

**Interfaces:**
- Consumes: Task 3's card and button looks.

- [ ] **Step 1: Restyle Home**: the welcome picture full width with the question in `--look-text-xxl` on an ink band at its foot (already the structure; restyle only); the Now card on `--look-warm-soft` with a `--look-warm` "Now" label and ink words; the four pictures as cards with the picture edge to edge and the name on a surface bar in `--look-text-l`; See more and For staff as other buttons.
- [ ] **Step 2: Commit** `"One look, step 4: Home"`

### Task 5: Story windows and picture trips

**Files:**
- Modify: `styles/12-one-look.css`

- [ ] **Step 1: Restyle**: in `storySpread` and `playSpread`, the picture edge to edge with `--look-radius` and no frame; the situation box (the tinted bar beside "First day") as `--look-main-soft` with a 4px `--look-main` left edge; choices (`.lesson-answer` in `.lesson-choices`) as full-width other buttons in `--look-text-m`, left-aligned words when they are sentences; Read aloud and Stop reading as a pair of smaller other buttons above the choices.
- [ ] **Step 2: Commit** `"One look, step 5: story windows and picture trips"`

### Task 6: Push, check once, look live, fix

- [ ] **Step 1:** Pull, check that nothing conflicts, push.
- [ ] **Step 2:** Read the PracticeWorld checks once when they finish. Fix any failure before anything else.
- [ ] **Step 3:** On the live site, at 390 and 1280 pixels wide: Home, Town · Explore, a picture trip (A day at the pool), My day, a story (My first day at work), Play, the academy. In Standard, Dark and High contrast; once with Bigger buttons and Larger text. Note anything that breaks a spec rule.
- [ ] **Step 4:** Fix what was found in one commit, push, read the checks once.
- [ ] **Step 5:** Run Screenshots with "Save the new pictures", and the Tour video.

### Task 7: Hand the other screens to ChatGPT

**Files:**
- Modify: `docs/TOGETHER.md`, `docs/PHASE_8_HANDOFF.md`, `docs/STYLE_GUIDE.md`

- [ ] **Step 1:** In TOGETHER, under Right now, list the groups, each with its style files, for ChatGPT to take one at a time: (1) My day and My tools, `04`; (2) games and hobbies, `05`, `07`; (3) practice, lessons and stories, `05`, `09`; (4) living, money, health, rights, `09`; (5) staff academy and supporters, `04`, `09`; (6) town and rooms, `02`; (7) Settings, account, backup, offline, `06`; (8) Talk, `09`, after ChatGPT's page 31. Each group: hard-coded colors become shared values, a box inside a box goes flat, each button gets one of the four roles, and Claude looks at it live before the next.
- [ ] **Step 2:** In the handoff and style guide: the shared values and the four button roles, and "use a shared value, never a new color".
- [ ] **Step 3:** Commit and push with the fixes from Task 6, or alone.

### Later, in its own plan: the drawings

The light pass on the drawings (softer shadows, nicer skies and floors) comes after the screens, once the new colors are seen live beside the pictures.
