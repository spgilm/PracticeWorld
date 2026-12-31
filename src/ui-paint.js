/** ui-paint.js — The paint studio: draw by hand, or place and color everything with buttons (roadmap item 172). The buttons are for a
 * keyboard, a switch or eye gaze. They are folded away for a finger or a mouse, which can touch the page itself. More ways to paint (items 761–765) open one at a time in
 * place of the tools, right under the picture. */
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
      saved = true,
      mirror = "",
      stencil = "",
      // One of the more ways to paint: what a tap does while it is open, and paper that is only being tried.
      way = null,
      tryPaper = "",
      chosen = -1;
    const head = title(doc.drawing ? P.drawings[doc.drawing][0] : "My picture"),
      stage = el("div", undefined, "paint-stage"),
      art = picture(h.doc, "paint-page"),
      live = document.createElementNS(NS, "g"),
      mark = document.createElementNS(NS, "g"),
      say = el("p", undefined, "vs-note"),
      helpers = el("div", undefined, "paint-helpers"),
      panel = el("section", undefined, "paint-way"),
      usual = el("div", undefined, "paint-usual");
    say.setAttribute("role", "status");
    mark.setAttribute("class", "paint-mark");
    // The lines that help are on top of the picture, but a tap goes through them.
    mark.setAttribute("pointer-events", "none");
    panel.hidden = true;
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
      const doc = tryPaper ? P.add(h, { t: "paper", c: tryPaper }).doc : h.doc;
      art.innerHTML = P.draw(doc, true);
      art.setAttribute("aria-label", P.say(doc));
      mark.innerHTML = guides();
      mark.innerHTML += from ? `<circle cx="${from.x}" cy="${from.y}" r="7" fill="${color}" stroke="#fff" stroke-width="3"/>` : "";
      mark.innerHTML +=
        tool === "fill" || !keys.open || way
          ? ""
          : `<path d="M${spot.x - 22} ${spot.y}H${spot.x + 22}M${spot.x} ${spot.y - 22}V${spot.y + 22}" stroke="#fff" stroke-width="8"/><path d="M${spot.x - 20} ${spot.y}H${spot.x + 20}M${spot.x} ${spot.y - 20}V${spot.y + 20}" stroke="#1f2d44" stroke-width="3"/>`;
      art.append(live, mark);
      back.disabled = !h.doc.items.length;
      again.disabled = !h.undone.length;
    }
    /** Dashed lines that help and aren't part of the picture: the mirror line, the stencil's edge and a ring around what is moved. */
    function guides() {
      const dashed = d =>
          `<path d="${d}" fill="none" stroke="#fff" stroke-width="7"/><path d="${d}" fill="none" stroke="#1f2d44" stroke-width="3" stroke-dasharray="12 9"/>`,
        it = P.movable(h.doc).find(x => x.i === chosen),
        r = it ? 48 * it.s + 8 : 0;
      return (
        (mirror ? dashed(mirror === "side" ? "M300 0V400" : "M0 200H600") : "") +
        (stencil
          ? P.outline(stencil, 'stroke="#fff" stroke-width="1.6" ') +
            P.outline(stencil, 'stroke="#1f2d44" stroke-width=".7" stroke-dasharray="2.6 2" ')
          : "") +
        (it ? dashed(`M${it.x} ${it.y - r}A${r} ${r} 0 1 0 ${it.x + 0.1} ${it.y - r}Z`) : "")
      );
    }
    /** What a new line, shape or stamp gets while the mirror or a stencil is on. */
    const helped = () => ({ ...(mirror ? { m: mirror } : {}), ...(stencil ? { in: stencil } : {}) });
    /** Adds one thing to the painting, unless the page is full. */
    function put(item, words) {
      const next = P.add(h, ["line", "shape", "stamp"].includes(item.t) ? { ...item, ...helped() } : item);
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
      // Where a tap chooses something, it never paints. Elsewhere the first touch closes the choices and starts to paint.
      if (way?.tap) return way.tap(e.target, Math.round(x), Math.round(y));
      if (way) closeWay("", false);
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
      live.innerHTML = P.alone({ t: "line", c: color, w: width, p: line.map(Math.round), ...helped() });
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
    /** Four buttons that move something: the cross, or a stamp that is there already. */
    function movePad(go, label = "Move it") {
      const pad = el("div", undefined, "paint-pad");
      pad.setAttribute("role", "group");
      pad.setAttribute("aria-label", label);
      // A button for each way.
      for (const [words, cls, dx, dy] of [
        ["Up", "is-up", 0, -40],
        ["Left", "is-left", -40, 0],
        ["Right", "is-right", 40, 0],
        ["Down", "is-down", 0, 40]
      ])
        pad.append(button(words, () => go(dx, dy), cls));
      return pad;
    }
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
      pad = movePad(step, "Move the cross");
    keys.open = byButtons;
    keys.append(el("summary", "Paint with buttons"), pad);
    pad.append(button("Put it here", here, "vs-primary is-mid"));
    /** Arrow keys move the brush when painting with buttons; otherwise they scroll as usual. */
    dialog.onkeydown = e => {
      const d = { ArrowUp: [0, -20], ArrowDown: [0, 20], ArrowLeft: [-20, 0], ArrowRight: [20, 0] }[e.key];
      // The arrows scroll the page, unless someone paints with buttons or moves a stamp.
      if (
        !d ||
        !keys.isConnected ||
        !(way?.step || (!way && !keys.hidden && keys.open)) ||
        e.target.closest("input,select,textarea") ||
        e.altKey ||
        e.ctrlKey ||
        e.metaKey
      )
        return;
      e.preventDefault();
      (way?.step || step)(...d);
    };
    const tools = el("div", undefined, "paint-tools"),
      choice = el("div");
    /** The colors, with names, so nobody has to tell them apart by eye. */
    const swatches = (
      label = "Color",
      now = () => color,
      /** Picks this color and says its name. */
      pick = c => {
        color = c;
        say.textContent = P.colors.find(x => x[0] === c)[1] + ".";
        show();
      },
      list = P.colors
    ) => {
      const row = pickRow(label, list, () => [now()], pick);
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
    /** The tools. They are drawn again when another part of the screen changes the tool. */
    const toolRow = () => {
      const row = pickRow(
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
      );
      tools.replaceChildren(row, choice);
    };
    toolRow();
    // ---- More ways to paint (761–765) ----
    /** What is switched on, each with a button that switches it off. Nothing is on without a line here that says so. */
    function helpersOn() {
      /** One line: what is on, and the button that ends it. */
      const row = (words, off, end) => {
        const p = el("p", undefined, "helper-line");
        p.append(
          el("span", words),
          button(off, () => {
            end();
            helpersOn();
            show();
            toPicture();
          })
        );
        return p;
      };
      helpers.replaceChildren(
        ...(mirror
          ? [
              row(
                "The mirror is on: " + P.mirrors[mirror][0].toLowerCase() + ".",
                "Turn off the mirror",
                /** No more twins. What is painted stays. */
                () => {
                  mirror = "";
                  say.textContent = "The mirror is off. What you painted stays.";
                }
              )
            ]
          : []),
        ...(stencil
          ? [
              row(
                "You paint inside the " + P.shapes[stencil][0].toLowerCase() + ".",
                "Lift the stencil",
                /** The whole page can be painted again. What is painted stays. */
                () => {
                  stencil = "";
                  say.textContent = "The stencil is gone. You can paint everywhere again.";
                }
              )
            ]
          : [])
      );
    }
    const ways = el("details", undefined, "setting-fold paint-ways"),
      wayList = el("div", undefined, "day-actions");
    ways.append(el("summary", "More ways to paint"), wayList);
    /** Back at the picture: its name gets the focus, so the picture is in view and the tools come next. */
    const toPicture = () => {
      head.focus({ preventScroll: true });
      head.scrollIntoView({ block: "nearest" });
    };
    /**
     * Opens one way in place of the tools. `tap` says what a tap on the picture does there and `step` what the arrow keys do.
     * @param {string} words The heading.
     * @param {Node[]} parts What is in it.
     */
    function openWay(words, parts, { tap, step: moves } = {}) {
      const top = el("h4", words);
      top.tabIndex = -1;
      way = { tap, step: moves };
      from = null;
      ways.open = false;
      usual.hidden = true;
      panel.hidden = false;
      panel.replaceChildren(top, ...parts);
      show();
      top.focus({ preventScroll: true });
      stage.scrollIntoView({ block: "nearest" });
    }
    /** Back to the usual tools, with the picture in view. */
    function closeWay(words, focus = true) {
      way = null;
      tryPaper = "";
      chosen = -1;
      panel.hidden = true;
      panel.replaceChildren();
      usual.hidden = false;
      helpersOn();
      options();
      if (words) say.textContent = words;
      if (focus) toPicture();
    }
    /** The mirror and the stencil are for marks, so someone who was coloring parts gets the brush. */
    function needBrush() {
      if (tool !== "fill") return;
      tool = "line";
      toolRow();
    }
    const done = (words = "Done") => button(words, () => closeWay(), "vs-primary");
    /** The first four choices, and the rest under See more. */
    const four = list => {
      const row = el("div", undefined, "day-actions");
      row.append(...list.slice(0, 4));
      if (list.length <= 4) return [row];
      const rest = el("details", undefined, "paint-parts"),
        box = el("div", undefined, "day-actions");
      box.append(...list.slice(4));
      rest.append(el("summary", "See more"), box);
      return [row, rest];
    };
    /** Paints on both sides of a line in the middle (761). */
    function mirrorWay() {
      openWay("Mirror my painting", [
        el("p", "What you paint on one side shows on the other side, too."),
        pickRow(
          "Which mirror?",
          [["", "No mirror"], ...Object.entries(P.mirrors).map(([id, [n]]) => [id, n])],
          () => [mirror],
          /** Turns the mirror on, off or the other way. */
          v => {
            mirror = v;
            if (v) needBrush();
            say.textContent = v ? "The dashed line is the mirror." : "No mirror.";
            show();
          }
        ),
        done("Start painting")
      ]);
    }
    /** Paints only inside one large outline (763). */
    function stencilWay() {
      const row = pickRow(
        "Which shape?",
        [["", "No shape"], ...P.stencils.map(id => [id, P.shapes[id][0]])],
        () => [stencil],
        /** Lays this outline on the page, or lifts it. */
        v => {
          stencil = v;
          if (v) needBrush();
          say.textContent = v ? "Paint stays inside the " + P.shapes[v][0].toLowerCase() + "." : "You can paint everywhere.";
          show();
        }
      );
      // A small picture of each outline on its button.
      for (const b of row.children) if (b.dataset.value) b.prepend(art2("shapes", b.dataset.value));
      openWay("Paint inside a shape", [
        el("p", "Paint can’t go over the edge. What is there already stays as it is."),
        row,
        done("Start painting")
      ]);
    }
    /** The next mark gets a color that is in the picture already (764). */
    function colorWay() {
      const list = P.colorsOf(h.doc);
      /** Takes this color. A stamp has its own colors, so the tool changes to drawing then. */
      const take = c => {
        color = c;
        const drew = tool === "stamp";
        if (drew) tool = "line";
        toolRow();
        closeWay("Your next color is " + P.colorName(c) + "." + (drew ? " You are drawing now." : ""));
      };
      /** A tap takes the color that was touched, or the first color of that thing. */
      const tap = node => {
        const touched = ["fill", "stroke"].map(a => node.getAttribute?.(a)).find(c => list.some(x => x[0] === c)),
          i = node.closest?.("[data-mark]")?.dataset.mark,
          c = touched || (i === undefined ? "" : P.colorsIn(h.doc.items[i])[0]);
        if (c) take(c);
        else say.textContent = "Tap something with a color.";
      };
      openWay(
        "Use a color from my picture",
        list.length
          ? [
              el("p", "Tap a color in the picture, or pick it here."),
              swatches(
                "Colors in my picture",
                () => color,
                take,
                list.map(([c, where]) => [c, P.colors.find(x => x[0] === c)[1] + " (" + where + ")"])
              ),
              button("Go back", () => closeWay())
            ]
          : [el("p", "There is no color yet. Paint something first."), button("Go back", () => closeWay())],
        { tap }
      );
    }
    /** Moves a shape or a stamp that is there already. What was painted over it stays over it (762). */
    function moveWay() {
      const list = P.movable(h.doc);
      /** Moves the chosen one. Presses in a row are one move, so Undo puts it back where it was. */
      const step = (dx, dy) => {
        const it = P.movable(h.doc).find(x => x.i === chosen);
        if (it) {
          const x = Math.max(0, Math.min(P.W, it.x + dx)),
            y = Math.max(0, Math.min(P.H, it.y + dy));
          put(
            { t: "move", i: chosen, x, y },
            "Across " + Math.round((x / P.W) * 10) + " of 10, down " + Math.round((y / P.H) * 10) + " of 10."
          );
        }
      };
      /** One is chosen: buttons to move it. */
      const pick = it => {
        chosen = it.i;
        const before = h,
          pad = movePad(step);
        pad.append(button("Done", () => closeWay(it.name + " is in its new place."), "vs-primary is-mid"));
        openWay(
          "Move " + it.name,
          [
            pad,
            /** Puts it back and stops moving. */
            button("Put it back", () => {
              h = before;
              closeWay(it.name + " is back where it was.");
            })
          ],
          {
            step,
            /** A tap on the page moves it there. */
            tap: (node, x, y) => put({ t: "move", i: chosen, x, y }, it.name + " is here now.")
          }
        );
      };
      /** A tap on one chooses it. */
      const tap = node => {
        const it = list.find(x => String(x.i) === node.closest?.("[data-mark]")?.dataset.mark);
        if (it) pick(it);
        else say.textContent = "Tap a shape or a stamp.";
      };
      openWay(
        "Move a stamp or a shape",
        [
          el("p", list.length ? "Which one? Tap it in the picture, or pick it here." : "There is no stamp or shape yet. Add one first."),
          ...four(list.map(it => button(it.name, () => pick(it)))),
          button("Go back", () => closeWay())
        ],
        { tap }
      );
    }
    /** Tries other paper under the picture. It only changes when someone says so (765). */
    function paperWay() {
      const now = h.doc.items.filter(i => i.t === "paper").at(-1)?.c || "#ffffff";
      openWay(
        "Change the paper",
        [
          el("p", "Try a color. Your picture stays the same."),
          swatches(
            "Paper",
            () => tryPaper || now,
            /** Shows the picture on this paper. */
            c => {
              tryPaper = c;
              say.textContent = "This is " + P.colorName(c) + " paper.";
              show();
            }
          ),
          /** The new paper joins the picture. One Undo takes it away. */
          button(
            "Use this paper",
            () => {
              const c = tryPaper;
              tryPaper = "";
              if (c && c !== now) put({ t: "paper", c });
              closeWay("Your picture is on " + P.colorName(c || now) + " paper.");
            },
            "vs-primary"
          ),
          button("Go back to my paper", () => closeWay("Your paper is the same as before."))
        ],
        {
          /** A tap on the picture says what to do first. */
          tap: () => {
            say.textContent = "Press Use this paper, or go back.";
          }
        }
      );
    }
    wayList.append(
      button("Mirror my painting", mirrorWay),
      button("Paint inside a shape", stencilWay),
      button("Use a color from my picture", colorWay),
      button("Move a stamp or a shape", moveWay),
      // A picture to color fills the whole page, so its paper can't be seen.
      ...(doc.drawing ? [] : [button("Change the paper", paperWay)])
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
    usual.append(...(byButtons ? [keys] : []), actions, tools, ...(byButtons ? [] : [keys]), ways);
    page.replaceChildren(head, stage, helpers, say, panel, usual);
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
