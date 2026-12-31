/**
 * ui-steady-help.js — The finer choices for a switch, eye gaze, touch and keys, with a place to try a speed first, and the list of
 * keyboard shortcuts (roadmap items 861–870 and 875). The choices themselves are kept and used by scanner.js. Loads when opened.
 */
"use strict";
/**
 * One window with a page each for a switch, eye gaze, touch and keys. Every choice works at once and can be changed back here.
 * @param {string} [page] The page to begin on: "switch", "gaze", "touch" or "keys".
 */
function openSteadyHelp(page) {
  const S = practiceScanner,
    dialog = dayWorkspace.open("Switch, eye gaze, touch and keys", { tools: false }),
    body = el("div", undefined, "steady-page");
  dialog.classList.add("lessons", "steady-help");
  /** A checkbox for something that is on or off. */
  const check = (label, get, set) => {
    const row = el("label", label, "steady-check"),
      box = el("input");
    box.type = "checkbox";
    box.checked = get();
    box.onchange = () => set(box.checked);
    row.prepend(box);
    return row;
  };
  /** A checkbox for one of the finer choices in scanner.js. */
  const fine = (label, key) =>
    check(
      label,
      () => S.more()[key],
      on => S.setMore(key, on)
    );
  /** A row of choices for one thing. Only one is picked at a time. */
  const row = (title, options, get, set) => pickRow(title, options, () => [String(get())], set);
  /** The same under a heading, always in view. */
  const choose = (title, ...rest) => [el("h3", title), row(title, ...rest)];
  /** The same in a part to open, with a line that explains it, so the page starts with one question. */
  const fold = (title, note, ...rest) => {
    const box = el("details", undefined, "setting-fold");
    box.append(el("summary", title), note, row(title, ...rest));
    return box;
  };
  /** Changes the way of picking, and starts scanning (or stops it) at once. */
  const setMode = value => {
    S.mode.set(value);
    S.apply();
  };
  const pages = {
    /** One or two switches: what is scanned first, how long the first stop is, the way back, and the speed. */
    switch: () => [
      ...choose(
        "My switch",
        [
          ["off", "No switch", "✋"],
          ["auto", "One switch", "1️⃣"],
          ["step", "Two switches", "2️⃣"]
        ],
        S.mode.get,
        setMode
      ),
      el("p", "With one switch, the highlight moves by itself and you pick. With two, one moves it and the other picks.", "vs-note"),
      fold(
        "What comes first",
        el("p", "The rest always comes after it.", "vs-note"),
        [
          ["top", "The top of the page", "📄"],
          ["answers", "The answers", "💬"],
          ["tools", "The tools", "🧰"]
        ],
        S.first.get,
        value => {
          S.first.set(value);
          S.apply();
        }
      ),
      fold(
        "The first stop on a new screen or row",
        el("p", "This is for one switch. With two switches, nothing moves until you press.", "vs-note"),
        [
          ["1", "Like the others", "🚶"],
          ["2", "Twice as long", "🐢"],
          ["3", "Three times as long", "🛋️"]
        ],
        () => S.more().wait,
        value => S.setMore("wait", Number(value))
      ),
      speedTrial(S),
      fine("A way back at the end of each row, without picking anything", "back")
    ],
    /** Resting the eyes or the pointer: how long, a place to rest, and closing. */
    gaze: () => [
      check(
        "Rest the pointer on something to pick it",
        () => S.mode.get() === "dwell",
        on => setMode(on ? "dwell" : "off")
      ),
      ...choose(
        "How long to rest",
        [
          ["600", "Short", "🏃"],
          ["1000", "Medium", "🚶"],
          ["1500", "Long", "🐢"],
          ["2000", "Very long", "🛋️"]
        ],
        S.rest.get,
        S.rest.set
      ),
      fine("A place to rest my eyes above the answers. Nothing happens there", "rest"),
      fine("Look away before the next pick", "lift"),
      fine("Look twice before a window closes", "close"),
      fine("When I look near two things, show them bigger first", "bigger")
    ],
    /** Tapping: close neighbors are shown bigger first. */
    touch: () => [
      fine("When I tap near two things, show them bigger first", "bigger"),
      el("p", "Then you pick the one you meant. Go back leaves everything as it was.", "vs-note")
    ],
    /** The keyboard: held keys, and the list of shortcuts. */
    keys: () => [
      fine("One press gives one answer, even when I hold the key", "lift"),
      button("See the keyboard shortcuts", () => {
        dialog.close();
        openShortcuts();
      })
    ]
  };
  /** Shows one page. A speed that was being tried stops first. */
  const show = id => {
    S.practise(null);
    body.replaceChildren(...pages[id]());
  };
  const first = Object.hasOwn(pages, page || "") ? page : S.mode.get() === "dwell" ? "gaze" : "switch";
  dialog.addEventListener("close", () => S.practise(null), { once: true });
  dialog.append(
    pageChoices(
      "Ways to use PracticeWorld",
      [
        ["switch", "Switch"],
        ["gaze", "Eye gaze"],
        ["touch", "Touch"],
        ["keys", "Keys"]
      ],
      first,
      show
    ),
    body
  );
}

/**
 * Try a speed on six pictures before using it (865). While someone tries, only these pictures and Stop are scanned, so nothing real can
 * be picked. The old speed stays until they press Use this speed.
 */
function speedTrial(S) {
  const box = el("details", undefined, "setting-fold speed-trial"),
    sample = el("div", undefined, "speed-sample"),
    say = el("p", undefined, "vs-note"),
    names = { 800: "Fast", 1500: "Medium", 2500: "Slow", 4000: "Very slow" };
  let speed = S.speed.get();
  say.setAttribute("role", "status");
  sample.setAttribute("role", "group");
  sample.setAttribute("aria-label", "Pictures to practice with");
  /** What is used now, and what is being tried. */
  const tell = () =>
    speed === S.speed.get()
      ? "You use " + names[speed] + " now."
      : "You use " + names[S.speed.get()] + " now. You are trying " + names[speed] + ".";
  // Six pictures that only say their name. The last button ends the practice.
  for (const [name, pic] of [
    ["Sun", "☀️"],
    ["Moon", "🌙"],
    ["Star", "⭐"],
    ["Apple", "🍎"],
    ["Bus", "🚌"],
    ["Bird", "🐦"]
  ]) {
    const b = button("", () => (say.textContent = "You picked: " + name + "."), "speed-picture"),
      art = el("span", pic, "pick-pic");
    art.setAttribute("aria-hidden", "true");
    b.append(art, el("span", name));
    sample.append(b);
  }
  const stop = button("Stop", () => S.practise(null), "speed-stop");
  sample.append(stop);
  stop.hidden = true;
  const start = button("Try it on the pictures", () => {
    stop.hidden = false;
    say.textContent = "Press your switch, Space or Enter when the picture you want has the outline.";
    /** The practice is over: Stop goes away, and the person's own way of scanning goes on. */
    S.practise(sample, Number(speed), () => {
      stop.hidden = true;
      say.textContent = "The practice stopped. " + tell();
      if (box.isConnected) start.focus();
    });
  });
  const row = pickRow(
    "Speeds to try",
    [
      ["800", "Fast", "🏃"],
      ["1500", "Medium", "🚶"],
      ["2500", "Slow", "🐢"],
      ["4000", "Very slow", "🛋️"]
    ],
    () => [speed],
    value => {
      S.practise(null);
      speed = value;
      say.textContent = tell();
    }
  );
  const actions = el("div", undefined, "day-actions");
  actions.append(
    button(
      "Use this speed",
      () => {
        S.practise(null);
        S.speed.set(speed);
        S.apply();
        say.textContent = tell();
      },
      "vs-primary"
    ),
    button("Keep my old speed", () => {
      S.practise(null);
      speed = S.speed.get();
      // Show the old speed as the picked one again.
      for (const b of row.children) b.setAttribute("aria-pressed", String(b.dataset.value === speed));
      say.textContent = tell();
    })
  );
  say.textContent = tell();
  box.append(el("summary", "How fast the highlight moves"), row, say, start, sample, actions);
  // Closing this part ends the practice.
  box.addEventListener("toggle", () => box.open || S.practise(null));
  return box;
}

/** The shortcuts that work in the window someone was in (875), the others in a list to open, and the switch to turn them all off. */
function openShortcuts() {
  if (document.querySelector("dialog.shortcuts-list[open]")) return;
  const K = practiceShortcuts,
    here = shortcutKit.here(K.state()),
    where = K.title(),
    dialog = dayWorkspace.open("Keyboard shortcuts", { tools: false });
  dialog.classList.add("shortcuts-list");
  /** A row for each shortcut: its key and what it does. */
  const list = items => {
    const box = el("dl", undefined, "shortcut-keys");
    // The key as it looks on a keyboard, then the words.
    for (const item of items) {
      const row = el("div"),
        key = el("dt");
      key.append(el("kbd", item.key));
      row.append(key, el("dd", item.label));
      box.append(row);
    }
    return box;
  };
  const row = el("label", "Use keyboard shortcuts"),
    box = el("input"),
    others = shortcutKit.keys.filter(k => !here.includes(k));
  box.type = "checkbox";
  box.checked = K.on.get();
  /** Turning shortcuts on or off saves it and says so. */
  box.onchange = () => {
    K.on.set(box.checked);
    announce(box.checked ? "Shortcuts are on." : "Shortcuts are off.");
  };
  row.prepend(box);
  const rest = el("details", undefined, "setting-fold");
  rest.append(el("summary", "Shortcuts for other places"), list(others));
  dialog.append(
    el("p", "Press one key. Shortcuts wait while you are typing.", "vs-note"),
    el("h3", where ? "These work in " + where : "These work here"),
    list(here),
    ...(others.length ? [rest] : []),
    row
  );
}
