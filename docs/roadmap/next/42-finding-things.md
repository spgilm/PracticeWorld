# 821–840 · Finding the right activity

[All 500](../../ROADMAP-501-1000.md) / Outings, finding things and access / Wave 42

Help someone who knows what they want to do but cannot recall the app’s exact title.

**What to watch for**

Try a clean profile and an established one. Keep every tile on its existing page, the first four pictures stable during use and all search text temporary.

## Find something

[ui-search.js](../../../src/ui-search.js) · [search-index.js](../../../src/search-index.js)

- [ ] **821. “Locked out” of what?** Offer a door, a phone and an account as clarification pictures. Choosing a door surfaces I lost my keys without removing the other matches.
- [ ] **822. Find a moment inside a trip.** Search for “covered lift” and open the relevant pool round. A second option starts the whole outing.
- [ ] **823. A place to practise or a story?** Filter bus results to hands-on practice or stories. Clear the filter to restore both sets and the original query.
- [ ] **824. Search by a familiar face.** Pick Nia from a picture list. Show activities where she participates and distinguish a passing mention.
- [ ] **825. Use the words that matched.** For a result returned through a synonym, show the familiar matching phrase on request. Preserve the official title.

## Getting back to the result

[ui-search.js](../../../src/ui-search.js) · [doors.js](../../../src/doors.js) · [keep-place.js](../../../src/keep-place.js)

- [ ] **826. Return to the same match.** Close an activity opened from an expanded result group. Restore the exact result, group and scroll position in the same session.
- [ ] **827. Search without typing a sentence.** Build a query from two topic pictures. Removing one token preserves the other and refreshes the count.
- [ ] **828. A way out of zero results.** When two terms have no matches together, offer the count for each separately. Nothing opens until chosen.
- [ ] **829. Compare two similar results.** Show two short previews of the different actions in My garden and Potted plants. Each opens its own existing destination.
- [ ] **830. Show me where it lives.** From a result, reveal the existing menu path and highlight its tile under See more without logging a launch.

## My four pictures

[most-used.js](../../../src/most-used.js) · [topics.js](../../../src/topics.js) · [ui-pages.js](../../../src/ui-pages.js)

- [ ] **831. Keep one picture still.** Pin one chosen picture to its current slot. Other habitual items can reorder around it on the next visit.
- [ ] **832. Preview tomorrow’s order.** Show the next opening arrangement without counting preview taps or reordering this visit.
- [ ] **833. Why is this first?** Explain privately whether a picture came first by favorite, recent use or default order. Omit counts and dates.
- [ ] **834. Start one topic fresh.** Reset learned order for one page only. Favorites and learned order on the other pages stay intact.
- [ ] **835. Use my usual layout on a quiet day.** Temporarily show the default four for one visit and restore individual ordering on return without saving the temporary order.

## Navigation without extra pages

[ui-pages.js](../../../src/ui-pages.js) · [ui-everything.js](../../../src/ui-everything.js) · [ui-guide.js](../../../src/ui-guide.js)

- [ ] **836. Where did I come from?** Reveal the last two public navigation steps and return to either. Exclude private drafts and staff sessions.
- [ ] **837. See more by fours.** Offer an optional four-at-a-time view within the expanded list. The last partial group does not repeat earlier pictures.
- [ ] **838. Mark my place in Everything.** Leave a temporary marker on a category in the long list. Jump back after exploring another section.
- [ ] **839. A smaller Everything for this visit.** Filter the long list to one existing topic and return to the previous scroll position on clearing.
- [ ] **840. Show the route slowly.** From the guide, highlight the next existing menu choice one press at a time. Cancel restores the starting screen.

## Where to extend coverage

[search-index.test.js](../../../tests/search-index.test.js) · [topics.test.js](../../../tests/topics.test.js) · [most-used.test.js](../../../tests/most-used.test.js)

[search.spec.js](../../../browser-tests/search.spec.js) · [pages.spec.js](../../../browser-tests/pages.spec.js) · [most-used.spec.js](../../../browser-tests/most-used.spec.js)

[Review and completion rules](../../ROADMAP-501-1000.md#how-an-upgrade-earns-a-check) · [Shared handoff](../../TOGETHER.md)

[← More ways to enjoy an outing](41-adventures.md) · [Quiet space and listening →](43-quiet-and-listen.md)
