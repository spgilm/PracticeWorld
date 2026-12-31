/** ui-games.js — Memory match, Find it, Bus route puzzle, Sort it and the Lemonade stand. Each game
 * opens in its own dialog, works by tap, mouse or keyboard, and has no timer and no score. */
function gameFrame(id, title, intro) {
  const dialog = dayWorkspace.open(title);
  dialog.classList.add("mini-game", "game-" + id);
  dialog.addEventListener("close", stopSpeech, { once: true });
  const status = el("p", intro, "game-status");
  status.setAttribute("role", "status");
  const body = el("div", undefined, "game-body");
  dialog.append(status, body);
  // After the window opens, so a new sticker shows on it and not behind it.
  globalThis.practiceEvents?.emit("game-tried", { id });
  /** Says something below the game and to a screen reader. */
  const tell = text => {
    status.textContent = text;
    announce(text);
  };
  return { dialog, status, body, tell };
}
const gameSeed = () => Math.floor(Math.random() * 2 ** 31);

/** Memory match. `size` is the number of cards; `seed` makes the same deal again. */
function openMemoryGame(size = 8, seed = gameSeed()) {
  const f = gameFrame("memory", "Memory match", "Flip two cards to find a pair. Take your time.");
  // `who` is the person whose turn it is when two people share the board, or null when someone plays alone (783).
  let state = memoryGame.deal(seed, size),
    who = null;
  const grid = el("div", undefined, "memory-grid");
  // pageChoices selects its first page right away; that first call needs no new deal.
  const sizes = pageChoices(
    "How many cards",
    memoryGame.sizes.map(n => [String(n), n + " cards"]),
    String(size),
    key => {
      if (Number(key) !== state.cards.length) {
        state = memoryGame.deal(gameSeed(), Number(key));
        f.body.querySelector(".memory-again")?.remove();
        draw();
        goTo(who && 0);
        f.tell("New game with " + key + " cards.");
      }
    }
  );
  const turn = el("div", undefined, "memory-turn"),
    whose = el("strong"),
    person = n => "Person " + (n + 1),
    yours = () => person(who) + ", it’s your turn.";
  turn.append(
    whose,
    /** Lets the other person go on. A card that is up stays up, so they can look for its pair. */
    button("Pass", () => {
      const up = state.up.length === 1 ? " The " + state.cards[state.up[0]].label.toLowerCase() + " stays up." : "";
      f.tell(person(who) + " passed." + up + " " + (who ? person(0) : person(1)) + ", it’s your turn.");
      goTo(1 - who);
    })
  );
  /** Shows whose turn it is. */
  function goTo(n) {
    who = n;
    turn.hidden = n === null || memoryGame.done(state);
    if (n !== null) {
      whose.textContent = yours();
      turn.dataset.person = n + 1;
    }
  }
  const people = pickRow(
    "Who is playing",
    [
      ["one", "Just me"],
      ["two", "Two people"]
    ],
    () => [who === null ? "one" : "two"],
    /** One person or two, on the same cards. Changing it keeps the board. */
    v => {
      goTo(v === "two" ? 0 : null);
      f.tell(v === "two" ? "Take turns on one board. Every pair is for both of you. " + yours() : "You play alone now. The cards stay.");
    }
  );
  f.body.append(sizes, people, turn, grid);
  goTo(null);
  /** All cards as they are now. `focus` is the card that keeps the keyboard. */
  function draw(focus) {
    grid.replaceChildren();
    grid.dataset.size = state.cards.length;
    /** A button for each card: face up while turned or matched, face down otherwise. */
    state.cards.forEach((card, i) => {
      const open = state.up.includes(i) || state.matched.includes(i);
      const b = button("", () => pick(i), "memory-card" + (open ? " is-open" : "") + (state.matched.includes(i) ? " is-matched" : ""));
      b.setAttribute("aria-label", "Card " + (i + 1) + ", " + (open ? card.label : "face down"));
      if (open) {
        const icon = toolIcon(card.key);
        icon.classList.add("memory-icon");
        b.append(icon, el("span", card.label));
      } else b.append(el("span", "?", "memory-back"));
      if (state.matched.includes(i)) b.setAttribute("aria-disabled", "true");
      grid.append(b);
    });
    if (focus !== undefined) grid.children[focus]?.focus();
  }
  /** Turns card `i` over and says what happened. */
  function pick(i) {
    const before = state;
    state = memoryGame.flip(state, i);
    const card = state.cards[i],
      two = who !== null;
    if (two) goTo(memoryGame.next(state, who));
    if (state.event === "first") f.tell(card.label + ". Find the other one.");
    else if (state.event === "miss")
      f.tell(state.cards[state.up[0]].label + " and " + card.label + " are different. " + (two ? yours() : "Flip another card."));
    else if (state.event === "match") f.tell("A pair: two " + card.label + "s." + (two ? " " + yours() : ""));
    else if (state.event === "done") {
      f.tell(two ? "You found all the pairs together!" : "You found all the pairs!");
      f.body.append(
        button(
          "Play again",
          /** Deals a new game with the same number of cards. */
          () => {
            state = memoryGame.deal(gameSeed(), state.cards.length);
            f.body.querySelector(".memory-again")?.remove();
            draw(0);
            goTo(who && 0);
            f.tell("New game.");
          },
          "vs-primary memory-again"
        )
      );
    }
    if (before !== state) draw(i);
  }
  draw();
}

/** Find it: things on a list, hidden in a busy scene. The rules in find-game.js place them. */
function openFindGame(sceneId = "kitchen", seed = gameSeed()) {
  const f = gameFrame("find", "Find it", "Find the things on the list.");
  let state = findGame.round(sceneId, seed);
  const list = el("ul", undefined, "find-list"),
    field = el("div", undefined, "find-scene");
  const scenes = pageChoices(
    "Places",
    Object.entries(findGame.scenes).map(([id, s]) => [id, s.title]),
    sceneId,
    /** Starts a round in another scene. */
    key => {
      if (key === state.scene) return;
      state = findGame.round(key, gameSeed());
      f.body.querySelector(".find-again")?.remove();
      draw();
      f.tell("Now: " + findGame.scenes[key].title + ".");
    }
  );
  field.setAttribute("role", "group");
  field.setAttribute("aria-label", "Things in the picture");
  f.body.append(scenes, el("h3", "Find these", "find-heading"), list, field);
  /** The list and the scene, with what has been found marked in both. */
  function draw() {
    list.replaceChildren(
      ...state.want.map(id => {
        // Each thing to find, marked once found.
        const it = state.items.find(x => x.id === id),
          li = el("li", undefined, state.found.includes(id) ? "is-found" : "");
        const pic = el("span", it.pic, "find-pic");
        pic.setAttribute("aria-hidden", "true");
        li.append(pic, el("span", it.label + (state.found.includes(id) ? " (found)" : "")));
        return li;
      })
    );
    field.dataset.scene = state.scene;
    field.replaceChildren(
      ...state.items.map((it, i) => {
        // A button for each thing in the scene, tipped a little this way or that.
        const b = button(it.pic, () => choose(it.id), "find-item" + (state.found.includes(it.id) ? " is-found" : ""));
        b.setAttribute("aria-label", it.label);
        b.style.setProperty("--r", ((i * 37) % 11) - 5 + "deg");
        return b;
      })
    );
  }
  /** The person picked `id`: found, already found, or not on the list. */
  function choose(id) {
    state = findGame.pick(state, id);
    const left = state.want.filter(x => !state.found.includes(x)).map(x => state.items.find(i => i.id === x).label);
    if (state.event === "found") f.tell("Found the " + state.item.label.toLowerCase() + ". Still to find: " + left.join(", ") + ".");
    else if (state.event === "other") f.tell("That's the " + state.item.label.toLowerCase() + ". Look for: " + left.join(", ") + ".");
    else if (state.event === "again") f.tell("You already found the " + state.item.label.toLowerCase() + ".");
    else if (state.event === "done") f.tell("You found everything on the list!");
    const at = [...field.children].findIndex(b => b.getAttribute("aria-label") === state.item?.label);
    draw();
    field.children[at]?.focus();
    if (state.event === "done")
      f.body.append(
        button(
          "Find more",
          /** Starts a new round in the same scene. */
          () => {
            state = findGame.round(state.scene, gameSeed());
            f.body.querySelector(".find-again")?.remove();
            draw();
            f.tell("A new list.");
          },
          "vs-primary find-again"
        )
      );
  }
  draw();
}

/**
 * A piece of road for one square, turned to meet the squares it joins: straight, a curve, a T, a crossing or an end.
 * The drawing is a little bigger than the square (see .route-road), so the road runs on across the gap.
 * @param {string[]} sides Any of up, right, down and left. None draws a short piece on its own.
 * @param {boolean} [isStop] Home or the place: only a short driveway, so the picture on it stays clear.
 * @returns {SVGElement} A decorative drawing; the square's name says the same in words.
 */
function roadPiece(sides, isStop) {
  const ends = { up: "50 0", right: "100 50", down: "50 100", left: "0 50" },
    at = sides.map(side => ends[side]),
    shape = isStop
      ? at.map(end => "M" + end + "l.1 .1").join("")
      : at.length === 2
        ? "M" + at[0] + "Q50 50 " + at[1]
        : at.map(end => "M50 50L" + end).join("") || "M30 50H70",
    piece = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  piece.setAttribute("viewBox", "0 0 100 100");
  piece.setAttribute("preserveAspectRatio", "none");
  piece.setAttribute("class", "route-road");
  piece.setAttribute("aria-hidden", "true");
  // Each road piece is three paths on top of each other: the edge, the road and its line.
  for (const part of ["edge", "surface", "line"]) {
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("class", "route-road-" + part);
    path.setAttribute("d", shape);
    piece.append(path);
  }
  return piece;
}

/** Bus route puzzle: lay road from home to a place. `cursor` is the square that has the keyboard. */
function openRouteGame(levelIndex = 0) {
  const f = gameFrame("route", "Bus route puzzle", "Lay road from home to the place. Pick a square to add or remove road.");
  // `picking` is true while the next square someone picks becomes the stop.
  let state = routeGame.start(levelIndex),
    cursor = 0,
    picking = false;
  const heading = el("h3"),
    grid = el("div", undefined, "route-grid"),
    tools = el("div", undefined, "day-actions");
  grid.setAttribute("role", "grid");
  f.body.append(heading, grid, tools);
  const names = { H: "Home", D: "Destination", "#": "Building", "=": "Road already there" };
  /** The board as it is now. Each piece of road turns to meet its neighbors (roadPiece). */
  function draw(focus) {
    const level = routeGame.levels[state.level],
      { rows, cols } = routeGame.size(level);
    heading.textContent = "Level " + (state.level + 1) + " of " + routeGame.levels.length + ": get to " + level.to;
    grid.style.setProperty("--cols", cols);
    grid.replaceChildren();
    grid.setAttribute("aria-label", "Town map, " + rows + " rows by " + cols + " columns");
    // A row of the town map at a time.
    for (let r = 0; r < rows; r++) {
      const row = el("div", undefined, "route-row");
      row.setAttribute("role", "row");
      // A button for each place in the row: home, the goal, a building, or ground for road.
      for (let c = 0; c < cols; c++) {
        const i = r * cols + c,
          kind = routeGame.cell(level, i),
          road = state.roads.includes(i),
          stop = state.stop === i,
          closed = state.closed === i;
        const b = button(
          kind === "H" ? "🏠" : kind === "D" ? "⭐" : kind === "#" ? "🏢" : stop ? "🚏" : closed ? "🚧" : "",
          () => (picking ? setStop(i) : place(i)),
          "route-cell kind-" +
            (kind === "." ? "empty" : { H: "home", D: "goal", "#": "building", "=": "road" }[kind]) +
            (road ? " is-road" : "") +
            (closed ? " is-closed" : "")
        );
        b.setAttribute("role", "gridcell");
        const sides = routeGame.joins(level, state.roads, i).map(([side]) => side),
          isRoad = road || kind === "=";
        if (isRoad || sides.length) b.prepend(roadPiece(sides, !isRoad));
        b.setAttribute(
          "aria-label",
          (closed ? "Closed" : kind === "." ? (road ? "Road" : "Empty") : names[kind]) +
            (stop ? ", your stop" : "") +
            ", row " +
            (r + 1) +
            ", column " +
            (c + 1) +
            (isRoad ? (sides.length ? ", joins " + sides.join(" and ") : ", joins nothing yet") : "")
        );
        b.tabIndex = i === cursor ? 0 : -1;
        b.dataset.cell = i;
        if (kind !== "." || closed) b.setAttribute("aria-disabled", "true");
        row.append(b);
      }
      grid.append(row);
    }
    if (focus) grid.querySelector('[data-cell="' + cursor + '"]')?.focus();
    tools.replaceChildren(
      button("Show a hint", hint),
      /** Takes every road piece away. A closed square opens again, too. */
      button("Clear the road", () => {
        state = { ...state, roads: [], closed: null };
        draw();
        f.tell("Road cleared.");
      }),
      picking
        ? button("Never mind the stop", () => pickStop(false))
        : state.stop === null
          ? button("Add a stop on the way", () => pickStop(true))
          : /** Takes the stop away. The road stays. */
            button("Take the stop away", () => {
              state = { ...state, stop: null };
              draw();
              if (routeGame.arrives(state)) finish();
              else f.tell("The stop is gone. Your road is still there.");
              tools.querySelector("button:nth-child(3)").focus();
            })
    );
    grid.classList.toggle("is-picking", picking);
    if (routeGame.arrives(state)) goOn();
    else if (state.closed !== null) offerOpen();
  }
  /** Waits for someone to pick a square for the stop, or stops waiting. */
  function pickStop(on) {
    picking = on;
    draw(on);
    if (!on) tools.querySelector("button:nth-child(3)").focus();
    f.tell(on ? "Pick an open square for the stop." : "No stop. Go on with your road.");
  }
  /** Puts the stop on square `i`, if the bus could get there. */
  function setStop(i) {
    cursor = i;
    if (!routeGame.canStop(state, i)) {
      draw(true);
      f.tell("The bus can’t stop there. Pick an open square.");
      return;
    }
    picking = false;
    state = { ...state, stop: i };
    draw(true);
    if (routeGame.arrives(state)) finish();
    else f.tell("Your stop is there. Now lay road past the stop to " + routeGame.levels[state.level].to + ".");
  }
  /** Adds or removes road on square `i`, then says whether the bus can get there. */
  function place(i) {
    cursor = i;
    const level = routeGame.levels[state.level];
    if (routeGame.cell(level, i) !== ".") {
      f.tell("Road goes on empty squares.");
      draw(true);
      return;
    }
    if (i === state.closed) {
      f.tell("This square is closed. Go around it.");
      draw(true);
      return;
    }
    state = routeGame.toggle(state, i);
    draw(true);
    if (routeGame.arrives(state)) finish();
    else
      f.tell(
        state.stop !== null && routeGame.isConnected(level, state.roads)
          ? "The road gets to " + level.to + ". It still has to go past your stop."
          : state.roads.includes(i)
            ? "Road added."
            : "Road removed."
      );
  }
  /** Says that the bus gets there. */
  function finish() {
    const level = routeGame.levels[state.level];
    f.tell(
      state.closed !== null
        ? "You found another way! The bus can get to " + level.to + "."
        : state.stop === null
          ? "The bus can get to " + level.to + "!"
          : "The bus goes past your stop and gets to " + level.to + "!"
    );
  }
  /** After a finished road, someone can go on, or close one square and find another way around it (785). */
  function goOn() {
    const next = state.level + 1 < routeGame.levels.length,
      closing = routeGame.canClose(state);
    tools.append(
      next
        ? button(
            "Next level",
            /** Goes on to the next level. */
            () => {
              state = routeGame.start(state.level + 1);
              cursor = 0;
              draw(true);
              f.tell("Level " + (state.level + 1) + ".");
            },
            "vs-primary"
          )
        : el("p", "You finished every level.", "vs-note")
    );
    if (closing !== null)
      tools.append(
        /** Closes one square. The rest of the road stays. */
        button("Close one square", () => {
          state = routeGame.close(state, closing);
          cursor = closing;
          draw(true);
          f.tell("One square is closed today. The rest of your road is still there. Find a way around it.");
        })
      );
    else if (state.closed !== null) offerOpen();
  }
  /** A way back from a closed square: it opens again, with its road on it. */
  function offerOpen() {
    tools.append(
      button("Open the square again", () => {
        cursor = state.closed;
        state = routeGame.reopen(state);
        draw(true);
        finish();
      })
    );
  }
  /** Points to the next square of a good route. */
  function hint() {
    const i = routeGame.hint(state);
    if (i === null) {
      f.tell("Your road already follows a good route. Check for gaps.");
      return;
    }
    cursor = i;
    draw(true);
    grid.querySelector('[data-cell="' + i + '"]')?.classList.add("is-hint");
    const { cols } = routeGame.size(routeGame.levels[state.level]);
    f.tell("Try row " + (Math.floor(i / cols) + 1) + ", column " + ((i % cols) + 1) + ".");
  }
  /** Arrow keys move around the map, staying inside it. */
  grid.addEventListener("keydown", event => {
    const { rows, cols } = routeGame.size(routeGame.levels[state.level]);
    const move = { ArrowRight: [0, 1], ArrowLeft: [0, -1], ArrowDown: [1, 0], ArrowUp: [-1, 0] }[event.key];
    if (!move) return;
    event.preventDefault();
    const r = Math.min(rows - 1, Math.max(0, Math.floor(cursor / cols) + move[0])),
      c = Math.min(cols - 1, Math.max(0, (cursor % cols) + move[1]));
    cursor = r * cols + c;
    // Only the place moved to can be reached with Tab.
    for (const b of grid.querySelectorAll(".route-cell")) b.tabIndex = Number(b.dataset.cell) === cursor ? 0 : -1;
    grid.querySelector('[data-cell="' + cursor + '"]')?.focus();
  });
  draw();
}

/** Sort it: a set of things and where they go. Job tasks and kits use the same board. */
function openSortGame(setId = "laundry") {
  const f = gameFrame("sort", "Sort it", "Pick a thing, then pick where it goes."),
    board = el("div");
  let shown = setId;
  /** Offers to sort again when the sorting is done. */
  const again = () => {
    const b = button("Sort again", () => draw(shown), "vs-primary sort-again");
    board.append(b);
  };
  /** Shows the sort board for this set. */
  const draw = key => {
    shown = key;
    sortBoard(board, key, { tell: f.tell, onDone: again });
  };
  f.body.append(
    pageChoices(
      "What to sort",
      Object.entries(sortGame.sets).map(([id, s]) => [id, s.title]),
      setId,
      /** Shows another set to sort, unless it is shown already. */
      key => {
        if (key === shown && board.children.length) return;
        const first = !board.children.length;
        draw(key);
        if (!first) f.tell(sortGame.sets[key].title + ".");
      }
    ),
    board
  );
}

/** Make lemonade, then serve three customers and give change. */
function openLemonadeStand(seed = gameSeed()) {
  const f = gameFrame("lemonade", "Lemonade stand", "Make lemonade first, or go straight to the stand.");
  const L = lemonadeStand;
  let line = L.customers(seed, 3),
    served = 0,
    picked = [];
  f.body.append(sceneWithPeople("park", "lemonade-scene", ["Player"]));
  const stage = el("div", undefined, "lemonade-stage");
  f.body.append(stage);
  /** One step of making the lemonade. */
  function recipe(step = 0) {
    const [text, pic] = L.recipe[step];
    stage.replaceChildren(
      el("h3", "Make the lemonade · Step " + (step + 1) + " of " + L.recipe.length),
      el("p", pic, "lemon-pic"),
      el("p", text, "lemon-step")
    );
    const nav = el("div", undefined, "day-actions");
    if (step > 0) nav.append(button("Back", () => recipe(step - 1)));
    nav.append(
      step < L.recipe.length - 1 ? button("Next step", () => recipe(step + 1), "vs-primary") : button("Open the stand", serve, "vs-primary")
    );
    stage.append(nav);
    f.tell(text);
  }
  /** The next customer: the price, what they paid and the change to give. */
  function serve() {
    picked = [];
    if (served >= line.length) {
      stage.replaceChildren(
        el("h3", "Sold out!"),
        el("p", "You served " + line.length + " customers.", "vs-note"),
        button(
          "Serve more customers",
          /** Three new customers, after selling out. */
          () => {
            line = L.customers(gameSeed(), 3);
            served = 0;
            serve();
          },
          "vs-primary"
        )
      );
      f.tell("You served everyone.");
      return;
    }
    const c = line[served];
    const head = el("h3", c.name + " wants " + c.cups + " cup" + (c.cups > 1 ? "s" : "") + " (" + L.fmt(c.total) + ")");
    const paid = el(
      "p",
      c.name + " pays " + L.fmt(c.paid) + ". " + (c.change ? "Give " + L.fmt(c.change) + " in change." : "No change needed."),
      "lemon-paid"
    );
    const tray = el("p", "Change so far: $0.00", "lemon-tray");
    tray.setAttribute("aria-live", "polite");
    const coins = el("div", undefined, "lemon-money");
    coins.setAttribute("role", "group");
    coins.setAttribute("aria-label", "Bills and coins");
    // A button for each coin and bill.
    for (const [value, label] of L.money) {
      const b = button(
        label,
        /** Adds this coin or bill to the change. */
        () => {
          picked.push(value);
          update();
        },
        "lemon-coin"
      );
      b.dataset.value = value;
      coins.append(b);
    }
    const result = el("p", undefined, "vs-note");
    result.setAttribute("role", "status");
    const tools = el("div", undefined, "day-actions");
    tools.append(
      button("Hand over the change", check, "vs-primary"),
      /** Takes the last coin or bill back. */
      button("Take one back", () => {
        picked.pop();
        update();
      }),
      button("Count up for me", help)
    );
    const helper = el("ol", undefined, "lemon-help");
    stage.replaceChildren(head, paid, tray, coins, tools, result, helper);
    /** What the change adds up to so far. */
    function update() {
      tray.textContent =
        "Change so far: " +
        L.fmt(picked.reduce((a, b) => a + b, 0)) +
        (picked.length ? " (" + picked.map(v => L.money.find(m => m[0] === v)[1]).join(", ") + ")" : "");
    }
    /** Is it the right change? If not, the message says which way it's off. */
    function check() {
      const r = L.check(c, picked);
      result.textContent = r.message;
      f.tell(r.message);
      if (r.ok) {
        served++;
        tools.replaceChildren(button(served < line.length ? "Next customer" : "Finish", serve, "vs-primary"));
        tools.querySelector("button").focus();
      }
    }
    /** Counting up from the price to what was paid, one coin or bill at a time. */
    function help() {
      helper.replaceChildren(
        el("li", "Start at " + L.fmt(c.total) + "."),
        ...L.countUp(c).map(([, label, at]) => el("li", "Add a " + label.replace(/^\$/, "$") + " to make " + L.fmt(at) + "."))
      );
    }
    f.tell(head.textContent + ". " + paid.textContent);
  }
  stage.append(
    button("Make the lemonade", () => recipe(0), "vs-primary"),
    button("Go straight to the stand", serve)
  );
}
