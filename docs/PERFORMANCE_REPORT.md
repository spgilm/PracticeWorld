# How big the first visit is, and how that changed

Roadmap items 471–485. Measured December 22, 2026, on the files themselves: scripts without comments, joined, then compressed with gzip. These are sizes, not times. For times on a slowed-down phone, run the "Page speed" workflow.

| Version | Scripts at the start | Size | Compressed | Styles, compressed | All source |
| --- | --- | --- | --- | --- | --- |
| December 20 (`ac6e370`) | 83 | 4,300 KB | 2,486 KB | 31 KB | 4.3 MB |
| December 21, morning (`aa5c045`) | 166 | 1,150 KB | 364 KB | 37 KB | 5.3 MB |
| December 22, before wave 9 (`96c86aa~1`) | 114 | 740 KB | 226 KB | 59 KB | 7.6 MB |
| December 22, after wave 17 | 111 | 727 KB | 222 KB | 60 KB | 8.3 MB |
| December 23, after the review | 107 | 718 KB | 224 KB | 53 KB | 8.8 MB |

The app has twice as much in it as on December 20, and the first visit downloads less than a tenth as much code.

On a slow phone (four times slower processor, 1.6 Mbit/s, 150 ms for each answer), measured seven times each in GitHub Actions on December 22, 2026 by `scripts/startup-report.js`:

| | Middle | Range |
| --- | --- | --- |
| First visit: Home can be used | 2.2 s | 2.1 to 2.2 s |
| First visit: files and size | 7 files, 289 KB | the same each time |
| Second visit: Home can be used | 0.8 s | 0.8 to 0.9 s |

What one tap draws again (item 479): a word on the talk board makes no new elements, a memory card 19, a paint tool 55, and a story choice 379 of the 382 in the window, because the next scene is a new picture. Nothing was made and then thrown away, so there was nothing to remove. "Play" on Home shows 2,837 new elements, most of them inside pictures.

## What helped

- Recorded voices, stories, staff training and games load when someone opens them (`src/loader.js`). [The module map](MODULE_MAP.md) lists every group.
- Items 471 to 473: the adventures, the older town activities, the personal rooms and the sticker book left the first load.
- The published site joins files, so a visit asks for 4 scripts and 1 style file.

## What didn't help, or wasn't done

- **474, splitting the stories by topic: not done.** The stories are one group. There were 311 of them and it was about 230 KB compressed; on December 23 there are 388, about 280 KB. Search, links and "My stories" need any story by its id, so a split would load several parts anyway. Look again if the group passes 300 KB.
- The styles grew from 31 to 60 KB compressed, because new screens add styles that load at the start. On December 23 comments and indents were left out of the published file, which brought it to 53 KB. Splitting the styles would risk a flash of plain text, so they stay together for now.
- **480, pictures:** almost all art is drawn by code. Photos load only after someone turns on real photos.

## What keeps it this way

- `tests/loader.test.js`: the first load stays under 760,000 bytes and 235,000 compressed.
- `tests/data-and-size.test.js` with `scripts/budgets.json`: each group has its own limit. A test that fails names the group and its biggest file.
- `browser-tests/keep-and-close.spec.js`: 60 windows opened and closed leave no window behind and no growing page.
- `browser-tests/performance.spec.js`: Home and an activity open in time on a slowed-down device.
