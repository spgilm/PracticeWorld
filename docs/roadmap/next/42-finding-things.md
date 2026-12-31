# 821–840 · Finding the right activity

[All 500](../../ROADMAP-501-1000.md) / Outings, finding things and access / Wave 42

Help someone who knows what they want to do but cannot recall the app’s exact title.

**What to watch for**

Try a clean profile and an established one. Keep every tile on its existing page, the first four pictures stable during use and all search text temporary.

## What changed, December 31

**In Find something**

- **Topics are pictures.** Press Bus, then Add another picture. Each piece comes off by itself. Typing works as before.
- **Look for a person** shows faces. Things they are in come first. Where someone only says their name is apart, under “Only talked about”.
- **“Locked out” and “lost” ask what you mean**, with pictures. A pick moves its results to the top. Nothing goes away.
- **One part of an activity.** Every round of 33 picture trips can be found by what happens in it. “Covered lift” opens the third round of A day at the pool. A second button starts the whole outing.
- **Everything, Things to do or Stories**, when there are both.
- **Help with these results** shows why each one matched, and where its picture is in the menu. Show me puts a ring around the picture. One press at a time leads there, and Stop goes back to where it began.
- **Two that sound alike**, such as My garden and Potted plants, can be shown side by side.
- **Closing an activity comes back to the results**, on the one you opened. Closing the search is the end of it. The next search has a button back.

**On a page: Help with this page**, at the end of See more

- **Change these pictures:** keep one in its place, see why each is first, see what comes first next time, start this page fresh, or use the usual pictures for this visit.
- **A few pictures at a time** in See more. **Where was I?** has the last two pages. **Show me the way** opens Find with the places showing.
- **In Everything**, at the top: show one part of the list, or mark a place and go back to it.

**What is kept.** A kept picture and a fresh start are in `page-order.v1`, and A few at a time is in `by-fours.v1`, on this device. What was asked, the pages before, the mark and the one part are forgotten when the app closes.

**Decisions.** The staff page never shows in Where was I? A locked setup hides Keep it here and Start fresh. Showing where a picture is doesn’t count as using it. A story, a setting or a staff course has no picture of its own, so it has no way to show.

**Live reading, December 31.** All nine checks passed on 955664f, and the live site has it. There I searched for “covered lift”, opened the third round at the pool, closed it and was back on the same result. The other screens were looked at in pictures before the push: phone, a wide window, dark, high contrast and larger text. The checks found three real things, all fixed: Help with this page came first in switch scanning in Everything, and two bars could cover the button that had the keyboard.

## Find something

[ui-search.js](../../../src/ui-search.js) · [search-index.js](../../../src/search-index.js)

- [x] **821. “Locked out” of what?** Offer a door, a phone and an account as clarification pictures. Choosing a door surfaces I lost my keys without removing the other matches.
- [x] **822. Find a moment inside a trip.** Search for “covered lift” and open the relevant pool round. A second option starts the whole outing.
- [x] **823. A place to practise or a story?** Filter bus results to hands-on practice or stories. Clear the filter to restore both sets and the original query.
- [x] **824. Search by a familiar face.** Pick Nia from a picture list. Show activities where she participates and distinguish a passing mention.
- [x] **825. Use the words that matched.** For a result returned through a synonym, show the familiar matching phrase on request. Preserve the official title.

## Getting back to the result

[ui-search.js](../../../src/ui-search.js) · [doors.js](../../../src/doors.js) · [keep-place.js](../../../src/keep-place.js)

- [x] **826. Return to the same match.** Close an activity opened from an expanded result group. Restore the exact result, group and scroll position in the same session.
- [x] **827. Search without typing a sentence.** Build a query from two topic pictures. Removing one token preserves the other and refreshes the count.
- [x] **828. A way out of zero results.** When two terms have no matches together, offer the count for each separately. Nothing opens until chosen.
- [x] **829. Compare two similar results.** Show two short previews of the different actions in My garden and Potted plants. Each opens its own existing destination.
- [x] **830. Show me where it lives.** From a result, reveal the existing menu path and highlight its tile under See more without logging a launch.

## My four pictures

[most-used.js](../../../src/most-used.js) · [topics.js](../../../src/topics.js) · [ui-pages.js](../../../src/ui-pages.js)

- [x] **831. Keep one picture still.** Pin one chosen picture to its current slot. Other habitual items can reorder around it on the next visit.
- [x] **832. Preview tomorrow’s order.** Show the next opening arrangement without counting preview taps or reordering this visit.
- [x] **833. Why is this first?** Explain privately whether a picture came first by favorite, recent use or default order. Omit counts and dates.
- [x] **834. Start one topic fresh.** Reset learned order for one page only. Favorites and learned order on the other pages stay intact.
- [x] **835. Use my usual layout on a quiet day.** Temporarily show the default four for one visit and restore individual ordering on return without saving the temporary order.

## Navigation without extra pages

[ui-pages.js](../../../src/ui-pages.js) · [ui-everything.js](../../../src/ui-everything.js) · [ui-guide.js](../../../src/ui-guide.js)

- [x] **836. Where did I come from?** Reveal the last two public navigation steps and return to either. Exclude private drafts and staff sessions.
- [x] **837. See more by fours.** Offer an optional four-at-a-time view within the expanded list. The last partial group does not repeat earlier pictures.
- [x] **838. Mark my place in Everything.** Leave a temporary marker on a category in the long list. Jump back after exploring another section.
- [x] **839. A smaller Everything for this visit.** Filter the long list to one existing topic and return to the previous scroll position on clearing.
- [x] **840. Show the route slowly.** From the guide, highlight the next existing menu choice one press at a time. Cancel restores the starting screen.

## Where to extend coverage

[finding.test.js](../../../tests/finding.test.js) · [search-index.test.js](../../../tests/search-index.test.js) · [topics.test.js](../../../tests/topics.test.js) · [most-used.test.js](../../../tests/most-used.test.js)

[finding.spec.js](../../../browser-tests/finding.spec.js) · [search.spec.js](../../../browser-tests/search.spec.js) · [pages.spec.js](../../../browser-tests/pages.spec.js) · [most-used.spec.js](../../../browser-tests/most-used.spec.js)

[Review and completion rules](../../ROADMAP-501-1000.md#how-an-upgrade-earns-a-check) · [Shared handoff](../../TOGETHER.md)

[← More ways to enjoy an outing](41-adventures.md) · [Quiet space and listening →](43-quiet-and-listen.md)
