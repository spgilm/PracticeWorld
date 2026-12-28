/** ui-word-games.js — Word and picture games (roadmap item 174). No clock and no points. */
function openWordGames() {
  const W = wordGames,
    dialog = dayWorkspace.open("Word and picture games"),
    page = el("div");
  dialog.classList.add("lessons", "word-games");
  let set = "town",
    game = "match";
  const short = readingLevel.current() === "short",
    seed = () => Math.floor(Math.random() * 1000);
  /** A heading that can take the focus. */
  const title = t => {
      const h = el("h3", t);
      h.tabIndex = -1;
      return h;
    },
    /** A note that a screen reader reads when it changes. */
    status = () => {
      const p = el("p", undefined, "lesson-feedback");
      p.setAttribute("role", "status");
      return p;
    };
  /** An emoji only for looking at; a screen reader skips it. */
  const pic = (emoji, cls) => {
    const s = el("span", emoji, cls);
    s.setAttribute("aria-hidden", "true");
    return s;
  };
  /** "Play again" and "Try other words", for the end of every game. */
  const again = start => [
    button("Play again", start, "vs-primary"),
    button("Try other words", () => {
      const keys = Object.keys(W.sets);
      set = keys[(keys.indexOf(set) + 1) % keys.length];
      start();
    })
  ];
  /** Which words to play with. */
  const setRow = () =>
    pickRow(
      "Words",
      Object.entries(W.sets).map(([id, [n]]) => [id, n]),
      () => [set],
      v => {
        set = v;
        games[game]();
      }
    );
  /** The end of a game. */
  const finish = (words, start) => {
    const h = title(words);
    page.replaceChildren(h, ...again(start));
    h.focus();
    globalThis.practiceEvents?.emit("game-tried", { id: "words" });
  };
  /** Picture and words: pick the word for each picture. */
  function match() {
    const rounds = W.match(set, seed(), short);
    /** Picture and words: which word is it? */
    (function ask(i) {
      if (i >= rounds.length) return finish("You matched them all!", match);
      const r = rounds[i],
        h = title("Which word? " + (i + 1) + " of " + rounds.length),
        say = status(),
        list = el("div", undefined, "word-choices");
      // A button for each word to choose from.
      for (const o of r.options)
        list.append(
          /** A word choice: the right one is read aloud and the game goes on. */
          button(o, e => {
            if (o === r.word) {
              say.textContent = "Yes! " + o + ".";
              practiceAudio.readAuthored?.(o);
              // Once right, no other word can be pressed.
              for (const b of list.children) b.disabled = true;
              const n = button(i < rounds.length - 1 ? "Next" : "Finish", () => ask(i + 1), "vs-primary");
              say.after(n);
              n.focus();
            } else say.textContent = "That says “" + o + "”. Try another one.";
          })
        );
      const p = el("div", r.pic, "word-picture");
      p.setAttribute("role", "img");
      p.setAttribute("aria-label", "A picture. Its name is one of these words.");
      page.replaceChildren(
        ...(i ? [] : [setRow()]),
        h,
        p,
        list,
        say,
        authoredLineButton("Read the words to me", () => r.options.join(". "))
      );
      if (i) h.focus();
    })(0);
  }
  /** What does it start with? (item 422): a picture, the word said aloud on request, and three letters. No grades and no levels. */
  function first() {
    const rounds = W.first(set, seed(), short);
    /** Which letter does it start with? */
    (function ask(i) {
      if (i >= rounds.length) return finish("That’s all six!", first);
      const r = rounds[i],
        h = title("What does it start with? " + (i + 1) + " of " + rounds.length),
        say = status(),
        list = el("div", undefined, "word-choices letter-choices"),
        p = el("div", r.pic, "word-picture");
      p.setAttribute("role", "img");
      p.setAttribute("aria-label", "A picture. Press “Hear the word” to hear its name.");
      // A button for each letter to choose from.
      for (const o of r.options)
        list.append(
          /** A letter choice: a wrong letter says to listen again. */
          button(o, () => {
            if (o !== r.letter) {
              say.textContent = "Not " + o + ". Listen again and try another one.";
              return;
            }
            say.textContent = "Yes. “" + r.word + "” starts with " + o + ".";
            // Once right, no other letter can be pressed.
            for (const b of list.children) b.disabled = true;
            const n = button(i < rounds.length - 1 ? "Next" : "Finish", () => ask(i + 1), "vs-primary");
            say.after(n);
            n.focus();
          })
        );
      page.replaceChildren(
        ...(i ? [] : [setRow()]),
        h,
        p,
        authoredLineButton("Hear the word", () => r.word),
        /** Shows the word written out. */
        button("Show me the word", () => {
          say.textContent = r.word;
        }),
        list,
        say
      );
      if (i) h.focus();
    })(0);
  }
  /** Odd one out: pick the one that doesn't belong in each group. */
  function odd() {
    const rounds = W.oddRounds(seed());
    /** Which one doesn't belong? */
    (function ask(i) {
      if (i >= rounds.length) return finish("You found every one!", odd);
      const r = rounds[i],
        h = title("Which one doesn’t belong? " + (i + 1) + " of " + rounds.length),
        say = status(),
        list = el("div", undefined, "odd-choices");
      // A button for each picture; one doesn't belong with the others.
      for (const o of r.options) {
        /** The one that doesn't belong: says why and offers Next. Another: says to try again. */
        const b = button("", () => {
          if (o.name === r.answer) {
            say.textContent = "Yes. " + r.why;
            // Once right, no other can be pressed.
            for (const x of list.children) x.disabled = true;
            const n = button(i < rounds.length - 1 ? "Next" : "Finish", () => ask(i + 1), "vs-primary");
            say.after(n);
            n.focus();
          } else say.textContent = o.name + " goes with " + r.group + ". Which one doesn’t?";
        });
        b.append(pic(o.pic, "odd-picture"), el("span", o.name));
        list.append(b);
      }
      page.replaceChildren(
        h,
        list,
        say,
        /** Says what three of them have in common. */
        button("Give me a hint", () => {
          say.textContent = "Three of them are " + r.group + ".";
        })
      );
      if (i) h.focus();
    })(0);
  }
  /** Crossword: picture clues lead to their boxes; type one letter per box, or ask for one letter or to hear the word. */
  function crossword() {
    const c = W.crossword(set, seed(), short),
      h = title("Crossword: " + W.sets[set][0]),
      say = status(),
      table = el("table", undefined, "cross-grid"),
      clues = el("ol", undefined, "cross-clues"),
      inputs = {};
    let at = c.entries[0];
    const name = e => e.number + " " + e.dir,
      /** The letters typed in a word so far, with _ for an empty box. */
      word = e =>
        W.cellsOf(e)
          .map(k => inputs[k].value.toLowerCase() || "_")
          .join(""),
      right = e => word(e) === e.word;
    const starts = {};
    // Each word's number goes in its first box.
    for (const e of c.entries) starts[W.cellsOf(e)[0]] = e.number;
    table.append(el("caption", "Type one letter in each box", "visually-hidden"));
    // A row of the crossword at a time.
    for (let y = 0; y < c.down; y++) {
      const tr = el("tr");
      // A box for each letter, or a dark square where there is none.
      for (let x = 0; x < c.across; x++) {
        const k = x + "," + y,
          td = el("td");
        if (c.cells[k]) {
          const i = el("input");
          i.maxLength = 1;
          i.autocomplete = "off";
          i.autocapitalize = "characters";
          i.spellcheck = false;
          i.inputMode = "text";
          inputs[k] = i;
          const of = c.entries.filter(e => W.cellsOf(e).includes(k));
          i.setAttribute(
            "aria-label",
            of.map(e => name(e) + ", letter " + (W.cellsOf(e).indexOf(k) + 1) + " of " + e.word.length).join(". ")
          );
          /** Moving into a box picks its word, if it isn't one of this box's words already. */
          i.addEventListener("focus", () => {
            if (!of.includes(at)) at = of[0];
            paint();
            i.select();
          });
          /** Keeps one capital letter and moves on to the next box of the word. */
          i.addEventListener("input", () => {
            i.value = i.value
              .replace(/[^a-z]/gi, "")
              .slice(-1)
              .toUpperCase();
            if (i.value) {
              const list = W.cellsOf(at);
              inputs[list[list.indexOf(k) + 1]]?.focus();
            }
            check();
          });
          /** Arrow keys move between boxes; Backspace in an empty box goes back one. */
          i.addEventListener("keydown", e => {
            const [dx, dy] = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] }[e.key] || [];
            if (dx !== undefined) {
              e.preventDefault();
              inputs[x + dx + "," + (y + dy)]?.focus();
            } else if (e.key === "Backspace" && !i.value) {
              const list = W.cellsOf(at);
              inputs[list[list.indexOf(k) - 1]]?.focus();
            }
          });
          if (starts[k]) td.append(el("span", String(starts[k]), "cross-number"));
          td.append(i);
        } else td.className = "is-empty";
        tr.append(td);
      }
      table.append(tr);
    }
    const rows = new Map();
    // A button for each clue, which goes to its first empty box.
    for (const e of c.entries) {
      const li = el("li"),
        b = button(
          "",
          /** Goes to this clue's first empty box. */
          () => {
            at = e;
            paint();
            inputs[W.cellsOf(e).find(k => !inputs[k].value) || W.cellsOf(e)[0]].focus();
          },
          "cross-clue"
        );
      b.append(
        pic(e.pic, "cross-picture"),
        el("span", e.number + " " + (e.dir === "across" ? "across" : "down") + ", " + e.word.length + " letters")
      );
      rows.set(e, b);
      li.append(b);
      clues.append(li);
    }
    /** Marks the word being filled in and the ones that are right. */
    function paint() {
      const now = new Set(W.cellsOf(at));
      // The boxes of the word being filled in are marked.
      for (const [k, i] of Object.entries(inputs)) i.classList.toggle("is-now", now.has(k));
      // Each clue: marked if being filled in, and if right.
      for (const [e, b] of rows) {
        b.classList.toggle("is-now", e === at);
        b.classList.toggle("is-right", right(e));
      }
    }
    let told = 0;
    /** Looks at what is filled in. It only says how many words are done. */
    function check() {
      paint();
      const n = c.entries.filter(right).length;
      if (n === c.entries.length) {
        say.textContent = "You filled in every word!";
        if (told >= 0) {
          told = -1;
          globalThis.practiceEvents?.emit("game-tried", { id: "words" });
          const row = el("div", undefined, "day-actions");
          row.append(...again(crossword));
          say.after(row);
        }
      } else if (n > told) {
        told = n;
        say.textContent = n + " of " + c.entries.length + " words done.";
      }
    }
    const tools = el("div", undefined, "day-actions");
    tools.append(
      /** Fills in the first wrong or empty letter of this word. */
      button("Give me one letter", () => {
        const k = W.cellsOf(at).find((k, i) => inputs[k].value.toLowerCase() !== at.word[i]);
        if (!k) {
          say.textContent = "This word is done. Pick another clue.";
          return;
        }
        inputs[k].value = c.cells[k].toUpperCase();
        say.textContent = "Letter " + (W.cellsOf(at).indexOf(k) + 1) + " of " + name(at) + " is " + c.cells[k].toUpperCase() + ".";
        check();
      }),
      authoredLineButton("Say this word", () => at.word)
    );
    page.replaceChildren(setRow(), h, el("p", "Each picture is a clue. Tap one to go to its boxes."), clues, table, tools, say);
    paint();
  }
  const games = { match, first, crossword, odd };
  dialog.append(
    pageChoices(
      "Games",
      [
        ["match", "Match a word"],
        ["first", "First letters"],
        ["crossword", "Crossword"],
        ["odd", "Odd one out"]
      ],
      "match",
      /** Starts the game chosen. */
      key => {
        game = key;
        games[key]();
      }
    ),
    page
  );
}
