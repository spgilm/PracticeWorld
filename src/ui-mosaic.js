/** ui-mosaic.js — Make a mosaic: pick a color, tap a tile. The designs, the ideas and what is kept are in mosaic.js. */
function openMosaic() {
  const M = mosaicKit,
    { dialog, stage, side, keys, tell } = hobbyPlay.open("Make a mosaic", "mosaic-play");
  let s = M.load(localStorage),
    color = "teal",
    before = [],
    ideas = 0;
  const svg = hobbyPlay.picture(
      `-16 -16 ${M.W + 32} ${M.H + 32}`,
      "",
      `<rect x="-16" y="-16" width="${M.W + 32}" height="${M.H + 32}" rx="12" fill="#6d4b34"/><rect x="-6" y="-6" width="${M.W + 12}" height="${M.H + 12}" rx="4" fill="#fffaf0"/><g class="mosaic-art"></g><path class="mosaic-mark" fill="none" stroke="#13294a" stroke-width="7" stroke-linejoin="round" pointer-events="none"/>`
    ),
    art = svg.querySelector(".mosaic-art"),
    mark = svg.querySelector(".mosaic-mark");
  /** Changes the mosaic, keeps it on this device and shows it. `words` is what to say. */
  function change(next, words) {
    before = [...before.slice(-29), s];
    s = next;
    show();
    tell(M.save(localStorage, s) ? words : "This browser can’t keep your mosaic. You can still make one now.");
  }
  /** Paints tile i with the color picked, and says so. */
  function paint(i) {
    const next = M.color(s, i, color);
    change(next, "Tile " + (i + 1) + " is " + M.now(next).tiles[i] + ".");
    soundFx.play("tick");
  }
  // ---- Buttons that stay the same buttons, so someone on a keyboard never loses their place ----
  const swatches = M.colors.map(([id, hex]) => {
      /** Picks this color. */
      const b = button(id[0].toUpperCase() + id.slice(1), () => {
          color = id;
          show();
          tell(b.textContent + ". Now tap a tile.");
        }),
        spot = el("span", undefined, "mosaic-swatch");
      spot.style.background = hex;
      b.prepend(spot);
      b.dataset.color = id;
      return b;
    }),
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
  /** Draws what changes: the mosaic, the marks on the buttons and the small pictures. */
  function show() {
    const now = M.now(s);
    art.innerHTML = M.draw(now);
    svg.setAttribute("aria-label", "Your mosaic. " + M.say(now));
    // Only the color picked is pressed.
    for (const b of swatches) b.setAttribute("aria-pressed", String(b.dataset.color === color));
    tiles.forEach((b, i) => b.setAttribute("aria-label", "Paint tile " + (i + 1) + " (" + now.tiles[i] + ")"));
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
  const colorBox = hobbyPlay.group("Color", ...swatches),
    designBox = hobbyPlay.group("Design", ...designs),
    more = el("details", undefined, "setting-fold mosaic-designs");
  colorBox.classList.add("mosaic-colors");
  more.append(el("summary", "Pick a design"), designBox);
  side.append(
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
      button("Show me an idea", () => change(M.idea(s, ideas++), "Here is an idea. Change any tile you like.")),
      button("Start over", () => change(M.put(s, M.blank()), "All tiles are cream again. Undo brings your colors back.")),
      button(
        "Hang it in the gallery",
        /** Hangs the artwork in the gallery, once a tile has color. */
        () => {
          if (M.isBlank(s)) return tell("Color a tile first. Then you can hang it.");
          change(M.hang(s), "It hangs in the artwork gallery now.");
          hobbyPlay.played("art-studio");
        },
        "vs-primary"
      )
    ),
    more,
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
  keys.append(hobbyPlay.group("Tiles", ...tiles));
  show();
  tell("Pick a color, then tap a tile.");
}
