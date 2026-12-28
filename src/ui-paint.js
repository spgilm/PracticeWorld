/** ui-paint.js — The paint studio: draw by hand, or place and color everything with buttons (roadmap item 172). The buttons are for a
 * keyboard, a switch or eye gaze. They are folded away for a finger or a mouse, which can touch the page itself. */
function openPaint() {
  const P = paintKit,
    NS = "http://www.w3.org/2000/svg",
    dialog = dayWorkspace.open("Paint studio"),
    page = el("div");
  freshGallery(dialog);
  dialog.classList.add("lessons", "paint-studio");
  dialog.append(page);
  /** A heading that can take the focus. */
  const title = t => {
    const h = el("h3", t);
    h.tabIndex = -1;
    return h;
  };
  /** A painting as an svg element. */
  const picture = (doc, cls) => {
    const s = document.createElementNS(NS, "svg");
    s.setAttribute("viewBox", "0 0 " + P.W + " " + P.H);
    s.setAttribute("class", cls);
    s.setAttribute("role", "img");
    s.setAttribute("aria-label", P.say(doc));
    s.innerHTML = P.draw(doc);
    return s;
  };
  /** What will you make: blank pages and pictures to color, and my saved pictures. */
  function gallery(focus) {
    const kept = P.load(localStorage),
      h = title("What will you make?"),
      start = el("div", undefined, "paint-starts"),
      mine = el("div", undefined, "paint-gallery");
    /** A painting to start from. */
    const tile = (words, doc) => {
      const b = button("", () => paint(doc, null), "paint-start");
      const s = picture(doc, "paint-thumb");
      s.setAttribute("aria-hidden", "true");
      b.append(s, el("span", words));
      return b;
    };
    start.append(tile("A blank page", P.blank()), ...Object.entries(P.drawings).map(([id, [name]]) => tile("Color: " + name, P.blank(id))));
    // A card for each picture kept, with buttons to change or remove it.
    for (const k of kept) {
      const box = el("figure"),
        row = el("div", undefined, "day-actions"),
        n = kept.indexOf(k) + 1;
      row.append(
        button("Open picture " + n, () => paint(k.doc, k.id)),
        button("Print picture " + n, () => printSheet("My picture", [picture(k.doc, "paint-print")])),
        /** Removes this picture, with Undo. */
        button("Remove picture " + n, () => {
          P.save(
            localStorage,
            kept.filter(x => x !== k)
          );
          gallery(true);
          /** Puts the pictures back as they were. */
          undoNote("Picture " + n + " was removed.", () => {
            P.save(localStorage, kept);
            gallery(true);
          });
        })
      );
      box.append(picture(k.doc, "paint-kept"), row);
      mine.append(box);
    }
    page.replaceChildren(
      h,
      start,
      ...(kept.length ? [el("h3", "My pictures"), el("p", "Kept on this device. You can hang one in My apartment.", "vs-note"), mine] : [])
    );
    if (focus) h.focus();
  }
  /** The painting screen: tools, colors, undo and save, by touch, mouse, keyboard or buttons. */
  function paint(doc, id) {
    const byButtons = pressedBy.buttons();
    let h = P.open(doc),
      tool = doc.drawing ? "fill" : "line",
      color = P.colors[doc.drawing ? 1 : 0][0],
      width = 12,
      shape = "circle",
      stamp = "flower",
      size = 1,
      spot = { x: 300, y: 200 },
      from = null,
      line = null,
      saved = true;
    const head = title(doc.drawing ? P.drawings[doc.drawing][0] : "My picture"),
      stage = el("div", undefined, "paint-stage"),
      art = picture(h.doc, "paint-page"),
      live = document.createElementNS(NS, "g"),
      mark = document.createElementNS(NS, "g"),
      say = el("p", undefined, "vs-note");
    say.setAttribute("role", "status");
    mark.setAttribute("class", "paint-mark");
    /** Where a finger or mouse is, in the painting's own units. */
    const point = e => {
      const r = art.getBoundingClientRect();
      return [
        Math.max(0, Math.min(P.W, ((e.clientX - r.left) * P.W) / r.width)),
        Math.max(0, Math.min(P.H, ((e.clientY - r.top) * P.H) / r.height))
      ];
    };
    /** Draws the painting again. `from` marks where a line with two ends begins. */
    function show() {
      art.innerHTML = P.draw(h.doc);
      art.setAttribute("aria-label", P.say(h.doc));
      mark.innerHTML = from ? `<circle cx="${from.x}" cy="${from.y}" r="7" fill="${color}" stroke="#fff" stroke-width="3"/>` : "";
      mark.innerHTML +=
        tool === "fill" || !keys.open
          ? ""
          : `<path d="M${spot.x - 22} ${spot.y}H${spot.x + 22}M${spot.x} ${spot.y - 22}V${spot.y + 22}" stroke="#fff" stroke-width="8"/><path d="M${spot.x - 20} ${spot.y}H${spot.x + 20}M${spot.x} ${spot.y - 20}V${spot.y + 20}" stroke="#1f2d44" stroke-width="3"/>`;
      art.append(live, mark);
      back.disabled = !h.doc.items.length;
      again.disabled = !h.undone.length;
    }
    /** Adds one thing to the painting, unless the page is full. */
    function put(item, words) {
      const next = P.add(h, item);
      if (next === h) {
        say.textContent = "The page is full. Undo something first.";
        return;
      }
      h = next;
      saved = false;
      show();
      if (words) say.textContent = words;
    }
    const nameOf = c => P.colors.find(x => x[0] === c)[1].toLowerCase();
    /** Places a shape or a stamp at x, y, and says what it is. */
    const place = (x, y) => {
      if (tool === "shape")
        put({ t: "shape", id: shape, c: color, x, y, s: size }, "A " + nameOf(color) + " " + P.shapes[shape][0].toLowerCase() + ".");
      else if (tool === "stamp") put({ t: "stamp", id: stamp, x, y, s: size }, "A " + P.stamps[stamp][0].toLowerCase() + ".");
    };
    // By hand: draw a line, or tap to place something or to color a part.
    art.addEventListener("pointerdown", e => {
      if (e.button) return;
      e.preventDefault();
      const [x, y] = point(e);
      if (tool === "line") {
        art.setPointerCapture(e.pointerId);
        line = [x, y];
      } else if (tool === "fill") {
        const r = e.target.dataset?.part;
        if (r !== undefined) fill(Number(r));
      } else {
        spot = { x: Math.round(x), y: Math.round(y) };
        place(x, y);
      }
    });
    /** While drawing a line, it follows the finger and shows it as it goes. */
    art.addEventListener("pointermove", e => {
      if (!line) return;
      line.push(...point(e));
      live.innerHTML =
        '<path d="M' +
        line.reduce((s, v, i) => s + (i % 2 ? " " : i ? "L" : "") + v.toFixed(0), "") +
        '" fill="none" stroke="' +
        color +
        '" stroke-width="' +
        width +
        '" stroke-linecap="round" stroke-linejoin="round"/>';
    });
    /** The finger came up: the line is done and joins the painting. */
    const lift = () => {
      if (!line) return;
      const p = line;
      line = null;
      live.innerHTML = "";
      put({ t: "line", c: color, w: width, p });
    };
    art.addEventListener("pointerup", lift);
    /** A cancelled press drops the line being drawn. */
    art.addEventListener("pointercancel", () => {
      line = null;
      live.innerHTML = "";
    });
    const fill = r => put({ t: "fill", r, c: color }, P.drawings[h.doc.drawing][1][r][0] + " is " + nameOf(color) + ".");
    /** Takes back the last change. */
    const back = button("Undo", () => {
        h = P.undo(h);
        saved = false;
        show();
        say.textContent = "Undone.";
      }),
      /** Puts back the last change taken back. */
      again = button("Redo", () => {
        h = P.redo(h);
        saved = false;
        show();
        say.textContent = "Put back.";
      });
    // With buttons: move the cross, then press Put it here. Lines go from one spot to the next.
    const step = (dx, dy) => {
      spot = { x: Math.max(0, Math.min(P.W, spot.x + dx)), y: Math.max(0, Math.min(P.H, spot.y + dy)) };
      show();
      say.textContent = "Across " + Math.round((spot.x / P.W) * 10) + " of 10, down " + Math.round((spot.y / P.H) * 10) + " of 10.";
    };
    /** Does at the marked spot what a tap would do. For keyboards and switches. */
    const here = () => {
      if (tool !== "line") return place(spot.x, spot.y);
      if (!from) {
        from = { ...spot };
        show();
        say.textContent = "The line starts here. Move, then press Put it here again.";
      } else {
        put({ t: "line", c: color, w: width, p: [from.x, from.y, spot.x, spot.y] }, "A " + nameOf(color) + " line.");
        from = { ...spot };
        show();
      }
    };
    const keys = el("details", undefined, "setting-fold paint-keys"),
      pad = el("div", undefined, "paint-pad");
    keys.open = byButtons;
    keys.append(el("summary", "Paint with buttons"), pad);
    pad.setAttribute("role", "group");
    pad.setAttribute("aria-label", "Move the cross");
    // A button for each way to move the cross.
    for (const [words, cls, dx, dy] of [
      ["Up", "is-up", 0, -40],
      ["Left", "is-left", -40, 0],
      ["Right", "is-right", 40, 0],
      ["Down", "is-down", 0, 40]
    ])
      pad.append(button(words, () => step(dx, dy), cls));
    pad.append(button("Put it here", here, "vs-primary is-mid"));
    /** Arrow keys move the brush when painting with buttons; otherwise they scroll as usual. */
    dialog.onkeydown = e => {
      const d = { ArrowUp: [0, -20], ArrowDown: [0, 20], ArrowLeft: [-20, 0], ArrowRight: [20, 0] }[e.key];
      // The arrows scroll the page, unless someone paints with buttons.
      if (
        !d ||
        !keys.isConnected ||
        keys.hidden ||
        !keys.open ||
        e.target.closest("input,select,textarea") ||
        e.altKey ||
        e.ctrlKey ||
        e.metaKey
      )
        return;
      e.preventDefault();
      step(...d);
    };
    const tools = el("div", undefined, "paint-tools"),
      choice = el("div");
    /** The colors, with names, so nobody has to tell them apart by eye. */
    const swatches = () => {
      const row = pickRow(
        "Color",
        P.colors.map(([c, n]) => [c, n]),
        () => [color],
        /** Picks this color and says its name. */
        c => {
          color = c;
          say.textContent = P.colors.find(x => x[0] === c)[1] + ".";
          show();
        }
      );
      row.classList.add("paint-colors");
      // A spot of the color on each color button.
      for (const b of row.children) {
        const d = el("span", undefined, "color-dot");
        d.style.background = b.dataset.value;
        d.setAttribute("aria-hidden", "true");
        b.prepend(d);
      }
      return row;
    };
    /** One stamp as a small picture for its button. */
    const art2 = (kind, id) => {
      const s = document.createElementNS(NS, "svg");
      s.setAttribute("viewBox", "-50 -50 100 100");
      s.setAttribute("aria-hidden", "true");
      s.setAttribute("class", "paint-pic");
      s.innerHTML = P[kind][id][1](color);
      return s;
    };
    /** The choices that fit the tool: colors, thickness, stamps or sizes. */
    function options() {
      const list = [];
      keys.hidden = tool === "fill";
      if (tool !== "stamp") list.push(el("h4", "Color"), swatches());
      if (tool === "line")
        list.push(
          el("h4", "How thick?"),
          pickRow(
            "How thick",
            P.sizes.map(([n, w]) => [String(n), w]),
            () => [String(width)],
            /** Changes how thick a line is. */
            v => {
              width = Number(v);
            }
          )
        );
      if (tool === "shape" || tool === "stamp") {
        const kind = tool === "shape" ? "shapes" : "stamps",
          row = pickRow(
            tool === "shape" ? "Shape" : "Stamp",
            Object.entries(P[kind]).map(([id, [n]]) => [id, n]),
            () => [tool === "shape" ? shape : stamp],
            /** Picks the shape or stamp to place. */
            v => {
              if (tool === "shape") shape = v;
              else stamp = v;
            }
          );
        // A small picture of each shape or stamp on its button.
        for (const b of row.children) b.prepend(art2(kind, b.dataset.value));
        list.push(
          el("h4", tool === "shape" ? "Shape" : "Stamp"),
          row,
          el("h4", "How big?"),
          pickRow(
            "How big",
            [
              ["0.6", "Small"],
              ["1", "Medium"],
              ["1.8", "Big"]
            ],
            () => [String(size)],
            /** Changes how big a shape or stamp is. */
            v => {
              size = Number(v);
            }
          )
        );
      }
      if (tool === "fill") {
        const parts = el("details", undefined, "paint-parts"),
          box = el("div", undefined, "street-door-list");
        P.drawings[h.doc.drawing][1].forEach(([n], i) => box.append(button(n, () => fill(i))));
        parts.append(el("summary", "Pick a part from a list"), box);
        list.push(el("p", "Pick a color, then tap a part of the picture."), parts);
      }
      from = null;
      choice.replaceChildren(...list);
      show();
    }
    tools.append(
      pickRow(
        "Tool",
        [
          ...(doc.drawing ? [["fill", "Color a part", "🎨"]] : []),
          ["line", "Draw", "🖍️"],
          ["shape", "Shapes", "🔷"],
          ["stamp", "Stamps", "🌼"]
        ],
        () => [tool],
        /** Picks the tool: a line, fill, shape or stamp. */
        t => {
          tool = t;
          options();
        }
      ),
      choice
    );
    const keep = button(
      "Keep my picture",
      /** Keeps the picture on this device, up to the most allowed. */
      () => {
        const list = P.load(localStorage),
          at = list.findIndex(x => x.id === id);
        if (at < 0 && list.length >= P.MOST_PICTURES) {
          say.textContent = "You have " + P.MOST_PICTURES + " pictures. Remove one first.";
          return;
        }
        if (at < 0) {
          id = "p" + Date.now();
          list.unshift({ id, doc: h.doc });
        } else list[at] = { id, doc: h.doc };
        const why = P.save(localStorage, list);
        saved = !why;
        say.textContent = why || "Kept on this device.";
      },
      "vs-primary"
    );
    const actions = el("div", undefined, "day-actions");
    actions.append(
      back,
      again,
      keep,
      button("Print", () => printSheet("My picture", [picture(h.doc, "paint-print")])),
      /** Goes back to all pictures, asking first if this one isn't kept. */
      button("All pictures", () => {
        if (!saved && !confirm("Leave without keeping this picture?")) return;
        dialog.onkeydown = null;
        gallery(true);
      })
    );
    stage.append(art);
    // Beside the picture for someone who needs them, out of the way for everyone else.
    page.replaceChildren(head, stage, ...(byButtons ? [keys] : []), say, actions, tools, ...(byButtons ? [] : [keys]));
    options();
    // After the page is drawn once, so opening the buttons shows the cross and closing them takes it away.
    keys.addEventListener("toggle", () => {
      if (!keys.open) from = null;
      show();
    });
    head.focus();
  }
  gallery();
}
