/** ui-stickers.js — Earns stickers from practice events, shows a calm card when one is new, and
 * opens the sticker book. Celebrations: Calm (default), Full (gentle confetti) or Off. */
const stickerView = (() => {
  const KEY = "practiceworld.stickers.v1",
    CELEBRATE = "practiceworld.celebrate.v1";
  const B = stickerBook;
  let state = B.fresh();
  try {
    state = B.clean(JSON.parse(localStorage.getItem(KEY) || "null"));
  } catch {}
  const save = () => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {}
  };
  const celebrate = practiceSettings.choice(CELEBRATE, "calm", ["calm", "full", "off"]);
  const tone = page => (B.pages.find(p => p[0] === page) || [])[2] || "sky";
  const fills = { sky: "#cfeaff", mint: "#c8f1d2", sun: "#ffe79a", lilac: "#e2d6ff", rose: "#ffd6de" };

  /** Round badge: page color, white rim and the sticker's line icon. */
  function art(sticker, earned = true) {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 48 48");
    svg.setAttribute("aria-hidden", "true");
    svg.classList.add("sticker-art");
    if (!earned) svg.classList.add("sticker-missing");
    const icon = toolIcon(sticker.icon).querySelector("path").getAttribute("d");
    svg.innerHTML =
      '<circle cx="24" cy="24" r="22" fill="' +
      (earned ? fills[tone(sticker.page)] : "#f2f4f8") +
      '" stroke="' +
      (earned ? "#fff" : "#9aa8bf") +
      '" stroke-width="3"' +
      (earned ? "" : ' stroke-dasharray="4 3"') +
      "/>" +
      '<g transform="translate(12 12)"><path d="' +
      icon +
      '" fill="none" stroke="' +
      (earned ? "#142b50" : "#9aa8bf") +
      '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></g>';
    return svg;
  }
  function confetti(card) {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || document.body.classList.contains("reduce-motion")) return;
    const box = el("div", undefined, "sticker-confetti");
    for (let i = 0; i < 14; i++) {
      const bit = el("span");
      bit.style.setProperty("--i", i);
      box.append(bit);
    }
    card.append(box);
  }
  function show(ids) {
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
    // Short words keep the card to two rows on a phone, so it covers less of the activity.
    let before = null;
    // Closing from the keyboard goes back to where the person was, not to the top of the page.
    const shut = () => {
      const inside = card.contains(document.activeElement);
      card.remove();
      if (inside) (before?.isConnected ? before : document.getElementById("screen-title"))?.focus();
    };
    const book = button("Sticker book", () => {
        card.remove();
        openStickerBook();
      }),
      close = button("Close", shut);
    card.addEventListener("focusin", e => {
      if (e.relatedTarget && !card.contains(e.relatedTarget)) before = e.relatedTarget;
    });
    card.addEventListener("keydown", e => {
      if (e.key === "Escape") {
        e.stopPropagation();
        e.preventDefault();
        shut();
      }
    });
    book.setAttribute("aria-label", "Open sticker book");
    close.setAttribute("aria-label", "Close sticker");
    tools.append(
      button("Read aloud", () => practiceAudio.readText(names.join(". "))),
      book,
      close
    );
    card.append(row, tools);
    if (mode === "full") confetti(card);
    (document.querySelector("dialog[open]") || document.body).append(card);
    // It leaves by itself, but never while someone is pointing at it or using it.
    // A finger leaves a "hover" behind on touch screens, so pointing only counts once and only with a mouse.
    let waited = false;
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
    label: "Celebrations",
    type: "select",
    options: [
      ["calm", "Calm card"],
      ["full", "Card and gentle confetti"],
      ["off", "Off"]
    ],
    get: celebrate.get,
    set: celebrate.set
  });
  return {
    art,
    earned: () => [...state.earned],
    count: () => state.earned.length,
    reload() {
      try {
        state = B.clean(JSON.parse(localStorage.getItem(KEY) || "null"));
      } catch {}
    }
  };
})();

function openStickerBook() {
  const B = stickerBook,
    earned = new Set(stickerView.earned());
  const dialog = dayWorkspace.open("Sticker book");
  dialog.classList.add("sticker-book");
  dialog.append(
    el(
      "p",
      earned.size + " of " + B.catalog.length + " stickers. You get one the first time you try something new. Nothing is ever taken away.",
      "vs-note"
    )
  );
  const body = el("div");
  const tabs = pageChoices(
    "Sticker pages",
    B.pages.map(([id, label]) => [id, label]),
    B.pages[0][0],
    show
  );
  dialog.append(tabs, body);
  function show(pageId) {
    const list = el("ul", undefined, "sticker-grid");
    for (const st of B.catalog.filter(x => x.page === pageId)) {
      const has = earned.has(st.id),
        item = el("li", undefined, "sticker-item" + (has ? "" : " is-missing"));
      item.append(stickerView.art(st, has), el("strong", st.title), el("span", has ? "Earned" : "Not yet: " + st.hint, "sticker-hint"));
      list.append(item);
    }
    body.replaceChildren(
      list,
      button("Read this page aloud", () =>
        practiceAudio.readText(
          B.catalog
            .filter(x => x.page === pageId)
            .map(x => x.title + (earned.has(x.id) ? ", earned" : ", " + x.hint))
            .join(". ")
        )
      )
    );
  }
  show(B.pages[0][0]);
}
playCorner.register({ id: "stickers", label: "Sticker book", icon: "heart", tone: "sun", open: openStickerBook });
