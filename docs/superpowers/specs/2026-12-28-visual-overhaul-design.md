# Visual overhaul: one look for the whole app

*Agreed with Sean on December 28, 2026. Claude and ChatGPT do it together. Claude looks at every step on the live site, because ChatGPT can't see it.*

## Why

Sean wants PracticeWorld to look better everywhere, not one screen at a time. The people most likely to open it are employers looking at his portfolio, so it should read as one polished, grown-up product, and still be fun. He has said before that it looked built only for children.

## What is wrong today

- The look grew one screen at a time: about 300 KB of style rules in eleven files, around 750 different colors, almost no shared values, and two fonts competing for the body text (`03-picture-theme.css` sets a rounded font, a later rule sets the system font).
- Boxes sit inside boxes. Town · Explore is three cards deep.
- Every button has the same heavy outline, so the next step doesn't stand out.

## Goals

- One small set of shared values (colors, text sizes, corners, shadows, spacing) that every screen uses.
- One color set: deep navy text on a warm off-white page, one teal for the main action on each screen, warm coral for highlights, calm grays for the rest. Main buttons filled, the others light.
- One font, Atkinson Hyperlegible (already in `src/fonts/`), in four or five sizes.
- One corner size and one soft shadow, more space between things, no card inside a card.
- Home: the welcome picture full width with the question over it; the four pictures as clean cards with the name on a bar.
- Story windows: the picture edge to edge, then big choice cards.
- Drawings: a light pass only, so they match (softer shadows, nicer skies and floors).

## Not in this work

- New drawings of people or places. That would take weeks and could break the checks on all 35 picture trips.
- Moving anything: the tools at the top, the menu at the bottom and four pictures a page stay where they are ([why](../../UX-EVALUATION-2026-12-23.md)).
- New activities, pages or tiles (Sean's decision of December 27).

## It fails even if it looks new when

- Text falls below 4.5:1 contrast anywhere, or a button gets smaller than its touch size.
- Dark, high contrast, larger text, wider letters, fewer pictures, quiet or reduced motion stop working.
- It looks childish again: bright rainbow tiles, toy shapes, bouncing.
- A screen needs a rule of its own to undo the shared look.

## Approaches

1. **The screens and buttons first (chosen).** Shared values, then the frame, Home and the common parts (buttons, cards, tabs, windows), then each group of screens. About a day between us, and it shows on every screen.
2. **The drawings first.** New people and places. Weeks of work, and the drawing checks on every trip would need redoing. Left for later.
3. **Both at once.** Too big to check live as it goes, and ChatGPT and Claude would collide in the same files.

## How we split it

- Claude writes the shared values and restyles the frame, Home and the common parts, then checks them live on a phone and a laptop.
- ChatGPT then moves the other screens onto the shared values, one group at a time, from a list in [TOGETHER](../../TOGETHER.md). Claude looks at each group live and writes back what to fix.
- Whoever touches a style file lists it in TOGETHER first.

## Left to the builder

The exact shades (as long as they pass 4.5:1 for text and 3:1 for edges), the five text sizes, the corner size and the shadow. The dark theme is made from the light colors by `scripts/dark-theme.js`, so each new color gets a dark twin. Check that it reads well.

## Checks

- The access checks test contrast on every screen. They must pass.
- The screen pictures will differ on purpose. After the look lands, run Screenshots with "Save the new pictures", and the Tour video if the tour looks out of date.
- Claude looks at Home, a picture trip, My day, a story, Play and the academy on the live site at 390 and 1280 pixels wide, in the standard, dark and high contrast looks.
