/** ui-supporter.js — Goals 2.0 and the supporter view (behind a 3-second hold). */
function goalLinkButtons(goal) {
  const box = el("div", undefined, "goal-links");
  const games = { memory: openMemoryGame, find: openFindGame, route: openRouteGame, sort: openSortGame, lemonade: openLemonadeStand };
  const close = () => document.querySelector("dialog.goals[open]")?.close();
  // For each kind of link the goal has (stories, places, games and more), a button to each one.
  for (const [kind, ids] of Object.entries(goal.links))
    // One link: its words and what it opens.
    for (const id of ids) {
      let label = null,
        run = null;
      if (kind === "story") {
        const s = jobCommunity.stories.find(x => x.id === id);
        if (s) {
          label = s.title;
          /** Closes the goals and opens the story. */
          run = () => {
            close();
            openSkillsPractice(id);
          };
        } else if (id === "pet-vet") {
          label = "A visit to the vet";
          /** Closes the goals and opens the vet visit. */
          run = () => {
            close();
            openVetVisit();
          };
        }
      } else if (kind === "event") {
        const e = townEvents.events.find(ev => ev.stories.some(s => s.id === id));
        if (e) {
          label = e.stories.find(s => s.id === id).title + " (" + e.title + ")";
          /** Closes the goals and opens the event. */
          run = () => {
            close();
            openTownEvent(e.id);
          };
        }
      } else if (kind === "routine") {
        const a = dayKit.find(id);
        if (a) {
          label = a.label + " (add to My day)";
          /** Adds the routine to My day. */
          run = () => {
            dayWorkspace.addToDay(id);
            announce(a.label + " is on your day.");
          };
        }
      } else if (kind === "game") {
        if (games[id]) {
          label = playCorner.tiles.find(t => t.id === id)?.label || id;
          /** Closes the goals and opens the game. */
          run = () => {
            close();
            games[id]();
          };
        } else if (dayKit.practiceTargets.includes(id)) {
          label = (dayKit.games.find(x => x[0] === id) || [id, id])[1];
          /** Closes the goals and opens the game. */
          run = () => {
            close();
            launchPractice(id);
          };
        }
      } else if (kind === "place") {
        const c = dayKit.catalog.find(x => x[0] === id);
        if (c) {
          label = c[1];
          /** Closes the goals and opens the place. */
          run = () => {
            close();
            launchPractice(id);
          };
        }
      } else if (kind === "chapter") {
        const arc = storyChapters.arcOf(id);
        if (arc) {
          label = arc.title + " (story chapters)";
          /** Closes the goals and opens the story chapters. */
          run = () => {
            close();
            openChapters(id);
          };
        }
      }
      if (label) box.append(button(label, run, "goal-link"));
    }
  return box;
}
/** Pick goals and see how much each was practiced. */
function openGoals() {
  const dialog = dayWorkspace.open("My goals");
  dialog.classList.add("goals");
  const body = el("div");
  dialog.append(body);
  /** The goals in hand, then the ones to pick from. */
  function draw() {
    const chosen = goalLibrary.load(),
      log = activityLog.load();
    const mine = el("section", undefined, "goals-mine");
    mine.append(el("h3", "Working on"));
    if (!chosen.length) mine.append(el("p", "Pick up to " + goalLibrary.MAX + " goals from the pictures below.", "vs-note"));
    // A card for each goal being worked on, with how often it was practiced and its links.
    for (const id of chosen) {
      const goal = goalLibrary.find(id),
        n = goalLibrary.practiceCount(goal, log);
      const card = el("article", undefined, "goal-card");
      card.append(
        el("p", goal.pic, "goal-pic"),
        el("h4", goal.title),
        el("p", n ? "Practiced " + n + " time" + (n === 1 ? "" : "s") + "." : "Not practiced yet. Try one of these:", "goal-count"),
        goalLinkButtons(goal),
        /** Stops working on this goal. */
        button("Stop working on this goal", () => {
          goalLibrary.save(chosen.filter(x => x !== id));
          draw();
        })
      );
      mine.append(card);
    }
    const pick = el("section", undefined, "goals-pick");
    pick.append(el("h3", "Pick goals"));
    const full = chosen.length >= goalLibrary.MAX;
    if (full) pick.append(el("p", "You have " + goalLibrary.MAX + " goals. Take one off to pick another.", "vs-note"));
    const grid = el("div", undefined, "goal-grid");
    // A picture button for each goal, pressed if chosen.
    for (const goal of goalLibrary.goals) {
      const on = chosen.includes(goal.id);
      const b = button(
        "",
        /** Chooses this goal, or stops it, and keeps the focus on it. */
        () => {
          goalLibrary.save(on ? chosen.filter(x => x !== goal.id) : [...chosen, goal.id]);
          draw();
          body.querySelector('[data-goal="' + goal.id + '"]')?.focus();
        },
        "goal-tile" + (on ? " is-on" : "")
      );
      b.dataset.goal = goal.id;
      b.setAttribute("aria-pressed", String(on));
      b.append(el("span", goal.pic, "goal-pic"), el("span", goal.title));
      b.disabled = !on && full;
      grid.append(b);
    }
    pick.append(grid);
    body.replaceChildren(mine, pick);
  }
  draw();
}

/** Press and hold for three seconds, so the supporter view isn't opened by accident. */
function holdToOpen(label, open) {
  const dialog = dayWorkspace.open(label);
  dialog.classList.add("hold-gate");
  const note = el("p", "Hold the button for 3 seconds.", "vs-note");
  note.setAttribute("role", "status");
  const hold = button("Hold to open", () => {}, "setup-unlock hold-open");
  let timer = null;
  /** Counts the hold, about three seconds. */
  const start = () => {
    if (timer) return;
    hold.classList.add("is-holding");
    note.textContent = "Keep holding…";
    /** After three seconds, closes this and opens what was held for. */
    timer = setTimeout(() => {
      timer = null;
      dialog.close();
      open();
    }, 3000);
  };
  /** Let go too early: nothing opens. */
  const stop = () => {
    if (!timer) return;
    clearTimeout(timer);
    timer = null;
    hold.classList.remove("is-holding");
    note.textContent = "Hold the button for 3 seconds.";
  };
  hold.addEventListener("pointerdown", start);
  hold.addEventListener("pointerup", stop);
  hold.addEventListener("pointerleave", stop);
  /** Space or Enter held down counts as holding. */
  hold.addEventListener("keydown", e => {
    if ((e.key === " " || e.key === "Enter") && !e.repeat) {
      e.preventDefault();
      start();
    }
  });
  /** Letting go of Space or Enter stops the hold. */
  hold.addEventListener("keyup", e => {
    if (e.key === " " || e.key === "Enter") stop();
  });
  dialog.append(note, hold);
  hold.focus();
}
/** Opens the supporter view after a three-second hold. */
function openSupporterView() {
  holdToOpen("Open the supporter view", showSupporterView);
}
/** What was practiced, for a supporter. It opens after a hold, and stays on this device. */
function showSupporterView() {
  const NOTES = "practiceworld.supporter-notes.v1";
  const dialog = dayWorkspace.open("Supporter view", { tools: false });
  dialog.classList.add("supporter-view");
  /** The name of the player on this device, if there is one. */
  const who = (() => {
    try {
      return playerProfiles.label(playerProfiles.active(localStorage));
    } catch {
      return "";
    }
  })();
  const weeks = activityLog.weekly(activityLog.load(), 4);
  const summary = el("section", undefined, "supporter-summary");
  summary.append(
    el("p", (who ? who + " · " : "") + "Everything here stays on this device. These are counts of practice, not scores.", "vs-note")
  );
  const table = el("table");
  const cap = el("caption", "Practice by week");
  table.append(cap);
  const areas = [...new Set(Object.values(activityLog.areas))];
  const head = el("tr");
  head.append(el("th", "Week of"), ...areas.map(a => el("th", a)), el("th", "Total"));
  table.append(head);
  // A row for each of the last four weeks: how often each kind of practice happened, and the total.
  for (const w of weeks) {
    const tr = el("tr");
    const [y, m, d] = w.week.split("-").map(Number);
    tr.append(
      el("th", new Date(y, m - 1, d).toLocaleDateString("en-US", { month: "short", day: "numeric" })),
      ...areas.map(a => el("td", String(w.areas[a] || 0))),
      el("td", String(w.total))
    );
    table.append(tr);
  }
  summary.append(tableScopes(table));
  const recent = activityLog.load().slice(-8).reverse();
  /** The title of what was practiced, from its id. */
  const names = e =>
    e.type === "story-ended"
      ? jobCommunity.stories.find(s => s.id === e.id)?.title ||
        townEvents.events.flatMap(x => x.stories).find(s => s.id === e.id)?.title ||
        e.id
      : e.type === "routine-done"
        ? dayKit.find(e.id)?.label || "An activity of their own"
        : e.type === "game-tried"
          ? playCorner.tiles.find(t => t.id === e.id)?.label || e.id
          : e.type === "chapter-done"
            ? storyChapters.arcOf(e.group)?.chapters.find(c => c.id === e.id)?.title || e.id
            : e.type === "event-joined"
              ? townEvents.find(e.id)?.title || e.id
              : e.id;
  const list = el("ul", undefined, "supporter-recent");
  // Each recent practice, with its date.
  for (const e of recent) list.append(el("li", activityLog.areas[e.type] + ": " + names(e) + " (" + e.date + ")"));
  const goals = goalLibrary.load().map(goalLibrary.find);
  const goalBox = el("section");
  goalBox.append(
    el("h3", "Goals"),
    goals.length ? el("ul", undefined, "supporter-goals") : el("p", "No picture goals picked yet.", "vs-note")
  );
  // Each goal, with how often it was practiced.
  for (const g of goals)
    goalBox.querySelector("ul")?.append(el("li", g.title + ": practiced " + goalLibrary.practiceCount(g, activityLog.load()) + " times"));
  const stickers = el(
    "p",
    "Stickers earned: " + (typeof stickerView !== "undefined" ? stickerView.count() : 0) + " of " + stickerBook.catalog.length + "."
  );
  const notesLabel = el("label", "Private supporter notes (saved on this device only)", "vs-field"),
    notes = el("textarea");
  notes.id = "supporter-notes";
  notes.rows = 4;
  notes.maxLength = 2000;
  try {
    notes.value = localStorage.getItem(NOTES) || "";
  } catch {}
  /** Saves the supporter's notes as they are typed, on this device only. */
  notes.addEventListener("input", () => {
    try {
      localStorage.setItem(NOTES, notes.value);
    } catch {}
  });
  notesLabel.append(notes);
  const lock = el("label", "Lock setup tools and player switching"),
    box = el("input");
  box.type = "checkbox";
  box.id = "supporter-lock";
  box.checked = practiceDisplay.isLocked();
  /** Locks or unlocks the setup. */
  box.onchange = () => {
    practiceDisplay.setLocked(box.checked);
    announce(box.checked ? "Setup is locked." : "Setup is unlocked.");
  };
  lock.prepend(box);
  const tools = el("div", undefined, "day-actions");
  tools.append(
    /** Prints the weekly summary, the goals and the stickers. */
    button("Print summary", () =>
      printSheet("Practice summary" + (who ? " for " + who : ""), [
        summary.cloneNode(true),
        goalBox.cloneNode(true),
        stickers.cloneNode(true)
      ])
    ),
    /** Closes this and opens the goals. */
    button("Open goals", () => {
      dialog.close();
      openGoals();
    })
  );
  dialog.append(
    summary,
    el("h3", "Recently"),
    recent.length ? list : el("p", "Nothing practiced yet.", "vs-note"),
    goalBox,
    stickers,
    notesLabel,
    lock,
    tools
  );
}
