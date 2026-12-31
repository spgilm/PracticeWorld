/**
 * ui-hobby-play.js — What fishing, mini golf and bowling share: a picture someone touches, a message under it, and buttons for a
 * keyboard, a switch or eye gaze that stay folded for everyone else. The rules are in hobby-rules.js.
 */
const hobbyPlay = (() => {
  "use strict";
  // For each picture: its voice, how to change its words, and who is told when they change.
  const voices = new WeakMap(),
    tellers = new WeakMap(),
    hearing = new WeakMap();
  const NS = "http://www.w3.org/2000/svg";
  const still = () => reduceMotion || matchMedia("(prefers-reduced-motion: reduce)").matches;
  /** A picture to touch. `label` says what it shows. */
  function picture(viewBox, label, markup) {
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("viewBox", viewBox);
    svg.setAttribute("role", "img");
    svg.setAttribute("aria-label", label);
    svg.innerHTML = markup;
    return svg;
  }
  /**
   * Someone in a travel scene. A person who uses a wheelchair sits in their own chair, also where others take a seat.
   * @param {string} name Someone in town, or "Player".
   * @param {number} x Where the middle of the body is.
   * @param {number} floor Where the feet or the wheels are.
   * @param {number} tall How tall the person is standing up.
   * @param {boolean} [sits]
   * @param {string} [doing] What the hands do or hold: "wave", "phone" (character-props.js).
   * @param {string} [look] "left" or "right", toward the person they talk with (881).
   */
  function person(name, x, floor, tall, sits, doing, look) {
    // Trips put things in hanging hands, such as a leash or a bag, so arms hang down here unless they do something.
    const figure = characterIllustration(name, undefined, undefined, undefined, doing || "rest|rest", look),
      s = tall / 650;
    /** The figure, `height` tall, standing at x on the floor; the player is marked so the drawing can find them. */
    const place = (height, art) =>
      `<g${name === "Player" ? ' data-player="true"' : ` data-person="${name}"`} transform="translate(${x - 120 * s} ${floor - height * s}) scale(${s})">${art}</g>`;
    if (!sits || usesWheels(figure.dataset.mobility)) return place(650, figure.innerHTML);
    const worn = wornBelow(name);
    return place(
      458,
      clothes.lap(worn.kind, worn, 318) +
        // Only the legs are cut off. A raised hand goes past the side.
        `<svg x="-80" width="400" height="380" viewBox="-80 0 400 380">${figure.innerHTML}</svg>`
    );
  }
  /**
   * Someone on a call, framed in a corner card: their head and shoulders, a small phone and their name. The same person
   * standing in the room gets no card, so one look tells which side of the call they are on.
   */
  function caller(name, x = 556, y = 12) {
    const head = person(name, 360, 339, 243),
      seated = head.includes('class="seated-upper"');
    return (
      `<g data-keep="caller"><!--caller:${name}-->` +
      `<rect x="${x}" y="${y}" width="152" height="168" rx="14" fill="#262d60"/>` +
      `<rect x="${x + 5}" y="${y + 5}" width="142" height="122" rx="10" fill="#c5f0ff"/>` +
      `<svg x="${x + 5}" y="${y + 5}" width="142" height="122" viewBox="289 ${seated ? 156 : 88} 142 122">${head}</svg>` +
      `<rect x="${x + 110}" y="${y + 86}" width="28" height="44" rx="7" fill="#fff" stroke="#262d60" stroke-width="4"/>` +
      `<rect x="${x + 116}" y="${y + 94}" width="16" height="24" rx="3" fill="#67cde6"/>` +
      `<text x="${x + 76}" y="${y + 156}" font-size="24" font-weight="700" text-anchor="middle" fill="#fff">${name}</text></g>`
    );
  }
  const usesWheels = mobility => mobility === "wheelchair" || mobility === "power-chair";
  /** Whether the player's own character uses a wheelchair. */
  const playerWheels = () => usesWheels(avatarKit.sanitize(globalThis.practiceAvatarProfile)?.mobility);
  /** Whether the player's own character brings something, such as a guide dog that needs room beside them. */
  const playerHas = accessory => avatarKit.sanitize(globalThis.practiceAvatarProfile)?.accessory === accessory;

  /** Reserve space for bold text and a clear border. The drawing sheet uses these same bounds. */
  function labelBox({ tag, x, y, w, h, tx = x + w / 2, ty = y + h / 2 }) {
    if (!tag) return null;
    let ink = 0;
    // Guess how wide the words are: wide letters count more, thin ones less.
    for (const c of tag) ink += /[MWmw←→]/.test(c) ? 36 : /[ijl .]/.test(c) ? 13 : /[frt]/.test(c) ? 18 : /[A-Z]/.test(c) ? 29 : 25;
    const width = Math.min(w - 8, Math.max(98, ink + 28));
    return { left: tx - width / 2, right: tx + width / 2, top: ty - 34, bottom: ty + 34, tight: ink + 14 > width };
  }
  /** The same padded badge in the app and on the drawing sheet. */
  function badge(t) {
    const b = labelBox(t);
    if (!b) return "";
    const tag = t.tag.replace(/&/g, "&amp;").replace(/</g, "&lt;");
    return `<rect x="${b.left}" y="${b.top}" width="${b.right - b.left}" height="68" rx="24" fill="#1b2150" stroke="#ffdc78" stroke-width="6"/><text x="${(b.left + b.right) / 2}" y="${b.top + 46}" text-anchor="middle" font-size="36" font-weight="700" fill="#fff">${tag}</text>`;
  }
  /**
   * One button that reads something, and stops it while it is being read. When Listen is on, the next step would be read too,
   * so a Stop voice of its own stays next to it.
   */
  function voiceControls(voice, label) {
    let speaking = false;
    const hear = button(label, () => (speaking ? voice.stop() : voice.hear())),
      stop = button("Stop voice", voice.stop);
    // Stopping makes no tap sound.
    stop.dataset.silent = "true";
    const controls = group("Voice", hear, stop);
    controls.dataset.explicitAudio = "true";
    /** The voice buttons follow the voice: Stop shows while it reads. */
    voice.watch(now => {
      speaking = now.speaking && !now.listening;
      hear.textContent = speaking ? "Stop voice" : label;
      if (!now.listening && document.activeElement === stop) hear.focus();
      stop.hidden = !now.listening;
      hear.toggleAttribute("data-silent", speaking);
    });
    return controls;
  }
  /**
   * What someone says: white, with a tail toward them or toward the choice it belongs to, so it never looks like a dark button.
   * @param {string} words
   * @param {number} x The left side.
   * @param {number} y The top. It is 64 high.
   * @param {number} w
   * @param {number} toX Where the tail points.
   * @param {number} toY
   */
  function bubble(words, x, y, w, toX, toY) {
    const near = (v, low, high) => Math.min(high, Math.max(low, v));
    // The tail leaves from the edge that faces them. It is short, and never so flat that it turns into a sliver.
    const beside = toX < x || toX > x + w;
    const down = toY > y + (beside ? 78 : 32) ? 1 : !beside || toY < y - 14 ? -1 : 0,
      right = toX > x + w / 2 ? 1 : -1;
    const from = down ? [near(toX, x + 34, x + w - 34), down > 0 ? y + 64 : y] : [right > 0 ? x + w : x, near(toY, y + 24, y + 40)];
    const tip = down
      ? [from[0] + near(toX - from[0], -32, 32), from[1] + down * near(Math.abs(toY - from[1]), 14, 38)]
      : [from[0] + right * near(Math.abs(toX - from[0]), 20, 34), from[1] + near(toY - from[1], -14, 14)];
    const [dx, dy] = down ? [13, 0] : [0, 13];
    return (
      `<path d="M${from[0] - dx} ${from[1] - dy}L${tip[0]} ${tip[1]}L${from[0] + dx} ${from[1] + dy}Z" fill="#fff" stroke="#262d60" stroke-width="5" stroke-linejoin="round"/>` +
      `<rect x="${x}" y="${y}" width="${w}" height="64" rx="20" fill="#fff" stroke="#262d60" stroke-width="5"/>` +
      `<path d="M${from[0] - dx * 0.8} ${from[1] - dy * 0.8}L${from[0] + dx * 0.8} ${from[1] + dy * 0.8}" stroke="#fff" stroke-width="7"/>` +
      `<text x="${x + w / 2}" y="${y + 44}" font-size="33" font-weight="700" fill="#262d60" text-anchor="middle">${words}</text>`
    );
  }
  /** Show the signs in the picture up close, in large words, with nothing to press but Go back (894). */
  function showSigns(signs) {
    if (!signs.length) return;
    globalThis.practiceAudio?.stop();
    const card = dayWorkspace.open(signs.length > 1 ? "The signs" : "The sign");
    const back = button("Go back", () => card.close(), "vs-primary");
    back.dataset.scan = "true";
    card.classList.add("trip-card");
    // Each sign, as large words.
    for (const says of signs) card.append(el("p", says, "trip-sign"));
    const voice = globalThis.practiceAudio?.tripVoice?.(card, signs.join(" "));
    if (voice) card.append(voiceControls(voice, "Read aloud"));
    card.append(back);
  }
  /** The words of each sign marked in a picture's drawing. */
  const signsIn = art =>
    [...art.matchAll(/data-sign="([^"]*)"/g)].map(m =>
      m[1]
        .replace(/&lt;/g, "<")
        .replace(/&quot;/g, '"')
        .replace(/&amp;/g, "&")
    );
  /** Show only the authored request, without answering a question, sending anything or starting speech. */
  function showMessage(line) {
    if (!line) return;
    globalThis.practiceAudio?.stop();
    const card = dayWorkspace.open("Practice message");
    const back = button("Go back", () => card.close(), "vs-primary");
    back.dataset.scan = "true";
    card.classList.add("trip-card");
    const message = el("div", line, "trip-phrase");
    message.prepend(toolIcon("talk"));
    card.append(message);
    const voice = globalThis.practiceAudio?.tripVoice?.(card, line);
    if (voice) card.append(voiceControls(voice, "Read aloud"));
    card.append(back);
  }
  /** Where an area of the picture is, in words: "top left", "middle", "bottom right". The picture is 720 by 436. */
  function sideOf({ x, y, w, h }) {
    const across = ["left", "middle", "right"][Math.min(2, Math.floor((x + w / 2) / 240))],
      down = ["top", "", "bottom"][Math.min(2, Math.floor((y + h / 2) / 146))];
    return (down + " " + across).trim();
  }
  /** Every part of the picture that does something, with where it is (876). Scenery isn't in it. */
  const placesOf = targets =>
    (targets.length === 1 ? "There is 1 thing to pick. " : "There are " + targets.length + " things to pick. ") +
    targets
      .map(t => (sideOf(t)[0].toUpperCase() + sideOf(t).slice(1) + ": " + (t.name || t.tag) + ".").replace(/([.?!”])\.$/, "$1"))
      .join(" ");
  /** What a focused picture keeps bright: people, signs, symbols, marked things and every word. */
  const KEEP = "[data-player],[data-person],[data-sign],[data-symbol],[data-keep],text";
  let views = 0;
  /** Where something in the picture is, in the picture's own units, or null while it isn't shown. */
  function boxOf(svg, node) {
    try {
      const b = node.getBBox(),
        m = svg.getScreenCTM()?.inverse().multiply(node.getScreenCTM());
      if (!m || !(b.width || b.height)) return null;
      const corners = [
        [b.x, b.y],
        [b.x + b.width, b.y],
        [b.x, b.y + b.height],
        [b.x + b.width, b.y + b.height]
      ].map(([x, y]) => [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f]);
      const xs = corners.map(c => c[0]),
        ys = corners.map(c => c[1]);
      return { x: Math.min(...xs), y: Math.min(...ys), right: Math.max(...xs), bottom: Math.max(...ys) };
    } catch {
      return null;
    }
  }
  /** A box made bigger on every side, and kept inside the picture. */
  const grow = (b, by) => ({
    x: Math.max(0, b.x - by),
    y: Math.max(0, b.y - by),
    right: Math.min(720, b.right + by),
    bottom: Math.min(436, b.bottom + by)
  });
  /** Boxes that touch or nearly touch become one, so a changed bubble gets one outline, not three. */
  function merge(boxes) {
    const out = [...boxes];
    // Keep joining until no two boxes are close.
    for (let joined = true; joined;) {
      joined = false;
      // Each box with each box after it.
      for (let i = 0; i < out.length && !joined; i++)
        // Two boxes within 12 pixels of each other become one.
        for (let j = i + 1; j < out.length && !joined; j++) {
          const a = out[i],
            b = out[j];
          if (a.x > b.right + 12 || b.x > a.right + 12 || a.y > b.bottom + 12 || b.y > a.bottom + 12) continue;
          out[i] = {
            x: Math.min(a.x, b.x),
            y: Math.min(a.y, b.y),
            right: Math.max(a.right, b.right),
            bottom: Math.max(a.bottom, b.bottom)
          };
          out.splice(j, 1);
          joined = true;
        }
    }
    return out;
  }
  /** A layer drawn over the picture that ignores taps. */
  const layer = markup => {
    const g = document.createElementNS(NS, "g");
    g.classList.add("trip-view");
    g.setAttribute("pointer-events", "none");
    g.setAttribute("aria-hidden", "true");
    g.innerHTML = markup;
    return g;
  };
  const rectOf = (b, rest) => `<rect x="${b.x}" y="${b.y}" width="${b.right - b.x}" height="${b.bottom - b.y}" ${rest}/>`;
  /**
   * A still shade over the scenery with holes for the people, signs, symbols, marked things, words and anything in the
   * picture that is itself an answer (893). The answer badges are drawn above it. Nothing moves.
   */
  function dimmed(svg, areas) {
    const keep = [...svg.querySelectorAll(KEEP)].filter(n => !n.closest("[data-tap],.trip-view") && !n.parentElement.closest(KEEP));
    const holes = [
      ...keep
        .map(n => boxOf(svg, n))
        .filter(Boolean)
        .map(b => grow(b, 10)),
      ...areas.map(a => ({ x: a.x, y: a.y, right: a.x + a.w, bottom: a.y + a.h }))
    ];
    const id = "trip-dim-" + ++views;
    return layer(
      `<mask id="${id}"><rect width="720" height="436" fill="white"/>${holes.map(h => rectOf(h, 'rx="16" fill="black"')).join("")}</mask>` +
        `<rect width="720" height="436" fill="#0e0e3e" opacity=".68" mask="url(#${id})"/>`
    );
  }
  /** A still, dashed outline around each thing that is new since the last picture (892). */
  const outlined = boxes =>
    layer(
      boxes
        .map(
          b =>
            rectOf(b, 'rx="14" fill="none" stroke="#1f2456" stroke-width="11"') +
            rectOf(b, 'rx="14" fill="none" stroke="#ffdc78" stroke-width="6" stroke-dasharray="18 10"')
        )
        .join("")
    );
  /**
   * Each symbol's meaning, written next to it in the picture with a ring around the symbol (891). The words go under the symbol,
   * or above it or beside it when they would cover another symbol or other words. The same symbol twice is explained once.
   */
  function symbolKey(svg) {
    const found = [...svg.querySelectorAll("[data-symbol]")].map(n => ({ words: n.dataset.symbol, box: boxOf(svg, n) })).filter(n => n.box),
      meet = (a, b) => a.x < b.right && b.x < a.right && a.y < b.bottom && b.y < a.bottom,
      labels = new Map();
    let art = "";
    // Every symbol gets its ring, and its words once.
    for (const { words, box: b } of found) {
      art +=
        rectOf(grow(b, 8), 'rx="12" fill="none" stroke="#1f2456" stroke-width="9"') +
        rectOf(grow(b, 8), 'rx="12" fill="none" stroke="#fff" stroke-width="4"');
      if (labels.has(words)) continue;
      const wide = [...words].reduce((sum, c) => sum + (/[MWmw]/.test(c) ? 25 : /[ijl .’:,]/.test(c) ? 9 : /[A-Z]/.test(c) ? 20 : 16), 34),
        middle = (b.x + b.right) / 2,
        level = (b.y + b.bottom) / 2,
        near = Math.min(714 - wide, Math.max(6, middle - wide / 2));
      /** A place for the words, with the short line that joins them to the symbol. */
      const spot = (x, y, join) => ({ x, y, right: x + wide, bottom: y + 54, join });
      const spots = [
        spot(near, b.bottom + 16, `M${middle} ${b.bottom + 8}v10`),
        spot(near, b.y - 70, `M${middle} ${b.y - 8}v-10`),
        spot(b.x - 24 - wide, level - 27, `M${b.x - 8} ${level}h-18`),
        spot(b.right + 24, level - 27, `M${b.right + 8} ${level}h18`)
      ].filter(l => l.x >= 6 && l.right <= 714 && l.y >= 4 && l.bottom <= 436);
      const others = [...found.filter(n => n.box !== b).map(n => grow(n.box, 8)), ...labels.values()];
      labels.set(words, spots.find(l => !others.some(o => meet(l, o))) || spots[0] || spot(near, Math.max(4, b.y - 70), ""));
    }
    // The words go over the rings, so no ring runs through them.
    for (const [words, l] of labels)
      art +=
        `<path d="${l.join}" stroke="#1f2456" stroke-width="5"/>` +
        rectOf(l, 'rx="16" fill="#fff" stroke="#1f2456" stroke-width="5"') +
        `<text x="${(l.x + l.right) / 2}" y="${l.y + 37}" font-size="26" font-weight="700" fill="#1f2456" text-anchor="middle">${words.replace(/&/g, "&amp;").replace(/</g, "&lt;")}</text>`;
    return layer(art);
  }
  /** Whether a step has the same answers as before, in any order. */
  const sameChoices = (before, targets) => before.length === targets.length && targets.every(t => before.includes(t.id));
  /**
   * Pair each large touch area in a travel scene with a real button in the same order.
   * A target without a `tag` can be touched and has no label in the picture.
   * Keep the fold open and move focus only if the player used a button that was replaced.
   */
  function travelPicture(stage, keys, act) {
    const svg = picture("0 0 720 436", "", "");
    stage.append(svg);
    const dialog = stage.closest("dialog");
    // Under the words: hear them, and something to say back.
    const row = el("div", undefined, "trip-row");
    dialog.querySelector(".hobby-say").after(row);
    const voice = globalThis.practiceAudio?.tripVoice?.(dialog);
    // The bar with more ways to listen (listen-ways.js), once someone asked for it, and what it needs to know about this step.
    let bar = null,
      told = ["", ""];
    if (voice) {
      voices.set(stage, voice);
      const ways = button(
        "More ways to listen",
        /** Opens the bar the first time, and then hides it or shows it again. */
        () => {
          if (bar) {
            bar.box.hidden = !bar.box.hidden;
            bar.off();
            voice.cancel();
          } else
            return practiceDoors.bring("listenWays", () => {
              bar = listenWays(voice, dialog.querySelector(".hobby-say"));
              row.after(bar.box);
              bar.update(...told);
              ways.setAttribute("aria-expanded", "true");
            });
          ways.setAttribute("aria-expanded", String(!bar.box.hidden));
        },
        "trip-tool"
      );
      ways.dataset.scan = "true";
      ways.dataset.explicitAudio = "true";
      ways.setAttribute("aria-expanded", "false");
      row.append(voiceControls(voice, "Hear step"), ways);
    }
    // Other views of the same picture (891–893). None of them answers, and each turns off with the same press.
    let focused = false,
      showChanges = false,
      keyOpen = false,
      before = [],
      changed = [],
      areas = [];
    /** A toggle button for the picture (focus, what changed, symbols), shown as pressed when on. */
    const toggle = (label, flip) => {
      const b = button(
        label,
        /** Turns this view on or off and draws the views again. */
        () => {
          flip();
          view();
        },
        "trip-tool"
      );
      b.dataset.scan = "true";
      b.setAttribute("aria-pressed", "false");
      return b;
    };
    const focusing = toggle("Focus the picture", () => (focused = !focused)),
      symbols = toggle("What the symbols mean", () => (keyOpen = !keyOpen)),
      changes = toggle("Show what changed", () => (showChanges = !showChanges)),
      meanings = el("p", undefined, "trip-symbol-words");
    meanings.setAttribute("role", "status");
    row.append(focusing);
    /** Draw the chosen views over the picture again. The answers stay above the shade and nothing moves. */
    function view() {
      // Take the old views off first.
      for (const old of svg.querySelectorAll(".trip-view")) old.remove();
      focusing.setAttribute("aria-pressed", String(focused));
      changes.setAttribute("aria-pressed", String(showChanges));
      closer.setAttribute("aria-pressed", String(close));
      symbols.setAttribute("aria-pressed", String(keyOpen));
      if (focused) svg.insertBefore(dimmed(svg, areas), svg.querySelector("[data-tap]"));
      if (showChanges && changed.length) svg.append(outlined(changed));
      if (keyOpen) svg.append(symbolKey(svg));
      const said = keyOpen ? [...new Set([...svg.querySelectorAll("[data-symbol]")].map(n => n.dataset.symbol))].join(". ") : "";
      meanings.textContent = said && "What the symbols mean: " + said + ".";
    }
    /** Closing the symbol key is all a tap or Escape does then. It never answers for the player. */
    const closeKey = () => {
      keyOpen = false;
      view();
    };
    /** Tapping the picture: closes the key if open, or does what was tapped. */
    svg.addEventListener("click", e => {
      if (keyOpen) return closeKey();
      const id = e.target.closest("[data-tap]")?.dataset.tap;
      if (id) act(id);
    });
    // Escape closes the key first, and the trip only with the next Escape.
    let swallow = false;
    dialog.addEventListener(
      "keydown",
      /** Escape closes the key first, and the trip only with the next Escape. */
      e => {
        if (e.key !== "Escape" || !keyOpen) return;
        e.preventDefault();
        e.stopPropagation();
        swallow = true;
        setTimeout(() => (swallow = false));
        closeKey();
        symbols.focus();
      },
      true
    );
    /** The Escape that closed the key doesn't also close the trip. */
    dialog.addEventListener("cancel", e => {
      if (swallow) e.preventDefault();
    });
    /** A tap outside the key and the picture closes the key. */
    dialog.addEventListener("click", e => {
      if (keyOpen && !symbols.contains(e.target) && !svg.contains(e.target)) closeKey();
    });
    showKeysWithoutPictures(stage, keys);
    let message = "";
    const offer = button("Words I can use", () => showMessage(message), "trip-request");
    offer.dataset.scan = "true";
    offer.setAttribute("aria-haspopup", "dialog");
    row.append(offer);
    let signs = [];
    const read = button("Read the sign", () => showSigns(signs), "trip-request");
    read.dataset.scan = "true";
    read.setAttribute("aria-haspopup", "dialog");
    row.append(read);
    row.append(symbols, changes);
    let shown = null,
      close = false;
    /** Shows the picture close up, or the whole place. */
    const closer = toggle("Close view", () => {
      close = !close;
      paint(false);
    });
    // A hint takes the place of the question. This brings the question back, and then the hint again, until the step changes (880).
    let asked = "",
      hint = "",
      fresh = true;
    const recall = button("The question again", () => tellers.get(stage)(recall.dataset.shows === "hint" ? asked : hint), "trip-tool");
    recall.dataset.scan = "true";
    recall.hidden = true;
    /** Each time the words change: the first words of a step are its question, and what comes after that is a hint. */
    hearing.set(stage, words => {
      told = [words, fresh ? asked : ""];
      bar?.update(...told);
      if (fresh) [asked, hint, fresh] = [words, "", false];
      else if (words !== asked) hint = words;
      recall.hidden = !hint;
      recall.dataset.shows = words === asked ? "question" : "hint";
      recall.textContent = words === asked ? "The last hint" : "The question again";
    });
    row.append(closer, recall, meanings);
    // For someone who can't see the picture: what is in it to pick, and where. It is only said when asked for.
    let reach = [];
    const places = el("p", undefined, "trip-places"),
      tellPlaces = button("Where things are in the picture", () => (places.textContent = placesOf(reach)));
    tellPlaces.dataset.scan = "true";
    places.setAttribute("role", "status");
    keys.append(tellPlaces, places);
    /**
     * Draw the step: its room view, or the close view of the same things if it has one and the player asked for it (895).
     * Only a new step, not a different view of the same one, can show what changed.
     */
    function paint(fresh) {
      const { label, room, targets, line, near } = shown,
        art = close && near ? near : room;
      closer.hidden = !near;
      message = line;
      offer.hidden = !message;
      signs = signsIn(art);
      read.hidden = !signs.length;
      read.textContent = signs.length > 1 ? "Read the signs" : "Read the sign";
      const focus = keys.querySelector("button:focus")?.dataset.action;
      const previous = [...keys.querySelectorAll("[data-action]")].map(b => b.dataset.action);
      reach = targets;
      places.textContent = "";
      // A round can be a question, and "?." would be read as a stumble.
      svg.setAttribute("aria-label", label.replace(/([?!])\./g, "$1") + (art === near ? " Close view." : ""));
      /** An invisible place to tap over each part of the picture that does something. */
      svg.innerHTML =
        art +
        targets
          .map(
            t =>
              `<g data-tap="${t.id}" cursor="pointer"><rect x="${t.x}" y="${t.y}" width="${t.w}" height="${t.h}" fill="transparent"/>${badge(t)}</g>`
          )
          .join("");
      const drawn = [...svg.children].filter(n => !n.hasAttribute("data-tap"));
      // What is new since the last picture, if the two are mostly the same (892).
      const parts = drawn.map(n => n.outerHTML),
        pool = [...before],
        added = drawn.filter((n, i) => {
          const at = pool.indexOf(parts[i]);
          if (at >= 0) pool.splice(at, 1);
          return at < 0;
        });
      const alike = fresh && before.length && added.length && added.length <= 0.3 * parts.length;
      changed = alike
        ? merge(
            added
              .map(n => boxOf(svg, n))
              .filter(Boolean)
              .map(b => grow(b, 8))
          )
        : [];
      // An outline around most of the picture isn't "only what changed".
      if (changed.reduce((sum, b) => sum + (b.right - b.x) * (b.bottom - b.y), 0) > 0.45 * 720 * 436) changed = [];
      before = parts;
      changes.hidden = !changed.length;
      symbols.hidden = !svg.querySelector("[data-symbol]");
      keyOpen = false;
      // A thing in the picture that is itself an answer stays bright. The usual row of answers along the bottom doesn't.
      areas = targets.filter(t => !(t.y === 304 && t.h === 124));
      view();
      /** A button for each part of the picture that can be used. Focusing a button outlines its part. */
      const buttons = targets.map(({ id, name, x, y, w, h }) => {
        const b = button(name, () => act(id));
        b.dataset.action = id;
        // A keyboard or switch user can see which part of the picture goes with the focused button.
        const frame = document.createElementNS(NS, "g");
        /** Shows which part of the picture goes with the focused button. */
        b.addEventListener("focus", () => {
          frame.dataset.focus = id;
          frame.setAttribute("pointer-events", "none");
          /** A dark and a light frame around the part of the picture that goes with this button. */
          frame.innerHTML = ["#1f2456", "white"]
            .map(
              (stroke, i) =>
                `<rect x="${x + 6}" y="${y + 6}" width="${w - 12}" height="${h - 12}" rx="18" fill="none" stroke="${stroke}" stroke-width="${i ? 5 : 11}"/>`
            )
            .join("");
          svg.append(frame);
        });
        b.addEventListener("blur", () => frame.remove());
        return b;
      });
      const group = hobbyPlay.group("In the picture", ...buttons);
      keys.querySelector(".hobby-buttons")?.remove();
      tellPlaces.before(group);
      // The same answers, perhaps in another order or with other words: the focus stays on the same one (873). New answers begin at the first.
      if (focus) ((sameChoices(previous, targets) && buttons.find(b => b.dataset.action === focus)) || buttons[0])?.focus();
    }
    /** `near` is the close view of the same step, with the same answers in the same places. */
    return (label, room, targets, line = "", near = "") => {
      shown = { label, room, targets, line, near };
      fresh = true;
      paint(true);
    };
  }
  /**
   * The row of answers along the bottom of a picture. A longer word gets a wider area, so the space between two answers is
   * always the same.
   * @param {[string, string, string?][]} options Each answer: id, the short label in the picture, and the whole answer.
   */
  function answerRow(options) {
    const wide = options.map(([, tag]) => {
        const { left, right } = labelBox({ tag, x: 0, y: 304, w: 334, h: 124 });
        return right - left;
      }),
      spare = (720 - wide.reduce((sum, w) => sum + w, 0)) / options.length;
    let edge = 0;
    /** One answer: as wide as its label plus an equal part of the space that is left. */
    return options.map(([key, tag, name = tag], i) => {
      const span = wide[i] + spare,
        // Keep the whole target inside the SVG even after a narrow screen rounds its edge to a pixel.
        w = Math.min(334, span - 16),
        x = edge + (span - w) / 2;
      edge += span;
      return { id: key, tag, name, x, w, y: 304, h: 124, ty: 388 };
    });
  }
  /**
   * A conversation in pictures. Only the response row takes a turn, so tapping a visitor can never invite them in. `inScene`
   * gives the areas for a step where someone picks a thing in the picture. `near` gives a close view of a step, such as a
   * note someone chose to show, and the screen then offers Close view (895). `storyRound` is the round the story belongs to, from 0,
   * when that isn't the last one.
   */
  function conversation({ id, title, trip, round, scene, story, storyRound, source, reminder, inScene, near }) {
    const { stage, side, keys, tell, dialog } = hobbyPlay.open(title, id);
    const draw = hobbyPlay.travelPicture(stage, keys, act);
    const heading = el("h3"),
      note = el("p");
    side.append(heading);
    if (reminder) side.append(note);
    if (source) {
      const line = el("p", undefined, "kit-sources"),
        link = el("a", source[0]);
      link.href = source[1];
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      line.append(link);
      side.append(line);
    }
    const more =
      story &&
      /** Opens the story that goes with this practice, once the stories are loaded. */
      button(story[0], () =>
        /** Closes this practice and opens the story. */
        practiceDoors.bring("stories", () => {
          dialog.close();
          openSkillsPractice(story[1]);
        })
      );
    if (more) more.dataset.scan = "true";
    let state = trip.start(round),
      began = false;
    /** Picture, words, optional message and equivalent buttons all come from the same turn. */
    function show() {
      const v = trip.view(state),
        last = state.round === trip.rounds.length - 1;
      heading.textContent = state.round + 1 + " of " + trip.rounds.length + " · " + trip.rounds[state.round];
      if (reminder) {
        note.textContent = reminder(state) || "";
        note.hidden = !note.textContent;
      }
      if (more) {
        if (state.round === (storyRound ?? trip.rounds.length - 1) && state.step === "done") side.append(more);
        else more.remove();
      }
      const options = state.step === "done" ? [["next", last ? "Again" : "Next", last ? "Start again" : "Next round"]] : v.choices;
      draw(heading.textContent + ". " + v.words, scene(state), inScene?.(state, v) || answerRow(options), v.message, near?.(state) || "");
      tell(v.words);
    }
    /** A hint leaves the picture and the player's choices alone. */
    function act(key) {
      const next = trip.choose(state, key);
      if (next.note) return tell(next.note);
      if (!began) hobbyPlay.played(id);
      began = true;
      state = next.state;
      show();
    }
    /** Choosing a round in the list restarts the practice at that round. */
    hobbyPlay.pickRound(keys, trip.rounds, n => {
      state = trip.start(n);
      show();
    });
    show();
  }
  /** Browsing rounds does nothing. Choosing one restarts just the situation the player asked for. */
  function pickRound(keys, names, begin) {
    const fold = el("details", undefined, "setting-fold trip-rounds");
    const summary = el("summary", "Choose a round");
    summary.dataset.scan = "true";
    /** The rounds as numbered buttons. Choosing one starts at that round. */
    const buttons = names.map((name, i) =>
      button(i + 1 + ". " + name, () => {
        fold.open = false;
        begin(i);
        const dialog = keys.closest("dialog"),
          prompt = dialog.querySelector(".hobby-say");
        prompt.tabIndex = -1;
        dialog.scrollTop = 0;
        (prompt.getClientRects().length ? prompt : keys.querySelector("summary")).focus();
      })
    );
    // The one that is open now stands out.
    fold.addEventListener("toggle", () => {
      const now = parseInt(keys.closest("dialog").querySelector(".hobby-side h3")?.textContent) - 1;
      buttons.forEach((b, i) => (i === now ? b.setAttribute("aria-current", "true") : b.removeAttribute("aria-current")));
    });
    fold.append(summary, el("p", "Choose where to start. This starts that round over."), group("Start a round", ...buttons));
    keys.after(fold);
  }
  /** Where a finger or a mouse is, in the picture's own units. */
  function pointIn(svg, event) {
    const at = new DOMPoint(event.clientX, event.clientY).matrixTransform(svg.getScreenCTM().inverse());
    return [at.x, at.y];
  }
  /**
   * Shows something moving. Without motion it goes straight to the end.
   * @param {Element} node Stops when this is no longer on the page.
   * @param {number} steps How many steps there are.
   * @param {number} ms How long it takes.
   * @param {(step:number)=>void} draw Draws one step.
   * @param {()=>void} done Runs once, after the last step.
   */
  function move(node, steps, ms, draw, done) {
    if (still() || steps < 2) {
      draw(steps - 1);
      done();
      return;
    }
    const start = performance.now();
    /** One frame of the move animation. Stops when the picture is gone. */
    const frame = now => {
      if (!node.isConnected) return;
      // A frame's clock can begin just before the tap, so the first part is never less than nothing.
      const part = Math.min(1, Math.max(0, (now - start) / ms));
      draw(Math.floor(part * (steps - 1)));
      if (part < 1) requestAnimationFrame(frame);
      else done();
    };
    requestAnimationFrame(frame);
  }
  /**
   * The window: the picture and its message on one side, what to do on the other.
   * @returns {{dialog:HTMLDialogElement, stage:HTMLElement, side:HTMLElement, tell:(words:string, hint?:string)=>void, keys:HTMLDetailsElement}}
   */
  function open(title, cls, options) {
    const dialog = dayWorkspace.open(title, options),
      stage = el("div", undefined, "hobby-stage"),
      side = el("div", undefined, "hobby-side"),
      say = el("p", undefined, "hobby-say"),
      keys = el("details", undefined, "setting-fold hobby-keys");
    dialog.classList.add("lessons", "is-wide", "hobby-play", cls);
    say.setAttribute("role", "status");
    keys.append(el("summary", "Play with buttons"));
    keys.open = pressedBy.buttons();
    dialog.append(playSpread([stage, say], [side, keys]));
    goBetween(dialog, keys);
    /** Shows and says the words under the picture. */
    function tell(words, hint = "") {
      // Keep a time like 2 PM together on one line. The voices get the words as they are.
      say.textContent = words.replace(/(\d) (?=[AP]M\b)/g, "$1\u00a0");
      voices.get(stage)?.update(words + " " + hint);
      hearing.get(stage)?.(words);
    }
    tellers.set(stage, tell);
    return { dialog, stage, side, keys, tell };
  }
  /**
   * The keyboard shortcut that goes from an answer to the tools and back (871). It remembers the tool used last and the answer by its
   * id, so it finds the same answer after a visit to Quiet or a new drawing of the buttons.
   */
  function goBetween(dialog, keys) {
    const TOOLS = ".trip-row,.window-tools";
    let tool = null,
      answer = null;
    dialog.addEventListener("focusin", ({ target }) => {
      if (target.closest(TOOLS)) tool = target;
      else if (target.closest(".hobby-buttons")) answer = target;
    });
    /** Whether a button is still there to go to. */
    const there = node => node?.isConnected && node.getClientRects().length > 0 && !node.disabled;
    dialog.addEventListener("go-between", () => {
      if (!document.activeElement?.closest(TOOLS)) {
        // The tools under the picture come before Talk and Quiet at the top.
        const first = [".trip-row button", ".window-tools button"].flatMap(where => [...dialog.querySelectorAll(where)]).find(there);
        return (there(tool) ? tool : first)?.focus();
      }
      // The answers are in a part that may be closed.
      keys.open = true;
      const all = [...dialog.querySelectorAll(".hobby-buttons button")].filter(b => there(b) && !b.closest(TOOLS));
      (there(answer) ? answer : all.find(b => b.dataset.action && b.dataset.action === answer?.dataset.action) || all[0])?.focus();
    });
  }
  /** Buttons in a group with a name of its own. */
  function group(name, ...buttons) {
    const box = el("div", undefined, "hobby-buttons");
    box.setAttribute("role", "group");
    box.setAttribute("aria-label", name);
    // Each button can be reached by switch scanning, and only Back keeps its icon.
    for (const b of buttons) {
      b.dataset.scan = "true";
      // Choices side by side look alike. An icon on only one of them would look like a hint.
      const icon = b.querySelector(".action-symbol");
      if (icon && icon.textContent !== visualKit.icon("back")) icon.remove();
      // A long answer gets a row to itself. Squeezed beside another, it was a tower of four or five short lines on a phone.
      b.classList.toggle("is-long", b.textContent.length > 28);
    }
    box.append(...buttons);
    return box;
  }
  /** When pictures are hidden, expose the alternative controls even after a setting changes. */
  function showKeysWithoutPictures(stage, keys) {
    /** Opens the list of buttons when the picture is hidden. */
    const show = () => {
      if (stage.firstElementChild && !stage.firstElementChild.getClientRects().length) keys.open = true;
    };
    const observer = new MutationObserver(show);
    observer.observe(document.body, { attributes: true, attributeFilter: ["class"] });
    keys.closest("dialog").addEventListener("close", () => observer.disconnect(), { once: true });
    show();
  }
  /** "Save a memory" for the Adventure album, which someone opens in the town. */
  function memory(id, tell) {
    /** Saves a memory of this place in the album. */
    const b = button("Save a memory", () => {
      personal = personalWorld.transition(personal, { type: "memory", id });
      b.setAttribute("aria-pressed", "true");
      tell("Saved in your adventure album.");
    });
    b.setAttribute("aria-pressed", String(personal.memories.includes(id)));
    return b;
  }
  /**
   * "No sounds in this game" (856), for a game that has some. It is only there while gentle sounds are on. Reading aloud goes on, and the
   * other games keep their sounds.
   */
  function quietGame(dialog, id) {
    dialog.dataset.game = id;
    const b = button(
      "No sounds in this game",
      () => {
        const on = !soundFx.quietGames().includes(id);
        soundFx.setQuietGame(id, on);
        b.setAttribute("aria-pressed", String(on));
        announce(on ? "This game is quiet. Other games keep their sounds." : "This game has its sounds back.");
      },
      "trip-tool"
    );
    b.dataset.scan = "true";
    b.setAttribute("aria-pressed", String(soundFx.quietGames().includes(id)));
    b.hidden = !soundFx.settings().on;
    return b;
  }
  /** Tells stickers, "Again" on Home and the counts that someone played. */
  function played(id) {
    // Staff taking a course on a shared device must not add a player sticker, count or recent activity.
    const preview = globalThis.document?.querySelector?.("dialog.hobby-play[open][data-walk-first]");
    if (preview?.dataset.walkTrip === id) return;
    globalThis.practiceEvents?.emit("game-tried", { id });
  }
  return {
    labelBox,
    badge,
    picture,
    travelPicture,
    conversation,
    answerRow,
    pickRound,
    sideOf,
    placesOf,
    sameChoices,
    bubble,
    person,
    caller,
    playerWheels,
    playerHas,
    pointIn,
    move,
    open,
    group,
    memory,
    quietGame,
    played,
    still,
    showKeysWithoutPictures
  };
})();
if (typeof module === "object" && module.exports) module.exports = hobbyPlay;
