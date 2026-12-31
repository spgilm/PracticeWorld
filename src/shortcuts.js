/**
 * shortcuts.js — One-key shortcuts (roadmap item 92). Off with one switch, and never while someone is typing (WCAG 2.1.4).
 * The window that lists them is in ui-steady-help.js.
 */
const shortcutKit = (() => {
  "use strict";
  /**
   * key, what it does, and where it works: `always` also while a window is open, `trip` only in the window of a trip in pictures, and
   * the others on the pages only.
   */
  const keys = Object.freeze([
    Object.freeze({ key: "?", id: "help", label: "Show this list", always: true }),
    Object.freeze({ key: "h", id: "home", label: "Go Home" }),
    Object.freeze({ key: "d", id: "day", label: "Open My day" }),
    Object.freeze({ key: "t", id: "talk", label: "Open Talk" }),
    Object.freeze({ key: "c", id: "choices", label: "Go to the choices. Press again for the title", always: true }),
    Object.freeze({ key: "b", id: "between", label: "Go between my answer and the tools", trip: true }),
    Object.freeze({ key: "w", id: "where", label: "Say where this is: its row and its place", always: true }),
    Object.freeze({ key: "s", id: "stop", label: "Stop audio", always: true }),
    Object.freeze({ key: "/", id: "search", label: "Find something", always: true })
  ]);
  /** Whether a shortcut works here. `state`: {dialog: a window is open, trip: it is a trip in pictures}. */
  const works = (item, state) => (item.trip ? !!state.trip : item.always || !state.dialog);
  /** The shortcut for a key press, or null. `state`: {on, typing, dialog, trip}. */
  function match(event, state = {}) {
    if (state.on === false || state.typing || event.ctrlKey || event.metaKey || event.altKey || event.repeat || event.isComposing)
      return null;
    const hit = keys.find(k => k.key === String(event.key || "").toLowerCase());
    return hit && works(hit, state) ? hit.id : null;
  }
  /** The shortcuts that do something in this window (875). One with nothing to find leaves out Find. `state.search`: it has a search box. */
  const here = state => keys.filter(k => works(k, state) && (k.id !== "search" || !state.dialog || state.search));
  return { keys, match, here };
})();
if (typeof module === "object" && module.exports) module.exports = shortcutKit;

/** The shortcuts in the browser: what each key does. */
if (typeof window !== "undefined")
  globalThis.practiceShortcuts = (() => {
    const on = practiceSettings.flag("practiceworld.shortcuts.v1", true);
    const topDialog = () => [...document.querySelectorAll("dialog[open]")].pop() || null;
    /** The first box to search in that shows, in the window on top or on the page. */
    const searchBox = () =>
      [...(topDialog() || document.querySelector("main") || document).querySelectorAll('input[type="search"],[role="searchbox"]')].find(
        n => n.getClientRects().length
      );
    /** What the shortcuts need to know about the window on top. */
    const state = () => ({ dialog: !!topDialog(), trip: !!topDialog()?.matches(".hobby-play"), search: !!searchBox() });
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
      choices: toChoices,
      /** The trip window remembers both places itself (ui-hobby-play.js). */
      between: () => topDialog().dispatchEvent(new Event("go-between")),
      /** Says the row and the place of the button that has the focus. */
      where: () => announce(whereIs(document.activeElement) || "Go to a button first."),
      /** Stops all reading aloud and says so. */
      stop: () => {
        stopSpeech();
        announce("Audio stopped.");
      },
      /** Moves focus to the search box in the open window or the page, if there is one. */
      search: () => {
        const box = searchBox();
        if (box) box.focus();
        else if (topDialog()) announce("There is no search box in this window.");
        else openSearch();
      }
    };
    /**
     * Past everything that explains (872): to the first choice that can be picked, or to the first button when nothing is marked as a
     * choice. From a choice, back to the title.
     */
    function toChoices() {
      const root = topDialog() || document.getElementById("screen"),
        folded = root.querySelector(".hobby-keys");
      // The answers of a trip are in a part that may be closed.
      if (folded) folded.open = true;
      const title = root.querySelector("h2,h1,#screen-title") || document.getElementById("screen-title"),
        ready = [...root.querySelectorAll("button,summary,input,select,textarea,a[href]")].filter(
          n =>
            !n.disabled &&
            n.getClientRects().length &&
            !n.closest(scanKit.TOOLS + ",.audio-tools-header,.one-hand-foot,.undo-note,[aria-hidden=true]") &&
            (n.matches("summary") || !n.closest("details:not([open])"))
        ),
        choices = ready.filter(n => n.closest(scanKit.ANSWERS)),
        among = choices.length ? choices : ready;
      if (!title || !among.length || among.includes(document.activeElement)) {
        if (title) title.tabIndex = -1;
        title?.focus();
      } else among[0].focus();
    }
    /** "Bus. Row 2 of 3, place 1 of 4." for a control among its neighbors. Empty places on a talk board count, too. */
    function whereIs(node) {
      if (!node?.matches?.("button,a[href],input,select,summary")) return "";
      let all = [node];
      // Its neighbors are in the nearest part of the page that has more than this one control.
      for (let group = node.parentElement; group && all.length < 2; group = group.parentElement)
        all = [...group.querySelectorAll("button,a[href],input,select,summary,.talk-gap")].filter(n => n.getClientRects().length);
      const at = scanKit.place(
          all.map(n => {
            const r = n.getBoundingClientRect();
            return { top: r.top, left: r.left, height: r.height };
          }),
          all.indexOf(node)
        ),
        // On a talk board the small picture above the word isn't part of the name.
        name = (
          node.getAttribute("aria-label") ||
          node.querySelector("span:not([aria-hidden=true])")?.textContent ||
          node.textContent
        ).trim();
      return at && `${name}. Row ${at.row} of ${at.rows}, place ${at.column} of ${at.columns}.`;
    }
    /** A key press runs its shortcut, unless shortcuts are off, someone is typing, or a window allows only some. */
    document.addEventListener("keydown", event => {
      if (event.defaultPrevented) return;
      const id = shortcutKit.match(event, { on: on.get(), typing: typing(event.target), ...state() });
      if (!id) return;
      event.preventDefault();
      run[id]();
    });
    practiceSettings.register({
      id: "shortcuts",
      group: "Keyboard, switch and eye gaze",
      label: "Keyboard shortcuts",
      type: "action",
      run: () => openShortcuts()
    });
    return { on, state, whereIs, title: () => topDialog()?.getAttribute("aria-label") || "" };
  })();
