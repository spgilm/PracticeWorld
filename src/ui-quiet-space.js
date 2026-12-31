/** ui-quiet-space.js — Fills the open Quiet space with calm things to look at (roadmap item 150). The room itself opens from ui-recreation.js right away, even before this loads. */
function fillQuietSpace(room, before) {
  const Q = quietSpace,
    view = el("div", undefined, "quiet-view"),
    picks = el("details", undefined, "quiet-picks"),
    row = el("div", undefined, "quiet-row"),
    still = reduceMotion || matchMedia("(prefers-reduced-motion: reduce)").matches || document.body.classList.contains("reduce-motion");
  let kind = "",
    loop = 0,
    noise = null,
    second = 0, // the moment of the picture that shows now
    keep = Q.cleanKeep(null),
    redraw = () => {};
  try {
    keep = Q.cleanKeep(JSON.parse(localStorage.getItem(Q.KEEP)));
  } catch {
    /* the usual choices */
  }
  /** Keeps what someone wants to find here every time, on this device. */
  const store = change => {
    keep = Q.cleanKeep({ ...keep, ...change });
    try {
      localStorage.setItem(Q.KEEP, JSON.stringify(keep));
    } catch {
      /* it stays until Quiet closes */
    }
  };
  /** Whether the picture holds still: someone asked for that, or wants less motion everywhere. */
  const isHeld = () => still || Object.hasOwn(keep.still, kind);
  /** What the quiet space last showed, as saved on this device. */
  const saved = () => {
    try {
      return Q.clean(localStorage.getItem(Q.KEY));
    } catch {
      return "breathe";
    }
  };
  picks.append(el("summary", "Pick something else"), row);
  before.before(view, picks);
  row.setAttribute("role", "group");
  row.setAttribute("aria-label", "Calm things to look at");
  // A button for each thing the quiet space can show.
  for (const [id, name] of Q.kinds) {
    const b = button(name, () => show(id));
    b.dataset.quiet = id;
    row.append(b);
  }
  /** Dims the screen, or brightens it again. */
  const dim = button("Dim the screen", () => {
    const on = room.classList.toggle("is-dim");
    dim.setAttribute("aria-pressed", String(on));
  });
  dim.setAttribute("aria-pressed", "false");
  /** Holds the picture at the moment that shows now, or lets it move again (842). It comes back the same way next time. */
  const hold = button("Hold it still", () => {
    const { [kind]: was, ...others } = keep.still;
    store({ still: was === undefined ? { ...others, [kind]: second } : others });
    // The moment as it was kept, so it is the same picture next time.
    second = keep.still[kind] ?? second;
    redraw();
    marks();
  });
  /** Another moment of the same picture, for someone who wants it still. */
  const moment = button("Another moment", () => {
    store({ still: { ...keep.still, [kind]: second + 1.7 } });
    second = keep.still[kind];
    redraw();
  });
  /** This one comes first every time, whatever was tried in between (844). */
  const always = button("Always start with this", () => {
    store({ first: keep.first === kind ? "" : kind });
    marks();
    announce(keep.first ? Q.kinds.find(k => k[0] === kind)[1] + " comes first every time." : "Quiet starts with what you looked at last.");
  });
  const shade = el("div", undefined, "quiet-row");
  shade.setAttribute("role", "group");
  shade.setAttribute("aria-label", "The color around it");
  // A button for each color around the picture (843). The app's own colors are back when Quiet closes.
  for (const [id, name] of Q.shades) {
    const b = button(name, () => {
      store({ shade: id });
      marks();
    });
    b.dataset.shade = id;
    shade.append(b);
  }
  const tools = el("div", undefined, "quiet-row");
  tools.append(hold, moment, always, dim);
  // What to look at is one part to open, and how it looks is another, so there are never many buttons at once.
  const mine = el("details", undefined, "quiet-mine");
  mine.append(el("summary", "Make it my way"), tools, el("p", "The color around it", "quiet-label"), shade);
  picks.after(mine);
  /** Shows which choices are on now, and leaves out what this picture can't do. */
  function marks() {
    room.dataset.shade = keep.shade;
    hold.hidden = still || !Q.moves(kind);
    hold.setAttribute("aria-pressed", String(Object.hasOwn(keep.still, kind)));
    moment.hidden = !Q.moves(kind) || kind === "breathe" || !isHeld();
    always.setAttribute("aria-pressed", String(keep.first === kind));
    // Only the color that is used now is pressed.
    for (const b of shade.children) b.setAttribute("aria-pressed", String(b.dataset.shade === keep.shade));
  }
  // A message to show someone. What was covered stays covered, and closing it comes back here (845).
  const message = button("Show a message", () => {
    const card = dayWorkspace.open("My message", { tools: false }),
      words = el("p", "I need a break, please.", "quiet-message-words");
    card.classList.add("quiet-message");
    const hand = el("span", "✋", "quiet-hand");
    hand.setAttribute("aria-hidden", "true");
    words.prepend(hand);
    card.append(
      words,
      el("p", "I’ll come back when I’m ready."),
      button("Back to Quiet", () => card.close(), "vs-primary")
    );
  });
  before.after(message);
  // Coming back can bring sound: Listen reads out loud, and buttons can tap and chime. Someone can come back without any (841).
  if (practiceAudio.listening() || soundFx.settings().on)
    before.after(
      button("Return with no sound", () => {
        practiceAudio.silence();
        room.close();
        // It lasts for this visit: until the window under this one closes, or someone presses Listen.
        const under = [...document.querySelectorAll("dialog[open]")].pop();
        under?.addEventListener("close", () => soundFx.hush(false), { once: true });
        announce("No sound until you ask for it. Listen is at the top of every page.");
      })
    );
  /** Stops the rain sound. */
  function hush() {
    noise?.stop();
    noise = null;
  }
  /** Soft rain, only when someone presses the button. */
  function rainSound(b) {
    if (noise) {
      hush();
      b.textContent = "Play the sound of rain";
      return;
    }
    const Kind = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!Kind) return;
    const c = new Kind(),
      buffer = c.createBuffer(1, c.sampleRate * 3, c.sampleRate),
      d = buffer.getChannelData(0);
    // Three seconds of random noise, which sounds like rain once it is softened.
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const s = c.createBufferSource(),
      f = c.createBiquadFilter(),
      g = c.createGain();
    s.buffer = buffer;
    s.loop = true;
    f.type = "lowpass";
    f.frequency.value = 900;
    g.gain.setValueAtTime(0, c.currentTime);
    g.gain.linearRampToValueAtTime(0.05, c.currentTime + 2);
    s.connect(f).connect(g).connect(c.destination);
    s.start();
    noise = {
      /** Fades the rain out, then closes the sound. */
      stop() {
        g.gain.linearRampToValueAtTime(0, c.currentTime + 0.4);
        setTimeout(() => c.close(), 500);
      }
    };
    b.textContent = "Stop the sound of rain";
  }
  /** Paints the moving shapes of a scene onto the canvas. */
  function paint(g, w, h, shapes, color) {
    const k = w / 100;
    g.fillStyle = color;
    g.globalAlpha = 1;
    g.fillRect(0, 0, w, h);
    // Draw each shape: a circle, a line, a wave or a leaf, in its own color and see-through amount.
    for (const s of shapes) {
      g.globalAlpha = s.alpha;
      g.fillStyle = g.strokeStyle = s.color;
      g.beginPath();
      if (s.type === "circle") (g.arc(s.x * k, s.y * k, s.r * k, 0, 7), g.fill());
      else if (s.type === "line") {
        g.lineWidth = Math.max(1, 0.22 * k);
        g.moveTo(s.x * k, s.y * k);
        g.lineTo(s.x2 * k, s.y2 * k);
        g.stroke();
      } else if (s.type === "wave") {
        s.points.forEach(([x, y], i) => (i ? g.lineTo(x * k, y * k) : g.moveTo(x * k, y * k)));
        g.lineTo(w, h);
        g.lineTo(0, h);
        g.fill();
      } else if (s.type === "leaf") {
        g.save();
        g.translate(s.x * k, s.y * k);
        g.rotate(s.angle);
        g.ellipse(0, 0, s.r * k, s.r * k * 0.48, 0, 0, 7);
        g.fill();
        g.restore();
      } else if (s.type === "fish") {
        g.save();
        g.translate(s.x * k, s.y * k);
        g.scale(s.turn * k, k);
        g.ellipse(0, 0, s.r, s.r * 0.58, 0, 0, 7);
        g.moveTo(-s.r * 0.8, 0);
        g.lineTo(-s.r * 1.7, -s.r * 0.6);
        g.lineTo(-s.r * 1.7, s.r * 0.6);
        g.fill();
        g.fillStyle = "#17303a";
        g.beginPath();
        g.arc(s.r * 0.55, -s.r * 0.12, s.r * 0.1, 0, 7);
        g.fill();
        g.restore();
      }
    }
    g.globalAlpha = 1;
  }
  /** Shows one calm scene and remembers it on this device. */
  function show(id) {
    kind = Q.clean(id);
    second = keep.still[kind] ?? 2.6;
    try {
      localStorage.setItem(Q.KEY, kind);
    } catch {}
    cancelAnimationFrame(loop);
    hush();
    room.dataset.quiet = kind;
    // Only the thing shown now is pressed.
    for (const b of row.children) b.setAttribute("aria-pressed", String(b.dataset.quiet === kind));
    marks();
    if (kind === "tray") {
      redraw = () => {};
      view.replaceChildren(tray());
      return;
    }
    const canvas = el("canvas"),
      word = el("p", undefined, "quiet-word");
    canvas.width = 800;
    canvas.height = 480;
    canvas.setAttribute("role", "img");
    canvas.setAttribute("aria-label", kind === "none" ? "A plain dark color" : Q.kinds.find(k => k[0] === kind)[1]);
    view.replaceChildren(
      canvas,
      ...(kind === "breathe" ? [word] : []),
      ...(kind === "rain"
        ? [
            /** A button that starts or stops the rain sound. */
            (() => {
              const b = button("Play the sound of rain", () => rainSound(b));
              return b;
            })()
          ]
        : [])
    );
    const g = canvas.getContext("2d");
    let start = performance.now(),
      last = -1;
    /** One frame of the scene. About 24 frames a second. Held, or with reduced motion, it stays at one moment. */
    const draw = now => {
      const held = isHeld(),
        t = held ? second : (now - start) / 1000;
      // About 24 pictures a second is smooth enough here and easy on the battery.
      if (t - last >= 0.04 || held) {
        last = t;
        if (!held) second = t;
        paint(g, 800, 480, Q.frame(kind, t), Q.back[kind]);
      }
      if (kind === "breathe") word.textContent = held ? "Breathe in for 4. Breathe out for 6." : Q.breathWord(t);
      if (!held && kind !== "none" && canvas.isConnected && room.open) loop = requestAnimationFrame(draw);
    };
    /** Draws again after holding it or letting it go. A picture that moves again goes on from the moment it was held at. */
    redraw = () => {
      cancelAnimationFrame(loop);
      start = performance.now() - second * 1000;
      last = -1;
      draw(performance.now());
    };
    draw(start);
  }
  /** Stones to move around. There is no right place. */
  function tray() {
    const colors = ["Blue", "Green", "Gold", "Rose"],
      stones = Array.from({ length: 12 }, (_, i) => ({ id: i, color: colors[i % 4], cup: -1 }));
    let held = -1;
    const box = el("div", undefined, "quiet-tray"),
      top = el("div", undefined, "tray-stones"),
      cups = el("div", undefined, "tray-cups");
    box.append(el("p", "Pick up a stone. Put it in any cup. There is no right or wrong place."), top, cups);
    /** A stone to pick up. Picking one up again puts it down. */
    const stone = s => {
      const b = button(
        "",
        /** Picks this stone up, or puts it down. */
        () => {
          held = held === s.id ? -1 : s.id;
          draw();
          [...box.querySelectorAll(".tray-stone")].find(x => x.dataset.stone == s.id)?.focus();
        },
        "tray-stone"
      );
      b.dataset.stone = s.id;
      b.style.background = { Blue: "#6fa8d6", Green: "#7fb38a", Gold: "#e2bb5c", Rose: "#d98a9a" }[s.color];
      b.setAttribute("aria-label", s.color + " stone");
      b.setAttribute("aria-pressed", String(held === s.id));
      return b;
    };
    /** Draws the stones left on top and the four cups with what is in each. */
    function draw() {
      top.replaceChildren(...stones.filter(s => s.cup < 0).map(stone));
      cups.replaceChildren(
        ...[0, 1, 2, 3].map(i => {
          // Each of the four cups is a button, and shows the stones in it.
          const c = el("div", undefined, "tray-cup"),
            put = button(
              "Cup " + (i + 1),
              /** Puts the stone being held into this cup. */
              () => {
                if (held < 0) return;
                stones[held].cup = i;
                held = -1;
                draw();
                (top.querySelector("button") || cups.querySelectorAll(".tray-put")[i]).focus();
              },
              "tray-put"
            ),
            inside = el("div", undefined, "tray-stones");
          inside.append(...stones.filter(s => s.cup === i).map(stone));
          c.append(put, inside);
          return c;
        })
      );
    }
    draw();
    return box;
  }
  room.addEventListener(
    "close",
    /** Closing stops the drawing and the rain. */
    () => {
      cancelAnimationFrame(loop);
      hush();
    },
    { once: true }
  );
  show(keep.first || saved());
}
