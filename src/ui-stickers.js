/** ui-stickers.js — Earns stickers from practice events, shows a calm card when one is new, and
 * opens the sticker book. Celebrations: Calm (default), Full (gentle confetti) or Off. */
const stickerView = (() => {
  const KEY = "practiceworld.stickers.v1",
    CELEBRATE = "practiceworld.celebrate.v1";
  const B = stickerBook;
  // "What I celebrate" once used the same key as this setting, so each one wiped out the other. What someone picked moves to its own.
  try {
    const mixed = localStorage.getItem(CELEBRATE);
    if (mixed?.startsWith("{")) {
      if (localStorage.getItem("practiceworld.holidays.v1") === null) localStorage.setItem("practiceworld.holidays.v1", mixed);
      localStorage.removeItem(CELEBRATE);
    }
  } catch {}
  let state = B.fresh();
  try {
    state = B.clean(JSON.parse(localStorage.getItem(KEY) || "null"));
  } catch {}
  /** Saves the stickers. A browser that won't store them changes nothing. */
  const save = () => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {}
  };
  const celebrate = practiceSettings.choice(CELEBRATE, "calm", ["calm", "full", "off"]);
  const tone = page => (B.pages.find(p => p[0] === page) || [])[2] || "sky";
  /** For each page of the book: the color of its stickers, and the darker side on the right. White lines are easy to see on all of them. */
  const fills = {
    sky: ["#1557b0", "#0f4088"],
    mint: ["#0b6b5d", "#085046"],
    sun: ["#8f5400", "#6e4000"],
    lilac: ["#6a35a3", "#4f2580"],
    rose: ["#b3264f", "#8a1b3c"]
  };
  /** The wavy white edge of a cut-out sticker, twelve round waves. */
  const edge = Array.from({ length: 12 }, (_, i) => {
    const [x, y] = [Math.sin, n => -Math.cos(n)].map(f => (24 + 18.5 * f((i * Math.PI) / 6)).toFixed(1));
    return '<circle cx="' + x + '" cy="' + y + '" r="5.4"/>';
  }).join("");

  /** A sticker: the page's color with a wavy white edge, and a white picture. One that isn't earned yet is a dashed circle in that color. */
  function art(sticker, earned = true) {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 48 48");
    svg.setAttribute("aria-hidden", "true");
    svg.classList.add("sticker-art");
    if (!earned) svg.classList.add("sticker-missing");
    const icon = toolIcon(sticker.icon).querySelector("path").getAttribute("d"),
      [color, dark] = fills[tone(sticker.page)];
    svg.innerHTML =
      (earned
        ? '<g fill="#c3d2e8" transform="translate(0 1)">' +
          edge +
          '</g><g fill="#fff">' +
          edge +
          '<circle cx="24" cy="24" r="20"/></g><circle cx="24" cy="24" r="19" fill="' +
          color +
          '"/><path d="M30 6A19 19 0 0 1 24 43Q40 26 30 6Z" fill="' +
          dark +
          '"/>'
        : '<circle cx="24" cy="24" r="21" fill="#fff" stroke="' + color + '" stroke-width="2.5" stroke-dasharray="4 3"/>') +
      '<g transform="translate(12 12)"><path d="' +
      icon +
      '" fill="none" stroke="' +
      (earned ? "#fff" : color) +
      '" stroke-width="' +
      (earned ? 2.4 : 2) +
      '" stroke-linecap="round" stroke-linejoin="round"/></g>';
    return svg;
  }
  /** A burst of confetti on a new sticker, unless motion is reduced. */
  function confetti(card) {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || document.body.classList.contains("reduce-motion")) return;
    const box = el("div", undefined, "sticker-confetti");
    // Fourteen bits of confetti, each told its number for the CSS.
    for (let i = 0; i < 14; i++) {
      const bit = el("span");
      bit.style.setProperty("--i", i);
      box.append(bit);
    }
    card.append(box);
  }
  let waiting = [];
  function show(ids) {
    // A picture trip fills its window, so the card would lie over the choices. New stickers wait until it closes.
    const trip = document.querySelector("dialog[open] .trip-row")?.closest("dialog");
    if (trip) {
      if (!waiting.length)
        trip.addEventListener(
          "close",
          /** After the trip closes, the stickers that waited are shown. */
          () => {
            const all = waiting;
            waiting = [];
            show(all);
          },
          { once: true }
        );
      waiting.push(...ids);
      return;
    }
    const mode = celebrate.get();
    const names = ids.map(id => B.find(id).title);
    announce((names.length > 1 ? "New stickers: " : "New sticker: ") + names.join(", ") + ".");
    if (mode === "off") return;
    document.querySelector(".sticker-card")?.remove();
    const card = el("aside", undefined, "sticker-card");
    card.setAttribute("aria-label", "New sticker");
    const row = el("div", undefined, "sticker-card-row");
    row.append(art(B.find(ids[0])), el("p", (ids.length > 1 ? "New stickers: " : "New sticker: ") + names.join(", ")));
    const tools = el("div", undefined, "sticker-card-tools");
    // Two short rows on a phone, so the card covers little of the activity. The X is where every window has it.
    let before = null;
    // Closing from the keyboard goes back to where the person was, not to the top of the page.
    const shut = () => {
      const inside = card.contains(document.activeElement);
      card.remove();
      if (inside) (before?.isConnected ? before : document.getElementById("screen-title"))?.focus();
    };
    /** Closes the card and opens the sticker book. */
    const book = button("Sticker book", () => {
        card.remove();
        openStickerBook();
      }),
      close = button("×", shut, "sticker-card-close");
    /** Remembers where focus came from, so closing goes back there. */
    card.addEventListener("focusin", e => {
      if (e.relatedTarget && !card.contains(e.relatedTarget)) before = e.relatedTarget;
    });
    /** Escape closes the card. */
    card.addEventListener("keydown", e => {
      if (e.key === "Escape") {
        e.stopPropagation();
        e.preventDefault();
        shut();
      }
    });
    book.setAttribute("aria-label", "Open sticker book");
    close.setAttribute("aria-label", "Close sticker");
    row.append(close);
    tools.append(
      book,
      /** Stops showing new stickers; they wait in the sticker book. */
      button("Don’t show these", () => {
        celebrate.set("off");
        shut();
        announce("Stickers wait in the sticker book now. You can change this in Settings.");
      })
    );
    card.append(row, tools);
    if (mode === "full") confetti(card);
    ([...document.querySelectorAll("dialog[open]")].pop() || document.body).append(card);
    // It leaves by itself, but never while someone is pointing at it or using it.
    // A finger leaves a "hover" behind on touch screens, so pointing only counts once and only with a mouse.
    let waited = false;
    /** Takes the sticker card away, but not while someone is pointing at it or using it. */
    const leave = () => {
      if (!card.isConnected) return;
      const pointing = !waited && matchMedia("(hover:hover)").matches && card.matches(":hover");
      if (card.contains(document.activeElement) || pointing) {
        waited = waited || pointing;
        setTimeout(leave, 6000);
      } else card.remove();
    };
    setTimeout(leave, 9000);
  }
  /** Counts an activity toward stickers and shows any new one earned. */
  function record(detail, type) {
    if (type === "sticker-earned") return;
    const r = B.award(state, type, detail);
    state = r.state;
    save();
    if (r.fresh.length) {
      show(r.fresh);
      r.fresh.forEach(id => practiceEvents.emit("sticker-earned", { id }));
    }
  }
  practiceEvents.on("*", record);
  practiceSettings.register({
    id: "celebrate",
    label: "When there is a new sticker",
    type: "select",
    options: [
      ["calm", "Calm card"],
      ["full", "Card and gentle confetti"],
      ["off", "Just keep it in the book"]
    ],
    get: celebrate.get,
    set: celebrate.set
  });
  return {
    art,
    earned: () => [...state.earned],
    count: () => state.earned.length,
    /** Loads the stickers saved on this device again. */
    reload() {
      try {
        state = B.clean(JSON.parse(localStorage.getItem(KEY) || "null"));
      } catch {}
    }
  };
})();

playCorner.register({ id: "stickers", label: "Sticker book", icon: "heart", tone: "sun", open: () => openStickerBook() });
