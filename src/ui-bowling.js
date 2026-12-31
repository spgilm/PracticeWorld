/**
 * ui-bowling.js — Bowling: tap the pins you want to hit. Alone, taking turns with Morgan, or sharing each turn (787), and one set of
 * pins to practice on (786). The rules are in hobby-rules.js and bowling-ways.js.
 */
const bowlingGame = (() => {
  "use strict";
  const R = hobbyRules,
    W = bowlingWays,
    TURNS = 5,
    ASK = "Tap the pins you want to hit.";
  /** The game stays as it was when the window closes, until the page is opened again. */
  let game = fresh("alone");
  /**
   * `mode` is "alone", "friend" (each has their own turns) or "share" (Morgan takes the second ball of every turn).
   * `mine` and `theirs` are the pins of each finished turn. When a turn is shared, both people's pins are in `mine`.
   * `next` says who rolls: "me", "friend" for Morgan's own turn, or "helper" for Morgan's ball in a shared turn.
   */
  function fresh(mode) {
    return { mode, friend: mode === "friend", share: mode === "share", standing: R.all, rolls: 0, mine: [], theirs: [], next: "me" };
  }
  /** One set of pins to practice on, or null. The game waits, just as it was: {id, standing, tries}. */
  let practice = null;
  /* ---- The lane, looking down it. Inches on the lane become places in a picture 420 wide and 460 high. ---- */
  const place = (x, y) => {
    const down = 430 - 2.3 * (y + 100),
      size = (165 - (430 - down) * 0.2826) / 165;
    return { x: 210 + x * 7.95 * size, y: down, size };
  };
  const rect = (x, y, w, h, c, r = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
  const circle = (x, y, r, c, more = "") => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"${more}/>`;
  const pinArt =
    '<ellipse cx="0" cy="0" rx="14" ry="5" fill="#000" opacity=".22"/><path d="M-5 -68Q-13 -57 -5 -48L-10 -24Q-17 -4 0 -4Q17 -4 10 -24L5 -48Q13 -57 5 -68Q0 -73 -5 -68Z" fill="#fffaf0" stroke="#789cc2" stroke-width="1.6"/><path d="M-6 -49H6M-7 -43H7" stroke="#dd3d28" stroke-width="4"/>';
  const ballArt =
    circle(0, 0, 34, "#1c67d1") +
    circle(-10, -12, 9, "#ffffff", ' opacity=".28"') +
    circle(6, -14, 4, "#191d4e") +
    circle(17, -8, 4, "#191d4e") +
    circle(8, -2, 4, "#191d4e");
  /** The room, the lane and the bumpers. */
  function room() {
    /** The near and far ends of one side of the lane, in the picture. */
    const lane = (side, color) => {
      const near = place(side * R.LANE, -114),
        far = place(side * R.LANE, 40);
      return { near, far, color };
    };
    const l = lane(-1),
      r = lane(1),
      /** A strip along the lane from side to side, `a` and `b` times as wide, in color c. */
      strip = (a, b, c) =>
        `<path d="M${210 + (l.near.x - 210) * a} 460L${210 + (l.far.x - 210) * a} 112H${210 + (r.far.x - 210) * b}L${210 + (r.near.x - 210) * b} 460Z" fill="${c}"/>`;
    let art = rect(0, 0, 420, 460, "#2b215f", 18) + rect(0, 0, 420, 112, "#3b2a86", 18);
    // Sixteen lights in the dark above the lane.
    for (let i = 0; i < 16; i++)
      art += circle((i * 131 + 20) % 420, 12 + ((i * 37) % 30), i % 3 ? 2 : 3.4, ["#fed65d", "#5fd6f1", "#fe6b9a"][i % 3]);
    // The boards on each side, the bumpers, and the wood.
    art += strip(1.32, 1.32, "#4a3f80") + strip(1.18, 1.18, "#ea493e") + strip(1.09, 1.09, "#bd0e1b") + strip(1, 1, "#feaf3e");
    // Lines between the boards of the lane.
    for (let i = 1; i < 6; i++) {
      const a = place(-R.LANE + (i * R.LANE) / 3, -114),
        b = place(-R.LANE + (i * R.LANE) / 3, 40);
      art += `<path d="M${a.x} ${a.y}L${b.x} ${b.y}" stroke="#e7930b" stroke-width="1.8"/>`;
    }
    // Arrows on the wood help with aiming.
    for (let i = -2; i <= 2; i++) {
      const a = place(i * 7, -52 + (2 - Math.abs(i)) * 5);
      art += `<path d="M${a.x - 7} ${a.y + 8}L${a.x} ${a.y - 9}L${a.x + 7} ${a.y + 8}Z" fill="#b93c1b"/>`;
    }
    return art + rect(96, 34, 228, 80, "#171037", 6);
  }
  const sign =
    rect(88, 18, 244, 30, "#ea493e", 7) + [0, 1, 2, 3, 4].map(i => circle(122 + i * 44, 33, 6, i % 2 ? "#fffaf0" : "#fed65d")).join("");

  /** Go bowling: aim, roll, see which pins fall and keep score, taking turns with Morgan. */
  function open() {
    const { dialog, stage, side, keys, tell } = hobbyPlay.open("Go bowling", "bowling-play");
    keys.after(hobbyPlay.quietGame(dialog, "bowling"));
    let art,
      ball,
      rolling = false;
    /** The pins that are up in front of the player: of the practice, or of the game. */
    const upNow = () => (practice || game).standing;
    const total = list => list.reduce((a, b) => a + b, 0),
      over = () => game.mine.length === TURNS && (!game.friend || game.theirs.length === TURNS),
      pinsWord = n => n + (n === 1 ? " pin" : " pins");
    /** Draws the lane, the pins still standing and the ball. */
    function draw() {
      const standing = upNow();
      art = hobbyPlay.picture(
        "0 0 420 460",
        "A bowling lane. " + pinsWord(standing.length) + (standing.length === 1 ? " is up." : " are up."),
        room() +
          '<g class="lane-pins">' +
          // The back row first, so the front pins stand before them.
          [...standing]
            .sort((a, b) => b - a)
            .map(i => {
              // Each pin still standing, the back ones first so the front ones cover them.
              const p = place(...R.pins[i]);
              return `<g data-pin="${i}" transform="translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) scale(${(p.size * 1.55).toFixed(3)})"><g class="lane-pin">${pinArt}</g></g>`;
            })
            .join("") +
          "</g>" +
          sign +
          `<g class="lane-bowl">${ballArt}</g>`
      );
      ball = art.querySelector(".lane-bowl");
      put(0, R.START);
      /** Tapping a pin, or the lane, rolls the ball toward it. */
      art.addEventListener("click", e => {
        const pin = e.target.closest("[data-pin]");
        let [x, y] = pin ? R.pins[+pin.dataset.pin] : [0, 0];
        if (!pin) {
          const [px, py] = hobbyPlay.pointIn(art, e);
          y = Math.max(-80, Math.min(31, (430 - py) / 2.3 - 100));
          x = (px - 210) / (7.95 * place(0, y).size);
        }
        // The ball goes from the middle through the place that was tapped.
        roll((x * -R.START) / (y - R.START));
      });
      stage.replaceChildren(art);
    }
    /** Puts the ball at a place on the lane. */
    function put(x, y) {
      const p = place(x, y);
      ball.setAttribute("transform", `translate(${p.x.toFixed(1)} ${(p.y - 22 * p.size).toFixed(1)}) scale(${p.size.toFixed(3)})`);
    }
    /** A pin tips over and is swept away. */
    function fall({ pin, side: way }) {
      const node = art.querySelector('[data-pin="' + pin + '"]');
      if (hobbyPlay.still()) return node.remove();
      node.firstChild
        .animate(
          [
            { transform: "none", opacity: 1 },
            { transform: `translate(${way * 16}px,-6px) rotate(${way * 82}deg)`, opacity: 1, offset: 0.6 },
            { transform: `translate(${way * 26}px,-8px) rotate(${way * 90}deg)`, opacity: 0 }
          ],
          { duration: 620, easing: "ease-out" }
        )
        .finished.then(
          () => node.remove(),
          () => {}
        );
    }
    /** Rolls for whoever's turn it is. */
    function roll(aim, then) {
      if (rolling || (!practice && (over() || (game.next !== "me" && !then)))) return;
      rolling = true;
      const before = upNow(),
        r = R.roll(before, aim),
        waiting = [...r.down];
      tell("");
      soundFx.play("whoosh", { game: "bowling" });
      hobbyPlay.move(
        art,
        r.ball.length,
        1500,
        /** Moves the ball one step along its path. Past the pins it drops out of sight. */
        i => {
          put(...r.ball[i]);
          // Behind the pins, the ball drops out of sight.
          if (r.ball[i][1] > 38) ball.style.display = "none";
          // Knock down each pin whose time has come.
          while (waiting.length && (hobbyPlay.still() || waiting[0].at <= i)) {
            fall(waiting.shift());
            soundFx.play("clatter", { game: "bowling" });
          }
        },
        /** The ball has stopped: the rest of the pins fall, and the turn is counted. */
        () => {
          waiting.forEach(fall);
          rolling = false;
          ball.style.display = "none";
          (practice || game).standing = r.left;
          (practice ? practiced : then || landed)(r.down.length, before.length);
        }
      );
    }
    /** After a practice ball. It counts for nothing, and the same pins can stand again as often as someone likes. */
    function practiced(down, before) {
      practice.tries++;
      hobbyPlay.played("bowling");
      if (down === before) soundFx.play("chime", { game: "bowling" });
      tell(W.said(before, before - down));
      soon(() => {
        draw();
        controls(true);
      });
    }
    /** Sets up one arrangement of pins to practice on. */
    function rack(id) {
      practice = { id, standing: W.find(id)[2], tries: 0 };
      draw();
      tell("The pins are up. " + ASK);
      controls();
    }
    /** The game goes on where it was. */
    function backToGame() {
      practice = null;
      draw();
      tell("Your game is just as you left it.");
      controls(true);
    }
    /** After the player's own roll. */
    function landed(down, before) {
      game.rolls++;
      hobbyPlay.played("bowling");
      const strike = game.rolls === 1 && down === 10,
        left = before - down;
      if (strike) {
        const d = R.load(localStorage);
        R.save(localStorage, { ...d, strikes: d.strikes + 1 });
      }
      if (left && game.rolls === 1) {
        if (game.share) game.next = "helper";
        tell(
          (down ? "You knocked down " + pinsWord(down) + ". " : "No pins this time. ") +
            (game.share ? "The next ball can be Morgan’s." : "You can roll one more time.")
        );
        again(game.share);
        return;
      }
      if (!left) soundFx.play("chime", { game: "bowling" });
      game.mine.push(10 - left);
      tell(
        (strike
          ? "All ten at once! That is called a strike."
          : left
            ? pinsWord(10 - left) + " this turn."
            : "You got the rest. That is called a spare.") + (game.mode === "alone" ? "" : " " + cheer(10 - left))
      );
      ready(game.friend ? "friend" : "me");
    }
    /** Morgan rolls the second ball of a shared turn, at the pins the player left. The pins count for both. */
    function helperRoll() {
      if (rolling) return;
      roll(W.helperAim(game.standing, game.mine.length, R.aimFor), (down, before) => {
        const left = before - down;
        game.mine.push(10 - left);
        if (!left) soundFx.play("chime", { game: "bowling" });
        tell(
          left
            ? "Morgan knocked down " + pinsWord(down) + ". Together you got " + (10 - left) + "."
            : "Morgan got the rest. A spare for both of you!"
        );
        ready("me");
      });
    }
    /** What Morgan says about your turn. */
    const cheer = n => "Morgan: “" + (n === 10 ? "Wow!" : n > 6 ? "Nice one!" : "Good try!") + "”";
    /** Waits until the last pin has fallen, and takes no taps until then. */
    function soon(job, ms = 700) {
      rolling = true;
      setTimeout(
        /** Waited: taps work again, and the job runs if the game is still open. */
        () => {
          rolling = false;
          if (art.isConnected) job();
        },
        hobbyPlay.still() ? 0 : ms
      );
    }
    /** Sets the pins up again for the next turn. */
    function ready(next) {
      game.next = next;
      game.rolls = 0;
      game.standing = R.all;
      /** Draws the lane again, unless the game is over, and shows the buttons. */
      soon(() => {
        if (!over()) draw();
        controls(true);
      });
    }
    /** The ball comes back for the second roll. */
    const again = focus =>
      soon(() => {
        draw();
        controls(focus);
      });
    /** Morgan rolls once or twice. Someone presses the button when they are ready to watch. */
    function friendTurn() {
      if (rolling) return;
      const n = game.theirs.length,
        aim = k => R.friendAims[(n * 2 + k) % R.friendAims.length],
        /** Morgan's turn is over: counts the pins and gives the next turn to the player. */
        done = sum => {
          game.theirs.push(sum);
          tell("Morgan knocked down " + pinsWord(sum) + ".");
          talk = true;
          ready("me");
        };
      // A window that was closed halfway starts Morgan's turn again.
      if (game.standing.length < 10) {
        game.standing = R.all;
        draw();
      }
      /** Morgan's turn: two rolls unless the first is a strike. */
      roll(aim(0), first => {
        if (!game.standing.length) return done(10);
        tell("Morgan knocked down " + pinsWord(first) + ", and rolls again.");
        /** The second roll, after a pause. */
        soon(() => {
          draw();
          roll(aim(1), second => done(first + second));
        }, 1400);
      });
    }
    /** After Morgan's turn there is time to say something. Nobody has to. */
    let talk = false;
    /** The pins of each turn, one row for each person. */
    function scores() {
      const table = el("table", undefined, "bowl-scores"),
        head = el("tr");
      table.append(el("caption", "Pins knocked down"));
      head.append(el("th", "Turn"), ...Array.from({ length: TURNS }, (_, i) => el("th", String(i + 1))), el("th", "All"));
      // Each heading heads its column.
      for (const th of head.children) th.scope = "col";
      table.append(head);
      // A row for each person playing.
      for (const [name, list] of [[game.share ? "Together" : "You", game.mine], ...(game.friend ? [["Morgan", game.theirs]] : [])]) {
        const row = el("tr"),
          who = el("th", name);
        who.scope = "row";
        row.append(
          who,
          ...Array.from({ length: TURNS }, (_, i) => el("td", i < list.length ? String(list[i]) : "–")),
          el("td", String(total(list)), "is-total")
        );
        table.append(row);
      }
      return table;
    }
    /** What someone can do beside the picture. `focus` moves the keyboard to the next thing to press. */
    function controls(focus) {
      const parts = [],
        /** Starts a new game: alone, taking turns, or sharing them. */
        start = mode => {
          game = fresh(mode);
          talk = false;
          draw();
          tell(ASK);
          controls(true);
        };
      let first;
      if (practice) {
        const [, words] = W.find(practice.id),
          title = el("h3", "Practice: " + words.toLowerCase());
        title.tabIndex = -1;
        first = practice.tries ? button("Set the same pins again", () => rack(practice.id), "vs-primary") : title;
        side.replaceChildren(
          title,
          el("p", "Roll as often as you like. This isn’t part of your game."),
          hobbyPlay.group("Practice", ...(practice.tries ? [first] : []), button("Back to my game", backToGame)),
          pickRow(
            "Pins to practice on",
            W.spares.map(([id, label]) => [id, label]),
            () => [practice.id],
            /** Other pins to practice on. The keyboard stays on the pick. */
            id => {
              if (rolling) return;
              rack(id);
              side.querySelector('[data-value="' + id + '"]').focus();
            }
          )
        );
        keys.hidden = !practice.standing.length;
        if (focus) first.focus({ preventScroll: true });
        return;
      }
      if (over()) {
        first = button("Play again", () => start(game.mode), "vs-primary");
        parts.push(
          el("h3", "That’s the game"),
          el(
            "p",
            (game.share ? "Together you knocked down " : "You knocked down ") +
              pinsWord(total(game.mine)) +
              "." +
              (game.mode === "alone" ? "" : " Morgan: “Good game! Thanks for playing with me.”")
          ),
          hobbyPlay.group(
            "Go on",
            first,
            button(game.mode === "alone" ? "Play with Morgan" : "Play alone", () => start(game.mode === "alone" ? "friend" : "alone"))
          )
        );
      } else if (game.next === "helper") {
        // Either of them can take the second ball. Now and then Morgan offers it back, and the player can say no to that, too.
        const mine = () => {
            game.next = "me";
            tell(ASK);
            controls(true);
          },
          offered = W.passesBack(game.mine.length);
        const watch = button(
          offered ? "You roll it, please" : "Watch Morgan roll",
          helperRoll,
          offered ? undefined : "vs-primary"
        );
        const take = button(offered ? "OK, I’ll roll" : "I’ll roll this one", mine, offered ? "vs-primary" : undefined);
        first = offered ? take : watch;
        parts.push(
          el("h3", "The second ball"),
          el(
            "p",
            offered
              ? "Morgan: “You take this one, if you want.”"
              : "Morgan can roll at the " + pinsWord(game.standing.length) + " you left. You can also roll."
          ),
          hobbyPlay.group("Who rolls", ...(offered ? [take, watch] : [watch, take]))
        );
      } else if (game.next === "friend") {
        first = button("Watch Morgan roll", friendTurn, "vs-primary");
        parts.push(el("h3", "Morgan’s turn"), el("p", "Waiting for a turn is part of bowling. Go on when you are ready."), first);
      } else {
        parts.push(
          el("h3", (game.share ? "Turn " : "Your turn: ") + (game.mine.length + 1) + " of " + TURNS),
          el("p", game.rolls ? "One more roll. Tap a pin that is still up." : "A little to the side of the front pin works well.")
        );
        first = parts[0];
        first.tabIndex = -1;
        if (talk)
          parts.push(
            hobbyPlay.group(
              "Say something to Morgan",
              /** Two things to say, each with Morgan's answer. */
              ...[
                ["“Nice roll!”", "“Thanks! Your turn.”"],
                ["“So close!”", "“I know! Next time.”"]
              ].map(([mine, answer]) =>
                button(mine, () => {
                  talk = false;
                  tell("Morgan: " + answer);
                  controls(true);
                })
              )
            )
          );
        if (!game.mine.length && !game.rolls)
          parts.push(
            pickRow(
              "Who is playing",
              [
                ["alone", "Just me"],
                ["friend", "Me and Morgan"],
                ["share", "We share each turn"]
              ],
              () => [game.mode],
              /** Changes who is playing, and starts again. */
              v => {
                game = fresh(v);
                tell(v === "share" ? "You roll first. Then Morgan can roll at the pins you left." : ASK);
                controls();
                side.querySelector('[data-value="' + v + '"]').focus();
              }
            )
          );
      }
      parts.push(scores());
      parts.push(
        hobbyPlay.group(
          "The game",
          ...(game.mine.length && !over() ? [button("Start again", () => rolling || start(game.mode))] : []),
          button("Practice on some pins", () => {
            if (rolling) return;
            rack(W.spares[0][0]);
            side.querySelector("h3").focus({ preventScroll: true });
          })
        )
      );
      side.replaceChildren(...parts);
      keys.hidden = over() || game.next !== "me";
      if (focus) first.focus({ preventScroll: true });
    }
    keys.append(
      hobbyPlay.group(
        "Where to roll",
        ...[
          ["Far left", -15],
          ["A little left", -3],
          ["The middle", 0],
          ["A little right", 3],
          ["Far right", 15]
        ].map(([words, aim]) => button(words, () => roll(aim))),
        button("Aim for me", () => roll(R.aimFor(upNow())), "vs-primary")
      )
    );
    draw();
    controls();
    if (practice || (!over() && game.next === "me")) tell(ASK);
  }
  return { open };
})();
/** Opens the bowling lane where the game was left. */
function openBowling() {
  bowlingGame.open();
}
