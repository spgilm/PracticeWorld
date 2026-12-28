/**
 * ui-workplace.js — The "Hands-on practice" screen: tasks, a message board, two-button scanning and own words. Do not save typed or AAC drafts.
 * See docs/ARCHITECTURE.md and docs/MODULE_REFERENCE.md for ownership.
 */
"use strict";
// Definitions only: app.js owns session state and startup.

/** Opens one hands-on practice from its start, with an empty message. */
function openHandsOn(id) {
  activity = activityKit.start(id);
  activityGroup = "all";
  activitySymbols = true;
  tokens = [];
  typed = "";
  customWords = [];
  mode = "activity";
  render();
  focusTitle();
}
/** Draws the task, its things and the message board. */
function renderActivity() {
  const d = activityKit.get(activity.id),
    p = panel(d.title + (activity.paused ? " · Paused" : ""));
  /** Does one step of the hands-on task and draws it again. */
  function act(action) {
    activity = activityKit.transition(activity, action);
    render();
    focusTitle();
    announce(activity.notice);
  }
  p.append(el("p", d.person), el("p", activity.notice, "reply"));
  if (activity.paused) {
    p.append(
      button("Resume when ready", () => act({ type: "resume" }), "primary"),
      /** Ends the practice and goes Home. */
      button("End practice", () => {
        home();
        focusTitle();
      })
    );
    return;
  }
  p.append(el("p", d.task + ". All tasks are optional; you can observe or stop at any point."));
  const scene = el("div", undefined, "activity-scene");
  // A card for each thing in the task: where it goes, or a button to move it.
  for (const o of d.objects) {
    if (!o.destination) {
      const destination = el("div", undefined, "object-card destination");
      const icon = el("span", o.symbol, "object-icon");
      icon.setAttribute("aria-hidden", "true");
      destination.append(
        icon,
        el("strong", o.name),
        el("p", activity.packed.length ? activity.packed.map(id => d.objects.find(x => x.id === id).name).join(", ") : "Empty")
      );
      scene.append(destination);
      continue;
    }
    const b = button(
      activity.packed.includes(o.id) ? "Remove " + o.name : "Select " + o.name,
      () => act({ type: activity.packed.includes(o.id) ? "remove" : "select", id: o.id }),
      "object-card"
    );
    const icon = el("span", o.symbol, "object-icon");
    icon.setAttribute("aria-hidden", "true");
    b.prepend(icon);
    b.setAttribute("aria-pressed", String(activity.selected === o.id));
    scene.append(b);
  }
  p.append(scene, el("p", activity.selected ? "Selected: " + d.objects.find(o => o.id === activity.selected).name : "No item selected."));
  const taskActions = el("div", undefined, "actions"),
    place = button("Place selected item", () => act({ type: "place" }), "primary");
  place.disabled = !activity.selected;
  const unselect = button("Clear selection", () => act({ type: "clearSelection" }));
  unselect.disabled = !activity.selected;
  taskActions.append(
    place,
    unselect,
    button("Observe or ask for an example", () => act({ type: "observe" }))
  );
  p.append(taskActions);
  p.append(el("h3", "Communication board"));
  const categories = el("div", undefined, "actions");
  // A button for each group of words, plus all of them and my own.
  for (const [id, label] of [["all", "All words"], ...activityKit.groups.map(g => [g.id, g.label]), ["custom", "My words"]]) {
    /** Shows the words of this group. */
    const b = button(label, () => {
      activityGroup = id;
      render();
      focusTitle();
    });
    b.setAttribute("aria-pressed", String(activityGroup === id));
    categories.append(b);
  }
  p.append(categories);
  /** Shows or hides the symbols with the words. */
  const toggle = button(activitySymbols ? "Hide symbols" : "Show symbols", () => {
    activitySymbols = !activitySymbols;
    render();
    focusTitle();
  });
  toggle.setAttribute("aria-pressed", String(activitySymbols));
  p.append(toggle);
  const msg = el("p", tokens.join(" ") || "Your message is empty.", "message");
  msg.setAttribute("aria-live", "polite");
  p.append(msg);
  const board = el("div", undefined, "board symbol-board");
  for (const [word, symbol] of activityKit.board(activityGroup, customWords)) {
    /** A word on the message board. Adds it unless the message is full. */
    const b = button(word, () => {
      if (tokens.length >= 24) {
        announce("Message board is full.");
        return;
      }
      tokens = [...tokens, word];
      msg.textContent = tokens.join(" ");
      sync();
    });
    if (activitySymbols) {
      const icon = el("span", symbol, "board-symbol");
      icon.setAttribute("aria-hidden", "true");
      b.prepend(icon);
    }
    b.dataset.scan = "true";
    board.append(b);
  }
  p.append(board);
  const label = el("label", "Type your own message");
  label.htmlFor = "activity-message";
  const field = el("textarea");
  field.id = "activity-message";
  field.maxLength = 300;
  field.value = typed;
  /** Keeps what is typed and updates the buttons. */
  field.addEventListener("input", () => {
    typed = field.value;
    sync();
  });
  p.append(label, field);
  const full = () => [tokens.join(" "), typed.trim()].filter(Boolean).join(" ");
  const controls = el("div", undefined, "actions");
  /** Takes the last word off the message. */
  const undo = button("Undo word", () => {
    tokens = tokens.slice(0, -1);
    msg.textContent = tokens.join(" ") || "Your message is empty.";
    sync();
  });
  /** Empties the message. */
  const clear = button("Clear message", () => {
    tokens = [];
    typed = "";
    field.value = "";
    msg.textContent = "Your message is empty.";
    sync();
  });
  const speak = button("Speak message", () => globalThis.practiceAudio.readText(full()));
  const send = button(
    "Communicate",
    /** Sends the message in the task, if it isn't empty or too long, and starts a new one. */
    () => {
      const value = full();
      if (!value || value.length > 600) return;
      tokens = [];
      typed = "";
      act({ type: "message", value });
    },
    "primary"
  );
  /** Turns the message buttons on or off for what is in the message now. */
  function sync() {
    practiceUI.syncMessage(tokens, full(), { undo, send, speak });
  }
  // Switch scanning stops on each of these.
  for (const b of [undo, clear, speak, send]) b.dataset.scan = "true";
  controls.append(undo, clear, speak, send);
  p.append(controls);
  sync();
  const scan = el("div", undefined, "actions");
  scan.append(...manualScanControls(p));
  p.append(scan);
  const customLabel = el("label", "Add a temporary practice word");
  customLabel.htmlFor = "activity-custom";
  const custom = el("input");
  custom.id = "activity-custom";
  custom.maxLength = 40;
  p.append(
    customLabel,
    custom,
    /** Adds my own word and shows My words, or says why it can't be added. */
    button("Add word", () => {
      try {
        customWords = activityKit.addCustom(customWords, custom.value);
        activityGroup = "custom";
        render();
        focusTitle();
        announce("Word added.");
      } catch (e) {
        announce(e.message);
      }
    })
  );
  p.append(
    button("Take a break", () => act({ type: "pause" })),
    /** Ends the practice and goes Home. */
    button("End practice", () => {
      home();
      focusTitle();
    })
  );
}
