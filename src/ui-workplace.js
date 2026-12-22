/**
 * ui-workplace.js — Workplace and hands-on activity UI, local save controls and manual communication scanning. Do not save typed or AAC drafts.
 * See docs/ARCHITECTURE.md and docs/MODULE_REFERENCE.md for ownership.
 */
"use strict";
// Workplace and activity rendering: tasks, AAC, scanning and optional saving.
// Definitions only: app.js owns session state and startup.

function renderGrocery() {
  const p = panel(W.title + (grocery.paused ? " · Paused" : " · Explore"));
  function act(a) {
    grocery = W.transition(grocery, a);
    render();
    focusTitle();
    announce(grocery.notice);
  }
  p.append(el("p", grocery.notice, "reply"));
  const saveButton = () =>
    button("Save fictional task state", () => {
      try {
        K.save(localStorage, W.id, grocery);
        announce("Saved task state on this browser. Messages and custom words were not saved.");
      } catch {
        announce("Unable to save practice on this browser.");
      }
    });
  if (grocery.paused) {
    p.append(
      saveButton(),
      button("Resume when ready", () => act({ type: "resume" }), "primary"),
      button("End practice", () => {
        home();
        focusTitle();
      })
    );
    return;
  }
  p.append(
    el("p", "Explore any area, choose a task, or communicate. Stocking is optional."),
    el("p", "Saving is optional. Only fictional task and location IDs are saved in this browser, never messages or custom words."),
    saveButton()
  );
  const map = el("div", undefined, "store-map");
  for (const o of W.objects) {
    const b = button(o.label, () => act({ type: "visit", id: o.id }));
    const item = { apples: "apple", cereal: "shelf", fiction: "book", history: "book", cups: "cup", cart: "basket" }[o.id];
    const art = item ? I.art(item) : toolIcon({ break: "calm", napkins: "note", desk: "talk" }[o.id] || "box");
    art.classList.add("area-art");
    b.prepend(art);
    b.append(el("small", o.zone));
    b.setAttribute("aria-pressed", String(grocery.location === o.id));
    map.append(b);
  }
  p.append(
    el("h3", W.id === "grocery" ? "Store areas" : "Workplace areas"),
    map,
    el("h3", "At " + W.objects.find(o => o.id === grocery.location).label)
  );
  const tasks = el("div", undefined, "actions");
  if (grocery.location === W.source)
    for (const i of W.items) {
      const b = button("Select " + i.label, () => act({ type: "pick", id: i.id }));
      b.disabled = !!grocery.held || grocery.placed.includes(i.id);
      tasks.append(b);
    }
  if (grocery.held) {
    tasks.append(
      button("Place selected item here", () => act({ type: "place" })),
      button("Return selected item", () => act({ type: "return" }))
    );
  }
  p.append(el("p", grocery.held ? "Selected: " + W.items.find(i => i.id === grocery.held).label : "No item selected."), tasks);
  const placed = el(
    "p",
    "On display: " + (grocery.placed.map(id => W.items.find(i => i.id === id).label).join(", ") || "Nothing yet."),
    "muted"
  );
  p.append(placed, el("h3", "People"));
  const people = el("div", undefined, "actions");
  for (const person of W.people) {
    const b = button(person.label, () => act({ type: "talk", id: person.id }));
    const portrait = characterPortrait(person.label.split(" ")[0]);
    b.prepend(portrait);
    b.setAttribute("aria-pressed", String(grocery.person === person.id));
    people.append(b);
  }
  p.append(people, el("h3", "Communicate with " + W.people.find(x => x.id === grocery.person).label));
  const message = el("p", tokens.join(" ") || "Your message is empty.", "message");
  message.setAttribute("aria-live", "polite");
  p.append(message);
  const board = el("div", undefined, "board");
  for (const word of [...words, "You misunderstood", "That's not what I meant", ...customWords]) {
    const b = button(word, () => {
      if (tokens.length < 24) {
        tokens = [...tokens, word];
        message.textContent = tokens.join(" ");
        sync();
      } else announce("Message board is full.");
    });
    b.dataset.scan = "true";
    board.append(b);
  }
  p.append(board);
  const label = el("label", "Type your own message");
  label.htmlFor = "grocery-message";
  const field = el("textarea");
  field.id = "grocery-message";
  field.maxLength = 300;
  field.value = typed;
  field.addEventListener("input", () => {
    typed = field.value;
    sync();
  });
  p.append(label, field);
  const full = () => [tokens.join(" "), typed.trim()].filter(Boolean).join(" ");
  const actions = el("div", undefined, "actions");
  const undo = button("Undo word", () => {
    tokens = tokens.slice(0, -1);
    message.textContent = tokens.join(" ") || "Your message is empty.";
    sync();
  });
  const clear = button("Clear message", () => {
    tokens = [];
    typed = "";
    field.value = "";
    message.textContent = "Your message is empty.";
    sync();
  });
  const send = button(
    "Communicate",
    () => {
      const value = full();
      if (!value || value.length > 600) return;
      tokens = [];
      typed = "";
      act({ type: "message", message: value });
    },
    "primary"
  );
  const speak = button("Speak message", () => globalThis.practiceAudio.readText(full()));
  function sync() {
    practiceUI.syncMessage(tokens, full(), { undo, send, speak });
  }
  for (const b of [undo, clear, send, speak]) b.dataset.scan = "true";
  actions.append(undo, clear, speak, send);
  p.append(actions);
  sync();
  const scan = el("div", undefined, "actions");
  scan.append(...manualScanControls(p));
  p.append(el("h3", "Manual board scanning"), el("p", "Use two controls to move and activate. No automatic timing."), scan);
  const customLabel = el("label", "Add a temporary practice word");
  customLabel.htmlFor = "custom-word";
  const custom = el("input");
  custom.id = "custom-word";
  custom.maxLength = 40;
  const add = button("Add word", () => {
    try {
      if ([...words, "You misunderstood", "That's not what I meant"].some(w => w.toLowerCase() === custom.value.trim().toLowerCase()))
        throw Error("Word already on board");
      customWords = W.addWord(customWords, custom.value);
      render();
      focusTitle();
      announce("Word added.");
    } catch (e) {
      announce(e.message);
    }
  });
  p.append(customLabel, custom, add);
  p.append(
    button("Take a break", () => act({ type: "pause" })),
    button("End practice", () => {
      home();
      focusTitle();
    })
  );
}
function renderActivity() {
  const d = A.get(activity.id),
    p = panel(d.title + (activity.paused ? " · Paused" : ""));
  function act(action) {
    activity = A.transition(activity, action);
    render();
    focusTitle();
    announce(activity.notice);
  }
  p.append(el("p", d.person), el("p", activity.notice, "reply"));
  if (activity.paused) {
    p.append(
      button("Resume when ready", () => act({ type: "resume" }), "primary"),
      button("End practice", () => {
        home();
        focusTitle();
      })
    );
    return;
  }
  p.append(el("p", d.task + ". All tasks are optional; you can observe or stop at any point."));
  const scene = el("div", undefined, "activity-scene");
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
  for (const [id, label] of [["all", "All words"], ...A.groups.map(g => [g.id, g.label]), ["custom", "My words"]]) {
    const b = button(label, () => {
      activityGroup = id;
      render();
      focusTitle();
    });
    b.setAttribute("aria-pressed", String(activityGroup === id));
    categories.append(b);
  }
  p.append(categories);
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
  for (const [word, symbol] of A.board(activityGroup, customWords)) {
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
  field.addEventListener("input", () => {
    typed = field.value;
    sync();
  });
  p.append(label, field);
  const full = () => [tokens.join(" "), typed.trim()].filter(Boolean).join(" ");
  const controls = el("div", undefined, "actions");
  const undo = button("Undo word", () => {
    tokens = tokens.slice(0, -1);
    msg.textContent = tokens.join(" ") || "Your message is empty.";
    sync();
  });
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
    () => {
      const value = full();
      if (!value || value.length > 600) return;
      tokens = [];
      typed = "";
      act({ type: "message", value });
    },
    "primary"
  );
  function sync() {
    practiceUI.syncMessage(tokens, full(), { undo, send, speak });
  }
  for (const b of [undo, clear, speak, send]) b.dataset.scan = "true";
  controls.append(undo, clear, speak, send);
  p.append(controls);
  sync();
  const scan = el("div", undefined, "actions");
  scan.append(...manualScanControls(p));
  p.append(el("h3", "Manual board scanning"), scan);
  const customLabel = el("label", "Add a temporary practice word");
  customLabel.htmlFor = "activity-custom";
  const custom = el("input");
  custom.id = "activity-custom";
  custom.maxLength = 40;
  p.append(
    customLabel,
    custom,
    button("Add word", () => {
      try {
        customWords = A.addCustom(customWords, custom.value);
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
    button("End practice", () => {
      home();
      focusTitle();
    })
  );
}
