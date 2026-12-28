# Phase 1: Front door and first impression (items 1–10)

*File names are as this plan had them. Where the code lives now is noted beside a name, and [the module reference](../MODULE_REFERENCE.md) lists every file as it is.*

Back to the [finished roadmap](../archive/ROADMAP-100-steps-2026-12.md).

Shared conventions for every phase:
- Pure logic goes in `src/<name>.js`, exported with `module.exports` and `globalThis`. Screens go in `src/ui-<name>.js`.
- Unit tests go in `tests/<name>.test.js` (node:test). Browser tests go in `browser-tests/<name>.spec.js` (Playwright, Chromium and WebKit).
- New scripts are added to `index.html` in dependency order; `tests/maintenance-structure.test.js` checks that order.
- Saved data uses keys like `practiceworld.<name>.v1`, written through `try/catch`, and is included in the backup file (`src/backup.js` picks up every `practiceworld.*` key).
- New CSS is appended to the end of `style.css` without numbered section headers, because the structure test pins 32 numbered sections.
- New Home tiles that aren't part of the main spoken scan get `dataset.secondaryScan="true"`.

---

## 1. Fast first load

- **See:** The app opens noticeably faster, which matters for a first impression. The first time a recorded voice line plays, there is a short "Loading voice…" moment.
- **How:**
  - The base64 voice clips (`dialogue-clips-*.js` and `dialogue-extra-*.js`) are about 3.7 MB of the 4.9 MB of scripts. They stop loading up front: each file loads the first time a scene needs it.
  - The staff translation files (`staff-lang-*.js`) load when the Staff academy opens.
  - A new `loader.js` provides `loadScript(path)`, a promise that loads each file only once, and `assetUrl(path)`.
  - `assetUrl` prefers `https://cdn.jsdelivr.net/gh/spgilm/PracticeWorld@<commit>/<path>` and falls back to the same origin. The build reads the commit from Render's `RENDER_GIT_COMMIT` and writes it into `dist/build-info.js`.
  - The service worker caches lazy files after first use, so offline still works.
- **Files:**
  - New: `src/loader.js`, `scripts/write-build-info.js` (now `scripts/build.js`)
  - Changed: `scripts/build.js`, `index.html` (remove the clip and translation tags), `sw.js`, `src/dialogue-bank.js` and `src/recorded-voice.js` (await clips before playing), `src/ui-staff-academy.js` (await translations), `tests/maintenance-structure.test.js` (list lazy files)
- **Tests:**
  - Unit `tests/loader.test.js`: loads once, falls back when the CDN fails, builds `assetUrl` with and without a commit.
  - New `tests/size-budget.test.js` (now `tests/loader.test.js`): total size of the scripts in `index.html` stays at or under 1.3 MB; fail otherwise.
  - Existing audio and staff-language browser tests still pass. New browser test: a recorded line plays after a lazy load.
- **Size:** M
- **Needs:** none.
- **Watch:** If `index.html` ever gets a Content-Security-Policy, add `cdn.jsdelivr.net`. jsDelivr can lag a few minutes behind a new commit, so the same-origin fallback must stay.

## 2. New front door

- **See:**
  - First-time visitors see an illustrated town at sunrise with the line "Practice life skills at your own pace."
  - Three big doors: "I'm here to practice", "I'm a supporter or family member" and "I'm staff". Each goes to the right page.
  - A "Skip this next time" box. Returning visitors go straight to Home, with a small "Front door" link in the header.
- **How:**
  - `front-door.js` has `landingFor(role)`, which returns `"home"`, `"supporter"` or `"staff"`.
  - The role is saved in `practiceworld.role.v1`.
  - The hero is drawn with `placeArt.draw("street")` plus three cast members, and stays light (one SVG, no photos).
  - `app.js` routes on load before rendering Home.
- **Files:**
  - New: `src/front-door.js`, `src/ui-front-door.js`
  - Changed: `src/app.js`, `index.html`, `style.css`
- **Tests:**
  - Unit: each role maps to a landing page; an unknown role goes Home.
  - Browser:
    - The first visit shows three doors.
    - "I'm staff" opens the Staff page.
    - With "Skip" chosen, a reload goes to Home.
    - Focus lands on the heading.
    - Axe finds no violations.
- **Size:** M
- **Needs:** 1

## 3. Town guide Gus

- **See:** Gus, an original friendly bus driver, greets people on the front door and sits in a corner of Home with a speech bubble. The bubble shows one tip or "What's new", with Read aloud, Next tip and Hide Gus. Gus can be turned off in Play preferences.
- **How:**
  - Gus is a new cast entry in `avatarPalettes`, with a driver cap drawn as a new accessory.
  - `guide.js` holds tips tagged by role and by feature.
  - `nextTip(seen, role)` returns the first unseen tip and only repeats once all have been seen. The seen list is saved in `practiceworld.guide.v1`.
  - "What's new" tips come from a small list added with each release.
- **Files:**
  - New: `src/guide.js`, `src/ui-guide.js`
  - Changed: `src/ui-character.js` (cast entry and cap), `src/ui-recreation.js` (on/off), `src/app.js`
- **Tests:**
  - Unit: tips rotate without repeating; role filter works.
  - Browser:
    - "Hide Gus" removes the bubble and the choice is remembered.
    - The bubble is secondary in the spoken scan.
    - Read aloud speaks the tip.
- **Size:** M
- **Needs:** 2, 9

## 4. 60-second tour

- **See:** "Show me around" walks through 6 stops: My day, the Now card, the town, practice stories, My tools and Play preferences. Each stop highlights the real button with a short caption and Back, Next and Skip.
- **How:**
  - `tour.js` lists the steps: CSS selector, caption and which page to open.
  - `ui-tour.js` draws a dialog positioned with `getBoundingClientRect` and a highlight ring.
  - Steps whose targets are hidden are skipped automatically.
  - Focus returns to the button that started the tour. Escape ends it.
  - Started from the front door and from Play preferences.
- **Files:**
  - New: `src/tour.js`, `src/ui-tour.js`
  - Changed: `src/ui-front-door.js`, `src/ui-recreation.js`, `style.css`
- **Tests:**
  - Unit: every step has a caption and a selector.
  - Browser:
    - Each step's target exists and is visible.
    - Escape closes the tour and focus returns.
    - Reduce motion turns off the ring animation.
- **Size:** M
- **Needs:** 2, 3

## 5. Art refresh

- **See:** Every scene shares one look: a consistent palette, two-tone shading, a soft shadow under each person, window light and floor perspective. Icons get the same stroke weight.
- **How:**
  - Shared palette tokens and helpers go in `places-art.js`: `shade(color, amount)`, `softShadow(x, y, w)` and `windowLight()`.
  - Each of the 25+ scene kinds is redrawn with these helpers.
  - `sceneWithPeople` adds the shadow ellipse.
  - The rules are written down in `docs/STYLE_GUIDE.md` under "Art".
- **Files:**
  - Changed: `src/places-art.js`, `src/ui-character.js`, `src/visual.js` (icons), `docs/STYLE_GUIDE.md`
- **Tests:**
  - Existing scene tests keep passing.
  - New unit test: each scene's SVG string stays under 40 KB (bandwidth) and contains no `id=` attributes (existing rule).
  - Item 99 adds screenshot checks later.
- **Size:** L
- **Needs:** none

## 6. Scenes that feel alive

- **See:** People blink and shift their weight, trees sway, a bus drives past outdoors and steam rises from café cups. It is gentle, slow and never flashing.
- **How:**
  - CSS keyframes run on class hooks added to the SVG: `.anim-blink` on eyelids, `.anim-sway`, `.anim-pass` and `.anim-steam`.
  - Each blink waits a random 4–7 seconds, set through a CSS variable.
  - All motion stops under `prefers-reduced-motion`, `html.reduce-motion` and Quiet space.
  - Nothing moves faster than 3 times a second.
- **Files:**
  - Changed: `src/ui-character.js`, `src/places-art.js`, `style.css`
- **Tests:**
  - Browser: with reduce motion on, `scene.getAnimations().length === 0`; with it off, there is more than 0.
  - Quiet space stops the animations.
- **Size:** M
- **Needs:** 5

## 7. Day, night and seasons

- **See:**
  - Outdoor scenes follow the clock: morning light, a bright day, an orange evening and a night sky with lit windows.
  - Seasons add snow, falling leaves, spring flowers or summer sun.
  - Play preferences has "Follow the clock and calendar" (on by default) or a fixed choice.
- **How:**
  - `sky.js` has `phaseOf(date)`: morning 5–10, day 10–17, evening 17–20, night 20–5.
  - `seasonOf(date)` uses northern-hemisphere months.
  - `placeArt.draw` takes `{phase, season}` and swaps the sky gradient and overlays.
  - Indoor scenes only change their window view.
- **Files:**
  - New: `src/sky.js`
  - Changed: `src/places-art.js`, `src/ui-recreation.js`
- **Tests:**
  - Unit: boundary hours and months.
  - Browser: a forced night setting adds `data-phase="night"` to outdoor scenes.
- **Size:** M
- **Needs:** 5

## 8. Sound design

- **See:**
  - Soft tap sounds, a gentle chime when something finishes and a quiet whoosh between pages.
  - Each place has a quiet background sound: café murmur, park birds, store hum, rain on stormy days.
  - Play preferences has "Sounds: on / off" and a volume slider.
- **How:**
  - Everything is made with the Web Audio API, so there are no sound files and no bandwidth cost.
  - `sound-fx.js` holds parameter tables (oscillator type, frequencies, envelope) and filtered-noise recipes for ambient sound.
  - Ambient sound lowers while speech plays (listens to `practice-speech-word` and `practice-speech-end`).
  - Quiet space and "Sounds off" never create an AudioContext.
- **Files:**
  - New: `src/sound-fx.js`
  - Changed: `src/ui-utils.js` (optional tap hook in `button()`), `src/ui-explore.js` (ambient per place), `src/ui-recreation.js`
- **Tests:**
  - Unit: every recipe has valid ranges; volume stays between 0 and 1.
  - Browser, with an AudioContext stub:
    - With Sounds off, no context is created.
    - With Sounds on, a tap plays a short sound.
    - Speech lowers the ambient volume.
- **Size:** M
- **Needs:** none

## 9. Bigger cast

- **See:** Ten new original characters:
  - Gus, the guide
  - Mei, an older woman with a hearing aid
  - Andre, who has a prosthetic leg
  - Priya, who uses a guide dog
  - Sofia, who uses a power chair
  - Kwame, tall with a beard
  - Lena, who uses a communication board
  - Ray, an older man with a cane
  - Nia, a young adult
  - Omar, a larger-bodied man with glasses
- **How:**
  - New palette entries and traits in `avatarPalettes`.
  - New drawing parts: a hearing aid, a prosthetic lower leg, a guide dog drawn beside the person, a power chair (a variant of the seated pose) and a communication board held at chest height.
  - A body-width trait scales the torso.
  - The player avatar allowlist adds the hearing aid, prosthetic and power chair.
- **Files:**
  - Changed: `src/ui-character.js`, `src/avatar.js`, `src/ui-avatar.js`
- **Tests:**
  - Unit: `avatarKit.sanitize` accepts the new options and rejects unknown ones.
  - Browser: each new cast member renders in a scene with the right `data-mobility` value; the power chair keeps the feet in frame (same check as wheelchairs).
- **Size:** L
- **Needs:** 5

## 10. Avatar studio 2.0

- **See:**
  - 8 new hairstyles, 6 outfits (work uniform, weekend, dressy, sports, winter, summer), 4 glasses styles, hats and simple jewelry.
  - A "Mirror" that previews your avatar in any of 6 backdrops. Everything is free to pick: nothing is locked.
- **How:**
  - Allowlists in `avatar.js` grow.
  - Outfit colors map through `outfitColors`.
  - The mirror uses `sceneWithPeople(setting, …, ["Player"])`.
- **Files:**
  - Changed: `src/avatar.js`, `src/ui-avatar.js`, `src/ui-character.js`
- **Tests:**
  - Unit: allowlists round-trip through save and load.
  - Browser: changing an outfit updates the mirror; the saved profile survives a reload.
- **Size:** M
- **Needs:** 9
