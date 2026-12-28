# Phase 9: Accounts, demo and showing the work (items 81–90)

*File names are as this plan had them. Where the code lives now is noted beside a name, and [the module reference](../MODULE_REFERENCE.md) lists every file as it is.*

Back to the [finished roadmap](../archive/ROADMAP-100-steps-2026-12.md). Shared conventions are at the top of [phase 1](phase-01-first-impression.md).

Items 81, 82 and 84 are one project on the **Supabase Free plan**. They also show full-stack work to employers: authentication, row-level security and offline sync.
- **Project:** a new project named "PracticeWorld". The two AccessFlow projects are paused, and paused projects don't count toward the 2-active-project limit. If AccessFlow is ever restored, check that limit first. AccessFlow itself is not touched.
- **Free limits:** 500 MB database, 5 GB egress, 50,000 monthly active users. Keep every user's synced data small; the target is under 100 KB per profile.
- **Pausing:** free projects pause after a week with no activity. A scheduled GitHub Action makes one tiny read every 3 days. If the project does pause anyway, the app keeps working locally and syncs again later.
- **Optional:** the app must always work with no account and no network.
- **Database:** schema and security rules live in `supabase/migrations/*.sql`, applied with the Supabase tools. Every table has row-level security.

**Status, December 21, 2026:** 81 done. 82 done except photo and video sync. 83, 86, 87 and 88 done earlier. 84 done. 85 done: 22 photos (Openverse and Wikimedia Commons), served from the CDN with the site as fallback; no fitting free photo was found for a clinic, a kennel or a pharmacy counter (a weekly pill organizer stands in). 89 and 90 done. Next: photo and video sync for 82. Details in [the handoff](../PHASE_8_HANDOFF.md).

---

## 81. Optional accounts with guest sign-in

- **See:**
  - An "Account (optional)" button in Play preferences and the Staff academy explains in plain words what an account does (keeps your stuff on more than one device) and what is saved.
  - "Try as a guest" signs in with no email, so a visitor can try sync in seconds.
  - Sign in with an email link, or with Google.
  - Staying signed out is always fine.
- **How:**
  - Supabase Auth, using anonymous sign-in for guests. A guest can later add an email to keep the account.
  - The Supabase JS library is loaded from jsDelivr only when the Account screen opens.
  - A `profiles` table: `id = auth.uid()`, display name optional, created_at.
  - The keep-alive workflow is `.github/workflows/supabase-keepalive.yml`, using the public anon key (safe to publish; row-level security protects the data).
  - The privacy page is updated (`docs/PRIVACY_ACCESSIBILITY.md` and an in-app page).
- **Files:**
  - New: `src/account.js`, `src/ui-account.js`, `supabase/migrations/001_profiles.sql`, `.github/workflows/supabase-keepalive.yml`
  - Changed: `src/ui-recreation.js`, `docs/PRIVACY_ACCESSIBILITY.md`
- **Tests:**
  - Unit with a mocked client: the signed-out state is the default and nothing loads.
  - SQL test in the migration: a user can only read their own profile.
  - Browser: the Account screen opens, explains, and works offline with a friendly "You're offline" message.
- **Size:** L
- **Needs:** none
- **Watch:** Supabase's built-in email has a low hourly sending limit. If email links get stuck, add a free email provider's SMTP account. Google sign-in needs a free Google Cloud OAuth client.

## 82. Cloud sync

- **See:**
  - When signed in, "Keep my stuff on my other devices" syncs My day, settings, stickers, goals, academy progress and the resume.
  - Photos and videos only sync if their own switches are turned on, with a size warning.
  - A small cloud icon shows Synced, Syncing or Offline.
- **How:**
  - `sync.js` keeps a `sync_blobs` table of `{user_id, profile_id, key, value jsonb, updated_at}`.
  - Conflicts: last-write-wins per key, and sets (stickers, completed courses) are merged as unions.
  - Changes waiting while offline are queued in IndexedDB.
  - A 100 KB per-profile size guard warns before saving more.
  - Photos and videos go to Supabase Storage (1 GB free total), each resized and capped.
- **Files:**
  - New: `src/sync.js`, `supabase/migrations/002_sync.sql`
  - Changed: `src/profiles.js` (change notifications)
- **Tests:**
  - Unit:
    - Merge rules (last-write-wins, set union).
    - The offline queue replays in order.
    - The size guard.
  - SQL: a user can't read or write another user's rows.
  - Browser with a mocked network: a change made offline syncs when back online.
- **Size:** L
- **Needs:** 26, 81

## 83. Demo mode

- **See:**
  - The front door and About page offer "Explore with sample data". One click fills a separate demo profile, so every feature has something to show:
    - a sample My day
    - stickers and a grown town
    - finished stories
    - academy courses and practice shift results
    - a resume
    - photo album entries
    - three sample staff records for the supervisor dashboard
  - A banner says "Demo data", with "Leave demo" to go back to your own data untouched.
- **How:**
  - `demo-data.js` holds a fixed, fictional data set written through `profiles.js` into a `demo` profile.
  - Leaving the demo deletes that profile only.
  - Demo data passes the same validators as real data, so it can't drift out of date.
- **Files:**
  - New: `src/demo-data.js`
  - Changed: `src/ui-front-door.js`, `src/ui-profiles.js`
- **Tests:**
  - Unit:
    - Demo data passes every module's validator.
    - Leaving the demo removes only the demo keys.
  - Browser:
    - Start the demo and visit 8 screens; each shows content and none is empty.
    - Leaving restores the previous profile.
- **Size:** M
- **Needs:** 26 (profiles). Before item 26 exists, it can write to a temporary key prefix.

## 84. Private visit counts

- **See:**
  - Nothing changes for visitors, except a "Don't count my visits" switch in Play preferences.
  - The owner can see which features get used, by day, on a simple stats page.
- **How:**
  - A database function `bump(features text[])` adds 1 to `daily_counts(day, feature)` for names on an allowlist only.
  - It is sent once per session with the features opened. There are no user ids, no cookies and no device fingerprinting, and IP addresses are never stored in the table.
  - It respects Do Not Track, Global Privacy Control and the switch.
  - The stats page `stats.html` reads totals only.
- **Files:**
  - New: `src/visit-count.js`, `supabase/migrations/004_counts.sql`, `stats.html`
  - Changed: `src/app.js`
- **Tests:**
  - Unit: the allowlist; never sent when the switch is off or GPC is set; at most one send per session.
  - SQL: unknown feature names are ignored.
- **Size:** M
- **Needs:** 81 (same project; no account needed)
- **Watch:** Supabase keeps its own short-lived request logs. Say so honestly on the privacy page.

## 85. Free photo pack

- **See:** A "Show real photos" switch shows a real photo next to the drawing for places and some steps: a bus stop, a laundromat, a pharmacy counter, a grocery aisle. A Credits page lists every photo.
- **How:**
  - A manual GitHub Actions workflow searches the free Openverse API for **CC0 and public-domain photos only**. It downloads candidates, converts them to WebP at 640 px and under 80 KB, and saves them as a workflow artifact with source, creator and license.
  - Each candidate is reviewed by eye before committing: no identifiable people, no logos, a clear subject.
  - Approved photos go in `media/photos/` with `media/photos/credits.json`, served through jsDelivr (no Render bandwidth).
  - Free-license video is used only where a CC0 or public-domain clip clearly fits. Otherwise, people's own videos (item 70) cover video.
- **Files:**
  - New: `.github/workflows/fetch-photos.yml`, `scripts/fetch-photos.js`, `media/photos/*`, `src/photo-pack.js`, `src/ui-credits.js` (now `credits.js`)
- **Tests:**
  - Unit: every photo has a credit with a CC0 or public-domain license; each file is 80 KB or less; the total pack is 3 MB or less.
  - Browser: the switch shows photos with `alt` text.
- **Size:** L
- **Needs:** 1

## 86. About page and deep links

- **See:**
  - `about.html` is a one-screen overview for visitors: what it is, who it's for, "Free. No account needed.", screenshots, how privacy works, and three buttons:
    - Explore with sample data (item 83)
    - Read the case study (item 88)
    - Start practicing
  - Links can open the app straight to a story, place, game or course (`#go=story:bus-late`, `#go=place:cafe`, `#go=course:seizure`). These are handy for pointing an employer at the best screens.
  - Install prompts and the splash screen get a polish.
- **How:**
  - `deep-link.js` holds the router, with validation against known ids.
  - Screenshots are made by Playwright in CI (`scripts/screenshots.js`) and committed.
  - `about.html` is static and light.
- **Files:**
  - New: `about.html`, `src/deep-link.js`, `scripts/screenshots.js`
  - Changed: `src/app.js`, `manifest.webmanifest`
- **Tests:**
  - Unit: parsing; unknown ids go to Home.
  - Browser: each link type opens the right screen.
  - The size budget covers `about.html`.
- **Size:** M
- **Needs:** 1

## 87. "How it's built" mode

- **See:**
  - A "How it's built" switch (in the footer and on the About page) adds small notes to the screen. For example:
    - "This story engine is tested with 68 stories × all paths (tests/job-community.test.js)."
    - "This dialog traps focus and returns it on close."
    - "Works offline through the service worker."
  - Each note links to the source file and its tests on GitHub.
- **How:**
  - `build-notes.js` maps screen selectors to notes and file paths.
  - Notes render as small labeled callouts, placed so they don't cover controls.
  - The test counts come from a build step that counts tests and writes `dist/build-stats.json`.
- **Files:**
  - New: `src/build-notes.js`, `src/ui-build-notes.js`, `scripts/build-stats.js`
  - Changed: `scripts/build.js`
- **Tests:**
  - Unit:
    - Every note's file path exists in the repo.
    - The stats script counts the test files correctly.
  - Browser:
    - Switching on shows notes on Home and the academy.
    - Notes are reachable by keyboard and screen reader.
    - Switching off removes them.
- **Size:** M
- **Needs:** 86

## 88. Case study page

- **See:**
  - `case-study.html` tells the story for an employer in a few minutes:
    1. the problem and who it's for
    2. design principles (adult-respectful, pictures first, no scores)
    3. accessibility work
    4. architecture, with a diagram
    5. testing and CI (live numbers)
    6. the AccessFlow merge
    7. state rules research with sources
    8. what I'd do next
  - It also has screenshots and the demo video (item 93), and links to Demo mode, "How it's built" and the code.
  - The README gets a matching short summary, CI badges and the screenshots.
- **How:**
  - A static, light page that reads `build-stats.json` (item 87) for test counts, course counts, story counts and state counts.
  - The architecture diagram is inline SVG.
  - It shares styles with `about.html`.
- **Files:**
  - New: `case-study.html`
  - Changed: `README.md`, `about.html`
- **Tests:**
  - Unit: every link on the page resolves (local files exist, ids valid).
  - Browser:
    - The page loads with live numbers.
    - Axe finds no violations.
    - The page stays under its size budget.
- **Size:** M
- **Needs:** 86, 87

## 89. States wave B

- **States:** Delaware, Maryland, District of Columbia, Virginia, West Virginia, North Carolina, South Carolina, Georgia, Florida.
- **How / Files / Tests:** The state research pattern in [phase 8](phase-08-staff.md).
- **Size:** L
- **Needs:** 71

## 90. States wave C

- **States:** Alabama, Mississippi, Tennessee, Kentucky, Arkansas, Louisiana, Texas, Oklahoma.
- **How / Files / Tests:** The state research pattern in [phase 8](phase-08-staff.md).
- **Size:** L
- **Needs:** 71
