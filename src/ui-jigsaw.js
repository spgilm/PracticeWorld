/** ui-jigsaw.js — Jigsaw puzzles: drag a piece, or pick a piece and then a space (roadmap item 173). */
function openJigsaw() {
  const J = jigsaw,
    NS = "http://www.w3.org/2000/svg",
    dialog = dayWorkspace.open("Jigsaw puzzles"),
    page = el("div");
  dialog.classList.add("lessons", "jigsaw");
  dialog.append(page);
  let count = "6";
  const urls = [];
  dialog.addEventListener(
    "close",
    /** Closing lets go of the picture files made for the pieces. */
    () => {
      // Each picture file made.
      for (const u of urls) URL.revokeObjectURL(u);
    },
    { once: true }
  );
  /** A heading that can take the focus. */
  const title = t => {
    const h = el("h3", t);
    h.tabIndex = -1;
    return h;
  };
  /** A picture element with these attributes and markup inside. */
  const make = (tag, attrs, html = "") => {
    const n = document.createElementNS(NS, tag);
    // Each attribute of the element.
    for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
    n.innerHTML = html;
    return n;
  };
  /** A town scene as an image, so every piece can show its own part of it. */
  function sceneUrl([, , setting, people]) {
    const s = sceneWithPeople(
      setting,
      "jigsaw-scene",
      /** Who is in the scene, and what each is doing when it is written as name/doing. */
      people.map(p => {
        const [name, doing] = p.split("/");
        return doing ? { name, doing } : name;
      })
    );
    s.setAttribute("xmlns", NS);
    s.setAttribute("width", J.W);
    s.setAttribute("height", J.H);
    s.setAttribute("preserveAspectRatio", "xMidYMax slice");
    s.querySelectorAll(".avatar-lid").forEach(n => n.remove());
    const url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(s)], { type: "image/svg+xml" }));
    urls.push(url);
    return url;
  }
  /** Your own photo, made smaller and cut to the shape of the puzzle. It is never saved. */
  async function photoUrl(file) {
    const image = await createImageBitmap(file),
      c = el("canvas"),
      k = Math.max((J.W * 2) / image.width, (J.H * 2) / image.height);
    c.width = J.W * 2;
    c.height = J.H * 2;
    c.getContext("2d").drawImage(
      image,
      (c.width - image.width * k) / 2,
      (c.height - image.height * k) / 2,
      image.width * k,
      image.height * k
    );
    const blob = await new Promise(done => c.toBlob(done, "image/jpeg", 0.85)),
      url = URL.createObjectURL(blob);
    urls.push(url);
    return url;
  }
  /** Pick a picture: the built-in ones, or my own photo cut into pieces on this device. */
  function menu(focus) {
    const h = title("Pick a picture"),
      grid = el("div", undefined, "main-street-grid"),
      file = el("input"),
      label = el("label", "Use my own photo", "vs-field"),
      note = el("p", undefined, "vs-note");
    note.setAttribute("role", "status");
    // A button for each picture to make a puzzle of.
    for (const p of J.pictures) {
      const b = button("", () => play(p[1], sceneUrl(p)), "main-street-place");
      b.append(
        sceneWithPeople(
          p[2],
          "practice-thumbnail",
          p[3].map(x => x.split("/")[0])
        ),
        el("span", p[1])
      );
      grid.append(b);
    }
    file.type = "file";
    file.accept = "image/*";
    /** Cuts the chosen photo into a puzzle. It stays on this device. */
    file.onchange = async () => {
      if (!file.files[0]) return;
      note.textContent = "Cutting your photo…";
      try {
        play("My photo", await photoUrl(file.files[0]));
      } catch {
        note.textContent = "That picture could not be opened. Try another one.";
      }
    };
    label.append(file);
    page.replaceChildren(
      h,
      el("h4", "How many pieces?"),
      pickRow(
        "How many pieces",
        Object.keys(J.sizes).map(n => [n, n + " pieces"]),
        () => [count],
        /** Remembers how many pieces. */
        v => {
          count = v;
        }
      ),
      grid,
      label,
      el("p", "Your photo stays on this device and is not kept.", "vs-note"),
      note
    );
    if (focus) h.focus();
  }
  /** Plays the puzzle: pick a piece from the tray, then a space on the board, by tap, keyboard or drag. */
  function play(name, url) {
    let s = J.start(Number(count), Math.floor(Math.random() * 1e6)),
      held = null,
      // Only the pieces with a straight side are in the tray (781).
      edges = false;
    const z = s.z,
      pad = Math.min(z.w, z.h) * 0.22,
      h = title(name + " · " + count + " pieces"),
      say = el("p", undefined, "jigsaw-say"),
      board = el("div", undefined, "jigsaw-board"),
      tray = el("div", undefined, "jigsaw-tray"),
      tools = el("div", undefined, "day-actions");
    say.setAttribute("role", "status");
    tray.setAttribute("role", "group");
    tray.setAttribute("aria-label", "Pieces");
    board.setAttribute("role", "group");
    board.setAttribute("aria-label", "Puzzle");
    board.style.setProperty("--across", z.cols);
    // Each space has the shape of a piece, and the drawing goes past it on every side by the room for the bumps.
    board.style.setProperty("--cell", z.w + " / " + z.h);
    board.style.setProperty("--past-x", (pad / z.w) * 100 + "%");
    board.style.setProperty("--past-y", (pad / z.h) * 100 + "%");
    /** The whole picture, very pale, under the pieces (782). It is only something to look at. */
    const under = el("img", undefined, "jigsaw-under");
    under.src = url;
    under.alt = "";
    under.hidden = true;
    board.append(under);
    const clip = "jig" + Date.now().toString(36);
    /** One piece, drawn a little larger than its space so the bumps show. */
    const art = p =>
      make(
        "svg",
        { viewBox: [p.x - pad, p.y - pad, z.w + pad * 2, z.h + pad * 2].join(" "), "aria-hidden": "true", class: "jigsaw-art" },
        '<clipPath id="' +
          clip +
          "-" +
          p.i +
          '"><path d="' +
          J.outline(p, z) +
          '"/></clipPath><image href="' +
          url +
          '" width="' +
          J.W +
          '" height="' +
          J.H +
          '" preserveAspectRatio="none" clip-path="url(#' +
          clip +
          "-" +
          p.i +
          ')"/><path d="' +
          J.outline(p, z) +
          '" fill="none" stroke="#1f2d44" stroke-width="' +
          (count === "48" ? 1.6 : 2.4) +
          '" stroke-linejoin="round"/>'
      );
    const nameOf = i => "Piece " + (i + 1) + ", " + J.kind(z.pieces[i], z);
    /** A space on the board for each piece, in rows. */
    const spaces = z.pieces.map(p => {
      const b = button("", () => try_(p.i), "jigsaw-space");
      b.dataset.space = p.i;
      b.setAttribute("aria-label", "Space, row " + (p.r + 1) + ", number " + (p.c + 1));
      board.append(b);
      return b;
    });
    /** Shows the pieces that are in the tray now. A piece in hand that has to wait is put down. */
    function sort() {
      const shown = J.inTray(s, edges);
      // Each piece shows, or waits.
      for (const b of tray.children) b.hidden = !shown.includes(Number(b.dataset.piece));
      if (held !== null && !shown.includes(held)) hold(held);
      return s.tray.length - shown.length;
    }
    /** Picks up piece i, or puts it down. */
    function hold(i) {
      held = held === i ? null : i;
      // Only the piece in hand is pressed.
      for (const b of tray.children) b.setAttribute("aria-pressed", String(Number(b.dataset.piece) === held));
      say.textContent = held === null ? "Put down." : nameOf(held) + ". Now pick a space.";
    }
    /** Tries the held piece in a space. A wrong space says so and keeps the piece in hand. */
    function try_(space, piece = held) {
      if (piece === null) {
        say.textContent = "Pick a piece first.";
        return false;
      }
      const r = J.put(s, piece, space);
      if (!r.fits) {
        say.textContent = "Not there. " + J.tip(z, piece, space);
        return false;
      }
      s = r.state;
      held = null;
      const b = tray.querySelector('[data-piece="' + piece + '"]'),
        focus = tray.contains(document.activeElement) || spaces.includes(document.activeElement);
      b.remove();
      const cell = spaces[space],
        waiting = sort(),
        near = [...tray.children].filter(n => !n.hidden),
        next = near.find(n => b.dataset.order < n.dataset.order) || near.at(-1);
      cell.disabled = true;
      cell.classList.add("is-full");
      cell.setAttribute("aria-label", nameOf(piece) + ", in place");
      cell.append(art(z.pieces[piece]));
      if (J.done(s)) finish();
      else {
        // The outside is done, so the pieces that waited come in.
        const inside = edges && !waiting && !s.tray.some(i => J.isEdge(z.pieces[i]));
        if (inside) edges = false;
        edgeFirst.hidden ||= !s.tray.some(i => J.isEdge(z.pieces[i]));
        say.textContent = inside
          ? "It fits! The outside is done. Now the other " + s.tray.length + (s.tray.length === 1 ? " piece." : " pieces.")
          : "It fits! " + (s.tray.length - waiting) + (waiting ? " edge pieces to go." : " to go.");
        if (focus) next?.focus();
      }
      return true;
    }
    /** The puzzle is done: the whole picture shows and the tray goes away. */
    function finish() {
      say.textContent = "You finished the puzzle!";
      board.classList.add("is-done");
      tray.remove();
      more.remove();
      under.remove();
      globalThis.practiceEvents?.emit("game-tried", { id: "jigsaw" });
      tools.replaceChildren(
        button(
          "Do it again",
          /** Plays the same puzzle again. */
          () => {
            play(name, url);
            page.querySelector("h3").focus();
          },
          "vs-primary"
        ),
        button("Pick another picture", () => menu(true))
      );
      tools.firstChild.focus();
    }
    // A button for each piece in the tray, which can also be dragged.
    for (const [order, i] of s.tray.entries()) {
      const b = button(
        "",
        /** A tap picks the piece up. The end of a drag doesn't count as a tap. */
        () => {
          if (!b.dataset.moved) hold(i);
          delete b.dataset.moved;
        },
        "jigsaw-piece"
      );
      b.dataset.piece = i;
      b.dataset.order = String(order).padStart(2, "0");
      b.setAttribute("aria-pressed", "false");
      b.setAttribute("aria-label", nameOf(i));
      b.append(art(z.pieces[i]));
      tray.append(b);
      // Drag: follow the finger or mouse, and click in when it lands on the right space.
      let from = null;
      /** Remembers where a press started. */
      b.addEventListener("pointerdown", e => {
        if (e.button) return;
        from = [e.clientX, e.clientY];
      });
      /** Once a press moves far enough, the piece follows it. */
      b.addEventListener("pointermove", e => {
        if (!from) return;
        const dx = e.clientX - from[0],
          dy = e.clientY - from[1];
        if (!b.classList.contains("is-moving")) {
          if (Math.hypot(dx, dy) < 10 || (e.pointerType === "touch" && Math.abs(dx) > Math.abs(dy))) return;
          b.setPointerCapture(e.pointerId);
          b.classList.add("is-moving");
        }
        b.style.transform = "translate(" + dx + "px," + dy + "px)";
      });
      /** Ends a drag: drops the piece in the space under the finger, if any. */
      const drop = e => {
        if (!from) return;
        from = null;
        if (!b.classList.contains("is-moving")) return;
        b.classList.remove("is-moving");
        b.style.transform = "";
        b.dataset.moved = "1";
        setTimeout(() => delete b.dataset.moved, 0);
        if (e.type === "pointercancel") return;
        const cell = document.elementsFromPoint(e.clientX, e.clientY).find(n => n.classList?.contains("jigsaw-space"));
        if (cell) try_(Number(cell.dataset.space), i);
      };
      b.addEventListener("pointerup", drop);
      b.addEventListener("pointercancel", drop);
    }
    tools.append(
      /** Puts one piece in its place. */
      button("Show me one", () => {
        const i = J.hint(s);
        try_(i, i);
      }),
      /** Shows or hides the whole picture. */
      button("See the picture", () => {
        peek.hidden = !peek.hidden;
      }),
      button("Pick another picture", () => menu(true))
    );
    /** A button that is on or off. `change` hears which; `press(on)` sets it without a tap. */
    const toggle = (label, change) => {
      let on = false;
      const b = button(label, () => {
        b.press(!on);
        change(on);
      });
      /** Shows whether it is on. */
      b.press = now => {
        on = now;
        b.setAttribute("aria-pressed", String(on));
      };
      b.press(false);
      return b;
    };
    /** Sorts out the pieces with a straight side, or shows every piece again. */
    const edgeFirst = toggle("Edge pieces first", on => {
      edges = on;
      const waiting = sort();
      say.textContent = waiting
        ? s.tray.length - waiting + " edge pieces are in the tray. The other " + waiting + " wait."
        : "All the pieces are in the tray.";
    });
    /** Shows the pale picture under the pieces, or takes it away. Placed pieces stay. */
    const guide = toggle("Picture under my puzzle", on => {
      under.hidden = !on;
      say.textContent = on ? "A pale picture is under your puzzle." : "The pale picture is gone. Your pieces stay.";
    });
    edgeFirst.hidden = !J.hasMiddle(z);
    const more = el("details", undefined, "setting-fold jigsaw-more"),
      ways = el("div", undefined, "day-actions");
    ways.append(edgeFirst, guide);
    more.append(el("summary", "More ways to do it"), ways);
    const peek = el("img", undefined, "jigsaw-peek");
    peek.src = url;
    peek.alt = "The finished picture: " + name;
    peek.hidden = true;
    page.replaceChildren(h, say, board, tray, tools, more, peek);
    say.textContent = "Pick a piece, then pick its space. You can also drag it.";
    h.focus();
  }
  menu();
}
