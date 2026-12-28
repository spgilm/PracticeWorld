/**
 * ui-together-games.js — The five games of "Play together". The table around them, the names and the turns are in ui-together.js; the rules are in together.js.
 * `ui` holds the parts of the window a game uses. `robot` is the name of the character who plays along, or null when two people play.
 */
"use strict";

/** Café for two: one takes the order, the other makes it. Then they swap. */
function togetherCafe(ui) {
  const { T, robot, later, menu, nameOf, table, both, pause } = ui;
  const C = T.cafe,
    t = table("Café for two", () => togetherCafe(ui)),
    order = el("div", undefined, "cafe-order"),
    tray = el("p", undefined, "cafe-tray"),
    shelf = el("div", undefined, "goal-grid"),
    /** Takes a break, or goes on. The partner played by the app waits too. */
    rest = button("Take a break", () => {
      paused = !paused;
      rest.textContent = paused ? "Go on" : "Take a break";
      rest.setAttribute("aria-pressed", String(paused));
      t.said.textContent = paused ? "A break. The customers can wait." : "";
      draw();
      if (!paused) turn();
    });
  let s = C.start(),
    paused = false;
  rest.setAttribute("aria-pressed", "false");
  /** Draws the order and the counter. The robot plays the other job when playing alone. */
  function draw() {
    const mine = !robot || C.maker(s) === 1,
      list = el("ul");
    // Each thing in the order, marked once it is made.
    for (const id of s.order) {
      const [, name, pic] = C.find(id),
        li = el("li", pic + " " + name + (s.made.includes(id) ? ", done" : ""));
      li.classList.toggle("is-made", s.made.includes(id));
      list.append(li);
    }
    order.replaceChildren(
      el("strong", "Order " + (s.orders + 1)),
      list,
      authoredLineButton("Read it out", () => "One " + C.words(s) + ", please.")
    );
    tray.textContent = "On the tray: " + (s.made.map(id => C.find(id)[1].toLowerCase()).join(", ") || "nothing yet") + ".";
    shelf.replaceChildren(
      ...C.menu.map(([id, name, pic]) => {
        // A button for each thing on the menu.
        const b = button("", () => put(id), "goal-tile");
        b.dataset.thing = id;
        b.append(el("span", pic, "goal-pic"), el("span", name));
        b.disabled = paused || !mine || s.made.includes(id);
        return b;
      })
    );
    t.turn.textContent = paused
      ? "You’re on a break."
      : robot
        ? s.reader === 1
          ? "You read the order. " + robot + " makes it."
          : robot + " reads the order. You make it."
        : nameOf(s.reader) + " reads the order. " + nameOf(C.maker(s)) + " makes it.";
  }
  /** Puts an item on the tray, or says it isn't on this order. */
  function put(id, focus = true) {
    const before = s;
    s = C.put(s, id);
    t.said.textContent = s === before ? C.find(id)[1] + " isn’t on this order. You can listen again." : C.find(id)[1] + " is on the tray.";
    draw();
    if (C.ready(s)) return finished();
    if (focus) (shelf.querySelector('[data-thing="' + id + '"]:not(:disabled)') || shelf.querySelector("button:not(:disabled)"))?.focus();
  }
  /** The order is ready. The two players swap jobs for the next one. */
  function finished() {
    globalThis.practiceEvents?.emit("game-tried", { id: "together" });
    t.said.textContent = "Order " + (s.orders + 1) + " is ready. The customer says thank you!";
    /** Starts the next order with the jobs swapped. */
    const go = () => {
      s = C.next(s);
      t.more.replaceChildren(rest);
      t.said.textContent = "You swapped jobs.";
      draw();
      turn();
      (shelf.querySelector("button:not(:disabled)") || rest).focus();
    };
    if (robot)
      t.more.replaceChildren(
        button("Swap jobs, one more order", go, "vs-primary"),
        button("That’s enough for me", () => menu(true))
      );
    else both(t.more, t.said, "One more order", go);
    t.more.firstChild.focus();
  }
  /** A character makes the order one thing at a time. */
  function turn() {
    if (!robot || C.maker(s) === 1 || paused) return;
    /** Makes the next thing in the order, unless it is a break. */
    later(() => {
      if (paused) return;
      const left = s.order.find(id => !s.made.includes(id));
      if (!left) return;
      put(left, false);
      if (!C.ready(s)) turn();
    }, pause() + 500);
  }
  t.board.append(order, tray, shelf);
  t.more.append(rest);
  t.said.textContent = "There’s no clock. You can take a break at any time.";
  draw();
  turn();
}

/** Four in a row. */
function togetherFour(ui) {
  const { T, robot, later, nameOf, turnWords, table, pause } = ui;
  const F = T.four,
    t = table("Four in a row", () => togetherFour(ui));
  let s = F.start(),
    mine = 0;
  const grid = el("div", undefined, "four-board"),
    drops = el("div", undefined, "four-drops"),
    cells = [];
  grid.setAttribute("role", "img");
  // A drop button above each column.
  for (let c = 0; c < F.W; c++) drops.append(button("▼", () => go(c)));
  [...drops.children].forEach((b, c) => b.setAttribute("aria-label", "Drop in column " + (c + 1)));
  // A cell for each place on the board.
  for (let i = 0; i < F.W * F.H; i++) {
    const d = el("span");
    cells.push(d);
    grid.append(d);
  }
  /** The whole board in words, for people who don't see it. */
  const words = () => {
    /** Where player p's pieces are, written out for a screen reader. */
    const n = p => {
      const l = s.cells.map((v, i) => (v === p ? "column " + ((i % F.W) + 1) + " row " + (F.H - Math.floor(i / F.W)) : "")).filter(Boolean);
      return nameOf(p) + ": " + (l.join(", ") || "none");
    };
    return "Board. " + n(1) + ". " + n(2) + ".";
  };
  /** Shows the marks on the grid, the winning line and the last move. */
  function draw() {
    /** Each cell shows whose piece is there, the winning line, and the last piece played. */
    cells.forEach((d, i) => {
      d.className = s.cells[i] ? "is-" + s.cells[i] : "";
      if (s.line?.includes(i)) d.classList.add("is-line");
      if (s.last === i) d.classList.add("is-last");
    });
    grid.setAttribute("aria-label", words());
    const waiting = robot && s.turn !== 1;
    /** A column can be played when it isn't full and it isn't the app's turn. */
    [...drops.children].forEach((b, c) => {
      b.disabled = waiting || !F.moves(s).includes(c);
    });
  }
  /** A piece goes into column `c`. `said` is what the character says with it. `mine` is the column the person used last. */
  function go(c, said) {
    const p = s.turn;
    if (p === 1) mine = c;
    s = F.play(s, c);
    if (said) t.said.textContent = robot + ": “" + said + "” " + robot + " played column " + (c + 1) + ".";
    draw();
    if (F.over(s)) return t.end(s.won || 3);
    t.turn.textContent = turnWords(s.turn);
    if (robot && s.turn === 2)
      /** The app's partner thinks, then plays. */
      later(() => {
        const m = F.think(s);
        go(m.move, m.say);
      }, pause());
    else if (p === 2 && robot)
      (drops.children[mine].disabled ? drops.querySelector("button:not(:disabled)") : drops.children[mine])?.focus();
  }
  t.board.append(drops, grid);
  t.turn.textContent = turnWords(1);
  t.said.textContent = "Get four of your color in a line: across, down or slanted.";
  draw();
}

/** Find the pairs, taking turns. A pair means another go. */
function togetherPairs(ui) {
  const { T, robot, later, nameOf, turnWords, table, pause } = ui;
  const G = T.pairs,
    t = table("Find the pairs", () => togetherPairs(ui));
  let s = G.start(6);
  const grid = el("div", undefined, "pairs-board"),
    score = el("p", undefined, "together-score");
  /** A button for each card. */
  const cards = s.cards.map((c, i) => {
    const b = button("", () => turn(i));
    grid.append(b);
    return b;
  });
  /** Shows the memory cards: face up when they are open. */
  function draw() {
    /** Each card face up or down, and who found it. */
    cards.forEach((b, i) => {
      const open = G.open(s, i),
        c = s.cards[i];
      b.textContent = open ? c.pic : "";
      b.className = (open ? "is-up" : "") + (s.found[i] ? " is-found-" + s.found[i] : "");
      b.setAttribute(
        "aria-label",
        "Card " + (i + 1) + ": " + (open ? c.name + (s.found[i] ? ", found by " + nameOf(s.found[i]) : "") : "face down")
      );
      b.disabled = (robot && s.turn === 2) || s.found[i] !== undefined;
    });
    score.textContent = nameOf(1) + ": " + G.score(s, 1) + " · " + nameOf(2) + ": " + G.score(s, 2);
  }
  /** Turns a card. With two up, it waits a moment, then keeps or turns back the pair. */
  function turn(i) {
    if (s.up.length === 2 || G.open(s, i)) return;
    s = G.flip(s, i);
    draw();
    t.said.textContent = s.up.map(k => s.cards[k].name).join(" and ") + ".";
    if (s.up.length === 2)
      /** Keeps a matching pair or turns both back, then checks whether the game is over. */
      later(() => {
        const before = s.turn;
        s = G.settle(s);
        draw();
        if (G.over(s)) {
          const a = G.score(s, 1),
            b = G.score(s, 2);
          return t.end(a === b ? 3 : a > b ? 1 : 2);
        }
        t.turn.textContent = (s.turn === before ? "A pair! Go again. " : "") + turnWords(s.turn);
        if (robot && s.turn === 2) later(bot, pause());
      }, 1200);
    else if (robot && s.turn === 2) later(bot, pause());
  }
  const bot = () => turn(G.think(s));
  t.board.append(score, grid);
  t.turn.textContent = turnWords(1);
  t.said.textContent = "Turn over two cards. A pair means you go again. There is no clock.";
  draw();
}

/** Checkers. The squares a piece can go to are marked. */
function togetherCheckers(ui) {
  const { T, robot, later, nameOf, turnWords, table, pause } = ui;
  const C = T.checkers,
    t = table("Checkers", () => togetherCheckers(ui));
  let s = C.start(),
    held = null;
  const grid = el("div", undefined, "checkers-board"),
    cells = [],
    /** Ends this turn after a jump, when more jumps could follow. */
    stop = button("Stop my turn here", () => {
      s = C.stop(s);
      held = null;
      after();
    });
  grid.setAttribute("role", "group");
  grid.setAttribute("aria-label", "Checkers board");
  // The 64 squares. Only the dark ones are played on, so only they are buttons.
  for (let i = 0; i < 64; i++) {
    const dark = (Math.floor(i / 8) + (i % 8)) % 2 === 1;
    if (!dark) {
      grid.append(el("span", undefined, "is-light"));
      cells.push(null);
      continue;
    }
    const b = button("", () => tap(i));
    b.dataset.box = i;
    grid.append(b);
    cells.push(b);
  }
  const piece = v => (v ? nameOf(C.side(v)) + (robot && C.side(v) === 1 ? "r " : "’s ") + (C.king(v) ? "king" : "piece") : "empty");
  /** Draws the checkers board: pieces, the one held, where it can go, and whose turn it is. */
  function draw() {
    const can = new Set(C.moves(s).map(m => m.from)),
      to = held === null ? [] : C.from(s, held).map(m => m.to),
      mine = !robot || s.turn === 1;
    /** One square: its piece, kings, the held piece and the squares it can move to. */
    cells.forEach((b, i) => {
      if (!b) return;
      const v = s.cells[i];
      b.className =
        (v ? "is-" + C.side(v) + (C.king(v) ? " is-king" : "") : "") + (held === i ? " is-held" : "") + (to.includes(i) ? " is-to" : "");
      b.setAttribute(
        "aria-label",
        C.name(i) +
          ": " +
          piece(v) +
          (held === i ? ", picked up" : to.includes(i) ? ", you can go here" : mine && can.has(i) ? ", can move" : "")
      );
      b.disabled = !mine || !(can.has(i) || to.includes(i));
    });
    stop.hidden = s.must === null || !mine;
  }
  /** Moves the piece held, if this square is a place it can go. Otherwise picks this piece up, or puts it down. */
  function tap(i) {
    if (held !== null && C.from(s, held).some(m => m.to === i)) return move({ from: held, to: i });
    held = held === i ? null : i;
    draw();
    t.said.textContent = held === null ? "" : "Now pick where it goes. The boxes with a dot are okay.";
  }
  /** Makes a move and says what happened, including a piece taken. */
  function move(m, said) {
    const n = C.count(s, T.other(s.turn));
    s = C.play(s, m);
    const took = n > C.count(s, T.other(C.side(s.cells[m.to])));
    t.said.textContent =
      (said ? robot + ": “" + said + "” " : "") + "To " + C.name(m.to) + "." + (took ? " One piece is off the board." : "");
    held = s.must;
    after(m.to);
  }
  /** After a move: the result if the game is over, otherwise whose turn it is or a jump to make. */
  function after(at) {
    draw();
    const r = C.result(s);
    if (r) return t.end(r);
    t.turn.textContent = s.must !== null ? "You can jump again, or stop." : turnWords(s.turn);
    if (robot && s.turn === 2)
      /** The app's partner thinks, then moves. */
      later(() => {
        const m = C.think(s);
        move(m.move, m.say);
      }, pause());
    else (cells[at] && !cells[at].disabled ? cells[at] : grid.querySelector("button:not(:disabled)"))?.focus();
  }
  t.board.append(grid, stop);
  t.turn.textContent = turnWords(1);
  t.said.textContent = "Pieces move on a slant. Jump over a piece to take it. Reach the far side to get a king.";
  draw();
}

/** Questions to ask each other. Every one can be skipped. */
function togetherAsk(ui) {
  const { T, robot, nameOf, table } = ui;
  const t = table("Questions to ask", () => togetherAsk(ui)),
    deck = [...T.questions].sort(() => Math.random() - 0.5),
    card = el("div", undefined, "question-card"),
    text = el("p");
  let i = 0,
    p = 1;
  card.append(text);
  /** Shows the question and says who answers it. */
  const show = () => {
    text.textContent = deck[i % deck.length];
    t.turn.textContent = robot ? (p === 1 ? "You answer this one." : "Ask " + robot + " this one.") : nameOf(p) + " answers this one.";
    t.said.textContent = "";
  };
  /** On to the next question, for the other person. */
  const next = () => {
    i++;
    p = T.other(p);
    show();
  };
  t.board.append(card);
  t.more.append(
    button("Next question", next, "vs-primary"),
    /** Skips this question. */
    button("Skip this one", () => {
      i++;
      show();
    }),
    authoredLineButton("Read aloud", () => text.textContent)
  );
  show();
  if (robot)
    t.more.append(
      /** Shows what the app's partner would answer. */
      button("Hear " + robot + "’s answer", () => {
        t.said.textContent =
          robot +
          " says, “" +
          [
            "Good question! I’d have to think.",
            "I like that one. Something with friends and food.",
            "Hmm. For me, it’s music and a sunny day.",
            "I’d say it’s the little things."
          ][i % 4] +
          " How about you?”";
      })
    );
}
