# Before saying that a change is live

Roadmap items 494–499.

1. **Checks.** Every job of "PracticeWorld checks" passed for this commit. Documents alone skip the browser jobs on purpose.
2. **A job failed?** Read the log first. "Error: browserType.launch", a download that timed out or "The runner has received a shutdown signal" is the machine: run the failed job again. A line with "Expected" and "Received" is the app: fix it. Tests are never repeated until they pass.
3. **Live.** The "Live site" workflow compares the commit and the files on the site with the one that passed (`scripts/live-check.js`). `src/build-info.js` on the site shows the commit.
4. **A look.** Home, one story to its end with "Read aloud", the talk board, one staff course, one new screen, on a phone.
5. **Access.** New screens are in `browser-tests/routes.js`. What still needs a person is in [the device checklist](DEVICE_CHECKLIST.md).
6. **Privacy.** A new saved thing is in `src/saved-things.js`, and `node scripts/data-map.js` was run.
7. **Pictures.** After a change to the look, run "Screenshots" with "Save the new pictures".
8. **Words.** Staff text has its three translations, still marked as not reviewed.
9. **Only Sean decides:** anything that costs money, deletes data for good, or touches AccessFlow.
