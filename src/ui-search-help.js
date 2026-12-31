/**
 * ui-search-help.js — The helpers in Find something (roadmap items 821 and 823–830): topics and faces to pick, what a word means,
 * things to do or stories, why something matched, look-alikes side by side, where a result lives, and the way back to it.
 * Each function returns what to put on the screen for what is asked now (`ask`), and changes it with `set`. The rules are in
 * search-help.js.
 */
/** A picture over its words, to pick one of a few. */
function findPick(label, scene, fn, pressed) {
  const b = button("", fn, "find-pick");
  b.append(scene, el("span", label));
  if (pressed !== undefined) b.setAttribute("aria-pressed", String(pressed));
  return b;
}
/** The face of someone in town, for a button. */
function findFace(name) {
  const box = el("span", undefined, "find-face");
  box.setAttribute("aria-hidden", "true");
  box.append(cropCharacter(characterIllustration(name, "waiting"), "0 0 240 200"));
  return box;
}
/** The pieces of what is asked: a person, and each word that came from a picture. Each has a way to take it out (827). */
function searchPieces(ask, set) {
  const row = [],
    /** One piece. Pressing it takes it away, and the others stay. */
    piece = (name, take) => {
      const b = button("", take, "find-piece");
      b.append(el("span", name), toolIcon("no"));
      b.setAttribute("aria-label", "Take away " + name);
      return b;
    };
  if (ask.person) row.push(piece(ask.person, () => set({ ...searchHelp.anew, person: null, text: ask.text, pieces: ask.pieces })));
  if (!ask.pieces || !ask.text.trim()) return row;
  // Each word that came from a picture.
  for (const word of ask.text.trim().split(/\s+/)) {
    const rest = searchHelp.without(ask.text, word);
    row.push(piece(word, () => set({ ...searchHelp.anew, text: rest, pieces: !!rest })));
  }
  if (!ask.adding) row.push(button("Add another picture", () => set({ adding: true }, ".find-ideas button"), "find-add"));
  return row;
}
/** Where a search can start: topics, a face, or what was found before. */
function searchIdeas(ask, set, back) {
  if (ask.faces) return searchFaces(ask, set);
  const used = ask.text.toLowerCase().split(/\s+/),
    topics = el("div", undefined, "goal-grid"),
    out = [topics];
  // A picture for each topic that isn't in the words yet.
  for (const [word, picture] of searchTopics.filter(([word]) => !used.includes(word.toLowerCase()))) {
    const b = pictureTile(picture, word, () =>
      set({ ...searchHelp.anew, text: (ask.adding ? ask.text.trim() + " " : "") + word, pieces: true }, ".find-count")
    );
    b.classList.add("find-idea");
    topics.append(b);
  }
  if (ask.adding) return [...out, button("Not now", () => set({ adding: false }), "find-more")];
  const row = el("div", undefined, "page-links"),
    before = lastSearch.asked;
  if (before)
    row.append(button("Back to what I found: " + [before.person, before.text.trim()].filter(Boolean).join(", "), back, "page-link"));
  row.append(
    button(
      "Look for a person",
      /** Loads who is in what, then shows the faces. */
      () => practiceDoors.load("searchPeople").then(ok => ok && set({ faces: true, manyFaces: false }, ".find-ideas .find-pick")),
      "page-link"
    )
  );
  return [...out, row];
}
/** The people in town, those who are in most activities first (824). Eight at a time is enough to look over. */
function searchFaces(ask, set) {
  const names = Object.keys(searchPeople).sort((a, b) => searchPeople[b].in.length - searchPeople[a].in.length),
    grid = el("div", undefined, "find-picks"),
    row = el("div", undefined, "page-links");
  // A face for each person.
  for (const name of names.slice(0, ask.manyFaces ? names.length : 8))
    grid.append(findPick(name, findFace(name), () => set({ ...searchHelp.anew, person: name, text: "" }, ".find-count")));
  if (!ask.manyFaces) row.append(button("See more people", () => set({ manyFaces: true }, ".find-pick:nth-child(9)"), "page-link"));
  row.append(button("Back to topics", () => set({ faces: false }, ".find-idea"), "page-link"));
  return [el("p", "Who are you looking for?", "find-ask"), grid, row];
}
/** What can be asked about the results. Only what fits them is there. */
function searchQuestions({ ask, set, found, shown, meaning, kinds, empty, count, dialog, go }) {
  const out = [];
  if (empty) {
    // Words that have nothing together may have something alone (828).
    const words = searchHelp.alone(ask.text, count);
    if (!words.length) return out;
    const row = el("div", undefined, "page-links");
    // A button for each word, with how much it finds.
    for (const { word, matches } of words)
      row.append(
        button(
          "Only “" + word + "”: " + matches + (matches === 1 ? " match" : " matches"),
          () => set({ ...searchHelp.anew, text: word, pieces: ask.pieces }, ".find-count"),
          "page-link"
        )
      );
    return [el("p", "One word alone finds something.", "find-ask"), row];
  }
  if (meaning) {
    const picks = el("div", undefined, "find-picks");
    // A picture for each thing the word can mean. Pressing the same one again takes it back.
    meaning.picks.forEach((pick, i) =>
      picks.append(findPick(pick.label, pictureTiles.figure(pick.scene), () => set({ meant: ask.meant === i ? null : i }), ask.meant === i))
    );
    out.push(el("p", meaning.ask, "find-ask"), picks);
  }
  if (kinds)
    out.push(
      pickRow(
        "Show",
        [
          ["all", "Everything"],
          ["do", "Things to do"],
          ["story", "Stories"]
        ],
        () => [ask.kind],
        kind => set({ kind, open: [] })
      )
    );
  const pair = searchHelp.twinsIn(shown);
  if (pair) out.push(...searchTwins(pair, ask, set, go, shown));
  const canWhy = !!ask.text.trim() && shown.some(e => searchIndex.reasons(ask.text, e).length),
    canWhere = shown.some(e => wayFinder.pathOf(searchHelp.tileOf(e)));
  if (canWhy || canWhere) {
    const box = el("details", undefined, "setting-fold find-extra");
    box.open = ask.more;
    box.addEventListener("toggle", () => (ask.more = box.open));
    box.append(
      el("summary", "Help with these results"),
      pickRow(
        "Show with each result",
        [...(canWhy ? [["why", "Why it matched"]] : []), ...(canWhere ? [["where", "Where it is in the menu"]] : [])],
        () => ["why", "where"].filter(k => ask[k]),
        k => set({ [k]: !ask[k], more: true }),
        true
      )
    );
    out.push(box);
  }
  return out;
}
/** Two that are easy to mix up: a line that says so, and on request each one with what someone does there (829). */
function searchTwins(pair, ask, set, go, shown) {
  const both = pair.map(t => ({ ...t, entry: shown.find(e => searchHelp.keyOf(e) === t.key) })),
    line = el("p", undefined, "helper-line");
  line.append(
    el("span", both.map(t => t.entry.title).join(" and ") + " are alike."),
    button(ask.twins ? "Hide this" : "How are they different?", () => set({ twins: !ask.twins }))
  );
  if (!ask.twins) return [line];
  const cards = el("div", undefined, "find-twins");
  // Each one with its picture, what someone does there, and its own button.
  for (const { entry, does } of both) {
    const card = el("section");
    card.append(
      pictureTiles.figure(entry.scene.slice(1)),
      el("h3", entry.title),
      el("p", does),
      button("Open " + entry.title, () => go(entry), "vs-primary")
    );
    cards.append(card);
  }
  return [line, cards];
}
/** What stands under one result: the whole outing for one part of it, why it matched, and where it lives. */
function searchExtras(entry, ask, go, dialog) {
  const out = [];
  if (entry.type === "moment") {
    const tile = playCorner.tiles.find(t => t.id === searchHelp.tileOf(entry)),
      b = button("Start from the beginning", () => go(entry, () => tile.open()), "find-second");
    b.setAttribute("aria-label", "Start from the beginning: " + tile.label);
    out.push(b);
  }
  if (ask.why && ask.text.trim()) {
    const why = searchIndex.reasons(ask.text, entry),
      same = why.filter(w => w.typed === w.found).map(w => "“" + w.found + "”");
    if (same.length) out.push(el("p", "This is also about " + same.join(" and ") + ".", "find-why"));
    // One line for each word that led to another word.
    for (const { typed, found } of why.filter(w => w.typed !== w.found))
      out.push(el("p", "“" + typed + "” goes with “" + found + "”.", "find-why"));
  }
  const path = ask.where && wayFinder.pathOf(searchHelp.tileOf(entry));
  if (path) {
    const row = el("div", undefined, "find-way"),
      name = wayNames(path)[2],
      /** Closes search and shows the way. The results stay ready under Find. */
      way = (label, show) => {
        const b = button(label, () => {
          lastSearch.asked = { ...ask, key: searchHelp.keyOf(entry), top: dialog.scrollTop };
          dialog.close();
          show(path.id);
        });
        b.setAttribute("aria-label", label + ": " + name);
        return b;
      };
    row.append(way("Show me", showWhere), way("One press at a time", startWay));
    out.push(el("p", wayLine(path), "find-why"), row);
  }
  return out;
}
/**
 * Comes back to the results when the window that was opened from them closes (826). Not when someone went to another page, opened
 * something else on the way, or searched again.
 * @param {any} opened What opening returned: maybe a promise, when files had to load first.
 */
function searchReturn(opened, entry) {
  const mine = ++lastSearch.opened,
    at = mode + " " + mainPages.now();
  // Settings and staff courses are places of their own to go on from.
  if (["setting", "course"].includes(entry.type)) return;
  Promise.resolve(opened).then(() => {
    const here = [...document.querySelectorAll("dialog[open]")].pop();
    if (mine !== lastSearch.opened) return;
    /** Opens the results again, once whatever closed the window is done. */
    const back = () =>
      setTimeout(() => {
        if (mine === lastSearch.opened && !document.querySelector("dialog[open]") && at === mode + " " + mainPages.now())
          openSearch("", { back: true });
      });
    if (here) here.addEventListener("close", back, { once: true });
    // Someone can close the window before all of it is here. A note that offers to try again stays on its own.
    else if (!document.querySelector(".load-retry")) back();
  });
}
