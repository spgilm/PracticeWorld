/**
 * scanner.js — Switch scanning and dwell (roadmap item 91), for people who use one or two switches, a head mouse or eye gaze.
 * One switch: the highlight moves by itself and Space or Enter picks. Two switches: Space moves, Enter picks.
 * Rows first: a grid is scanned row by row, then inside the row. Dwell: resting the pointer on a control picks it.
 */
const scanKit = (() => {
  "use strict";
  const LOOPS = 3; // passes without a pick before the highlight rests
  /** Groups boxes that sit side by side into rows, top to bottom, left to right. Boxes: [{top,left,height}]. Returns index lists. */
  function rows(boxes) {
    const order = boxes.map((b, i) => ({ ...b, i })).sort((a, b) => a.top - b.top || a.left - b.left),
      out = [];
    // Go through the controls from top to bottom, left to right. A control whose middle is inside the current row joins it; otherwise it starts a new row.
    for (const b of order) {
      const row = out.at(-1),
        middle = b.top + b.height / 2;
      if (row && middle < row.bottom && middle > row.top) row.items.push(b);
      else out.push({ top: b.top, bottom: b.top + b.height, items: [b] });
    }
    return out.map(r => r.items.sort((a, b) => a.left - b.left).map(b => b.i));
  }
  const start = () => ({ level: "rows", row: -1, item: -1, loops: 0, resting: false });
  /** Moves the highlight one step. `groups` is the list of rows. */
  function next(state, groups) {
    if (!groups.length) return { ...start(), resting: true };
    if (state.level === "items") {
      const row = groups[state.row] || [];
      const item = state.item + 1;
      if (item < row.length) return { ...state, item };
      // Twice through a row without a pick goes back to rows.
      return state.loops >= 1 ? { ...start(), row: state.row } : { ...state, item: 0, loops: state.loops + 1 };
    }
    // A step from rest wakes the scan at the top.
    if (state.resting) return { ...start(), row: 0 };
    const row = state.row + 1;
    if (row < groups.length) return { ...state, row };
    const loops = state.loops + 1;
    return loops >= LOOPS ? { ...start(), resting: true } : { ...state, row: 0, loops };
  }
  /** A press. Returns the new state and the index to activate, or null. */
  function pick(state, groups) {
    if (state.resting || state.row < 0) return { state: next(start(), groups), index: null };
    const row = groups[state.row] || [];
    if (state.level === "items") return { state: start(), index: row[state.item] ?? null };
    if (row.length === 1) return { state: start(), index: row[0] };
    return { state: { level: "items", row: state.row, item: 0, loops: 0, resting: false }, index: null };
  }
  /** The indexes to highlight now. */
  const shown = (state, groups) =>
    state.resting || state.row < 0
      ? []
      : state.level === "items"
        ? [groups[state.row]?.[state.item]].filter(i => i !== undefined)
        : groups[state.row] || [];
  /** Rows with an answer in them first, then the rest. Both parts keep their order (item 294). */
  const answersFirst = (groups, isAnswer) => [...groups.filter(g => g.some(isAnswer)), ...groups.filter(g => !g.some(isAnswer))];
  /** How full the dwell ring is, 0 to 1. */
  const dwell = (started, now, time) => Math.max(0, Math.min(1, (now - started) / time));
  return { LOOPS, rows, start, next, pick, shown, answersFirst, dwell };
})();
if (typeof module === "object" && module.exports) module.exports = scanKit;

/** The scanner in the browser: the switch, dwell and timing settings, and the highlight that moves over the controls. */
if (typeof window !== "undefined")
  globalThis.practiceScanner = (() => {
    "use strict";
    const GROUP = "Keyboard, switch and eye gaze";
    const mode = practiceSettings.choice("practiceworld.scan-mode.v1", "off", ["off", "auto", "step", "dwell"]);
    const speed = practiceSettings.choice("practiceworld.scan-speed.v1", "1500", ["800", "1500", "2500", "4000"]);
    const byRow = practiceSettings.flag("practiceworld.scan-rows.v1", true);
    const first = practiceSettings.choice("practiceworld.scan-first.v1", "top", ["top", "answers"]);
    const ANSWERS =
      ".lesson-choices,.goal-grid,.sort-items,.sort-bins,.kit-choices,.word-choices,.odd-choices,.talk-grid,.world-quick,.main-street-grid";
    const rest = practiceSettings.choice("practiceworld.dwell-time.v1", "1000", ["600", "1000", "1500", "2000"]);
    const CONTROLS = "button,a[href],input,select,textarea,summary";
    let state = scanKit.start(),
      items = [],
      groups = [],
      timer = null,
      target = null,
      ring = null,
      startedAt = 0,
      frame = 0;
    const scope = () => [...document.querySelectorAll("dialog[open]")].pop() || document.body;
    const TEXT =
      "textarea,input:not([type=checkbox]):not([type=radio]):not([type=button]):not([type=range]):not([type=color]):not([type=file])";
    const DATES = "input[type=date],input[type=time],input[type=datetime-local],input[type=month]";
    // A word board keeps one button in the Tab order and the rest at tabindex -1, so tabindex is not checked here.
    const usable = n =>
      !n.disabled &&
      n.getClientRects().length > 0 &&
      !n.closest("[hidden],[aria-hidden=true],[inert]") &&
      getComputedStyle(n).visibility !== "hidden" &&
      !(n.closest("details:not([open])") && !n.matches("summary"));
    /** Finds what can be reached now, row by row. */
    function gather() {
      // A text box opens the switch keyboard (ui-switch-keyboard.js). Boxes that can't be typed in, and dates, are passed over.
      const found = [...scope().querySelectorAll(CONTROLS)].filter(
        n => usable(n) && (!n.matches(TEXT) || (!n.readOnly && !n.matches(DATES)))
      );
      if (found.length === items.length && found.every((n, i) => n === items[i])) return;
      // The list changed (a new screen or dialog): begin again at the top. Rows are measured once, so scrolling can't reorder them.
      items = found;
      state = scanKit.start();
      /** Where each control is on screen, measured once when the list changes. */
      const boxes = items.map(n => {
        const r = n.getBoundingClientRect();
        return { top: r.top, left: r.left, height: r.height };
      });
      groups = byRow.get() ? scanKit.rows(boxes) : items.map((_, i) => [i]);
      if (first.get() === "answers") groups = scanKit.answersFirst(groups, i => Boolean(items[i].closest(ANSWERS)));
    }
    /** Puts the highlight on the row or the button that is next. */
    function paint() {
      document.querySelectorAll(".scan-row,.scan-now").forEach(n => n.classList.remove("scan-row", "scan-now"));
      const now = scanKit
        .shown(state, groups)
        .map(i => items[i])
        .filter(Boolean);
      // Mark the highlighted controls: a whole row gets the row outline, a single control the stronger one.
      for (const n of now) n.classList.add(now.length > 1 ? "scan-row" : "scan-now");
      now[0]?.scrollIntoView({ block: "nearest", inline: "nearest" });
      const label = n => n.getAttribute("aria-label") || (n.labels?.[0] || n).textContent || n.placeholder || "";
      if (now.length)
        globalThis.practiceAudio?.readStatus(now.length > 1 ? "Row: " + now.slice(0, 3).map(label).join(", ") : label(now[0]));
    }
    /** Moves the highlight one step: to the next row, or the next control inside the chosen row. */
    function step() {
      gather();
      state = scanKit.next(state, groups);
      paint();
    }
    /** Uses a control. A drop-down goes to its next choice, because its own list can't be scanned. */
    function activate(node) {
      if (node.matches("select")) {
        node.selectedIndex = (node.selectedIndex + 1) % node.options.length;
        // Tell the page the drop-down changed, as if someone had picked from it.
        for (const t of ["input", "change"]) node.dispatchEvent(new Event(t, { bubbles: true }));
      } else if (node.matches(TEXT)) {
        if (["auto", "step"].includes(mode.get())) openSwitchKeyboard(node);
        else node.focus();
      } else node.click();
    }
    /** The switch was pressed: go into the row, or use the button. */
    function press() {
      gather();
      const got = scanKit.pick(state, groups);
      state = got.state;
      const node = got.index === null ? null : items[got.index];
      if (node) activate(node);
      gather();
      paint();
      clock();
    }
    /** Starts or stops the timer that moves the highlight by itself. */
    function clock() {
      clearInterval(timer);
      /** With automatic scanning, move the highlight every so often, except while scanning rests after three passes. */
      timer =
        mode.get() === "auto"
          ? setInterval(() => {
              if (!state.resting) step();
            }, Number(speed.get()))
          : null;
    }
    // Typing counts only in a box someone tapped or tabbed to. A box that a dialog focused by itself must not swallow the switch.
    let tapped = null;
    document.addEventListener(
      "pointerdown",
      /** Remember which box someone tapped, so typing there isn't taken as a switch press. */
      event => {
        tapped = event.target;
      },
      true
    );
    document.addEventListener(
      "keydown",
      /** After Tab, remember the box focus moved to, for the same reason. */
      event => {
        if (event.key === "Tab")
          /** Wait until focus has moved, then remember where it went. */
          setTimeout(() => {
            tapped = document.activeElement;
          });
      },
      true
    );
    const typing = n => n instanceof Element && n === tapped && n.matches(TEXT);
    document.addEventListener(
      "keydown",
      /** With scanning on, Space and Enter are the switches: in step mode Space moves and Enter picks; in automatic mode either picks. Typing in a box is left alone. */
      event => {
        const m = mode.get();
        if (
          (m !== "auto" && m !== "step") ||
          (event.key !== " " && event.key !== "Enter") ||
          event.ctrlKey ||
          event.metaKey ||
          event.altKey ||
          typing(event.target)
        )
          return;
        event.preventDefault();
        event.stopImmediatePropagation();
        if (event.repeat) return;
        if (m === "step" && event.key === " ") step();
        else press();
      },
      true
    );
    // Buttons act on keyup of Space, so stop that too while scanning.
    document.addEventListener(
      "keyup",
      event => {
        if (event.key === " " && ["auto", "step"].includes(mode.get()) && !typing(event.target)) {
          event.preventDefault();
          event.stopImmediatePropagation();
        }
      },
      true
    );

    /** The pointer left: take the ring away. */
    function endDwell() {
      cancelAnimationFrame(frame);
      ring?.remove();
      ring = null;
      target = null;
    }
    /** Fills the ring while the pointer rests on a button, then presses it. */
    function fill() {
      if (!target || !target.isConnected) {
        endDwell();
        return;
      }
      const part = scanKit.dwell(startedAt, performance.now(), Number(rest.get()));
      const calm = matchMedia("(prefers-reduced-motion: reduce)").matches || document.body.classList.contains("reduce-motion");
      // The ring fills. With reduced motion a number counts down instead.
      ring.style.setProperty("--fill", calm ? "1" : String(part));
      ring.textContent = calm ? String(Math.ceil(((1 - part) * Number(rest.get())) / 1000)) : "";
      if (part < 1) {
        frame = requestAnimationFrame(fill);
        return;
      }
      const node = target;
      ring?.remove();
      ring = null;
      cancelAnimationFrame(frame);
      activate(node); // stays the target, so the pointer has to leave before it can pick again
    }
    /** Dwell: resting the pointer on a control starts a ring that fills; when it is full, the control is used. */
    document.addEventListener("pointerover", event => {
      if (mode.get() !== "dwell" || event.pointerType === "touch" || !(event.target instanceof Element)) return;
      const node = event.target.closest(CONTROLS + ",label");
      if (node === target) return;
      endDwell();
      if (!node || (!node.matches("label") && !usable(node))) return;
      target = node;
      startedAt = performance.now();
      ring = el("div", undefined, "dwell-ring");
      ring.setAttribute("aria-hidden", "true");
      const box = node.getBoundingClientRect();
      ring.style.left = box.left + box.width / 2 + "px";
      ring.style.top = box.top + box.height / 2 + "px";
      (scope() === document.body ? document.body : scope()).append(ring);
      fill();
    });
    document.documentElement.addEventListener("pointerleave", endDwell);
    /** After the window changes size, measure the controls again next time. */
    addEventListener("resize", () => {
      items = [];
    });
    /** Starts scanning again with the settings as they are now. */
    function apply() {
      const m = mode.get();
      state = scanKit.start();
      items = [];
      endDwell();
      document.body.classList.toggle("dwell-on", m === "dwell");
      document.querySelectorAll(".scan-row,.scan-now").forEach(n => n.classList.remove("scan-row", "scan-now"));
      clock();
      if (m === "auto") step();
    }
    practiceSettings.register({
      id: "scan-mode",
      group: GROUP,
      label: "Switch and pointer help",
      type: "select",
      options: [
        ["off", "Off"],
        ["auto", "One switch: the highlight moves, Space or Enter picks"],
        ["step", "Two switches: Space moves, Enter picks"],
        ["dwell", "Dwell: rest the pointer to pick"]
      ],
      get: mode.get,
      /** Changing the scanning mode starts scanning again with it. */
      set: v => {
        mode.set(v);
        apply();
      }
    });
    practiceSettings.register({
      id: "scan-speed",
      group: GROUP,
      label: "One-switch speed",
      type: "select",
      options: [
        ["800", "Fast"],
        ["1500", "Medium"],
        ["2500", "Slow"],
        ["4000", "Very slow"]
      ],
      get: speed.get,
      /** Changing the speed restarts the timer with it. */
      set: v => {
        speed.set(v);
        clock();
      }
    });
    practiceSettings.register({
      id: "scan-first",
      group: GROUP,
      label: "What to scan first",
      type: "select",
      options: [
        ["top", "From the top of the page"],
        ["answers", "The answers, then the rest"]
      ],
      get: first.get,
      /** Changing what is scanned first starts again from the top. */
      set: v => {
        first.set(v);
        apply();
      }
    });
    practiceSettings.register({
      id: "scan-rows",
      group: GROUP,
      label: "Scan rows first, then inside the row",
      type: "toggle",
      get: byRow.get,
      /** Turning rows on or off starts again from the top. */
      set: v => {
        byRow.set(v);
        apply();
      }
    });
    practiceSettings.register({
      id: "dwell-time",
      group: GROUP,
      label: "Dwell time",
      type: "select",
      options: [
        ["600", "Short"],
        ["1000", "Medium"],
        ["1500", "Long"],
        ["2000", "Very long"]
      ],
      get: rest.get,
      set: rest.set
    });
    if (mode.get() !== "off") addEventListener("load", apply, { once: true });
    return { mode, apply, step, press, state: () => state };
  })();
