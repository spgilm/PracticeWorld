# Phase 9: Accounts, real photos and reach (items 81–90)

Back to the [roadmap](../ROADMAP.md). Shared conventions are at the top of [phase 1](phase-01-first-impression.md).

Items 81–84 are one project on the **Supabase Free plan**.
- **Project:** a new project named "PracticeWorld". The two AccessFlow projects are paused, and paused projects don't count toward the 2-active-project limit. If AccessFlow is ever restored, check that limit first. AccessFlow itself is not touched.
- **Free limits:** 500 MB database, 5 GB egress, 50,000 monthly active users. Keep every user's synced data small; the target is under 100 KB per profile.
- **Pausing:** free projects pause after a week with no activity. A scheduled GitHub Action makes one tiny read every 3 days. If the project does pause anyway, the app keeps working locally and syncs again later.
- **Optional:** the app must always work with no account and no network.
- **Database:** schema and security rules live in `supabase/migrations/*.sql`, applied with the Supabase tools. Every table has row-level security.

---

## 81. Optional accounts

- **See:**
  - An "Account (optional)" button in Play preferences and the Staff academy explains in plain words what an account does (keeps your stuff on more than one device) and what is saved.
  - Sign in with an email link, or with Google.
  - Staying signed out is always fine.
- **How:**
  - Supabase Auth. The Supabase JS library is loaded from jsDelivr only when the Account screen opens.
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

## 83. Supporter link with consent

- **See:**
  - A player (or their guardian) makes a share code, and a supporter's account enters it.
  - Both sides confirm. The supporter then sees the read-only Supporter view (item 27) for that player.
  - Either side can stop sharing at any time, and the player can always see who has access.
- **How:**
  - A `shares` table: owner, supporter, scope ("summary"), status, created_at.
  - Share codes are short-lived (24 hours) and single-use, created by a database function.
  - Row-level security lets a supporter read only the summary rows of owners who accepted.
- **Files:**
  - New: `src/share-link.js`, `src/ui-share-link.js`, `supabase/migrations/003_shares.sql`
- **Tests:**
  - SQL: no access before acceptance or after revoking; codes expire.
  - Unit: the code format and expiry.
  - Browser with mocks: the full invite, accept and revoke flow.
- **Size:** L
- **Needs:** 27, 82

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
  - New: `.github/workflows/fetch-photos.yml`, `scripts/fetch-photos.js`, `media/photos/*`, `src/photo-pack.js`, `src/ui-credits.js`
- **Tests:**
  - Unit: every photo has a credit with a CC0 or public-domain license; each file is 80 KB or less; the total pack is 3 MB or less.
  - Browser: the switch shows photos with `alt` text.
- **Size:** L
- **Needs:** 1

## 86. About page and deep links

- **See:**
  - `about.html` is for families, schools and agencies: what it is, "Free. No account needed.", screenshots, how privacy works, and links to the guides.
  - Links can open the app straight to a story, place, game or course (`#go=story:bus-late`, `#go=place:cafe`, `#go=course:seizure`).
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

## 87. Guides and printable pack

- **See:**
  - Ten lesson plans for teachers, day programs and agencies (goals, a 30-minute plan, which screens to use, discussion questions).
  - Printable picture card sets, a bus-route board game and worksheets.
  - All are free PDFs linked from the About page.
- **How:** HTML templates in `docs/print/` are turned into PDFs by Playwright (`page.pdf`) in a GitHub Action. The PDFs are committed to `media/print/` and served through jsDelivr.
- **Files:**
  - New: `docs/print/*.html`, `scripts/make-pdfs.js`, `.github/workflows/printables.yml`, `media/print/*.pdf`
- **Tests:**
  - Unit: every template builds; each PDF is 1.5 MB or less.
  - Link check: every About link points to an existing PDF.
- **Size:** L
- **Needs:** 86

## 88. Feedback and self-advocate testing kit

- **See:**
  - "Tell us what you think" opens a short form: a 1–5 picture face scale plus an optional comment of up to 500 characters, with a "Please don't include names or health information" note.
  - There is also a GitHub issue link for people who have GitHub.
- **How:**
  - Answers go to a `feedback` table where anyone can add but nobody can read (row-level security). The owner reads them in the Supabase dashboard.
  - A rate limit allows 3 submissions per session.
  - `docs/testing-kit.md` includes:
    - a plain-language consent script
    - 10 test tasks
    - an observation sheet with no names
    - how to share what you learn
- **Files:**
  - New: `src/feedback.js`, `src/ui-feedback.js`, `supabase/migrations/005_feedback.sql`, `docs/testing-kit.md`
- **Tests:**
  - SQL: insert only.
  - Unit: the length limit; the rate limit.
  - Browser: the form is submitted to a mock and shows a thank-you.
- **Size:** S
- **Needs:** 81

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
