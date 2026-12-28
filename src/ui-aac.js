/**
 * ui-aac.js — The Talk board: one place to build and say a message, from any screen. It is in the first load, so it opens
 * at once and works without internet. The message and words added "for now" stay in memory and clear with the session.
 * Boards someone saves stay on this device. A message is never sent to a game, a story or a log.
 */
"use strict";
const inactiveBoards = new Map();
const boardChoiceKey = "practiceworld.talk-board.v1";

/** Move the words and the message together when the schedule profile changes. Never write them to storage. */
function switchPracticeBoard(previous, next) {
  if (previous === next) return;
  stopSpeech();
  inactiveBoards.set(previous, { personalWords, personalDraft, sharedDraft });
  const saved = inactiveBoards.get(next);
  personalWords = saved?.personalWords ?? [];
  personalDraft = saved?.personalDraft ?? [];
  sharedDraft = saved?.sharedDraft ?? [];
  inactiveBoards.delete(next);
  document.getElementById("shared-aac")?.replaceChildren();
}
/** Board choices for one schedule profile. */
function boardChoices(profile) {
  let all = {};
  try {
    const raw = JSON.parse(localStorage.getItem(boardChoiceKey) || "{}");
    if (raw && typeof raw === "object" && !Array.isArray(raw)) all = raw;
  } catch {}
  const mine = aacBoards.cleanChoices(Object.hasOwn(all, profile) ? all[profile] : null);
  return {
    ...mine,
    /** Saves a change to this player's Talk settings, cleaned, on this device when it can. */
    save(change) {
      Object.assign(mine, change);
      all[profile] = aacBoards.cleanChoices(mine);
      try {
        localStorage.setItem(boardChoiceKey, JSON.stringify(all));
      } catch {}
      return mine;
    }
  };
}

/**
 * Install the Talk board and its button in the main menu.
 * @returns {void} Creates the dialog and its button; call once during shell startup.
 */
function installSharedAAC() {
  const root = el("dialog", undefined, "shared-aac talk-board");
  root.id = "shared-aac";
  root.setAttribute("aria-label", "Talk board");
  const toggle = button("Talk", () => (root.open ? root.close() : openTalkBoard()));
  toggle.id = "shared-aac-toggle";
  toggle.dataset.page = "talk";
  toggle.setAttribute("aria-label", "Open talk board");
  toggle.dataset.secondaryScan = "true";
  toggle.setAttribute("aria-controls", root.id);
  toggle.setAttribute("aria-expanded", "false");
  // A native dialog closes on Escape too, so the shared cleanup lives here rather than at each way of closing.
  root.addEventListener("close", () => {
    stopSpeech();
    toggle.setAttribute("aria-expanded", "false");
    restoreDialogFocus(root, toggle);
  });
  document.querySelector(".main-menu").append(toggle);
  document.querySelector(".screen-tools").after(root);
}
/**
 * Close and clear the board on session reset. Clears the `open` attribute directly rather than calling close(),
 * so a mid-session reset does not also move focus.
 */
function resetSharedAAC() {
  inactiveBoards.clear();
  const root = document.getElementById("shared-aac");
  if (root) {
    root.open = false;
    root.replaceChildren();
    document.getElementById("shared-aac-toggle").setAttribute("aria-expanded", "false");
  }
}
/** Opens the Talk board over whatever is on screen. */
function openTalkBoard(page) {
  const root = document.getElementById("shared-aac");
  if (root.open) return;
  // The place someone is in decides which place list shows first. The pages keep their order.
  // A picture on a button, or on Home, shows somewhere to go. It doesn't say where someone is now.
  const scene = [...document.querySelectorAll("dialog[open] [data-setting],#screen [data-setting]")]
    .filter(picture => !picture.closest("button,.practice-thumbnail,.world-home"))
    .pop();
  refreshSharedAAC(typeof page === "string" ? page : undefined, aacBoards.placeFor(scene?.dataset.setting));
  root.showModal();
  document.getElementById("shared-aac-toggle").setAttribute("aria-expanded", "true");
  root.querySelector("h2").focus();
}

/** Draws the board from the current message and words. Nothing typed here is saved unless someone chooses to. */
function refreshSharedAAC(startPage, near = null) {
  const kit = aacBoards,
    profile = dayWorkspace.profile(),
    choices = boardChoices(profile),
    root = document.getElementById("shared-aac");
  const header = el("div", undefined, "audio-tools-header"),
    title = el("h2", "Talk board");
  title.tabIndex = -1;
  header.append(title, dialogExit(root, "Close talk board"));
  const bar = el("p", undefined, "talk-message");
  bar.setAttribute("role", "status");
  bar.setAttribute("aria-label", "My message");
  const body = el("div", undefined, "talk-page");
  /** Shows the message being built, and whether Undo has anything to take back. */
  const draw = () => {
    bar.textContent = sharedDraft.length ? kit.sentence(sharedDraft) : "Tap words to build a message.";
    bar.classList.toggle("is-empty", !sharedDraft.length);
    undo.setAttribute("aria-disabled", String(!before.length));
  };
  /** Reads the words aloud, if there are any. */
  const say = text => {
    if (text) practiceAudio.readText(text);
  };
  /** Every change can be taken back, a cleared message too (item 255). The old messages go away with the board. */
  const before = [],
    undo = button("Undo", () => {
      if (!before.length) return;
      sharedDraft = before.pop();
      draw();
      announce(sharedDraft.length ? "Your message is back." : "Your message is empty.");
    });
  /** Changes the message, keeping the last 30 versions for Undo. */
  const change = next => {
    if (next.length === sharedDraft.length) return;
    before.push(sharedDraft);
    if (before.length > 30) before.shift();
    sharedDraft = next;
    draw();
  };
  const actions = el("div", undefined, "talk-actions");
  actions.append(
    button("Say it", () => (sharedDraft.length ? say(kit.sentence(sharedDraft)) : announce("Pick a word first.")), "talk-say"),
    button("Delete last word", () => change(sharedDraft.slice(0, -1))),
    button("Clear", () => change([])),
    undo
  );
  /** Adds a word to the shared message, unless it already has 24. */
  function tap(text) {
    if (sharedDraft.length >= 24) {
      announce("The message is full. Say it or clear it first.");
      return;
    }
    change([...sharedDraft, text]);
    if (choices.say) say(text);
  }
  /** Words as a grid. One Tab stop; arrow keys move between words. */
  function gridOf(cells, label) {
    const grid = el("div", undefined, "talk-grid");
    grid.setAttribute("role", "toolbar");
    grid.setAttribute("aria-label", label);
    // Whole phrases need wider tiles than single words do.
    grid.classList.toggle(
      "is-phrases",
      cells.some(c => c.text.length > 10)
    );
    /** One word square: its picture and word, adding the word when pressed. */
    cells.forEach((c, i) => {
      const b = button("", () => tap(c.text), "talk-cell"),
        pic = el("span", c.pic, "talk-pic");
      pic.setAttribute("aria-hidden", "true");
      b.style.setProperty("--cell", c.color || "#fff");
      b.append(pic, el("span", c.text));
      b.tabIndex = i === 0 ? 0 : -1;
      b.dataset.scan = "true";
      grid.append(b);
    });
    /** Arrow keys, Home and End move between the words of the grid, as on a real talk board. */
    grid.addEventListener("keydown", e => {
      const all = [...grid.children],
        i = all.indexOf(e.target),
        across = all.filter(n => n.offsetTop === all[0].offsetTop).length || 1;
      const to = { ArrowRight: i + 1, ArrowLeft: i - 1, ArrowDown: i + across, ArrowUp: i - across, Home: 0, End: all.length - 1 }[e.key];
      if (i < 0 || to === undefined) return;
      e.preventDefault();
      const next = all[Math.min(all.length - 1, Math.max(0, to))];
      // Only the word moved to can be reached with Tab.
      for (const b of all) b.tabIndex = b === next ? 0 : -1;
      next.focus();
    });
    return grid;
  }
  let place = near || "cafe";
  const lists = {
    quick: ["Quick words", kit.quick],
    feelings: ["Feelings", kit.feelings],
    senses: ["Senses", kit.senses],
    phrases: ["Phrases", kit.sayings],
    partner: ["Words for the person I’m talking with", kit.partner]
  };
  /** Shows one page of the board. The core page has a key to what the colors mean. */
  function show(key) {
    body.dataset.page = key;
    if (key === "core") {
      const legend = el("ul", undefined, "talk-legend");
      legend.setAttribute("aria-label", "What the colors mean");
      // A key for each kind of word and its color.
      for (const [name, color] of Object.values(kit.types)) {
        const li = el("li", name);
        li.style.setProperty("--cell", color);
        legend.append(li);
      }
      body.replaceChildren(
        gridOf(
          kit.core.map(w => ({ text: w.word, pic: w.pic, color: kit.types[w.type][1] })),
          "Core words"
        ),
        legend
      );
    } else if (key === "places") {
      // The words for where someone is come first. The other places are one tap away.
      const words = el("div"),
        title = el("h3"),
        others = el("details", undefined, "talk-places");
      const pick = pageChoices(
        "Place",
        Object.entries(kit.phrases).map(([id, p]) => [id, p.title]),
        place,
        /** Shows the phrases for this place. */
        id => {
          place = id;
          title.textContent = kit.phrases[id].title;
          words.replaceChildren(gridOf(kit.phrases[id].items, kit.phrases[id].title));
        }
      );
      others.open = !near;
      others.append(el("summary", near ? "Another place" : "Choose a place"), pick);
      body.replaceChildren(...(near ? [title, words, others] : [others, title, words]));
    } else if (key === "mine") mine();
    else body.replaceChildren(gridOf(lists[key][1], lists[key][0]));
  }
  /** My words: words for now, words saved on this device, and my own boards. */
  function mine() {
    const parts = [];
    if (personalWords.length)
      parts.push(
        el("h3", "For now"),
        gridOf(
          personalWords.map(text => ({ text, pic: "⭐" })),
          "Words for now"
        )
      );
    /** One of my boards, with a button to delete it. */
    kit.load().forEach((board, at) => {
      const remove = button(
        "Delete " + board.name,
        /** Deletes this board, with Undo. */
        () => {
          const old = kit.load();
          kit.save(old.filter((_, i) => i !== at));
          mine();
          body.querySelector("input")?.focus();
          /** Puts the boards back as they were. */
          undoNote(board.name + " was deleted.", () => {
            kit.save(old);
            mine();
          });
        },
        "talk-remove"
      );
      parts.push(el("h3", board.name), gridOf(board.cells, board.name), remove);
    });
    if (!parts.length) parts.push(el("p", "Add your own words here.", "vs-note"));
    const word = el("input"),
      label = el("label", "Add a word or phrase", "vs-field");
    word.maxLength = 40;
    word.id = "talk-word";
    label.append(word);
    /** A button that adds the typed word to one place, such as for now or saved. */
    const add = (where, after) =>
      button(where, () => {
        try {
          after(word.value.trim());
          mine();
          document.getElementById("talk-word").focus();
        } catch {
          announce("Choose a new word up to 40 characters.");
        }
      });
    // Which board a saved word goes on: one for each activity, if someone likes (item 247).
    const where = el("select"),
      whereLabel = el("label", "Save it on", "vs-field"),
      names = [...new Set(["My words", ...kit.load().map(b => b.name), ...kit.activities])];
    // Each board a word can be saved on.
    for (const n of names) where.append(new Option(n, n));
    whereLabel.append(where);
    const row = el("div", undefined, "talk-add");
    row.append(
      /** Adds the word for now; it clears when practice starts over. */
      add("Add for now", text => {
        personalWords = activityKit.addCustom(personalWords, text);
        announce(text + " was added. It clears when practice starts over.");
      }),
      /** Saves the word on the board chosen: up to 24 words a board, 6 boards. */
      add("Save on this device", text => {
        if (!text) throw new Error("empty");
        const boards = kit.load(),
          own = boards.find(b => b.name === where.value);
        if (own) {
          if (own.cells.length >= 24 || own.cells.some(c => c.text === text)) throw new Error("full or there");
          own.cells.push({ text, pic: "⭐" });
        } else if (boards.length >= 6) throw new Error("full");
        else boards.push({ name: where.value, cells: [{ text, pic: "⭐" }] });
        kit.save(boards);
        announce(text + " was saved on " + where.value + ".");
      })
    );
    const form = el("details", undefined, "talk-make"),
      name = el("input"),
      cells = el("textarea");
    form.append(el("summary", "Make my own board"));
    name.id = "board-name";
    name.maxLength = 30;
    const nameLabel = el("label", "Board name", "vs-field");
    nameLabel.append(name);
    cells.id = "board-cells";
    cells.rows = 5;
    const cellLabel = el("label", "One word or phrase per line (start with an emoji if you like)", "vs-field");
    cellLabel.append(cells);
    form.append(
      nameLabel,
      cellLabel,
      button(
        "Save board",
        /** Saves the board, one word a line. A line can start with its own emoji; without one it gets a star. */
        () => {
          const list = cells.value
            .split("\n")
            .map(l => l.trim())
            .filter(Boolean)
            .map(l => {
              // An emoji at the start of the line is the word's picture.
              const m = l.match(/^(\p{Extended_Pictographic}\uFE0F?)\s*(.*)$/u);
              return m ? { pic: m[1], text: m[2] } : { pic: "⭐", text: l };
            });
          if (!name.value.trim() || !list.length) {
            announce("Give the board a name and at least one word.");
            return;
          }
          if (kit.load().length >= 6) {
            announce("There is room for six boards. Delete one first.");
            return;
          }
          kit.save([...kit.load(), { name: name.value, cells: list }]);
          mine();
          announce("Board saved.");
        },
        "vs-primary"
      )
    );
    const own = kit.load(),
      /** Prints every board of my own words. */
      print = button("Print my words", () =>
        printSheet(
          "My words",
          /** One board, with its words, for printing. */
          own.map(b => {
            const box = el("section"),
              ul = el("ul");
            // Each word on the board, with its picture.
            for (const c of b.cells) ul.append(el("li", c.pic + " " + c.text));
            box.append(el("h3", b.name), ul);
            return box;
          })
        )
      );
    body.replaceChildren(...parts, label, whereLabel, row, ...(own.length ? [print] : []), form);
  }
  // Choices for this board, kept for each schedule profile.
  const settings = el("details", undefined, "aac-settings"),
    start = el("select"),
    startLabel = el("label", "Open on ");
  // Each page the talk board can open on.
  for (const [id, name] of kit.pages) {
    const o = el("option", name);
    o.value = id;
    start.append(o);
  }
  start.value = choices.start;
  start.onchange = () => choices.save({ start: start.value });
  startLabel.append(start);
  /** A checkbox for one Talk setting, saved when it changes. */
  const check = (text, key, after) => {
    const box = el("input"),
      row = el("label");
    box.type = "checkbox";
    box.checked = choices[key];
    /** Saves this choice and does what it changes. */
    box.onchange = () => {
      choices.save({ [key]: box.checked });
      choices[key] = box.checked;
      after?.();
    };
    row.append(box, document.createTextNode(text));
    return row;
  };
  // One tap to end a talk, with no reason given (item 256). The words can be changed.
  const leave = button("I want to stop talking", () => say(choices.bye), "talk-break"),
    bye = el("input"),
    byeLabel = el("label", "What “I want to stop talking” says", "vs-field");
  bye.maxLength = 80;
  bye.value = choices.bye;
  /** Saves the words that I want to stop talking says, or puts the usual ones back if empty. */
  bye.onchange = () => {
    choices.bye = bye.value.trim() || kit.BYE;
    bye.value = choices.bye;
    choices.save({ bye: choices.bye });
  };
  byeLabel.append(bye);
  const first = startPage && (startPage !== "partner" || choices.partner) ? startPage : choices.start;
  const pagesRow = at => pageChoices("Boards", choices.partner ? [...kit.pages, ["partner", "For my partner"]] : kit.pages, at, show);
  let pages = pagesRow(first);
  const size = () => body.classList.toggle("large-tiles", choices.large);
  settings.append(
    el("summary", "Board settings · " + profile),
    startLabel,
    check("Larger tiles", "large", size),
    check("Say each word when I tap it", "say"),
    byeLabel,
    // Only the row of pages changes, so the checkbox keeps its place and the focus.
    check("Show a page for the person I’m talking with", "partner", () => {
      const now = body.dataset.page === "partner" && !choices.partner ? "core" : body.dataset.page,
        fresh = pagesRow(now);
      pages.replaceWith(fresh);
      pages = fresh;
    }),
    el("p", "These choices belong to the " + profile + " schedule profile.")
  );
  root.replaceChildren(
    header,
    bar,
    actions,
    pages,
    body,
    leave,
    button("Request a break", () => document.getElementById("pause").click(), "talk-break"),
    settings,
    ...manualScanControls(root)
  );
  size();
  draw();
}
