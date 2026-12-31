/**
 * ui-golf.js — Mini golf: six holes seen from above. Tap where the ball should go. Someone can start a hole from another place (788)
 * and keep a still line of their last shot (789). The rules are in hobby-rules.js and golf-ways.js.
 */
const golfGame = (() => {
  "use strict";
  const R = hobbyRules,
    W = golfWays,
    ink = "#212659",
    ASK = "Tap where you want the ball to go.",
    brick = "#cb4c0a";
  /** The game stays as it was when the window closes, until the page is opened again. */
  let at = 0,
    ball = [...R.holes[0].start],
    hits = 0,
    finished = false,
    // Which of the hole's two places the ball starts from, every step of the last shot, and whether its line shows.
    place = 0,
    last = null,
    showLast = false;
  /** Starts hole n from one of its two places. The line of the last shot goes away with the old hole. */
  const go = (n, from = 0) => {
    at = n;
    place = from;
    ball = [...W.starts(R.holes[n], n)[from].at];
    hits = 0;
    finished = false;
    last = null;
  };
  const rect = (x, y, w, h, c, r = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
  const shape = (points, c, more = "") => `<path d="M${points.map(p => p.join(" ")).join("L")}Z" fill="${c}"${more}/>`;
  /** A green bush at x, y, made of three circles. */
  const bush = (x, y, s = 1) =>
    `<g transform="translate(${x} ${y}) scale(${s})"><circle cx="-11" cy="4" r="12" fill="#32a754"/><circle cx="11" cy="5" r="11" fill="#32a754"/><circle cx="0" cy="-4" r="14" fill="#4cbe64"/></g>`;
  /** The course from above: grass, walls, sand, water and rocks. `start` is where the mat lies, and `key` keeps a second picture apart. */
  function course(hole, start = hole.start, key = "") {
    let art = rect(0, 0, 420, 460, "#d5efbf", 18) + [30, 150, 290, 400].map((y, i) => bush(i % 2 ? 24 : 396, y, 0.9)).join("");
    // The bricks go outside the line where the ball bounces, so the grass is drawn over their inner half.
    art += shape(hole.edge, "none", ` stroke="#9f3015" stroke-width="26" stroke-linejoin="round"`);
    art += shape(hole.edge, "none", ` stroke="${brick}" stroke-width="18" stroke-linejoin="round"`) + shape(hole.edge, "#05a859");
    // Stripes, as if the grass was just cut.
    const xs = hole.edge.map(p => p[0]),
      clip = "golf-grass-" + R.holes.indexOf(hole) + key;
    art += `<clipPath id="${clip}">${shape(hole.edge, "#000")}</clipPath><g clip-path="url(#${clip})">`;
    // Stripes across the grass, as if it was just cut.
    for (let y = 30; y < 430; y += 80) art += rect(Math.min(...xs), y, Math.max(...xs) - Math.min(...xs), 40, "#119d55");
    if (hole.water) {
      const [x, y, w, h] = hole.water,
        [bx, bw] = hole.bridge;
      art += rect(x, y, w, h, "#14a5cd");
      // Little waves on the water.
      for (let i = 0; i < 7; i++)
        art += `<path d="M${x + 12 + i * 46} ${y + 16 + (i % 3) * 14}q7 -6 14 0t14 0" stroke="#c6f3ff" stroke-width="2.5" fill="none" stroke-linecap="round"/>`;
      art += rect(bx, y - 8, bw, h + 16, "#b77954", 4);
      // The planks of the bridge.
      for (let i = 0; i < 6; i++) art += rect(bx, y - 4 + i * 11.5, bw, 2, "#955f3f");
      art += rect(bx - 4, y - 10, 6, h + 20, "#8a5a3c", 3) + rect(bx + bw - 2, y - 10, 6, h + 20, "#8a5a3c", 3);
    }
    // Each sand trap, with a few darker grains.
    for (const [x, y, w, h] of hole.sand || [])
      art +=
        `<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="#f9d36d" stroke="#e4b839" stroke-width="4"/>` +
        [
          [-0.5, -0.2],
          [0.1, -0.5],
          [0.45, 0.1],
          [-0.1, 0.4],
          [-0.35, 0.3]
        ]
          .map(([a, b]) => `<circle cx="${x + a * w}" cy="${y + b * h}" r="2.4" fill="#d7a50a"/>`)
          .join("");
    art += "</g>";
    // Each brick wall on the course.
    for (const block of hole.blocks || []) art += shape(block, brick, ` stroke="#9f3015" stroke-width="4" stroke-linejoin="round"`);
    // Each rock, with a light edge on top.
    for (const [x, y, size] of hole.rocks || [])
      art +=
        `<circle cx="${x}" cy="${y}" r="${size}" fill="#759bba" stroke="#507694" stroke-width="4"/>` +
        `<path d="M${x - size * 0.6} ${y - size * 0.3}Q${x - size * 0.3} ${y - size * 0.75} ${x + size * 0.2} ${y - size * 0.7}" stroke="#a5c8e0" stroke-width="7" stroke-linecap="round" fill="none"/>`;
    const [sx, sy] = start,
      [cx, cy] = hole.cup;
    return (
      art +
      rect(sx - 26, sy - 17, 52, 34, "#0d7d44", 8) +
      `<circle cx="${cx}" cy="${cy}" r="${R.CUP + 3}" fill="#ffffff" opacity=".35"/><circle cx="${cx}" cy="${cy}" r="${R.CUP}" fill="#103527"/>`
    );
  }
  /** What stands up from the grass and covers the ball: the windmill. */
  function over(hole) {
    if (!hole.tunnel) return "";
    const [x, y] = hole.tunnel.in;
    /** The windmill's four sails, a quarter turn apart. */
    const sail = [0, 1, 2, 3]
      .map(
        i =>
          `<g transform="rotate(${i * 90 + 24} ${x} ${y - 104})">${rect(x - 3, y - 170, 6, 66, "#6d4232")}${rect(x + 3, y - 166, 18, 50, "#fff6df", 2)}</g>`
      )
      .join("");
    return (
      `<path d="M${x - 34} ${y - 108}H${x + 34}L${x + 46} ${y + 4}H${x - 46}Z" fill="#fff6df" stroke="#d5b16c" stroke-width="3"/>` +
      `<path d="M${x - 44} ${y - 104}L${x} ${y - 142}L${x + 44} ${y - 104}Z" fill="#dd3d28"/>` +
      `<path d="M${x - 24} ${y + 5}V${y - 24}Q${x} ${y - 52} ${x + 24} ${y - 24}V${y + 5}Z" fill="${ink}"/>` +
      `<g class="anim-spin" style="transform-origin:${x}px ${y - 104}px">${sail}<circle cx="${x}" cy="${y - 104}" r="7" fill="#6d4232"/></g>`
    );
  }
  /** The flag stands in the cup, so it is drawn last. */
  const flag = ([x, y]) =>
    `<path d="M${x} ${y}V${y - 54}" stroke="#ffffff" stroke-width="4" stroke-linecap="round"/><path d="M${x + 2} ${y - 54}L${x + 34} ${y - 43}L${x + 2} ${y - 31}Z" fill="#dd3d28"/>`;
  const ballArt = `<ellipse cx="2" cy="4" rx="${R.BALL}" ry="${R.BALL - 1}" fill="#000000" opacity=".25"/><circle r="${R.BALL}" fill="#ffffff" stroke="#789cc2" stroke-width="1.2"/><circle cx="-2.5" cy="-2.5" r="1.3" fill="#b1cfe9"/><circle cx="2.4" cy="-1.4" r="1.3" fill="#b1cfe9"/><circle cx="-.2" cy="2.8" r="1.3" fill="#b1cfe9"/>`;

  /** Miniature golf: aim, choose how hard, putt, and count the hits on each hole. */
  function open() {
    const { dialog, stage, side, keys, tell } = hobbyPlay.open("Miniature golf", "golf-play");
    keys.after(hobbyPlay.quietGame(dialog, "golf"));
    let aim = 0,
      power = "medium",
      rolling = false,
      art,
      token,
      line;
    const powers = { soft: 90, medium: 190, strong: 340 };
    const hole = () => R.holes[at],
      where = to => Math.hypot(to[0] - hole().cup[0], to[1] - hole().cup[1]);
    const times = n => n + (n === 1 ? " hit" : " hits");
    const near = d => (d < 70 ? "right by the flag" : d < 170 ? "close to the flag" : "still a way from the flag");
    /** Where the ball would go with the buttons. */
    const target = () => [ball[0] + Math.cos(aim) * powers[power], ball[1] + Math.sin(aim) * powers[power]];
    /** A dotted line from the ball. `ring` marks its end. */
    function point(to, ring) {
      line.innerHTML = to
        ? `<path d="M${ball.map(Math.round).join(" ")}L${to.map(Math.round).join(" ")}" stroke="${ink}" stroke-width="7" stroke-linecap="round" opacity=".35"/><path d="M${ball.map(Math.round).join(" ")}L${to.map(Math.round).join(" ")}" stroke="#ffffff" stroke-width="4" stroke-dasharray="2 11" stroke-linecap="round"/>` +
          (ring
            ? `<circle cx="${to[0]}" cy="${to[1]}" r="17" fill="#fed65d" opacity=".45"/><circle cx="${to[0]}" cy="${to[1]}" r="17" fill="none" stroke="${ink}" stroke-width="3"/>`
            : "")
        : "";
    }
    const showAim = () => keys.isConnected && point(keys.open && !finished ? target() : null);
    const put = ([x, y]) => token.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
    /** Hits the ball toward a point, shows it roll and says how it went. */
    function hit(to) {
      if (rolling || finished) return;
      const from = ball,
        r = R.hit(hole(), from, to);
      rolling = true;
      hits++;
      ball = r.end;
      last = r.path;
      trail(false);
      point(null);
      tell("");
      soundFx.play("tick", { game: "golf" });
      hobbyPlay.move(
        art,
        r.path.length,
        Math.min(2600, 260 + r.path.length * 14),
        i => put(r.path[i]),
        /** The ball has stopped: in the hole, back after a splash, or how far it is now. */
        () => {
          rolling = false;
          trail();
          if (r.in) return win();
          if (r.splash) {
            soundFx.play("whoosh", { game: "golf" });
            tell("Splash! The ball got wet. You have it back where it was.");
          } else tell("The ball is " + near(where(ball)) + ". " + times(hits) + ".");
          put(ball);
          count.textContent = times(hits);
          aim = Math.atan2(hole().cup[1] - ball[1], hole().cup[0] - ball[0]);
          if (wantsHint) giveHint();
          else showAim();
        }
      );
    }
    /** The hole is done: the number of hits, and on to the next hole. */
    function win() {
      finished = true;
      wantsHint = false;
      token.style.display = "none";
      const d = R.load(localStorage),
        first = !d.holes.includes(at);
      if (first) R.save(localStorage, { ...d, holes: [...d.holes, at] });
      tell(hits === 1 ? "In the hole with one hit! That is a hole in one." : "In the hole! " + times(hits) + ".");
      soundFx.play("chime", { game: "golf" });
      hobbyPlay.played("golf");
      controls(true);
    }
    /** The way the last ball rolled, as a still line under the ball (789). Nothing rolls again. */
    function trail(show = true) {
      art.querySelector(".golf-last").innerHTML =
        show && showLast && last
          ? [
              [ink, 8, 0.4],
              ["#ffe58a", 4, 1]
            ]
              .map(
                ([color, wide, see]) =>
                  `<path d="M${last.map(p => p.map(Math.round).join(" ")).join("L")}" fill="none" stroke="${color}" stroke-width="${wide}" stroke-linecap="round" stroke-linejoin="round" opacity="${see}"/>`
              )
              .join("")
          : "";
    }
    /** A small picture of the hole from one of its places, with the straight way to the flag, and what is on it in words. */
    function preview({ name, at: from }, i) {
      const h = hole(),
        b = button("", () => rolling || show(at, i), "golf-start"),
        pic = hobbyPlay.picture(
          "0 0 420 460",
          "",
          course(h, from, "-" + i) +
            over(h) +
            `<path d="M${from.join(" ")}L${h.cup.join(" ")}" stroke="${ink}" stroke-width="12" opacity=".4"/><path d="M${from.join(" ")}L${h.cup.join(" ")}" stroke="#ffffff" stroke-width="7" stroke-dasharray="4 18" stroke-linecap="round"/>` +
            flag(h.cup) +
            `<g transform="translate(${from.join(" ")}) scale(2.2)">${ballArt}</g>`
        );
      pic.setAttribute("aria-hidden", "true");
      b.append(pic, el("strong", name), el("small", W.between(R.onTheWay(h, from, h.cup))));
      b.dataset.scan = "true";
      b.setAttribute("aria-pressed", String(place === i));
      return b;
    }
    // Whether "More for this hole" is open. It stays that way from one hole to the next.
    let moreOpen = false;
    /** Another place to start from, and the line of the last shot. */
    function more() {
      const box = el("details", undefined, "setting-fold golf-more"),
        two = el("div", undefined, "golf-starts"),
        shot = button(
          "Show my last shot",
          /** Shows the line of the last shot, or hides it. */
          () => {
            showLast = !showLast;
            shot.setAttribute("aria-pressed", String(showLast));
            if (!rolling) trail();
            tell(
              !showLast ? "The line is gone." : last ? "The line shows your last shot." : "Hit the ball. Then a line shows where it went."
            );
          }
        );
      shot.dataset.scan = "true";
      shot.setAttribute("aria-pressed", String(showLast));
      two.setAttribute("role", "group");
      two.setAttribute("aria-label", "Where to start this hole");
      two.append(...W.starts(hole(), at).map(preview));
      box.append(el("summary", "More for this hole"), shot, el("h4", "Start from another place"), two);
      box.open = moreOpen;
      box.addEventListener("toggle", () => (moreOpen = box.open));
      return box;
    }
    const count = el("p", undefined, "hobby-count");
    /** What someone can do beside the picture. */
    function controls(focus) {
      const kept = R.load(localStorage).holes,
        title = el("h3", "Hole " + (at + 1) + ": " + hole().name),
        parts = [title];
      title.tabIndex = -1;
      count.textContent = times(hits);
      if (finished) {
        const next = button(
          at === R.holes.length - 1 ? "Play from hole 1" : "Next hole",
          () => show((at + 1) % R.holes.length),
          "vs-primary"
        );
        parts.push(
          count,
          hobbyPlay.group(
            "Go on",
            next,
            button("Play this hole again", () => show(at, place))
          )
        );
        if (focus) setTimeout(() => next.isConnected && next.focus());
      } else {
        parts.push(
          el("p", hole().tip),
          count,
          hobbyPlay.group(
            "This hole",
            button("Show me one way", () => {
              // Asked while the ball still rolls? Then it comes when the ball stops.
              if (rolling) wantsHint = true;
              else giveHint();
            }),
            button("Start this hole again", () => rolling || show(at, place))
          ),
          more()
        );
      }
      const pick = pickRow(
        "Holes",
        R.holes.map((h, i) => [String(i), i + 1 + (kept.includes(i) ? " ✓" : "")]),
        () => [String(at)],
        v => rolling || show(+v)
      );
      /** Each hole's button says its number, its name, and if it is done. */
      R.holes.forEach((h, i) =>
        pick.children[i].setAttribute("aria-label", "Hole " + (i + 1) + ": " + h.name + (kept.includes(i) ? ", done" : ""))
      );
      side.replaceChildren(...parts, el("h4", "Pick a hole"), pick);
      keys.hidden = finished;
    }
    let hint = null,
      wantsHint = false;
    /** A ring around a good place to tap. */
    function giveHint() {
      wantsHint = false;
      hint = R.idea(hole(), ball);
      point(hint, true);
      tell("Tap the yellow ring.");
    }
    /** Draws one hole from one of its places. */
    function show(n, from) {
      go(n, from);
      draw();
      tell(ASK);
      controls();
      side.querySelector("h3").focus();
      dialog.scrollTop = 0;
    }
    /** Draws the hole, the ball and the aiming line. */
    function draw() {
      const h = hole();
      art = hobbyPlay.picture(
        "0 0 420 460",
        "Hole " + (at + 1) + ", seen from above: " + h.name + ".",
        course(h, W.starts(h, at)[place].at) +
          `<g class="golf-last"></g><g class="golf-ball-spot">${ballArt}</g>` +
          over(h) +
          flag(h.cup) +
          "<g></g>"
      );
      token = art.querySelector(".golf-ball-spot");
      line = art.lastElementChild;
      hint = null;
      put(ball);
      trail();
      if (finished) token.style.display = "none";
      /** Tapping the course hits the ball toward the tap. */
      art.addEventListener("click", e => {
        const to = hobbyPlay.pointIn(art, e);
        // A tap in the ring counts as a tap on its middle.
        const ring = hint && Math.hypot(to[0] - hint[0], to[1] - hint[1]) < 24 ? hint : null;
        hint = null;
        hit(ring || to);
      });
      // With a mouse, the line shows the way before the click.
      art.addEventListener("pointermove", e => {
        if (e.pointerType === "mouse" && !rolling && !finished && !hint) point(hobbyPlay.pointIn(art, e));
      });
      art.addEventListener("pointerleave", () => rolling || hint || showAim());
      stage.replaceChildren(art);
      aim = Math.atan2(h.cup[1] - ball[1], h.cup[0] - ball[0]);
      showAim();
    }
    /** A button that turns the aim by `by`. */
    const turn = (words, by) =>
      /** Turns the aim and shows it. */
      button(words, () => {
        aim += by;
        hint = null;
        showAim();
        tell(words + ".");
      });
    const board = el("div");
    board.append(
      hobbyPlay.group(
        "Which way",
        turn("Turn left", -Math.PI / 12),
        turn("Turn right", Math.PI / 12),
        /** Points the aim straight at the flag. */
        button("Aim at the flag", () => {
          aim = Math.atan2(hole().cup[1] - ball[1], hole().cup[0] - ball[0]);
          showAim();
          tell("Aiming at the flag.");
        })
      ),
      pickRow(
        "How hard",
        [
          ["soft", "Soft"],
          ["medium", "Medium"],
          ["strong", "Strong"]
        ],
        () => [power],
        /** Changes how hard the ball is hit. */
        v => {
          power = v;
          showAim();
        }
      ),
      button("Hit the ball", () => hit(target()), "vs-primary")
    );
    keys.append(board);
    keys.addEventListener("toggle", showAim);
    draw();
    controls();
    if (!finished) tell(ASK);
  }
  return { open, course, over };
})();
/** Opens the mini golf course where it was left. */
function openMiniGolf() {
  golfGame.open();
}
