/** ui-switch-keyboard.js — The picture keyboard that opens when switch scanning picks a text box. It fills that box and closes. */
function openSwitchKeyboard(field) {
  if (!(field instanceof Element) || !field.isConnected) return;
  const K = switchKeyboard,
    label = (field.getAttribute("aria-label") || field.labels?.[0]?.firstChild?.textContent || field.placeholder || "Type here").trim(),
    secret = field.type === "password",
    limit = field.maxLength > 0 ? field.maxLength : 4000;
  const board = globalThis.aacBoards,
    own = board
      ? K.wordsFrom([
          ...board.core.map(w => w.word),
          ...board.sayings.map(p => p.text),
          ...Object.values(board.phrases).flatMap(p => p.items.map(i => i.text))
        ])
      : [];
  const dialog = dayWorkspace.open("Keyboard: " + label.slice(0, 60), { tools: false });
  dialog.classList.add("switch-keyboard");
  let text = field.value,
    capital = false;
  const out = el("p", undefined, "switch-text"),
    say = el("p", undefined, "only-heard"),
    likely = el("div", undefined, "switch-guesses"),
    grid = el("div", undefined, "switch-keys");
  say.setAttribute("role", "status");
  /** Shows what is typed (as dots for a secret) with a cursor, and says what just happened. */
  function draw(spoken) {
    out.textContent = (secret ? "•".repeat(text.length) : text) + "▏";
    if (spoken) say.textContent = spoken;
    const words = secret ? [] : K.guesses(text, own);
    /** Each guess button shows a word, or … and doesn't work when there's no word. */
    [...likely.children].forEach((b, i) => {
      b.textContent = words[i] || "…";
      b.disabled = !words[i];
      b.classList.toggle("is-empty", !words[i]);
    });
  }
  /** Changes what is typed. When the box is full, it says so and keeps what was there. */
  const put = (next, spoken) => {
    if (next.length > limit) {
      draw("That box is full.");
      return;
    }
    text = next;
    capital = false;
    shift.setAttribute("aria-pressed", "false");
    draw(spoken);
  };
  // The guess buttons, empty to begin with.
  for (let i = 0; i < K.GUESSES; i++)
    likely.append(
      button(
        "…",
        /** Puts in the word this guess shows now. */
        () => {
          const w = K.guesses(text, own)[i];
          if (w) put(K.accept(text, w), w);
        },
        "switch-guess"
      )
    );
  const names = { space: "Space", ".": "Period", ",": "Comma", "?": "Question mark", "’": "Apostrophe" };
  // A button for every key, row by row.
  for (const row of K.ROWS)
    // One key of this row.
    for (const key of row) {
      const b = button(
        key === "space" ? "Space" : key,
        /** Types the key. In a password box it is said as Added, so it isn't read aloud. */
        () =>
          put(
            secret && key.length === 1 ? text + (capital ? key.toUpperCase() : key) : K.type(text, key, capital),
            secret ? "Added" : names[key] || key
          ),
        "switch-key"
      );
      if (names[key]) b.setAttribute("aria-label", names[key]);
      b.dataset.key = key;
      grid.append(b);
    }
  const acts = el("div", undefined, "switch-acts"),
    /** The next letter is a capital, or not. */
    shift = button("Capital letter", () => {
      capital = !capital;
      shift.setAttribute("aria-pressed", String(capital));
      say.textContent = capital ? "The next letter is a capital." : "Small letters.";
    }),
    done = button(
      "Done",
      /** Puts the words in the box on the page as if typed, then closes. */
      () => {
        const set = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(field), "value").set;
        set.call(field, text.replace(/\s+$/, ""));
        // Tells the page the box changed.
        for (const t of ["input", "change"]) field.dispatchEvent(new Event(t, { bubbles: true }));
        dialog.close();
        field.focus();
      },
      "vs-primary"
    );
  shift.setAttribute("aria-pressed", "false");
  acts.append(
    done,
    shift,
    button("Delete a letter", () => put(K.type(text, "delete"), "Deleted")),
    button("Delete a word", () => put(K.type(text, "word"), "Deleted a word"))
  );
  if (field.matches("textarea")) acts.append(button("New line", () => put(text.replace(/ $/, "") + "\n", "New line")));
  if (!secret) acts.append(button("Say it", () => practiceAudio.readText(text || "Nothing yet.")));
  dialog.append(out, say, likely, grid, acts);
  draw();
}
