/** ui-mosaic.js — Make a mosaic: pick a color, tap a tile. The designs, the ideas and what is kept are in mosaic.js. More to try
 * (items 766–770) opens one thing at a time in place of the usual buttons, next to the picture. */
function openMosaic() {
  const M = mosaicKit,
    { dialog, stage, side, keys, tell } = hobbyPlay.open("Make a mosaic", "mosaic-play");
  let s = M.load(localStorage),
    color = "teal",
    before = [],
    ideas = 0,
    // What is open under More to try: what a tap on a tile does there, what to draw instead, and what to draw again after a change.
    way = null;
  const svg = hobbyPlay.picture(
      `-16 -16 ${M.W + 32} ${M.H + 32}`,
      "",
      `<rect x="-16" y="-16" width="${M.W + 32}" height="${M.H + 32}" rx="12" fill="#774622"/><rect x="-6" y="-6" width="${M.W + 12}" height="${M.H + 12}" rx="4" fill="#fffaf0"/><g class="mosaic-art"></g><g class="mosaic-notes" pointer-events="none"></g><path class="mosaic-mark" fill="none" stroke="#1d2158" stroke-width="7" stroke-linejoin="round" pointer-events="none"/>`
    ),
    art = svg.querySelector(".mosaic-art"),
    notes = svg.querySelector(".mosaic-notes"),
    mark = svg.querySelector(".mosaic-mark"),
    kept = el("div", undefined, "helper-line mosaic-kept"),
    panel = el("section", undefined, "mosaic-way"),
    usual = el("div", undefined, "mosaic-usual");
  panel.hidden = true;
  /** Changes the mosaic, keeps it on this device and shows it. `words` is what to say. */
  function change(next, words) {
    before = [...before.slice(-29), s];
    s = next;
    show();
    tell(M.save(localStorage, s) ? words : "This browser can’t keep your mosaic. You can still make one now.");
  }
  /** Paints tile i with the color picked, and says so. */
  function paint(i) {
    if (way) return way.tile?.(i);
    if (M.locked(s).includes(i)) return tell("Tile " + (i + 1) + " stays as it is. Press Let them all change first.");
    const next = M.color(s, i, color);
    change(next, "Tile " + (i + 1) + " is " + M.now(next).tiles[i] + ".");
    soundFx.play("tick");
  }
  /** A button for a color, with a square of it. */
  function swatch(id, pick) {
    const b = button(id[0].toUpperCase() + id.slice(1), () => pick(id, b)),
      spot = el("span", undefined, "mosaic-swatch");
    spot.style.background = M.hex[id];
    b.prepend(spot);
    b.dataset.color = id;
    return b;
  }
  // ---- Buttons that stay the same buttons, so someone on a keyboard never loses their place ----
  const swatches = M.colors.map(([id]) =>
      /** Picks this color. */
      swatch(id, (c, b) => {
        color = c;
        show();
        tell(b.textContent + ". Now tap a tile.");
      })
    ),
    tiles = Array.from({ length: M.TILES }, (_, i) => {
      const b = button("Tile " + (i + 1), () => paint(i));
      // Which tile is it? Its edge gets thick in the picture.
      b.addEventListener("focus", () => mark.setAttribute("d", M.designs[s.design][1][i]));
      b.addEventListener("blur", () => mark.removeAttribute("d"));
      return b;
    }),
    /** A button for one design. Choosing it starts that design. */
    designs = M.names.map(id => {
      /** Starts this design, saves it, and goes back up to the picture. */
      const b = button(M.designs[id][0], () => {
        s = M.choose(s, id);
        before = [];
        show();
        M.save(localStorage, s);
        tell(M.designs[id][0] + ". Pick a color, then tap a tile.");
        // Back up to the picture, with the list out of the way.
        more.open = false;
        more.firstChild.focus({ preventScroll: true });
        stage.scrollIntoView({ block: "center" });
      });
      b.dataset.design = id;
      b.prepend(hobbyPlay.picture(`0 0 ${M.W} ${M.H}`, "", ""));
      b.firstChild.setAttribute("aria-hidden", "true");
      return b;
    });
  /** A small sign on a tile: a lock when it stays as it is, or its number while someone picks tiles by number. */
  function note([x, y], i, held) {
    if (!held && !way?.numbers) return "";
    return (
      `<g transform="translate(${x} ${y})"><circle r="15" fill="#fffaf0" stroke="#1d2158" stroke-width="2.5"/>` +
      (held
        ? '<path d="M-4.5 -1V-4A4.5 4.5 0 0 1 4.5 -4V-1" fill="none" stroke="#1d2158" stroke-width="2.5"/><rect x="-7" y="-1.5" width="14" height="10" rx="2" fill="#1d2158"/>'
        : `<text y="6" font-size="17" font-weight="700" text-anchor="middle" fill="#1d2158">${i + 1}</text>`) +
      "</g>"
    );
  }
  /** Draws what changes: the mosaic, the marks on the buttons and the small pictures. */
  function show() {
    const now = M.now(way?.look?.() || s),
      held = M.locked(s);
    art.innerHTML = M.draw(now);
    notes.innerHTML = M.middles[s.design].map((at, i) => note(at, i, held.includes(i))).join("");
    kept.replaceChildren(
      ...(held.length
        ? [
            el("span", held.length === 1 ? "1 tile stays as it is." : held.length + " tiles stay as they are."),
            /** No tile is kept any more. Their colors stay until someone changes them. */
            button("Let them all change", () => {
              change(M.unlock(s), "All tiles can change again.");
              (way ? panel : extra).querySelector("h3,summary").focus();
            })
          ]
        : [])
    );
    way?.again?.();
    svg.setAttribute("aria-label", "Your mosaic. " + M.say(now));
    // Only the color picked is pressed.
    for (const b of swatches) b.setAttribute("aria-pressed", String(b.dataset.color === color));
    tiles.forEach((b, i) => b.setAttribute("aria-label", "Paint tile " + (i + 1) + " (" + M.call(now.tiles[i], now.patterns) + ")"));
    // Each design's button: pressed if it is the one chosen, with a small picture of it.
    for (const b of designs) {
      const own = M.choose(s, b.dataset.design);
      b.setAttribute("aria-pressed", String(b.dataset.design === s.design));
      // Someone's own colors, or the first idea for a design they haven't started.
      b.querySelector("svg").innerHTML = M.draw(M.now(M.isBlank(own) ? M.idea(own, 0) : own), true);
    }
  }
  /** Tapping a tile in the picture paints it. */
  svg.addEventListener("click", e => {
    const tile = e.target.closest("[data-part]");
    if (tile) paint(Number(tile.dataset.part));
  });
  stage.append(svg);
  freshGallery(dialog);
  // ---- More to try (766–770) ----
  /** Opens one thing in place of the usual buttons. A list in `parts` is a row of buttons. `does` can have `tile`, `look`, `again` and `numbers` (see `way` above). */
  function openWay(words, parts, does = {}) {
    const head = el("h3", words);
    head.tabIndex = -1;
    way = does;
    mark.removeAttribute("d");
    usual.hidden = keys.hidden = true;
    panel.hidden = false;
    panel.replaceChildren(head, ...parts.map(p => (Array.isArray(p) ? hobbyPlay.group("What next?", ...p) : p)));
    show();
    head.focus({ preventScroll: true });
    stage.scrollIntoView({ block: "nearest" });
  }
  /** Back to the usual buttons. */
  function closeWay(words = "Pick a color, then tap a tile.") {
    way = null;
    mark.removeAttribute("d");
    usual.hidden = keys.hidden = extra.open = false;
    panel.hidden = true;
    panel.replaceChildren();
    show();
    tell(words);
    extra.firstChild.focus({ preventScroll: true });
    stage.scrollIntoView({ block: "nearest" });
  }
  /** Twelve buttons with the numbers in the picture, for a keyboard or a switch. */
  function numbers(press) {
    const list = Array.from({ length: M.TILES }, (_, i) => button(String(i + 1), () => press(i))),
      box = hobbyPlay.group("Tiles", ...list);
    box.classList.add("mosaic-numbers");
    /** Says the color of each tile, and which ones are pressed. `off` can't be pressed now. */
    const label = (pressed, off = []) => {
      const { tiles, patterns } = M.now(s);
      list.forEach((b, i) => {
        b.setAttribute("aria-label", "Tile " + (i + 1) + " (" + M.call(tiles[i], patterns) + ")");
        b.setAttribute("aria-pressed", String(pressed.includes(i)));
        b.disabled = off.includes(i);
      });
    };
    return { box, mark: label };
  }
  const done = () => button("Done", () => closeWay(), "vs-primary");
  /** Two tiles trade colors (766). */
  function swapWay() {
    let first = -1;
    /** The first press chooses a tile. The second one trades with it. */
    const tile = i => {
      if (M.locked(s).includes(i)) return tell("Tile " + (i + 1) + " stays as it is. Pick another one.");
      if (first < 0 || first === i) {
        first = first === i ? -1 : i;
        mark.setAttribute("d", first < 0 ? "" : M.designs[s.design][1][i]);
        show();
        return tell(first < 0 ? "No tile is picked." : "Tile " + (i + 1) + ". Now pick the other one.");
      }
      const a = first;
      first = -1;
      mark.removeAttribute("d");
      change(M.swap(s, a, i), "Tiles " + (a + 1) + " and " + (i + 1) + " traded colors.");
    };
    const pad = numbers(tile);
    openWay("Swap two tiles", [el("p", "Pick two tiles, in the picture or here. They trade colors."), pad.box, [done()]], {
      tile,
      numbers: true,
      again: () => pad.mark(first < 0 ? [] : [first], M.locked(s))
    });
    tell("Pick the first tile.");
  }
  /** Tiles that stay as they are when an idea or a border comes (768). */
  function keepWay() {
    /** Keeps a tile, or lets it change again. */
    const tile = i => {
      const next = M.lock(s, i);
      change(next, "Tile " + (i + 1) + (M.locked(next).includes(i) ? " stays as it is." : " can change again."));
    };
    const pad = numbers(tile);
    openWay(
      "Keep some tiles",
      [
        el("p", "Pick the tiles you like. They stay the same when you ask for an idea."),
        pad.box,
        [button("Show me an idea", idea), done()]
      ],
      { tile, numbers: true, again: () => pad.mark(M.locked(s)) }
    );
    tell("Which tiles do you like?");
  }
  /** Two colors that take turns around the outside. Nothing changes until someone says so (767). */
  function borderWay() {
    const pair = [color, color === "cream" ? "gold" : "cream"],
      look = () => M.border(s, ...pair),
      /** One row of colors for this place in the pair. */
      row = (label, n) => {
        const box = hobbyPlay.group(
          label,
          ...M.colors.map(([id]) =>
            swatch(id, c => {
              pair[n] = c;
              show();
              tell("Your border is " + pair.join(" and ") + ".");
            })
          )
        );
        box.classList.add("mosaic-colors");
        box.dataset.place = n;
        return box;
      },
      rows = [row("First color", 0), row("Second color", 1)];
    openWay(
      "Make a border",
      [
        el("p", "Two colors take turns around the outside. The inside stays the same."),
        el("h4", "First color"),
        rows[0],
        el("h4", "Second color"),
        rows[1],
        [
          button(
            "Use this border",
            () => {
              const next = look();
              closeWay();
              change(next, "Your mosaic has a border. Undo takes it away.");
            },
            "vs-primary"
          ),
          button("Go back", () => closeWay("Your mosaic is the same as before."))
        ]
      ],
      {
        look,
        tile: () => tell("Press Use this border, or go back."),
        /** Marks the two colors that are picked. */
        again() {
          for (const box of rows)
            for (const b of box.children) b.setAttribute("aria-pressed", String(b.dataset.color === pair[box.dataset.place]));
        }
      }
    );
    tell("Your border is " + pair.join(" and ") + ".");
  }
  /** Stripes or dots over one color, to tell colors apart without seeing them well (769). */
  function patternWay() {
    const used = [...new Set(M.now(s).tiles)];
    let c = used.includes(color) ? color : used[0];
    const colorRow = hobbyPlay.group(
        "Which color?",
        ...used.map(id =>
          swatch(id, now => {
            c = now;
            show();
            tell("Plain, stripes or dots for " + c + "?");
          })
        )
      ),
      /** One look for the color that is picked. */
      lookRow = hobbyPlay.group(
        "How does it look?",
        ...[["", ["Plain"]], ...Object.entries(M.looks)].map(([id, [words]]) => {
          const b = button(words, () => change(M.pattern(s, c, id), "Every " + c + " tile is " + (id ? M.looks[id][1] : "plain") + "."));
          b.dataset.look = id;
          return b;
        })
      );
    colorRow.classList.add("mosaic-colors");
    openWay("Add stripes or dots", [el("h4", "Which color?"), colorRow, el("h4", "How does it look?"), lookRow, [done()]], {
      /** A tap on a tile picks its color. */
      tile(i) {
        c = M.now(s).tiles[i];
        show();
        tell("Plain, stripes or dots for " + c + "?");
      },
      /** Marks the color and its look. */
      again() {
        for (const b of colorRow.children) b.setAttribute("aria-pressed", String(b.dataset.color === c));
        for (const b of lookRow.children) b.setAttribute("aria-pressed", String(b.dataset.look === (M.now(s).patterns?.[c] || "")));
      }
    });
    tell("Pick a color, then stripes or dots.");
  }
  const extra = el("details", undefined, "setting-fold mosaic-more");
  extra.append(
    el("summary", "More to try"),
    hobbyPlay.group(
      "More to try",
      button("Swap two tiles", swapWay),
      button("Keep some tiles", keepWay),
      button("Make a border", borderWay),
      button("Add stripes or dots", patternWay)
    )
  );
  /** Shows an idea. Tiles that stay keep their color. */
  function idea() {
    const n = M.locked(s).length;
    change(
      M.idea(s, ideas++),
      n === M.TILES
        ? "Every tile stays as it is, so nothing changed."
        : n
          ? "Here is an idea. The tiles with a lock stayed the same."
          : "Here is an idea. Change any tile you like."
    );
  }
  // ---- The gallery ----
  /** A small picture of a mosaic, with words under it. */
  function card(m, words) {
    const f = el("figure", undefined, "mosaic-card"),
      pic = hobbyPlay.picture(`0 0 ${M.W} ${M.H}`, M.say(m), M.draw(m, true));
    f.append(pic, el("figcaption", words));
    return f;
  }
  /** Hangs the mosaic after number `after`, or last. A full wall asks which one comes down. */
  function hangNow(after) {
    if (M.isFull(s)) return makeRoom();
    if (way) closeWay();
    change(M.hang(s, after), "It hangs in the artwork gallery now.");
    hobbyPlay.played("art-studio");
  }
  /** The wall is full. Nothing comes down unless someone picks it (770). */
  function makeRoom() {
    const list = s.kept.map((m, i) => {
        /** This one comes down, and the new one hangs. */
        const b = button("Mosaic " + (i + 1), () => {
          const next = M.hang(M.takeDown(s, i));
          closeWay();
          change(next, "Mosaic " + (i + 1) + " came down, and your new one hangs. Undo puts it back.");
          hobbyPlay.played("art-studio");
        });
        b.setAttribute("aria-label", "Take down mosaic " + (i + 1) + ". " + M.say(m));
        b.prepend(hobbyPlay.picture(`0 0 ${M.W} ${M.H}`, "", M.draw(m, true)));
        b.firstChild.setAttribute("aria-hidden", "true");
        return b;
      }),
      rest = el("details", undefined, "setting-fold"),
      first = hobbyPlay.group("Mosaics 1 to 4", ...list.slice(0, 4)),
      others = hobbyPlay.group("The other mosaics", ...list.slice(4));
    first.classList.add("mosaic-wall");
    others.classList.add("mosaic-wall");
    rest.append(el("summary", "See more"), others);
    openWay("The gallery is full", [
      el("p", "There is room for " + M.MOST + ". Pick one to take down, or keep them all."),
      [button("Keep them all", () => closeWay("Nothing changed in the gallery. Your mosaic is still here."), "vs-primary")],
      first,
      rest
    ]);
    tell("The gallery is full.");
  }
  /** Hangs it, or asks first when one with the same design hangs there already. */
  function hangIt() {
    if (M.isBlank(s)) return tell("Color a tile first. Then you can hang it.");
    const n = M.relative(s);
    if (s.kept.some(m => M.same(m, M.now(s)))) return tell("This one hangs in the gallery already.");
    if (n < 0) return hangNow();
    const pair = el("div", undefined, "mosaic-pair");
    pair.append(card(s.kept[n], "In the gallery"), card(M.now(s), "Your new one"));
    openWay("You have a mosaic like this", [
      pair,
      [
        button("Hang both", () => hangNow(n), "vs-primary"),
        /** The new one takes the place of the old one. */
        button("Only hang the new one", () => {
          const next = M.hangInstead(s, n);
          closeWay();
          change(next, "Your new one hangs in its place. Undo brings the old one back.");
          hobbyPlay.played("art-studio");
        }),
        button("Go back", () => closeWay("Nothing changed in the gallery."))
      ]
    ]);
    tell("Hang both, or only the new one?");
  }
  const colorBox = hobbyPlay.group("Color", ...swatches),
    designBox = hobbyPlay.group("Design", ...designs),
    more = el("details", undefined, "setting-fold mosaic-designs");
  colorBox.classList.add("mosaic-colors");
  more.append(el("summary", "Pick a design"), designBox);
  usual.append(
    colorBox,
    hobbyPlay.group(
      "Your mosaic",
      /** Puts back the last change, if there is one. */
      button("Undo", () => {
        const last = before.pop();
        if (!last) return tell("There is nothing to undo.");
        s = last;
        show();
        M.save(localStorage, s);
        tell("The last change is gone.");
      }),
      button("Show me an idea", idea),
      button("Start over", () => change(M.restart(s), "All tiles are cream again. Undo brings your colors back.")),
      button("Hang it in the gallery", hangIt, "vs-primary")
    ),
    more,
    extra,
    hobbyPlay.group(
      "After this",
      /** Closes this and opens the gallery. */
      button("See the gallery", () => {
        dialog.close();
        openRecreation("gallery");
      }),
      hobbyPlay.memory("studio", tell)
    )
  );
  side.append(kept, panel, usual);
  keys.append(hobbyPlay.group("Tiles", ...tiles));
  show();
  tell("Pick a color, then tap a tile.");
}
