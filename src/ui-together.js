/** ui-together.js — Play together: two people on one device, or one person and a character (roadmap item 175). */
function openTogether(which) {
  const T = together,
    dialog = dayWorkspace.open("Play together"),
    page = el("div");
  dialog.classList.add("lessons", "together");
  dialog.append(page);
  /** A heading that can take the focus. */
  const title = t => {
      const h = el("h3", t);
      h.tabIndex = -1;
      return h;
    },
    still = () => reduceMotion || document.body.classList.contains("reduce-motion");
  let names = ["Player 1", "Player 2"],
    robot = null,
    wait = null;
  /** Runs `run` a little later, unless the window is closed by then. */
  const later = (run, ms) => {
    clearTimeout(wait);
    /** Waits `ms`, then runs it only if the window is still open. */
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
  /** Who is playing: two optional names, then the games to play together. */
  function menu(focus) {
    clearTimeout(wait);
    const h = title("Who is playing?"),
      who = pickRow(
        "Who is playing?",
        [["two", "Two people here", "🧑‍🤝‍🧑"], ...T.partners.map(([id, n]) => [id, "Me and " + n])],
        () => [robot || "two"],
        /** Two people here, or a partner played by the app. With a partner, the second name isn't asked for. */
        v => {
          robot = v === "two" ? null : v;
          fields.hidden = !!robot;
        }
      ),
      fields = el("div", undefined, "day-actions");
    /** An optional name box for one player. */
    names.forEach((n, i) => {
      const input = el("input"),
        l = el("label", i ? "Second name (optional)" : "First name (optional)", "vs-field");
      input.maxLength = 16;
      input.autocomplete = "off";
      input.placeholder = "Player " + (i + 1);
      /** Uses the name typed, or Player 1 or Player 2. */
      input.oninput = () => {
        names[i] = input.value.trim() || "Player " + (i + 1);
      };
      if (!/^Player \d$/.test(n)) input.value = n;
      l.append(input);
      fields.append(l);
    });
    fields.hidden = !!robot;
    const list = el("div", undefined, "lesson-choices");
    // A button for each game.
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
    // A button for each thing to say during a game.
    for (const k of T.kind)
      list.append(
        /** Reads it aloud. Stop ends the game; with a partner played by the app, it answers. */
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
      /** Says who won, or that it's a tie. */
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
      /** A yes button for each of the two players. */
      list = [1, 2].map(p => {
        /** One player says yes, or takes it back. When both say yes, it goes on. */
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
      /** One stop is enough: says so and offers another game. */
      button("One of us wants to stop", () => {
        said.textContent = "Then you stop. That’s always okay.";
        more.replaceChildren(button("Pick another game", () => menu(true)));
        more.firstChild.focus();
      })
    );
  }
  const pause = () => (still() ? 350 : 1100);
  /** Starts a game, given the parts of this window it uses. The games are in ui-together-games.js. */
  function play(id) {
    const game = { four: togetherFour, pairs: togetherPairs, checkers: togetherCheckers, cafe: togetherCafe, ask: togetherAsk }[id];
    game({ T, robot, later, menu, nameOf, turnWords, table, both, pause });
  }
  if (games.some(g => g[0] === which)) play(which);
  else menu();
}
