/** ui-play-corner.js — Game and tool tiles on the Play and Skills pages. Features register a tile; app.js asks
 * for each page's section while building Home. */
const playCorner = (() => {
  const tiles = [];
  /** Small groups with a name are easier to choose from than one long list. A tile that no group names lands in Games. */
  const groups = [
    {
      page: "play",
      title: "Games",
      ids: ["pick-for-me", "surprise", "memory", "find", "route", "sort", "jigsaw", "words", "together", "stickers"]
    },
    { page: "play", title: "Make things", ids: ["paint", "comic", "scene-maker", "music-maker", "make-story"] },
    { page: "play", title: "Garden, pets and a stand", ids: ["my-garden", "pet-school", "lemonade", "small-business"] },
    {
      page: "play",
      title: "Stories and town",
      ids: ["street-walk", "my-apartment", "town-map", "chapters", "event", "main-street", "album", "celebrate"]
    },
    {
      page: "skills",
      title: "Everyday life, hands on",
      ids: ["my-home", "out-in-town", "people-feelings", "health-visits", "work-hands-on", "phone-safety", "my-people", "my-choice"]
    },
    { page: "skills", title: "Talking with people", ids: ["conversations", "tone", "advocacy", "talk-board", "ai-partner"] },
    { page: "skills", title: "Phones and online", ids: ["practice-phone", "phone", "video", "texting", "social"] },
    { page: "skills", title: "At home", ids: ["recipes", "cook-along", "chores", "grocery-trip", "meds", "time", "money2", "washer"] },
    {
      page: "skills",
      title: "Health and feeling well",
      ids: ["body-map", "health-cards", "calm-plan", "movement", "wind-down", "place-sounds", "food-labels"]
    },
    { page: "skills", title: "My rights and choices", ids: ["decide", "voting", "letters", "home-choice"] },
    { page: "skills", title: "Finding a job", ids: ["careers", "job-shadow", "resume", "job-site", "application", "skills-tried"] },
    { page: "skills", title: "On the job", ids: ["job-tasks", "workday", "work-week", "pay-basics", "work-supports", "benefits"] }
  ];
  function register(tile) {
    const i = tiles.findIndex(t => t.id === tile.id);
    if (i >= 0) tiles[i] = tile;
    else tiles.push(tile);
  }
  /** Up to eight tiles someone put first, in their own order. Each player has their own (item 319). */
  const FAVORITES = "practiceworld.my-tiles.v1";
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
