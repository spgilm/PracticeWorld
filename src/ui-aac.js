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
  document.querySelector("dialog.talk-excerpt[open]")?.close();
  const root = document.getElementById("shared-aac");
  if (root?.open) root.close();
  inactiveBoards.set(previous, { personalWords, personalDraft, sharedDraft });
  const saved = inactiveBoards.get(next);
  personalWords = saved?.personalWords ?? [];
  personalDraft = saved?.personalDraft ?? [];
  sharedDraft = saved?.sharedDraft ?? [];
  inactiveBoards.delete(next);
  root?.replaceChildren();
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
    // A new board may already have opened before the old close event runs.
    if (root.open) return;
    stopSpeech();
    root.replaceChildren();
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
  document.querySelector("dialog.talk-excerpt[open]")?.close();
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
  const { message, tap } = talkComposer(choices),
    body = el("div", undefined, "talk-page");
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
  const leave = button("I want to stop talking", () => practiceAudio.readText(choices.bye), "talk-break"),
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
    ...message,
    pages,
    body,
    leave,
    button("Request a break", () => document.getElementById("pause").click(), "talk-break"),
    settings,
    ...manualScanControls(root)
  );
  size();
}

/** The editor belongs to this opening of Talk. Only the main message passes back to the current profile.
 * A quick reply has its own Undo list. Closing Talk while replying leaves the original intact. */
function talkComposer(choices) {
  const kit = aacBoards,
    bar = el("p", undefined, "talk-message"),
    actions = el("div", undefined, "talk-actions"),
    panel = el("section", undefined, "talk-editor"),
    reply = el("div");
  bar.setAttribute("role", "status");
  bar.setAttribute("aria-label", "My message");
  panel.setAttribute("aria-label", "Edit my message");
  panel.hidden = true;
  let words = sharedDraft,
    before = [],
    parked = null,
    first = -1,
    last = -1,
    pending = "";
  /** Include these controls in Talk's two-button mode as well as the automatic switch scan. */
  function control(label, use) {
    const b = button(label, use);
    b.dataset.scan = "true";
    return b;
  }
  const undo = button("Undo", () => {
    if (!before.length) return;
    words = before.pop();
    finish();
    announce(words.length ? "Your message is back." : "Your message is empty.");
  });
  const edit = control("Edit message", () => select(0));
  edit.setAttribute("aria-expanded", "false");
  const speak = button(
    "Say it",
    () => (words.length ? practiceAudio.readText(kit.sentence(words)) : announce("Pick a word first.")),
    "talk-say"
  );
  actions.append(
    speak,
    button("Delete last word", () => change(words.slice(0, -1))),
    button("Clear", () => change([])),
    undo
  );
  /** Keep the live message and speech in the same order. A parked message cannot be overwritten by a reply. */
  function draw() {
    if (!parked) sharedDraft = words;
    bar.textContent = words.length ? kit.sentence(words) : "Tap words to build a message.";
    bar.classList.toggle("is-empty", !words.length);
    undo.setAttribute("aria-disabled", String(!before.length));
    undo.toggleAttribute("data-scan", Boolean(before.length));
    if (!words.length) edit.remove();
    else if (!edit.parentElement) actions.append(edit);
  }
  /** Leave the edit tools without changing the word board or the user's speech preference. */
  function finish() {
    first = last = -1;
    pending = "";
    panel.hidden = true;
    panel.replaceChildren();
    edit.setAttribute("aria-expanded", "false");
    draw();
  }
  /** One Undo per edit, including deleting the entire message. */
  function change(next, move = 0) {
    if (next !== words && (next.length || words.length)) {
      before.push(words);
      if (before.length > 30) before.shift();
      words = next;
    }
    if (move) {
      draw();
      select(first + move, last + move);
    } else finish();
  }
  /** Only a normal tap can say a word automatically. Edits can be made silently even with tap speech on. */
  function tap(text) {
    if (pending) {
      change(kit.edit(words, pending, first, last, text));
      edit.focus();
    } else if (words.length >= 24) announce("The message is full. You can replace or delete a word.");
    else {
      change([...words, text]);
      if (choices.say) practiceAudio.readText(text);
    }
  }
  /** Set aside the current message without showing its words during a short reply. */
  function park() {
    stopSpeech();
    parked = before;
    before = [];
    words = [];
    finish();
    const row = el("div", undefined, "talk-actions");
    /** End the reply with an explicit choice about which message to keep. */
    function keep(original) {
      stopSpeech();
      if (original) {
        words = sharedDraft;
        before = parked;
      }
      parked = null;
      reply.replaceChildren();
      finish();
      (words.length ? edit : speak).focus();
    }
    row.append(
      control("Restore message", () => keep(true)),
      control("Discard set-aside message", () => keep(false))
    );
    const tip = el("p", "Make a short reply. Closing Talk brings your first message back.", "vs-note");
    tip.tabIndex = -1;
    reply.replaceChildren(tip, row);
    tip.focus();
  }
  /** Show only the selected words, without starting a voice or putting the rest of the draft on the card. */
  function showPart(event) {
    stopSpeech();
    const opener = event.currentTarget,
      card = dayWorkspace.open("My message", { tools: false });
    card.classList.add("trip-card", "talk-excerpt");
    const back = control("Go back", () => card.close());
    back.classList.add("vs-primary");
    card.append(el("p", kit.sentence(words.slice(first, last + 1)), "trip-phrase"), back);
    // The backdrop is translucent. Tuck the board away too, including any typed words under My words.
    const board = document.getElementById("shared-aac"),
      hidden = el("div");
    hidden.hidden = true;
    hidden.append(...board.children);
    board.append(hidden);
    card.addEventListener(
      "close",
      () => {
        if (!board.open || hidden.parentElement !== board) return;
        hidden.replaceWith(...hidden.children);
        opener.focus();
      },
      { once: true }
    );
  }
  /** Choose a tile by its position. Extend the choice to move or show several words together. */
  function select(start, end = start) {
    first = start;
    last = end;
    pending = "";
    edit.setAttribute("aria-expanded", "true");
    const tiles = el("div", undefined, "talk-actions talk-selection"),
      tools = el("div", undefined, "talk-actions"),
      tip = el("p", "Pick a word. Add the next word to select a phrase.", "vs-note");
    tiles.setAttribute("role", "group");
    tiles.setAttribute("aria-label", "Words in my message");
    // Name the position too so a repeated word can be found with a screen reader.
    words.forEach((word, i) => {
      const picked = i >= first && i <= last;
      const b = control((picked ? "✓ " : "") + word, () => select(i));
      b.setAttribute("aria-label", word + ", " + (i + 1) + " of " + words.length);
      b.setAttribute("aria-pressed", String(picked));
      tiles.append(b);
    });
    /** The next tap on any word board makes a single edit. Cancel never changes the draft. */
    function choose(action) {
      pending = action;
      tip.textContent = action === "insert" ? "Pick a word to put before the selection." : "Pick a word to replace the selection.";
      tools.replaceChildren(control("Cancel edit", () => select(first, last)));
      tip.tabIndex = -1;
      tip.focus();
    }
    if (last + 1 < words.length) tools.append(control("Include next word", () => select(first, last + 1)));
    tools.append(control("Replace", () => choose("replace")));
    if (words.length < 24) tools.append(control("Insert before", () => choose("insert")));
    if (first > 0) tools.append(control("Move earlier", () => change(kit.edit(words, "earlier", first, last), -1)));
    if (last + 1 < words.length) tools.append(control("Move later", () => change(kit.edit(words, "later", first, last), 1)));
    tools.append(control("Show big", showPart));
    if (!parked) tools.append(control("Set aside", park));
    tools.append(
      control("Done editing", () => {
        finish();
        edit.focus();
      })
    );
    panel.hidden = false;
    panel.replaceChildren(tiles, tip, tools);
    tiles.children[last].focus();
  }
  draw();
  return { message: [bar, actions, reply, panel], tap };
}
