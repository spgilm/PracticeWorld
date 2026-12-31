/** ui-play-corner.js — The list of games and tools. Features register a tile here. topics.js says which page each one is on,
 * and the long list ("See everything") shows them all with section(). */
const playCorner = (() => {
  const tiles = [];
  /** The groups on the long list are the pages of the main menu (topics.js), so an activity sits under the same name everywhere. */
  const groupsOf = (page, topics) => topics.map(t => ({ page, title: t.title, ids: t.tiles.map(pageTopics.idOf) }));
  const groups = [
    { page: "play", title: "Something for today", ids: pageTopics.quick.play },
    ...groupsOf("play", [...pageTopics.play, pageTopics.town]),
    ...groupsOf("skills", [...pageTopics.practice, { title: "Talk", tiles: Object.keys(pageTopics.elsewhere) }])
  ];
  /** Adds a tile. Opening it, from anywhere, counts as one use (most-used.js). */
  function register({ open, ...rest }) {
    const tile = {
      ...rest,
      /** Opens it, and counts the use for Most used. What didn't open doesn't count, however often someone tried (970). */
      open: () => {
        // Trying again after a lost connection comes back here, so it counts, too.
        const opened = practiceDoors.opening({ ...rest, again: tile.open }, open),
          count = done => done !== false && myUse.note(rest.id);
        if (opened?.then) opened.then(count, () => {});
        else count();
        return opened;
      }
    };
    const i = tiles.findIndex(t => t.id === tile.id);
    if (i >= 0) tiles[i] = tile;
    else tiles.push(tile);
  }
  /** Up to eight tiles someone put first, in their own order. Each player has their own (item 319). */
  const FAVORITES = "practiceworld.my-tiles.v1";
  /** My favorite play tiles, saved on this device, or none. */
  const favorites = () => {
    try {
      const v = JSON.parse(localStorage.getItem(FAVORITES) || "[]");
      return (Array.isArray(v) ? [...new Set(v)] : []).filter(id => tiles.some(t => t.id === id)).slice(0, 8);
    } catch {
      return [];
    }
  };
  const groupOf = id => groups.find(g => g.ids.includes(id)) || groups[0];
  /** One page's groups. @param {string} page "play" or "skills". */
  function section(page = "play") {
    const box = el("div", undefined, "play-corner");
    box.dataset.catalog = page === "play" ? "play-corner" : "skill-corner";
    // What someone likes comes first, inside each group.
    const ordered = globalThis.interestTags ? interestTags.rank(tiles, interestTags.load()) : tiles,
      first = favorites(),
      mine = { page: "play", title: "My favorites", ids: first };
    // Each group of pictures on this page, with My favorites first on the Play page.
    for (const group of [...(page === "play" && first.length ? [mine] : []), ...groups.filter(g => g.page === page)]) {
      const part = el("section"),
        h = el("h3", group.title),
        grid = el("div", undefined, "picture-row picture-row-small play-corner-grid");
      h.id = "group-" + group.title.toLowerCase().replaceAll(" ", "-");
      part.setAttribute("aria-labelledby", h.id);
      const here =
        group === mine
          ? first.map(id => tiles.find(t => t.id === id))
          : ordered.filter(t => groupOf(t.id) === group && !first.includes(t.id));
      // A picture button for each tile in the group, dressed with its picture when it has one.
      for (const t of here) {
        const b = worldTile(t.label, t.open, t.icon, t.tone);
        b.classList.add("play-corner-tile");
        b.dataset.tile = t.id;
        b.dataset.secondaryScan = "true";
        if (pictureTiles.has(t.id)) pictureTiles.dress(b, t.id);
        grid.append(b);
      }
      if (!grid.children.length) continue;
      part.append(h, grid);
      box.append(part);
    }
    return box;
  }
  return { register, section, tiles, groups, FAVORITES, favorites };
})();
