# Sprint 8 — consent regression repair and community festivals

## Evidence
CI 49652197017: 1,375 unit, 205 Chromium, 63 WebKit passed. CI 49652729816: 1,378 unit, 205 Chromium passed and one failed; CI 49653590137: 1,383 unit, 207 Chromium passed and one failed. Both failures were the same Playwright check() operation on a deliberately rejected permission checkbox. All unit suites had zero failures/skips; WebKit passed. Browser recording audit decoded 197 clips. Latest prior head e573df9 CI 49654495793: 1,390 unit passed, zero failures/skips, two identical 69-asset builds; browser/WebKit running at last inspection. Live-observation failed due to production/branch asset hash differences (including audio.js); production is not the new revision.

## Collaborative review
Five pods of five simulated perspectives, not independent staff or participant observations.
- QA: repair the confirmed test-driver error using click() for the rejected checkbox; retain unchecked assertion and add visible consent guidance and zero speech assertions. Do not remove the test.
- Accessibility: offer a single explicitly labeled consent-and-test button, with online voice disclosure, revoke control, private local-only communication, and an independent recording test.
- Gameplay: three community festivals with nine optional activities, including three quiet options.
- IDD support: no forced sound, spending, time limit, score or obligation to participate; exit and quiet choices are valid.
- Engineering: preserve existing event names, wallet, souvenirs and all recording shards; add event-local moment state and reset it on event change/exit.

Actual engine execution: 27 within-event ordered choice pairs preserved wallet, unrelated state and exit. Actual controller execution: bare direct authored phone test, denied private AAC and revocation passed. Two new unit cases and two browser regressions authored; existing consent regression strengthened. No deployment or paid services. Latest full CI and physical phone audibility remain unverified.

## Release gate
Keep PR draft pending full current source CI; reconcile production hash observation separately. Do not claim mobile compatibility based on mocks. Once verified and deployed with authorization, check physical phone direct speech, recorded audio, local voice, AAC privacy, stop/replay and navigation. No existing recording changes.
