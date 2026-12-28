# How big the first visit is, and how that changed

Roadmap items 471–485. Measured December 22, 23 and 28, 2026, on the files themselves: scripts without comments, joined, then compressed with gzip. These are sizes, not times. For times on a slowed-down phone, run the "Page speed" workflow.

| Version | Scripts at the start | Size | Compressed | Styles, compressed | All source |
| --- | --- | --- | --- | --- | --- |
| December 20 (`ac6e370`) | 83 | 4,300 KB | 2,486 KB | 31 KB | 4.3 MB |
| December 21, morning (`aa5c045`) | 166 | 1,150 KB | 364 KB | 37 KB | 5.3 MB |
| December 22, before wave 9 (`96c86aa~1`) | 114 | 740 KB | 226 KB | 59 KB | 7.6 MB |
| December 22, after wave 17 | 111 | 727 KB | 222 KB | 60 KB | 8.3 MB |
| December 23, after the review | 107 | 718 KB | 224 KB | 53 KB | 8.8 MB |
| December 23, late evening (`2b18874`) | 89 | 573 KB | 183 KB | 53 KB | 8.6 MB |
| December 28 (`c1db7aa`), from the [module map](MODULE_MAP.md) | 89 | 598 KB | 191 KB | 54 KB | not measured |

The app has twice as much in it as on December 20, and the first visit downloads less than a tenth as much code.

On a slow phone (four times slower processor, 1.6 Mbit/s, 150 ms for each answer), measured seven times each in GitHub Actions by `scripts/startup-report.js`:

| | December 22 | December 23, late evening (`8a79ed0`) |
| --- | --- | --- |
| First visit: Home can be used | 2.2 s (2.1 to 2.2) | 2.2 s (1.9 to 2.2) |
| First visit: files and size | 7 files, 289 KB | 8 files, 250 KB |
| Second visit: Home can be used | 0.8 s (0.8 to 0.9) | 0.7 s (0.7 to 0.8) |

So the download got smaller, and the wait stayed about the same. Home itself was rebuilt between the two, so they aren't the same screen.

**Runs between `98067ab` and `d473d71` don't count.** The script waited for the menu bar, and since the new layout the menu is part of the page, so the clock stopped before the app began (0.2 s, 3 KB). It waits for the first picture now.

**From a tap to the first choice.** Home isn't what someone came for, so since December 24 the script also times what comes after it. It opens Find something, types a name, and counts from the finger on the result until the first answer or card can be used. Same slow phone, seven times each at `071a5c0`, December 24, 2026:

| | First visit | Second visit |
| --- | --- | --- |
| A story, "Pay and tip": first answer | 0.73 s (0.72 to 0.73) | 0.49 s (0.48 to 0.49) |
| An activity, "Memory match": first card | 0.33 s (0.32 to 0.33) | 0.27 s (0.26 to 0.28) |

Home that day: 2.1 s (2.0 to 2.2) on a first visit, 254 KB, and 0.6 s (0.6 to 0.6) on a second one. The time for the search window itself and for typing isn't counted. A computer in GitHub Actions plays the slow phone, so a real one can differ.

What one tap draws again (item 479): a word on the talk board makes no new elements, a memory card 19, a paint tool 55, and a story choice 379 of the 382 in the window, because the next scene is a new picture. Nothing was made and then thrown away, so there was nothing to remove. "Play" on Home shows 2,837 new elements, most of them inside pictures.

## What helped

- Recorded voices, stories, staff training and games load when someone opens them (`src/loader.js`). [The module map](MODULE_MAP.md) lists every group.
- Items 471 to 473: the adventures, the older town activities, the personal rooms and the sticker book left the first load.
- The published site joins files, so a visit asks for 4 scripts and 1 style file.

- The walking town, cooking, daily skills, practice talks and the older staff scenarios left the first load on December 23 (the group `townWalk`, 39 KB). They were 43 KB of what everyone downloaded, and Home shows none of them.
- **474, stories by group.** The published site has a list of all 388 stories (names, pictures, lengths, endings) and one file for each of the 76 groups. The list and the story window are 24 KB, and a group is 2 to 12 KB. Before, all the stories were 280 KB. The first story of a visit also brings the player (17 KB) and three small parts (8 KB), so in all it is 51 to 61 KB, where it was about 305 KB. The next one takes only its group. Search, links and "My stories" need any story by its id, which was the reason not to do it on December 22. The list answers most of that, and `storyPacks.open(ids)` brings the rest.

- **Nothing jumps at the start any more.** The text at the bottom was painted first, near the top, and was pushed down when Home came (a layout shift of 0.35, where under 0.1 is good). It waits now. `browser-tests/performance.spec.js` measures it with scripts that come late.

## What didn't help, or wasn't done

- The styles grew from 31 to 60 KB compressed, because new screens add styles that load at the start. On December 23 comments and indents were left out of the published file, which brought it to 53 KB.
- **Splitting the styles: tried on December 23, and dropped.** 25 of the 53 KB are for screens that open later. A second file would come after the first, so a rule in it could begin to win over one that used to beat it. A script moved only the rules where that can't happen: 3 KB. For the other 22 KB someone would have to guess which classes meet on one element. That isn't worth a tenth of a second on a slow phone.
- **480, pictures:** almost all art is drawn by code. Photos load only after someone turns on real photos.

## What keeps it this way

- `tests/loader.test.js`: the first load stays under 640,000 bytes and 205,000 compressed.
- `tests/first-load.test.js`: the first files don't call anything that comes later, and every button in the page has its script from the start.
- `tests/story-packs.test.js`: the files of the stories hold every story exactly as it is written.
- `tests/data-and-size.test.js` with `scripts/budgets.json`: each group has its own limit. A test that fails names the group and its biggest file.
- `browser-tests/keep-and-close.spec.js`: 60 windows opened and closed leave no window behind and no growing page.
- `browser-tests/performance.spec.js`: Home and an activity open in time on a slowed-down device.
