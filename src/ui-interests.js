/** ui-interests.js — The interests picker and the "Try this today" card on Home. */
function openInterests() {
  const dialog = dayWorkspace.open("My interests", { tools: false });
  dialog.classList.add("interests");
  dialog.append(el("p", "Pick the things you like. Stories, games and suggestions that fit move to the top.", "vs-note"));
  const grid = el("div", undefined, "goal-grid");
  /** Draws the interest buttons, pressed for the ones chosen. */
  const draw = () => {
    const chosen = interestTags.load();
    grid.replaceChildren(
      ...interestTags.list.map(i => {
        // A button for each interest, pressed when chosen.
        const on = chosen.includes(i.id);
        const b = button(
          "",
          /** Chooses this interest, or takes it off, and keeps the focus on it. */
          () => {
            interestTags.save(on ? chosen.filter(x => x !== i.id) : [...chosen, i.id]);
            draw();
            grid.querySelector('[data-interest="' + i.id + '"]')?.focus();
          },
          "goal-tile" + (on ? " is-on" : "")
        );
        b.dataset.interest = i.id;
        b.setAttribute("aria-pressed", String(on));
        b.append(el("span", i.pic, "goal-pic"), el("span", i.label));
        return b;
      })
    );
  };
  draw();
  dialog.append(grid);
}
practiceSettings.register({ id: "interests", label: "My interests", type: "action", run: openInterests });

/** Everything "Try this today" can suggest, in priority order. */
function suggestionCandidates() {
  /** What has been tried on this device, or nothing if it can't be read. */
  const log = (() => {
    try {
      return activityLog.load();
    } catch {
      return [];
    }
  })();
  const tried = (type, id) => log.some(e => e.type === type && e.id === id);
  const out = [];
  const next = dayWorkspace.now?.();
  if (next && next.label)
    out.push({ id: "day:" + next.id, label: next.label + " (next on My day)", open: () => dayWorkspace.openSteps(next.id), tried: false });
  // Something like a story from a few days ago, in a new place (item 119).
  const again = comeBack.due(log, storyList.offered, activityLog.dayKey(new Date()));
  if (again)
    out.push({
      id: "again:" + again.id,
      label: "Practice again: " + again.title,
      due: true,
      open: () => openSkillsPractice(again.id),
      tried: false
    });
  const ev = townEvents.eventFor(new Date());
  out.push({
    id: ev.id,
    label: "This week: the " + ev.title.toLowerCase(),
    open: () => openTownEvent(ev.id),
    tried: tried("event-joined", ev.id)
  });
  const games = { memory: openMemoryGame, find: openFindGame, route: openRouteGame, sort: openSortGame, lemonade: openLemonadeStand };
  // Each game, marked if it has been tried.
  for (const [id, open] of Object.entries(games))
    out.push({
      id,
      label: "Play " + (playCorner.tiles.find(t => t.id === id)?.label || id),
      open: () => open(),
      tried: tried("game-tried", id)
    });
  // Each first place, marked if it has been visited.
  for (const [id, label] of dayKit.catalog) out.push({ id, label, open: () => launchPractice(id), tried: tried("place-visited", id) });
  // Each story offered, marked if it was finished.
  for (const s of storyList.offered)
    out.push({ id: s.id, label: "Practice: " + s.title, open: () => openSkillsPractice(s.id), tried: tried("story-ended", s.id) });
  return out;
}
/** "Pick something for me": one thing at a time, only when someone asks. Nothing is saved. */
function openPickForMe() {
  const S = todaySuggestion,
    dialog = dayWorkspace.open("Pick something for me"),
    page = el("div");
  dialog.classList.add("lessons", "pick-for-me");
  dialog.append(page);
  const all = suggestionCandidates().filter(c => c.open);
  let last = null;
  /** Shows one suggestion, different from the last, with another and go. */
  (function draw(focus) {
    const pick = S.shuffle(all, last),
      h = el("h3", "How about this?");
    h.tabIndex = -1;
    last = pick.id;
    page.replaceChildren(
      h,
      el("p", pick.label, "pick-name"),
      button(
        "Open it",
        /** Closes this and opens what was suggested. */
        () => {
          dialog.close();
          pick.open();
        },
        "vs-primary"
      ),
      button("Something else", () => draw(true)),
      button("Nothing right now", () => dialog.close())
    );
    if (focus) h.focus();
  })();
}
/** Today's suggestion card on the home page, unless it is turned off. Null when there is nothing to show. */
function suggestionCard() {
  const S = todaySuggestion,
    key = activityLog.dayKey(new Date());
  if (!practiceSettings.flag(S.FLAG, true).get()) return null;
  let state = S.cleanState(null, key);
  try {
    state = S.cleanState(JSON.parse(localStorage.getItem(S.KEY) || "null"), key);
  } catch {}
  if (state.hidden) return null;
  /** Saves Try this today. A browser that won't store it changes nothing. */
  const save = () => {
    try {
      localStorage.setItem(S.KEY, JSON.stringify(state));
    } catch {}
  };
  const box = el("section", undefined, "try-today");
  box.dataset.catalog = "try-today";
  box.setAttribute("aria-label", "Try this today");
  /** Draws today's pick with go and not today. With nothing left to suggest, the card goes away. */
  const draw = () => {
    const pick = S.pick(suggestionCandidates(), key, { dismissed: state.dismissed, interests: interestTags.load() });
    if (!pick) {
      box.remove();
      return;
    }
    const go = button(pick.label, () => pick.open(), "try-today-go");
    /** Skips this suggestion and shows another. */
    const other = button("Something else", () => {
      state.dismissed.push(pick.id);
      save();
      draw();
      box.querySelector(".try-today-go")?.focus();
    });
    /** Hides Try this today. */
    const later = button("Not now", () => {
      state.hidden = true;
      save();
      box.remove();
      announce("Okay. No suggestion today.");
    });
    // In switch scanning, these buttons come after the screen's main buttons.
    for (const b of [go, other, later]) b.dataset.secondaryScan = "true";
    box.replaceChildren(el("p", "Try this today", "event-kicker"), go, el("div", undefined, "try-today-tools"));
    box.querySelector(".try-today-tools").append(other, later);
  };
  draw();
  return box;
}
