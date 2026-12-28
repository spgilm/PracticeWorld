/**
 * ui-utils.js — Pure helpers for scanning, message command availability and traversal-scoped visibility. Never retain a visibility snapshot after a render or style change.
 * See docs/ARCHITECTURE.md and docs/MODULE_REFERENCE.md for ownership.
 */
(() => {
  "use strict";

  /**
   * Return the next enabled control from an ordered snapshot.
   * @param {Array} controls - Current enabled controls in DOM order.
   * @param {object|null} previous - Previously selected control, possibly detached.
   * @returns {object|null} Next control, wrapping at the end; null for an empty board.
   */
  function nextControl(controls, previous) {
    return controls.length ? controls[(controls.indexOf(previous) + 1) % controls.length] : null;
  }

  /**
   * Synchronize command availability without changing the draft or rebuilding the board.
   * @param {Array<string>} tokens - Current word selections.
   * @param {string} message - Complete message, including optional typed text.
   * @param {object} controls - Native undo, send and speak controls.
   */
  function syncMessage(tokens, message, { undo, send, speak }) {
    undo.disabled = tokens.length === 0;
    send.disabled = !message || message.length > 600;
    speak.disabled = send.disabled;
  }

  /**
   * Create a visibility predicate for ONE synchronous traversal.
   * @param {function} parent - Returns an element's parent or null.
   * @param {function} allowed - Checks only the element itself, not its ancestors.
   * @returns {function} Memoized predicate. Discard it when the DOM or styles change.
   */
  function visibilitySnapshot(parent, allowed) {
    const cache = new WeakMap();
    /** Whether a node can be seen, remembering the answer for nodes already checked in this pass. */
    return function visible(node) {
      if (!node) return false;
      const pending = [];
      let current = node;
      // Walk up until a node whose answer is known, or the top.
      while (current && !cache.has(current)) {
        pending.push(current);
        current = parent(current);
      }
      let result = current ? cache.get(current) : true;
      // Work back down, so a node is hidden if anything above it is.
      while (pending.length) {
        const item = pending.pop();
        result = result && allowed(item);
        cache.set(item, result);
      }
      return result;
    };
  }

  const api = { nextControl, syncMessage, visibilitySnapshot };
  if (typeof module !== "undefined") module.exports = api;
  else globalThis.practiceUI = api;
})();

/**
 * Create an explicit authored narration button, independent of private draft speech.
 * @param {string} label Visible native control label.
 * @param {string|(()=>string)} value Authored line or getter; never a private draft.
 * @returns {HTMLButtonElement} Button marked for explicit audio routing.
 */
function authoredLineButton(label, value) {
  const control = button(label, () => practiceAudio.readAuthored(typeof value === "function" ? value() : value));
  control.dataset.explicitAudio = "true";
  control.dataset.authoredAudio = "true";
  return control;
}

/**
 * Restore an equivalent enabled control after a feature redraw.
 * @param {HTMLElement} root Current rendered screen.
 * @param {string} selector Fixed authored data-attribute selector.
 * @param {string} datasetKey Corresponding DOM dataset property.
 * @param {string|null|undefined} previous Action identity captured before redraw.
 * @param {function():void} fallback Focus the title if the action is no longer available.
 * @returns {void} Moves focus only; does not commit gameplay state.
 */
function restoreFeatureActionFocus(root, selector, datasetKey, previous, fallback) {
  const next = [...root.querySelectorAll(selector)].find(control => control.dataset[datasetKey] === previous && !control.disabled);
  if (next) next.focus();
  else fallback();
}

/** Native modal close control. Keep the spoken name independent of the glyph. */
function dialogExit(dialog, name) {
  const exit = document.createElement("button");
  exit.type = "button";
  exit.className = "dialog-exit";
  exit.setAttribute("aria-label", name);
  exit.textContent = "×";
  exit.addEventListener("click", () => dialog.close());
  return exit;
}

// Native backdrops target the dialog itself, as does its inside padding.
// Both ends of a gesture must be outside to avoid dismissing during a drag.
if (typeof document !== "undefined") {
  let backdrop = null;
  /** The dialog whose backdrop was pressed, or null when the press was inside a dialog or on something else. */
  function outside(event) {
    const node = event.target;
    if (node.tagName !== "DIALOG" || !node.open) return null;
    const box = node.getBoundingClientRect();
    return event.clientX < box.left || event.clientX >= box.right || event.clientY < box.top || event.clientY >= box.bottom ? node : null;
  }
  document.addEventListener(
    "pointerdown",
    /** Remembers which dialog's backdrop a press started on. */
    event => {
      backdrop = event.isPrimary && event.button === 0 ? outside(event) : null;
    },
    true
  );
  document.addEventListener(
    "pointercancel",
    /** A press that was cancelled doesn't close anything. */
    () => {
      backdrop = null;
    },
    true
  );
  document.addEventListener(
    "click",
    /** Closes the dialog when the press both started and ended on its backdrop. */
    event => {
      const start = backdrop;
      backdrop = null;
      if (start && start === outside(event)) start.close();
    },
    true
  );
}

/** Column and row headings for a table built with th and td, so a screen reader can say where a cell is. */
function tableScopes(table) {
  // A heading cell heads its row if the row has data, otherwise its column.
  for (const cell of table.querySelectorAll("th")) cell.scope = cell.parentElement.querySelector("td") ? "row" : "col";
  return table;
}
/**
 * Day buttons for a week table. On a phone the table shows only the chosen day (styles/08-access.css, .week-days).
 * @param {HTMLTableElement} table First column is the row name, then one column for each day.
 * @param {string[]} names Day names in column order.
 * @param {number} start The day to show first.
 * @param {function(number):void} keep Called with the chosen day, so a redraw can start there.
 * @returns {HTMLElement} The group of buttons, to put before the table.
 */
function weekDays(table, names, start, keep) {
  const bar = el("div", undefined, "week-days");
  bar.setAttribute("role", "group");
  bar.setAttribute("aria-label", "Day to show");
  /** Shows this day in the table and marks its button. */
  const pick = day => {
    table.dataset.day = day;
    [...bar.children].forEach((b, i) => b.setAttribute("aria-pressed", String(i === day)));
    keep(day);
  };
  /** A button for each day, with its short name. */
  names.forEach((name, i) => {
    const b = el("button", name.slice(0, 3));
    b.type = "button";
    b.setAttribute("aria-label", name);
    b.addEventListener("click", () => pick(i));
    bar.append(b);
  });
  pick(start);
  return bar;
}

/**
 * "Removed. Undo": a note with an Undo button after something is removed. It stays until it is used, closed or replaced,
 * so nobody has to hurry.
 * @param {string} text What was removed, as a sentence.
 * @param {() => void | false} restore Puts it back and redraws. Return false after reporting a failed save to keep Undo available.
 * @param {HTMLElement} [host] Keep the note with the current page when it lives inside a longer-lived dialog.
 */
function undoNote(text, restore, host) {
  (host || document).querySelector(".undo-note")?.remove();
  const box = el("div", undefined, "undo-note"),
    close = button("×", () => box.remove(), "undo-close");
  close.setAttribute("aria-label", "Close this note");
  box.append(
    el("p", text),
    button(
      "Undo",
      /** Puts it back and says so. */
      () => {
        if (restore() === false) return;
        box.remove();
        announce("It’s back.");
      },
      "undo-go"
    ),
    close
  );
  (host || [...document.querySelectorAll("dialog[open]")].pop() || document.getElementById("screen")).append(box);
  announce(text + " There is an Undo button at the bottom.");
}
/** Show one set of existing nodes at a time, retaining drafts and control state. */
function pageChoices(label, pages, initial, select) {
  const bar = el("div", undefined, "page-choices");
  bar.setAttribute("role", "group");
  bar.setAttribute("aria-label", label);
  // styles/10-tabs-and-rows.css picks how many go in a row from this.
  bar.dataset.count = pages.length;
  /** Shows this page and marks its button. */
  function show(key) {
    // Only this page's button is pressed.
    for (const item of bar.children) item.setAttribute("aria-pressed", String(item.dataset.page === key));
    select(key);
  }
  for (const [key, title] of pages) {
    // Plain text keeps every page label centered without decorative action icons.
    const item = el("button", title);
    item.type = "button";
    item.addEventListener("click", () => show(key));
    item.dataset.page = key;
    bar.append(item);
  }
  // Arrow keys move focus only. All buttons retain native Tab, Enter and Space.
  bar.addEventListener("keydown", event => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const items = [...bar.children];
    const index = items.indexOf(event.target);
    if (index < 0) return;
    const targets = {
      Home: 0,
      End: items.length - 1,
      ArrowLeft: (index + items.length - 1) % items.length,
      ArrowRight: (index + 1) % items.length
    };
    if (!Object.hasOwn(targets, event.key)) return;
    event.preventDefault();
    items[targets[event.key]].focus();
  });
  show(initial);
  return bar;
}

/** A picture beside its words on wide screens, one above the other on phones.
 * Fills the page with the heading, if there is one, and the two sides. Returns the sides.
 * With nothing beside the words, they stay in the middle and the window keeps its size. */
function storySpread(page, heading) {
  const spread = el("div", undefined, "story-spread"),
    scene = el("div", undefined, "story-scene"),
    words = el("div", undefined, "story-words");
  spread.append(scene, words);
  page.replaceChildren(...(heading ? [heading] : []), spread);
  return { scene, words };
}
/**
 * Whether the last press came from a keyboard, a switch or eye gaze instead of a finger or a mouse. Those are the people who need
 * arrow buttons where others touch the picture (ui-paint.js, ui-hobby-play.js).
 */
const pressedBy = (() => {
  let buttons = false;
  if (typeof addEventListener === "function") {
    addEventListener("pointerdown", () => (buttons = false), true);
    // Switches and eye gaze press with click(), which has no finger or mouse behind it: its count of taps is 0.
    addEventListener("click", e => (buttons = e.detail === 0), true);
  }
  return { buttons: () => buttons };
})();
/** A game's picture and what you can do there: side by side on a laptop, one above the other on a phone. A side can be a list of parts. */
function playSpread(...sides) {
  const spread = el("div", undefined, "play-spread");
  // Each side: a single thing as it is, or a list wrapped in its own box.
  for (const side of sides) {
    if (!Array.isArray(side)) {
      spread.append(side);
      continue;
    }
    const part = el("div", undefined, "play-side");
    part.append(...side.filter(Boolean));
    spread.append(part);
  }
  return spread;
}
/** Native close usually restores focus synchronously. Its later close event
 * must respect a user who has already focused another control. */
function restoreDialogFocus(dialog, trigger) {
  if (!dialog.open && (document.activeElement === document.body || dialog.contains(document.activeElement))) {
    trigger.focus();
  }
}

/** Open a curated follow-up only when chosen; the original practice stays in place. */
function scenarioFollowupButton(id, previous, staff = false, place) {
  const label = "Explore what happens next";
  const control = button(staff ? staffT(label) : label, () => openScenarioFollowup(id, control, previous, staff, place));
  return control;
}
