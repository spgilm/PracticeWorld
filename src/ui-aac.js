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
  pictureTiles.crown(header, "Talk board");
  const { message, tap } = talkComposer(choices),
    body = el("div", undefined, "talk-page");
  /** Words as a grid. One Tab stop; arrow keys move between words. */
  function gridOf(cells, label, use = c => tap(c.text)) {
    const grid = el("div", undefined, "talk-grid");
    grid.setAttribute("role", "toolbar");
    grid.setAttribute("aria-label", label);
    // Whole phrases need wider tiles than single words do. A board with a word kept in place always has the wider tiles,
    // so the number of columns stays the same and the word stays where the hand expects it when other words come or go.
    const kept = cells.some(c => c.slot);
    grid.classList.toggle("is-phrases", kept || cells.some(c => c.text.length > 10));
    grid.classList.toggle("is-kept", kept);
    // The gaps before a pinned word take up space but are never reached by Tab, arrow keys or a switch.
    const placed = kit.layout(cells),
      firstTile = placed.findIndex(Boolean);
    placed.forEach((c, i) => {
      if (!c) {
        const gap = el("span", undefined, "talk-cell talk-gap");
        gap.setAttribute("aria-hidden", "true");
        grid.append(gap);
        return;
      }
      const b = button("", () => use(c), "talk-cell"),
        pic = el("span", c.pic, "talk-pic");
      pic.setAttribute("aria-hidden", "true");
      // A word on a page of one kind has that page's color (styles/13-small-posters.css).
      if (c.color) b.style.setProperty("--cell", c.color);
      b.append(pic, el("span", c.text || "Add a word"));
      b.tabIndex = i === firstTile ? 0 : -1;
      b.dataset.scan = "true";
      grid.append(b);
    });
    /** Arrow keys, Home and End move between the words of the grid, as on a real talk board. */
    grid.addEventListener("keydown", e => {
      const all = [...grid.children],
        i = all.indexOf(e.target),
        across = all.filter(n => n.offsetTop === all[0].offsetTop).length || 1;
      const jump = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: across, ArrowUp: -across }[e.key];
      if (i < 0 || (!jump && e.key !== "Home" && e.key !== "End")) return;
      e.preventDefault();
      const buttons = all.filter((_, at) => placed[at]);
      let to = e.key === "Home" ? all.indexOf(buttons[0]) : e.key === "End" ? all.indexOf(buttons.at(-1)) : i + jump;
      // Look past an empty space. At a short last row, stay on the last real tile.
      while (to >= 0 && to < all.length && !placed[to]) to += jump;
      const next = all[to] || (jump < 0 ? buttons[0] : buttons.at(-1));
      for (const b of buttons) b.tabIndex = b === next ? 0 : -1;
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
    } else if (key === "mine") showTalkBoards(body, gridOf);
    else body.replaceChildren(gridOf(lists[key][1], lists[key][0]));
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
  /** Says where the word picked last is on this page, for example after the tiles changed size (879). */
  const found = el("p", undefined, "vs-note");
  found.setAttribute("role", "status");
  const whereLast = button("Where is my last word?", () => {
    const last = sharedDraft.at(-1),
      tile = [...body.querySelectorAll(".talk-cell:not(.talk-gap)")].find(b => b.lastElementChild.textContent === last);
    found.textContent = tile ? practiceShortcuts.whereIs(tile) : last ? "“" + last + "” isn’t on this page." : "Pick a word first.";
  });
  settings.append(
    el("summary", "Board settings · " + profile),
    startLabel,
    check("Larger tiles", "large", size),
    whereLast,
    found,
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

/** My words. Temporary words stay separate from saved boards. A preview never calls the message editor. */
function showTalkBoards(body, gridOf) {
  const kit = aacBoards,
    boards = kit.load(),
    parts = [];
  const reload = () => showTalkBoards(body, gridOf);
  const warning = el("p", undefined, "vs-note");
  warning.setAttribute("role", "alert");
  warning.tabIndex = -1;
  /** Leave a failed edit and its reason in view for a retry. */
  function warn(text) {
    const currentWarning = body.querySelector('[role="alert"]') || warning;
    currentWarning.textContent = text;
    currentWarning.focus();
  }
  /** Keep the current form on screen after a storage failure or an edit in a different window. */
  function save(next) {
    if (!kit.save(next, boards)) {
      warn("I couldn’t save that. Check whether this board changed or the device is full.");
      return false;
    }
    reload();
    body.querySelector("input")?.focus();
    return true;
  }
  /** Only the boards passed here go to paper. Leave a blank in each unfilled place. */
  function print(list) {
    const sheets = list.map(board => {
      const box = el("section"),
        grid = el("ul", undefined, "print-steps");
      for (const c of kit.layout(board.cells)) {
        const cell = el("li");
        if (c) cell.append(el("span", c.pic, "vs-pic"), el("p", c.text));
        grid.append(cell);
      }
      if (list.length > 1) box.append(el("h2", board.name));
      box.append(grid);
      return box;
    });
    printSheet(list.length === 1 ? list[0].name : "My words", sheets);
  }
  /** The preview has its own feedback and no route to speech, Undo or the active draft. */
  function preview(area, cells, pick) {
    const sample = el("p", "Try a word here.", "vs-note");
    sample.setAttribute("role", "status");
    const grid = gridOf(cells, "Board preview", c => {
      sample.textContent = c.text;
      pick?.(c);
    });
    grid.classList.add("is-preview");
    area.replaceChildren(grid, sample);
    return grid;
  }
  /** Each editor starts with a separate set of cells. Only Save changes can replace a saved board. */
  function edit(at, copy) {
    const board = kit.draft(boards, at, copy);
    if (!board) return warn("There is room for six boards. Your boards are unchanged.");
    const title = el("h3", copy ? "Make a copy" : "Edit board"),
      name = el("input"),
      text = el("input"),
      pic = el("input"),
      slot = el("select"),
      trial = el("div"),
      actions = el("div", undefined, "talk-actions");
    let chosen = board.cells[0];
    name.value = board.name;
    name.maxLength = 30;
    text.maxLength = 40;
    pic.maxLength = 8;
    /** Choose a word by touching the real preview. Typing only changes the working copy. */
    function select(c) {
      chosen = c;
      text.value = c.text;
      pic.value = c.pic;
      slot.replaceChildren(new Option("Any open place", ""));
      // Keep other pinned places out of the list rather than silently moving a familiar word.
      for (let n = 1; n <= 24; n++)
        if (!board.cells.some(other => other !== c && other.slot === n)) slot.append(new Option(String(n), String(n)));
      slot.value = c.slot ? String(c.slot) : "";
      remove.disabled = board.cells.length === 1;
      mark();
    }
    const buttons = new Map();
    /** Make selection visible without color, even if two labels match. */
    function mark() {
      for (const [c, b] of buttons) {
        b.setAttribute("aria-pressed", String(c === chosen));
        b.firstElementChild.textContent = (c === chosen ? "✓ " : "") + c.pic;
      }
    }
    /** Rebuild only the sample. Keep the input and cursor in place during typing. */
    function draw() {
      const grid = preview(trial, board.cells, select);
      buttons.clear();
      kit.layout(board.cells).forEach((c, i) => {
        if (c) buttons.set(c, grid.children[i]);
      });
      mark();
    }
    text.oninput = () => {
      chosen.text = text.value.trim();
      draw();
    };
    pic.oninput = () => {
      chosen.pic = pic.value.trim() || "⭐";
      draw();
    };
    slot.onchange = () => {
      if (slot.value) chosen.slot = Number(slot.value);
      else delete chosen.slot;
      draw();
    };
    /** A word can be removed from the working copy. Cancel restores the entire board. */
    const remove = button("Remove word", () => {
      if (board.cells.length === 1) return;
      board.cells = board.cells.filter(c => c !== chosen);
      chosen = board.cells[0];
      draw();
      select(chosen);
      text.focus();
    });
    /** Check every edited tile, including those no longer selected, before replacing the saved board. */
    function commit() {
      board.name = name.value.trim();
      if (!valid(board, copy ? -1 : at)) return;
      if (board.cells.some(c => !c.text || /[<>]/.test(c.text) || [...c.pic].length > 4))
        return warn("Give each word a label and a short symbol.");
      const next = boards.slice();
      next[copy ? boards.length : at] = board;
      if (save(next)) announce(copy ? "Copy saved." : "Changes saved.");
    }
    actions.append(
      button(copy ? "Save copy" : "Save changes", commit, "vs-primary"),
      remove,
      button("Cancel", () => {
        reload();
        body.querySelectorAll(".talk-edit-board")[at]?.focus();
      })
    );
    body.replaceChildren(
      title,
      field("Board name", name),
      el("p", "Pick a word in the preview to change it."),
      trial,
      field("Word or phrase", text),
      field("Symbol", pic),
      field("Keep this word in place", slot),
      warning,
      actions
    );
    draw();
    select(chosen);
    name.focus();
  }
  /** An accessible name for a field, without letting the browser keep a second copy of typed words. */
  function field(label, input) {
    const box = el("label", label, "vs-field");
    input.autocomplete = "off";
    box.append(input);
    return box;
  }
  /** Creation needs a free slot. Editing in place never consumes one. */
  function valid(board, at = -1) {
    if (at < 0 && boards.length >= 6) return warn("There is room for six boards. Your boards are unchanged.");
    if (!board?.name || /[<>]/.test(board.name)) return warn("Use a name and 1 to 24 words. Each word can have up to 40 letters.");
    if (boards.some((b, i) => i !== at && b.name === board.name)) return warn("Choose a different board name.");
    return true;
  }
  if (personalWords.length)
    parts.push(
      el("h3", "For now"),
      gridOf(
        personalWords.map(text => ({ text, pic: "⭐" })),
        "Words for now"
      )
    );
  // Keep the familiar board in place, with the tools right below it.
  boards.forEach((board, at) => {
    const row = el("div", undefined, "talk-actions");
    const copy = button("Copy " + board.name, () => edit(at, true));
    copy.disabled = boards.length >= 6;
    row.append(
      button("Edit " + board.name, () => edit(at, false), "talk-edit-board"),
      copy,
      button("Print only " + board.name, () => print([board])),
      button("Delete " + board.name, () => {
        const left = boards.filter((_, i) => i !== at);
        if (!save(left)) return;
        /** To the board that took this one's place, or the one before it, or the box for a new word when none are left (874). */
        const nearest = () => {
          const rest = body.querySelectorAll(".talk-edit-board");
          (rest[Math.min(at, rest.length - 1)] || document.getElementById("talk-word")).focus();
        };
        // A later save must never be undone by restoring a stale snapshot.
        undoNote(
          board.name + " was deleted.",
          () => {
            if (!kit.save(boards, left)) {
              warn("I couldn’t bring that board back. Your saved boards are unchanged.");
              return false;
            }
            reload();
            body.querySelectorAll(".talk-edit-board")[at]?.focus();
          },
          body
        );
        body.querySelector(".undo-close").addEventListener("click", nearest);
        nearest();
      })
    );
    parts.push(el("h3", board.name), gridOf(board.cells, board.name), row);
  });
  if (!parts.length) parts.push(el("p", "Add your own words here.", "vs-note"));
  if (boards.length === 6) parts.push(el("p", "All six places are in use. You can still edit any board.", "vs-note"));
  const word = el("input"),
    where = el("select"),
    row = el("div", undefined, "talk-add");
  word.maxLength = 40;
  word.id = "talk-word";
  for (const n of new Set(["My words", ...boards.map(b => b.name), ...kit.activities])) where.append(new Option(n, n));
  row.append(
    button("Add for now", () => {
      try {
        personalWords = activityKit.addCustom(personalWords, word.value);
      } catch {
        return warn("Choose a new word up to 40 characters.");
      }
      reload();
      document.getElementById("talk-word").focus();
      announce("Word added for now. It clears when practice starts over.");
    }),
    button("Save on this device", () => {
      const text = word.value.trim();
      if (!text || /[<>]/.test(text)) return warn("Choose a word up to 40 characters.");
      const next = kit.clean(boards),
        own = next.find(b => b.name === where.value);
      if (own) {
        if (own.cells.length >= 24) return warn("This board already has 24 words.");
        if (own.cells.some(c => c.text === text)) return warn("That word is already on this board.");
        own.cells.push({ text, pic: "⭐" });
      } else if (next.length >= 6) return warn("Choose one of your six boards.");
      else next.push({ name: where.value, cells: [{ text, pic: "⭐" }] });
      if (save(next)) announce("Word saved on this device.");
    })
  );
  const form = el("details", undefined, "talk-make"),
    name = el("input"),
    cells = el("textarea"),
    sample = el("div");
  name.id = "board-name";
  name.maxLength = 30;
  cells.id = "board-cells";
  cells.rows = 5;
  cells.oninput = () => sample.replaceChildren();
  form.append(
    el("summary", "Make my own board"),
    field("Board name", name),
    field("One word or phrase per line (start with an emoji if you like)", cells),
    button("Try board", () => {
      const draft = kit.fromLines(name.value, cells.value);
      if (!draft) return warn("Use 1 to 24 words. Each can have up to 40 letters.");
      preview(sample, draft.cells).querySelector("button").focus();
    }),
    sample,
    button(
      "Save board",
      () => {
        const draft = kit.fromLines(name.value, cells.value);
        if (valid(draft) && save([...boards, draft])) announce("Board saved.");
      },
      "vs-primary"
    ),
    button("Cancel", () => {
      reload();
      body.querySelector(".talk-make summary").focus();
    })
  );
  body.replaceChildren(
    ...parts,
    warning,
    field("Add a word or phrase", word),
    field("Save it on", where),
    row,
    ...(boards.length ? [button("Print my words", () => print(boards))] : []),
    form
  );
}
