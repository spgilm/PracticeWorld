/** shortcuts.js — One-key shortcuts (roadmap item 92). Off with one switch, and never while someone is typing (WCAG 2.1.4). */
const shortcutKit = (() => {
  "use strict";
  /** key, what it does, and whether it also works while a dialog is open. */
  const keys = Object.freeze([
    Object.freeze({ key: "?", id: "help", label: "Show this list", always: true }),
    Object.freeze({ key: "h", id: "home", label: "Go Home" }),
    Object.freeze({ key: "d", id: "day", label: "Open My day" }),
    Object.freeze({ key: "t", id: "talk", label: "Open Talk" }),
    Object.freeze({ key: "s", id: "stop", label: "Stop audio", always: true }),
    Object.freeze({ key: "/", id: "search", label: "Find something", always: true })
  ]);
  /** The shortcut for a key press, or null. `state`: {on, typing, dialog}. */
  function match(event, state = {}) {
    if (state.on === false || state.typing || event.ctrlKey || event.metaKey || event.altKey || event.repeat || event.isComposing)
      return null;
    const hit = keys.find(k => k.key === String(event.key || "").toLowerCase());
    return hit && (hit.always || !state.dialog) ? hit.id : null;
  }
  return { keys, match };
})();
if (typeof module === "object" && module.exports) module.exports = shortcutKit;

if (typeof window !== "undefined") {
  const on = practiceSettings.flag("practiceworld.shortcuts.v1", true);
  const topDialog = () => [...document.querySelectorAll("dialog[open]")].pop() || null;
  /** Whether someone is typing in a box, so single-key shortcuts must wait. */
  const typing = node =>
    node instanceof Element &&
    (node.isContentEditable ||
      node.matches("textarea,select,input:not([type=checkbox]):not([type=radio]):not([type=button]):not([type=range])"));
  const run = {
    help: () => openShortcuts(),
    home: () => document.getElementById("home")?.click(),
    day: () => dayWorkspace.openMyDay(),
    talk: () => document.getElementById("shared-aac-toggle")?.click(),
    /** Stops all reading aloud and says so. */
    stop: () => {
      stopSpeech();
      announce("Audio stopped.");
    },
    /** Moves focus to the search box in the open window or the page, if there is one. */
    search: () => {
      const box = [
        ...(topDialog() || document.querySelector("main") || document).querySelectorAll('input[type="search"],[role="searchbox"]')
      ].find(n => n.getClientRects().length);
      if (box) box.focus();
      else if (topDialog()) announce("There is no search box in this window.");
      else openSearch();
    }
  };
  /** The list of shortcuts, with the switch to turn them off. */
  function openShortcuts() {
    if (document.querySelector("dialog.shortcuts-list[open]")) return;
    const dialog = dayWorkspace.open("Keyboard shortcuts", { tools: false });
    dialog.classList.add("shortcuts-list");
    const list = el("dl", undefined, "shortcut-keys");
    // A row in the list for each shortcut: its key and what it does.
    for (const item of shortcutKit.keys) {
      const row = el("div"),
        key = el("dt");
      key.append(el("kbd", item.key));
      row.append(key, el("dd", item.label));
      list.append(row);
    }
    const row = el("label", "Use keyboard shortcuts"),
      box = el("input");
    box.type = "checkbox";
    box.checked = on.get();
    /** Turning shortcuts on or off saves it and says so. */
    box.onchange = () => {
      on.set(box.checked);
      announce(box.checked ? "Shortcuts are on." : "Shortcuts are off.");
    };
    row.prepend(box);
    dialog.append(el("p", "Press one key. Shortcuts wait while you are typing.", "vs-note"), list, row);
  }
  globalThis.openShortcuts = openShortcuts;
  /** A key press runs its shortcut, unless shortcuts are off, someone is typing, or a window allows only some. */
  document.addEventListener("keydown", event => {
    if (event.defaultPrevented) return;
    const id = shortcutKit.match(event, { on: on.get(), typing: typing(event.target), dialog: !!topDialog() });
    if (!id) return;
    event.preventDefault();
    run[id]();
  });
  practiceSettings.register({
    id: "shortcuts",
    group: "Keyboard, switch and eye gaze",
    label: "Keyboard shortcuts",
    type: "action",
    run: openShortcuts
  });
}
