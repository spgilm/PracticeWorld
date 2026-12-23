/** ui-together.js — Play together: two people on one device, or one person and a character (roadmap item 175). */
function openTogether(which) {
  const T = together,
    dialog = dayWorkspace.open("Play together"),
    page = el("div");
  dialog.classList.add("lessons", "together");
  dialog.append(page);
  const title = t => {
      const h = el("h3", t);
      h.tabIndex = -1;
      return h;
    },
    still = () => reduceMotion || document.body.classList.contains("reduce-motion");
  let names = ["Player 1", "Player 2"],
    robot = null,
    wait = null;
  const later = (run, ms) => {
    clearTimeout(wait);
    wait = setTimeout(() => {
      if (dialog.open) run();
    }, ms);
  };
  dialog.addEventListener("close", () => clearTimeout(wait), { once: true });
  const games = [
    ["four", "Four in a row", "🔵"],
    ["pairs", "Find the pairs", "🃏"],
    ["checkers", "Checkers", "🔴"],
    ["cafe", "Café for two", "☕"],
    ["ask", "Questions to ask", "💬"]
  ];
  function menu(focus) {
    clearTimeout(wait);
    const h = title("Who is playing?"),
      who = pickRow(
        "Who is playing?",
        [["two", "Two people here", "🧑‍🤝‍🧑"], ...T.partners.map(([id, n]) => [id, "Me and " + n])],
        () => [robot || "two"],
        v => {
          robot = v === "two" ? null : v;
          fields.hidden = !!robot;
        }
      ),
      fields = el("div", undefined, "day-actions");
    names.forEach((n, i) => {
      const input = el("input"),
        l = el("label", i ? "Second name (optional)" : "First name (optional)", "vs-field");
      input.maxLength = 16;
      input.autocomplete = "off";
      input.placeholder = "Player " + (i + 1);
      input.oninput = () => {
        names[i] = input.value.trim() || "Player " + (i + 1);
      };
      if (!/^Player \d$/.test(n)) input.value = n;
      l.append(input);
      fields.append(l);
    });
    fields.hidden = !!robot;
    const list = el("div", undefined, "lesson-choices");
    for (const [id, n, pic] of games) list.append(button(pic + " " + n, () => play(id), "lesson-entry"));
    page.replaceChildren(h, el("p", "Names are not saved. Nobody has to finish a game."), who, fields, el("h3", "Pick a game"), list);
    if (focus) h.focus();
  }
  const nameOf = p => (robot ? (p === 1 ? "You" : robot) : names[p - 1]),
    turnWords = p => (robot ? (p === 1 ? "Your turn." : robot + "’s turn.") : nameOf(p) + ", it’s your turn.");
  /** The frame every game shares: whose turn it is, what was said, kind words, and a way to stop. */
  function table(name, start) {
    const h = title(name),
      turn = el("p", undefined, "together-turn"),
      said = el("p", undefined, "together-said"),
      board = el("div"),
      more = el("div", undefined, "day-actions"),
      words = el("details", undefined, "together-words"),
      list = el("div", undefined, "day-actions");
    turn.setAttribute("role", "status");
    said.setAttribute("aria-live", "polite");
    for (const k of T.kind)
      list.append(
        button("“" + k + "”", () => {
          practiceAudio.readText(k);
          if (/stop/.test(k)) {
            clearTimeout(wait);
            said.textContent = robot ? robot + " says, “Sure. Thanks for playing!”" : "Stopping is always okay.";
          } else if (robot)
            said.textContent =
              robot + " says, “" + (/minute/.test(k) ? "Take your time." : /again/.test(k) ? "I’d like that!" : "Thanks!") + "”";
        })
      );
    words.append(el("summary", "Things to say"), list);
    page.replaceChildren(
      h,
      ...(robot ? [sceneWithPeople("gameroom", "together-scene", [{ name: "Player", doing: "wave" }, robot])] : []),
      turn,
      board,
      said,
      more,
      words,
      button("Pick another game", () => menu(true))
    );
    h.focus();
    return {
      turn,
      said,
      board,
      more,
      again: () => (robot ? more.replaceChildren(button("Play again", start, "vs-primary")) : both(more, said, "Play again", start)),
      end(p) {
        turn.textContent =
          p === 3
            ? "It’s a tie. Good game!"
            : robot
              ? p === 1
                ? "You won! “Good game!” says " + robot + "."
                : robot + " won. “Good game! Want to play again?”"
              : nameOf(p) + " won. Good game, both of you!";
        globalThis.practiceEvents?.emit("game-tried", { id: "together" });
        this.again();
        this.more.firstChild.focus();
      }
    };
  }
  /** Two people decide together: it goes on when both have said yes, and one "stop" is enough to stop. */
  function both(more, said, words, go) {
    const yes = new Set(),
      list = [1, 2].map(p => {
        const b = button(nameOf(p) + ": " + words.toLowerCase(), () => {
          if (yes.has(p)) yes.delete(p);
          else yes.add(p);
          b.setAttribute("aria-pressed", String(yes.has(p)));
          if (yes.size === 2) return go();
          said.textContent = yes.size ? nameOf(p) + " said yes. What about " + nameOf(T.other(p)) + "?" : "";
        });
        b.setAttribute("aria-pressed", "false");
        return b;
      });
    more.replaceChildren(
      ...list,
      button("One of us wants to stop", () => {
        said.textContent = "Then you stop. That’s always okay.";
        more.replaceChildren(button("Pick another game", () => menu(true)));
        more.firstChild.focus();
      })
    );
  }
  const pause = () => (still() ? 350 : 1100);
  function cafe() {
    const C = T.cafe,
      t = table("Café for two", cafe),
      order = el("div", undefined, "cafe-order"),
      tray = el("p", undefined, "cafe-tray"),
      shelf = el("div", undefined, "goal-grid"),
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
    function draw() {
      const mine = !robot || C.maker(s) === 1,
        list = el("ul");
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
    function put(id, focus = true) {
      const before = s;
      s = C.put(s, id);
      t.said.textContent =
        s === before ? C.find(id)[1] + " isn’t on this order. You can listen again." : C.find(id)[1] + " is on the tray.";
      draw();
      if (C.ready(s)) return finished();
      if (focus) (shelf.querySelector('[data-thing="' + id + '"]:not(:disabled)') || shelf.querySelector("button:not(:disabled)"))?.focus();
    }
    function finished() {
      globalThis.practiceEvents?.emit("game-tried", { id: "together" });
      t.said.textContent = "Order " + (s.orders + 1) + " is ready. The customer says thank you!";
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
  function four() {
    const F = T.four,
      t = table("Four in a row", four);
    let s = F.start();
    const grid = el("div", undefined, "four-board"),
      drops = el("div", undefined, "four-drops"),
      cells = [];
    grid.setAttribute("role", "img");
    for (let c = 0; c < F.W; c++) drops.append(button("▼", () => go(c)));
    [...drops.children].forEach((b, c) => b.setAttribute("aria-label", "Drop in column " + (c + 1)));
    for (let i = 0; i < F.W * F.H; i++) {
      const d = el("span");
      cells.push(d);
      grid.append(d);
    }
    const words = () => {
      const n = p => {
        const l = s.cells
          .map((v, i) => (v === p ? "column " + ((i % F.W) + 1) + " row " + (F.H - Math.floor(i / F.W)) : ""))
          .filter(Boolean);
        return nameOf(p) + ": " + (l.join(", ") || "none");
      };
      return "Board. " + n(1) + ". " + n(2) + ".";
    };
    function draw() {
      cells.forEach((d, i) => {
        d.className = s.cells[i] ? "is-" + s.cells[i] : "";
        if (s.line?.includes(i)) d.classList.add("is-line");
        if (s.last === i) d.classList.add("is-last");
      });
      grid.setAttribute("aria-label", words());
      const mine = !robot || s.turn === 1;
      [...drops.children].forEach((b, c) => {
        b.disabled = !mine || !F.moves(s).includes(c);
      });
    }
    function go(c, said) {
      const p = s.turn;
      s = F.play(s, c);
      if (said) t.said.textContent = robot + ": “" + said + "” " + robot + " played column " + (c + 1) + ".";
      draw();
      if (F.over(s)) return t.end(s.won || 3);
      t.turn.textContent = turnWords(s.turn);
      if (robot && s.turn === 2)
        later(() => {
          const m = F.think(s);
          go(m.move, m.say);
        }, pause());
      else if (p === 2 && robot) drops.querySelector("button:not(:disabled)")?.focus();
    }
    t.board.append(drops, grid);
    t.turn.textContent = turnWords(1);
    t.said.textContent = "Get four of your color in a line: across, down or slanted.";
    draw();
  }
  function pairs() {
    const G = T.pairs,
      t = table("Find the pairs", pairs);
    let s = G.start(6);
    const grid = el("div", undefined, "pairs-board"),
      score = el("p", undefined, "together-score");
    const cards = s.cards.map((c, i) => {
      const b = button("", () => turn(i));
      grid.append(b);
      return b;
    });
    function draw() {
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
    function turn(i) {
      if (s.up.length === 2 || G.open(s, i)) return;
      s = G.flip(s, i);
      draw();
      t.said.textContent = s.up.map(k => s.cards[k].name).join(" and ") + ".";
      if (s.up.length === 2)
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
  function checkers() {
    const C = T.checkers,
      t = table("Checkers", checkers);
    let s = C.start(),
      held = null;
    const grid = el("div", undefined, "checkers-board"),
      cells = [],
      stop = button("Stop my turn here", () => {
        s = C.stop(s);
        held = null;
        after();
      });
    grid.setAttribute("role", "group");
    grid.setAttribute("aria-label", "Checkers board");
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
    function draw() {
      const can = new Set(C.moves(s).map(m => m.from)),
        to = held === null ? [] : C.from(s, held).map(m => m.to),
        mine = !robot || s.turn === 1;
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
    function tap(i) {
      if (held !== null && C.from(s, held).some(m => m.to === i)) return move({ from: held, to: i });
      held = held === i ? null : i;
      draw();
      t.said.textContent = held === null ? "" : "Now pick where it goes. The boxes with a dot are okay.";
    }
    function move(m, said) {
      const n = C.count(s, T.other(s.turn));
      s = C.play(s, m);
      const took = n > C.count(s, T.other(C.side(s.cells[m.to])));
      t.said.textContent =
        (said ? robot + ": “" + said + "” " : "") + "To " + C.name(m.to) + "." + (took ? " One piece is off the board." : "");
      held = s.must;
      after(m.to);
    }
    function after(at) {
      draw();
      const r = C.result(s);
      if (r) return t.end(r);
      t.turn.textContent = s.must !== null ? "You can jump again, or stop." : turnWords(s.turn);
      if (robot && s.turn === 2)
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
  function ask() {
    const t = table("Questions to ask", ask),
      deck = [...T.questions].sort(() => Math.random() - 0.5),
      card = el("div", undefined, "question-card"),
      text = el("p");
    let i = 0,
      p = 1;
    card.append(text);
    const show = () => {
      text.textContent = deck[i % deck.length];
      t.turn.textContent = robot ? (p === 1 ? "You answer this one." : "Ask " + robot + " this one.") : nameOf(p) + " answers this one.";
      t.said.textContent = "";
    };
    const next = () => {
      i++;
      p = T.other(p);
      show();
    };
    t.board.append(card);
    t.more.append(
      button("Next question", next, "vs-primary"),
      button("Skip this one", () => {
        i++;
        show();
      }),
      authoredLineButton("Read aloud", () => text.textContent)
    );
    show();
    if (robot)
      t.more.append(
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
  const play = id => ({ four, pairs, checkers, cafe, ask })[id]();
  if (games.some(g => g[0] === which)) play(which);
  else menu();
}
