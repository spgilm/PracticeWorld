/** ui-sticker-book.js — The sticker book itself. It loads when someone opens it; earning stickers is in ui-stickers.js. */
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
  /** One page of the sticker book: each sticker, earned or still to get. */
  function show(pageId) {
    const list = el("ul", undefined, "sticker-grid");
    // Each sticker on this page, marked Earned, or Not yet with how to earn it.
    for (const st of B.catalog.filter(x => x.page === pageId)) {
      const has = earned.has(st.id),
        item = el("li", undefined, "sticker-item" + (has ? "" : " is-missing"));
      item.append(stickerView.art(st, has), el("strong", st.title), el("span", has ? "Earned" : "Not yet: " + st.hint, "sticker-hint"));
      list.append(item);
    }
    body.replaceChildren(
      list,
      /** Reads the page out: each sticker's name, then earned or how to earn it. */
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
