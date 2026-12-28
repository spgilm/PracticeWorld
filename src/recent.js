/** recent.js — "Do it again" on Home: the last three things someone practiced, newest first. It reads the activity
 * log that already exists, so nothing new is saved. Things that no longer exist are skipped. */
const recentThings = (() => {
  "use strict";
  const SHOWN = 3;
  /**
   * @param {object[]} log Entries from activity-log.js, oldest first.
   * @param {object} look Finders by event type: (id, group) -> {label, scene, open} or null.
   * @returns {object[]} Up to three things, each once.
   */
  function pick(log, look, shown = SHOWN) {
    const out = [],
      seen = new Set();
    // Go through the log from the newest, keeping each thing that can still be opened, once each, until there are enough.
    for (const e of [...log].reverse()) {
      const found = look[e.type]?.(e.id, e.group);
      if (!found || seen.has(found.label)) continue;
      seen.add(found.label);
      out.push(found);
      if (out.length === shown) break;
    }
    return out;
  }
  return { pick, SHOWN };
})();
if (typeof module === "object" && module.exports) module.exports = recentThings;

/** The last few things someone did, newest first, each with its words, its picture and how to open it. */
function lastThings(shown) {
  /** A play corner tile, as a thing to do again. */
  const tile = id => {
    const t = playCorner.tiles.find(x => x.id === id);
    return t && { label: t.label, scene: id, open: () => t.open() };
  };
  /** A practice activity from My day or the games, as a thing to do again. */
  const launch = id => {
    const k = [...dayKit.catalog, ...dayKit.games].find(x => x[0] === id);
    return k && { label: k[1], scene: id, open: () => launchPractice(id) };
  };
  return recentThings.pick(
    activityLog.load(),
    {
      /** A finished story, to play again. */
      "story-ended": id => {
        const s = storyList.all.find(x => x.id === id);
        return s && { label: s.title, scene: "practice", open: () => openSkillsPractice(id) };
      },
      "chapter-done": (id, arc) => ({ label: "Story chapters", scene: "chapters", open: () => openChapters(arc) }),
      /** A finished routine, to open its steps again. */
      "routine-done": id => {
        const a = dayKit.find(id);
        return a && { label: a.label, scene: "day", open: () => dayWorkspace.openSteps(id) };
      },
      "game-tried": id => tile(id) || launch(id),
      /** A place visited in town, or an activity with the same id. */
      "place-visited": id => {
        const p = townPlaces.find(id);
        return p ? { label: p.title, scene: [p.setting, p.cast[0]], open: () => openTownPlace(id) } : launch(id);
      }
    },
    shown
  );
}
/** "Do it again" as a row of pictures, or null before anything has been practiced. */
function recentRow() {
  const things = lastThings();
  if (!things.length) return null;
  const row = el("section", undefined, "recent-row"),
    grid = el("div", undefined, "recent-grid"),
    h = el("h3", "Do it again");
  h.id = "recent-title";
  row.setAttribute("aria-labelledby", h.id);
  // A button for each thing to do again, with its picture. Switch scanning reaches these after the main choices.
  for (const t of things) {
    const b = button(t.label, t.open, "recent-tile");
    b.dataset.secondaryScan = "true";
    grid.append(pictureTiles.dress(b, t.scene));
  }
  row.append(h, grid);
  return row;
}
