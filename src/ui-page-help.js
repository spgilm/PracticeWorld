/**
 * ui-page-help.js — "Help with this page", at the end of See more and at the top of Everything (roadmap items 831–839): keep a
 * picture in its place, look at the next order, start a page fresh, the usual pictures for one visit, the last two pages, a few
 * pictures at a time, one part of the long list, and a mark in it. The rules are in page-help.js and most-used.js.
 */

/* ---- A few pictures at a time (837) ---- */
/** Which part of See more was open on each page, for this visit. */
const foursAt = new Map();
/**
 * Shows the pictures of See more a few at a time.
 * @param {HTMLElement} inside The inside of See more, already filled.
 * @param {number} size How many at a time.
 */
function showFours(inside, size) {
  const grid = inside.querySelector(".page-tiles"),
    page = mainPages.now();
  if (!grid || grid.children.length <= size || inside.querySelector(".fours-row")) return;
  const row = el("div", undefined, "fours-row"),
    count = el("p"),
    tiles = [...grid.children];
  count.setAttribute("role", "status");
  const back = button("Before", () => turn(-1), "fours-back"),
    next = button("Next", () => turn(1), "fours-next");
  /** Shows one part, and only the buttons that lead somewhere. */
  function draw() {
    const { page: at, last, from, to } = pageHelp.part(tiles.length, foursAt.get(page) || 0, size);
    foursAt.set(page, at);
    tiles.forEach((tile, i) => (tile.hidden = i < from || i >= to));
    count.textContent = (to - from === 1 ? from + 1 : from + 1 + " to " + to) + " of " + tiles.length;
    back.hidden = at === 0;
    next.hidden = at === last;
  }
  /** Goes on or back. The button that was pressed keeps the keyboard, or the other one when it's gone. */
  function turn(by) {
    foursAt.set(page, (foursAt.get(page) || 0) + by);
    draw();
    (by > 0 ? (next.hidden ? back : next) : back.hidden ? next : back).focus();
  }
  row.append(back, count, next);
  grid.after(row);
  grid.addEventListener("reveal", event => {
    const i = tiles.findIndex(tile => tile.dataset.tile === event.detail);
    if (i < 0) return;
    foursAt.set(page, Math.floor(i / size));
    draw();
  });
  draw();
}
/** Turns to the part of See more that has this picture, when it shows a few at a time. */
function revealTile(id) {
  document.querySelector("#screen .page-more .page-tiles")?.dispatchEvent(new CustomEvent("reveal", { detail: id }));
}

/* ---- The long list: one part of it (839), and a mark (838) ---- */
globalThis.longList = (() => {
  "use strict";
  // The part that shows, where the list was before, the name that is marked, and whether marks can be set now. For this visit.
  let only = null,
    at = 0,
    marked = null,
    marking = false;
  const page = () => document.querySelector('#screen .world-home[data-page="all"]');
  /** The names in the list that can hold a mark: of its sections and groups, not of the cards at the top. */
  const names = p => [...p.querySelectorAll(":scope>h3,:scope>section>h3,:scope>.world-catalog-section>summary")];
  /** A line that says what is on, with the button that turns it off. */
  function line(words, ...buttons) {
    const box = el("p", undefined, "helper-line");
    box.append(el("span", words), ...buttons);
    return box;
  }
  /** Shows only one part of the list. */
  function show(topic) {
    at = scrollY;
    only = topic;
    marking = false;
    restore(page());
    scrollTo(0, 0);
    document.querySelector(".long-part h3")?.focus();
    announce("Only " + mainPages.titleOf(topic) + " is shown.");
  }
  /** The whole list again, where it was. */
  function whole() {
    only = null;
    restore(page());
    scrollTo(0, at);
    page()?.querySelector(".page-help-door")?.focus({ preventScroll: true });
    announce("The whole list is back.");
  }
  /** Lets someone pick a name to mark. */
  function mark() {
    marking = true;
    only = null;
    restore(page());
    page()?.querySelector(".long-mark-this")?.focus();
  }
  /** Goes to the name that is marked. */
  function jump() {
    const name = page() && names(page()).find(n => n.dataset.mark);
    if (!name) return;
    name.tabIndex = name.matches("summary") ? 0 : -1;
    name.scrollIntoView({ block: "start" });
    name.focus({ preventScroll: true });
  }
  /** Sets or takes away the mark, and draws the list's helpers again. */
  function setMark(words) {
    marked = words;
    marking = false;
    restore(page());
    announce(words ? "Marked: " + words + "." : "The mark is gone.");
  }
  /** Puts back what was on, after the list is drawn. ui-everything.js calls it each time. */
  function restore(p) {
    if (!p) return;
    p.querySelectorAll(".long-part,.long-mark,.long-mark-this,.long-marking").forEach(n => n.remove());
    // Hide everything apart from the title when one part shows.
    for (const child of p.children) if (!child.matches("h2,.sr-status")) child.hidden = !!only;
    if (only) {
      const part = el("section", undefined, "long-part"),
        name = el("h3", mainPages.titleOf(only));
      name.tabIndex = -1;
      part.append(
        line("Only one part of the list is shown.", button("Show the whole list", whole)),
        name,
        mainPages.grid(pageTopics.find(only).tiles)
      );
      p.append(part);
      return;
    }
    // Put the mark on its name, and a button beside every name while someone is choosing.
    for (const name of names(p)) {
      const words = name.dataset.words || (name.dataset.words = name.textContent.trim());
      if (words === marked) name.dataset.mark = "true";
      else delete name.dataset.mark;
      if (!marking) continue;
      const b = button("Mark this", () => setMark(words), "long-mark-this");
      b.setAttribute("aria-label", "Mark this: " + words);
      if (name.matches("summary")) name.parentElement.before(b);
      else name.after(b);
    }
    if (marking) {
      const top = line(
        "Press Mark this at the place to remember.",
        button("Never mind", () => ((marking = false), restore(p), p.querySelector(".page-help-door")?.focus()))
      );
      top.classList.add("long-marking");
      p.querySelector(".page-help-door")?.after(top);
    }
    if (marked) {
      const foot = line(
        "Your mark: " + marked,
        button("Go there", jump),
        button("Take it away", () => setMark(null))
      );
      foot.classList.add("long-mark");
      p.append(foot);
    }
  }
  /** Forgets the part, the mark and what is being chosen. */
  function clear() {
    only = marked = null;
    marking = false;
    restore(page());
  }
  return { show, mark, restore, clear };
})();

/* ---- The window ---- */
/** Help with the page that is open. It starts with up to four things to pick, and shows one at a time. */
function openPageHelp() {
  const page = mainPages.now(),
    name = mainPages.titleOf(page),
    dialog = dayWorkspace.open("Help with this page", { tools: false }),
    box = el("div", undefined, "page-help");
  dialog.append(box);
  // Whether the page has to be drawn again when the window closes.
  let changed = false;
  dialog.addEventListener("close", () => changed && mainPages.now() === page && mode === "home" && mainPages.show(page), { once: true });
  /** Closes the window, then does something on the page. */
  const then = run => () => {
    changed = false;
    dialog.close();
    run();
  };
  /** Shows one thing in place of the choices, with the way back to them. */
  function view(title, ...nodes) {
    const head = el("h3", title);
    head.tabIndex = -1;
    box.replaceChildren(head, ...nodes, button("Back to the choices", start, "page-help-back"));
    head.focus();
  }
  /** The choices. The long list has its own two. */
  function start() {
    const grid = el("div", undefined, "goal-grid");
    if (page === "all")
      grid.append(
        pictureTile("📋", "Show one part of the list", parts),
        pictureTile(
          "📍",
          "Mark my place",
          then(() => globalThis.longList.mark())
        )
      );
    else grid.append(pictureTile("📌", "Change these pictures", pictures), pictureTile("🖼️", "A few pictures at a time", fours));
    grid.append(
      pictureTile("🧭", "Where was I?", where),
      pictureTile(
        "👉",
        "Show me the way",
        then(() => openSearch("", { where: true }))
      )
    );
    box.replaceChildren(el("p", "You are on " + name + ".", "vs-note"), grid);
  }
  /** The last two pages, to go back to (836). */
  function where() {
    const pages = pageHelp.before(mainPages.trail(), page),
      row = el("div", undefined, "vs-actions");
    row.append(
      ...pages.map(key =>
        button(
          mainPages.titleOf(key),
          then(() => mainPages.show(key))
        )
      )
    );
    view("Where was I?", el("p", pages.length ? "Before " + name + ", you were here:" : "You haven’t been on another page yet."), row);
  }
  /** All pictures of See more together, or a few at a time (837). */
  function fours() {
    view(
      "A few pictures at a time",
      el("p", "See more can show all its pictures together, or a few at a time with Next."),
      pickRow(
        "Pictures in See more",
        [
          ["all", "All together"],
          ["few", "A few at a time"]
        ],
        () => [mainPages.byFours.get() ? "few" : "all"],
        value => {
          mainPages.byFours.set(value === "few");
          changed = true;
        }
      )
    );
  }
  /** One part of the long list (839). */
  function parts() {
    const field = el("label", "Which part?", "vs-field"),
      pick = el("select");
    // The parts of life, the kinds of fun, and the town.
    for (const [group, list] of [
      ["Practice", pageTopics.practice],
      ["Play", [...pageTopics.play, pageTopics.town]]
    ]) {
      const set = el("optgroup");
      set.label = group;
      set.append(...list.map(t => new Option(t.title, t.id)));
      pick.append(set);
    }
    field.append(pick);
    view(
      "Show one part of the list",
      field,
      button(
        "Show this part",
        then(() => globalThis.longList.show(pick.value)),
        "vs-primary"
      )
    );
  }

  /* ---- The first pictures (831–835) ---- */
  let why = false,
    next = false,
    undo = null;
  /** Everything on this page that is counted: on Home, Practice and Play that is what is inside the smaller pages, too. */
  const idsHere = () => {
    const topics = { home: pageTopics.all, practice: pageTopics.practice, play: [...pageTopics.play, pageTopics.town] }[page] || [
      pageTopics.find(page)
    ];
    return new Set(topics.flatMap(t => t.tiles.map(pageTopics.idOf)));
  };
  /** Whether a picture is first because it's used a lot. A picture of a page counts what is inside. */
  const used = id => (pageTopics.find(id)?.tiles.map(pageTopics.idOf) || [id]).some(x => myUse.of(x, page));
  /** Changes the saved order of this page, and draws the window again. */
  function order(change, words, focus) {
    myUse.setPage(page, change);
    changed = true;
    pictures(focus);
    announce(words);
  }
  /** One of the first pictures: what it is, why it is there, and a button to keep it there. */
  function spot(tile, slot, free) {
    const item = el("li"),
      words = el("div"),
      pinned = myUse.page(page).pin?.[0] === tile.id;
    words.append(el("strong", tile.label));
    if (why)
      words.append(
        el(
          "p",
          pageHelp.why({
            id: tile.id,
            pinned,
            favorite: page === "home" && playCorner.favorites().includes(tile.id),
            used: used(tile.id),
            topic: !!pageTopics.find(tile.id)
          })
        )
      );
    if (free) {
      const keep = button("Keep it here", () =>
        order(
          { pin: pinned ? undefined : [tile.id, slot] },
          pinned ? tile.label + " can move again." : tile.label + " stays in this place.",
          '[data-keep="' + tile.id + '"]'
        )
      );
      keep.dataset.keep = tile.id;
      keep.setAttribute("aria-label", "Keep it here: " + tile.label);
      keep.setAttribute("aria-pressed", String(pinned));
      words.append(keep);
    }
    item.append(pictureTiles.figure(typeof tile.scene === "string" ? pictureTiles.scenes[tile.scene] || ["street"] : tile.scene), words);
    return item;
  }
  /** The first pictures of this page, and what can be changed about them. */
  function pictures(focus) {
    const free = !practiceDisplay.isLocked(),
      list = el("ol", undefined, "page-spots"),
      nodes = [],
      /** A button that shows or hides something in this window. */
      toggle = (label, on, flip) => {
        const b = button(label, () => {
          flip();
          pictures('[data-toggle="' + label + '"]');
        });
        b.dataset.toggle = label;
        b.setAttribute("aria-pressed", String(on));
        return b;
      };
    list.append(...mainPages.pictures(page).map((tile, i) => spot(tile, i, free && !myUse.usual())));
    if (!myUse.on())
      nodes.push(el("p", "“Put what I use most first” is off in Settings, so pictures stay in their usual order.", "vs-note"));
    if (!free) nodes.push(el("p", "Setup is locked, so the order stays as it is.", "vs-note"));
    nodes.push(list);
    const row = el("div", undefined, "vs-actions");
    row.append(
      toggle("Why are these first?", why, () => (why = !why)),
      toggle("What comes first next time?", next, () => (next = !next))
    );
    nodes.push(row);
    if (next) {
      const later = el("ol", undefined, "page-next");
      later.append(...mainPages.pictures(page, true).map(tile => el("li", tile.label)));
      nodes.push(el("p", "The next time you open PracticeWorld, this page starts with:"), later);
    }
    const more = el("div", undefined, "vs-actions");
    if (free)
      more.append(
        button("Start this page fresh", () => {
          const here = idsHere(),
            counts = Object.fromEntries(Object.entries(myUse.load()).filter(([id]) => here.has(id)));
          undo = myUse.page(page);
          order(
            { pin: undefined, from: counts },
            "This page is back in its usual order. Your other pages and favorites are the same.",
            "h3"
          );
        })
      );
    more.append(
      button(
        myUse.usual() ? "Use my order again" : "Usual pictures for this visit",
        then(() => {
          myUse.setUsual(!myUse.usual());
          mainPages.show(page);
        })
      )
    );
    nodes.push(more);
    if (undo) {
      const line = el("p", undefined, "helper-line");
      line.append(
        el("span", "This page started fresh."),
        button("Undo", () => {
          const was = undo;
          undo = null;
          order({ pin: was.pin, from: was.from }, "Your order is back.", "h3");
        })
      );
      nodes.push(line);
    }
    view("The first pictures on " + name, ...nodes);
    if (typeof focus === "string") box.querySelector(focus)?.focus();
  }
  start();
}
