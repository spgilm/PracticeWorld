/**
 * scanner.js — Switch scanning and dwell (roadmap item 91), for people who use one or two switches, a head mouse or eye gaze.
 * One switch: the highlight moves by itself and Space or Enter picks. Two switches: Space moves, Enter picks.
 * Rows first: a grid is scanned row by row, then inside the row. Dwell: resting the pointer on a control picks it.
 * The finer choices (a longer first stop, a way back out of a row, a place to rest the eyes) are kept here, because someone who needs
 * them needs them from the first screen on. The window where they are chosen is ui-steady-help.js.
 */
const scanKit = (() => {
  "use strict";
  const LOOPS = 3; // passes without a pick before the highlight rests
  const GRACE = 300; // how long the pointer can slip off a control before its rest starts over, in milliseconds
  /** Where the answers are, and where the tools are. "What to scan first" and the keyboard shortcuts both use these. */
  const ANSWERS =
    ".lesson-choices,.hobby-keys .hobby-buttons,.goal-grid,.sort-items,.sort-bins,.kit-choices,.word-choices,.odd-choices,.talk-grid,.world-quick,.main-street-grid";
  const TOOLS = ".trip-row,.window-tools,.screen-tools";
  /** The finer choices, as they are until someone changes them. */
  const usual = Object.freeze({ wait: 1, back: true, rest: true, lift: true, close: false, bigger: false });
  /** Saved choices made safe: only known ones, of the right kind. The first stop can be 1, 2 or 3 times as long. */
  const clean = saved =>
    Object.fromEntries(
      Object.entries(usual).map(([k, v]) => [
        k,
        k === "wait" ? ([1, 2, 3].includes(saved?.wait) ? saved.wait : v) : typeof saved?.[k] === "boolean" ? saved[k] : v
      ])
    );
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
  /**
   * Moves the highlight one step. `groups` is the list of rows. With `back`, an opened row has one more stop after its last control:
   * the way back to the rows. `again` is the row to begin at after a rest.
   */
  function next(state, groups, { back = false, again = 0 } = {}) {
    if (!groups.length) return { ...start(), resting: true };
    if (state.level === "items") {
      const row = groups[state.row] || [];
      const item = state.item + 1;
      if (item < row.length + (back ? 1 : 0)) return { ...state, item };
      // Twice through a row without a pick goes back to rows.
      return state.loops >= 1 ? { ...start(), row: state.row } : { ...state, item: 0, loops: state.loops + 1 };
    }
    // A step from rest wakes the scan where someone was last, or at the top.
    if (state.resting) return { ...start(), row: groups[again] ? again : 0 };
    const row = state.row + 1;
    if (row < groups.length) return { ...state, row };
    const loops = state.loops + 1;
    return loops >= LOOPS ? { ...start(), resting: true } : { ...state, row: 0, loops };
  }
  /** Whether the highlight is on the way back out of a row. */
  const leaving = (state, groups) => state.level === "items" && state.item >= (groups[state.row] || []).length;
  /** A press. Returns the new state and the index to activate, or null. */
  function pick(state, groups, { again = 0 } = {}) {
    if (state.resting) return { state: next(state, groups, { again }), index: null };
    if (state.row < 0) return { state: next(start(), groups), index: null };
    const row = groups[state.row] || [];
    // The way back picks nothing. The same row is highlighted again, and the scan goes on from there.
    if (leaving(state, groups)) return { state: { ...start(), row: state.row }, index: null };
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
  /** How long the highlight stays. A first stop (a new screen, or a row just opened) can be `times` as long. */
  const stay = (state, speed, times = 1, fresh = false) =>
    speed * ((state.level === "items" ? state.item === 0 && !state.loops : fresh && state.row >= 0) ? times : 1);
  /** Where control `at` is in its grid, counted from 1, for someone who asks. Boxes as in `rows`. */
  function place(boxes, at) {
    const lines = rows(boxes),
      row = lines.findIndex(line => line.includes(at));
    return row < 0 ? null : { row: row + 1, rows: lines.length, column: lines[row].indexOf(at) + 1, columns: lines[row].length };
  }
  /** Rows with an answer in them first, then the rest. Both parts keep their order (item 294). The tools can go first the same way. */
  const answersFirst = (groups, isAnswer) => [...groups.filter(g => g.some(isAnswer)), ...groups.filter(g => !g.some(isAnswer))];
  /** How full the dwell ring is, 0 to 1. */
  const dwell = (started, now, time) => Math.max(0, Math.min(1, (now - started) / time));
  /** Nothing is being looked at. */
  const away = Object.freeze({ on: null, since: 0, left: 0, done: false });
  /**
   * What a resting pointer is up to, each time it comes onto something. `over` is the control under it, or null between controls.
   * Slipping off the edge and back goes on where it was, without the time away. Another control always starts from the beginning.
   * `still` means the pointer hasn't moved since the last pick: whatever is there now counts as done until the pointer leaves it.
   * @param {{on:*, since:number, left:number, done:boolean}} was What it was up to.
   */
  function look(was, over, now, still = false) {
    if (was.left && now - was.left > GRACE) was = away;
    if (over === was.on) return was.left ? { ...was, since: was.since + now - was.left, left: 0 } : was;
    if (!over) return was.left ? was : { ...was, left: now };
    return { on: over, since: now, left: 0, done: still };
  }
  return {
    LOOPS,
    GRACE,
    ANSWERS,
    TOOLS,
    usual,
    clean,
    rows,
    start,
    next,
    leaving,
    pick,
    shown,
    stay,
    place,
    answersFirst,
    dwell,
    away,
    look
  };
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
    const first = practiceSettings.choice("practiceworld.scan-first.v1", "top", ["top", "answers", "tools"]);
    const MORE = "practiceworld.scan-more.v1";
    let more = { ...scanKit.usual };
    try {
      more = scanKit.clean(JSON.parse(localStorage.getItem(MORE)));
    } catch {
      /* the usual choices */
    }
    const rest = practiceSettings.choice("practiceworld.dwell-time.v1", "1000", ["600", "1000", "1500", "2000"]);
    const CONTROLS = "button,a[href],input,select,textarea,summary";
    let state = scanKit.start(),
      items = [],
      groups = [],
      timer = null,
      fresh = true, // nothing on this screen was highlighted yet
      path = [], // the control used last and everything around it, from the inside out
      trial = null, // someone is trying a speed: only the controls in `trial.box` are scanned
      gaze = scanKit.away,
      pointer = { x: 0, y: 0 }, // where the pointer is
      picked = null, // where it was at the last pick, until it moves away
      asked = null, // the close button that was looked at once
      ring = null,
      frame = 0;
    const scope = () => trial?.box || [...document.querySelectorAll("dialog[open]")].pop() || document.body;
    /** How the switch works now. Trying a speed always moves by itself. */
    const how = () => (trial ? "auto" : mode.get());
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
      fresh = true;
      /** Where each control is on screen, measured once when the list changes. */
      const boxes = items.map(n => {
        const r = n.getBoundingClientRect();
        return { top: r.top, left: r.left, height: r.height };
      });
      groups = byRow.get() ? scanKit.rows(boxes) : items.map((_, i) => [i]);
      const ahead = { answers: scanKit.ANSWERS, tools: scanKit.TOOLS }[first.get()];
      if (ahead) groups = scanKit.answersFirst(groups, i => Boolean(items[i].closest(ahead)));
    }
    /** Remembers which row was used last, by its first control and everything around it. */
    function remember() {
      path = [];
      for (let n = items[groups[state.row]?.[0]]; n && n !== document.body; n = n.parentElement) path.push(n);
    }
    /** Where to go on after a rest: the row used last. If it is gone, the first row in the nearest part around it that is still there. */
    function again() {
      // From the inside out. A part that left the page has none of the controls in it.
      for (const part of path) {
        const at = groups.findIndex(row => row.some(i => part.contains(items[i])));
        if (at >= 0) return at;
      }
      return 0;
    }
    /** Puts the highlight on the row or the button that is next. */
    function paint() {
      document.querySelectorAll(".scan-row,.scan-now").forEach(n => n.classList.remove("scan-row", "scan-now"));
      const now = scanKit
        .shown(state, groups)
        .map(i => items[i])
        .filter(Boolean);
      // The way back out of a row is a stop of its own, shown at the bottom. It isn't a button of the page.
      const leaving = scanKit.leaving(state, groups);
      document.querySelector(".scan-back")?.remove();
      if (leaving) {
        const back = el("div", "Back to the rows", "scan-back scan-now");
        back.setAttribute("aria-hidden", "true");
        scope().append(back);
        globalThis.practiceAudio?.readStatus("Back to the rows");
      }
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
      state = scanKit.next(state, groups, { back: more.back, again: again() });
      paint();
      if (state.resting && trial) practise(null);
    }
    /** Uses a control. A drop-down goes to its next choice, because its own list can't be scanned. */
    function activate(node) {
      if (node.matches("select")) {
        node.selectedIndex = (node.selectedIndex + 1) % node.options.length;
        // Tell the page the drop-down changed, as if someone had picked from it.
        for (const t of ["input", "change"]) node.dispatchEvent(new Event(t, { bubbles: true }));
      } else if (node.matches(TEXT)) {
        if (["auto", "step"].includes(how())) openSwitchKeyboard(node);
        else node.focus();
      } else node.click();
    }
    /** The switch was pressed: go into the row, or use the button. */
    function press() {
      gather();
      const got = scanKit.pick(state, groups, { again: again() });
      if (!state.resting && state.row >= 0) remember();
      state = got.state;
      const node = got.index === null ? null : items[got.index];
      if (node) activate(node);
      gather();
      paint();
      clock();
    }
    /** Starts or stops the timer that moves the highlight by itself. Each stop has its own length. */
    function clock() {
      clearTimeout(timer);
      if (how() !== "auto") return;
      const stay = scanKit.stay(state, Number(trial?.speed || speed.get()), more.wait, fresh);
      if (state.row >= 0) fresh = false;
      /** Moves the highlight on, except while scanning rests after three passes. */
      timer = setTimeout(() => {
        if (!state.resting) step();
        clock();
      }, stay);
    }
    /**
     * Tries a speed on the controls in `box`, and on nothing else. It ends when the highlight rests, when `practise(null)` is called
     * or when the box is gone. The person's own speed and way of scanning stay as they are.
     */
    function practise(box, trySpeed, over) {
      const ended = trial?.over;
      trial = box ? { box, speed: trySpeed, over } : null;
      state = scanKit.start();
      items = [];
      if (box) step();
      else paint();
      clock();
      ended?.();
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
        const m = how();
        // A key that is still held down gives one answer, not one on every screen that follows.
        if (event.repeat && more.lift && event.key === "Enter" && event.target.matches?.("button,summary,a[href]")) event.preventDefault();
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
        if (event.key === " " && ["auto", "step"].includes(how()) && !typing(event.target)) {
          event.preventDefault();
          event.stopImmediatePropagation();
        }
      },
      true
    );

    /** The pointer is somewhere else: take the ring away. */
    function endDwell() {
      cancelAnimationFrame(frame);
      ring?.remove();
      ring = null;
      gaze = scanKit.away;
    }
    /** A ring in the middle of a control. A dashed one that doesn't fill means: look away first. */
    function drawRing(node, waiting) {
      ring?.remove();
      ring = el("div", undefined, "dwell-ring" + (waiting ? " is-waiting" : ""));
      ring.setAttribute("aria-hidden", "true");
      const box = node.getBoundingClientRect();
      ring.style.left = box.left + box.width / 2 + "px";
      ring.style.top = box.top + box.height / 2 + "px";
      scope().append(ring);
    }
    /** Fills the ring while the pointer rests on a button, then presses it. */
    function fill() {
      const now = performance.now(),
        node = gaze.on;
      if (!node?.isConnected || (gaze.left && now - gaze.left > scanKit.GRACE)) return endDwell();
      // While the pointer is just off the edge, the ring waits.
      const part = scanKit.dwell(gaze.since, gaze.left || now, Number(rest.get()));
      const calm = matchMedia("(prefers-reduced-motion: reduce)").matches || document.body.classList.contains("reduce-motion");
      // The ring fills. With reduced motion a number counts down instead.
      ring.style.setProperty("--fill", calm ? "1" : String(part));
      ring.textContent = calm ? String(Math.ceil(((1 - part) * Number(rest.get())) / 1000)) : "";
      if (part < 1) {
        frame = requestAnimationFrame(fill);
        return;
      }
      ring.remove();
      ring = null;
      gaze = { ...gaze, done: true }; // the pointer has to leave before it can pick this again
      picked = pointer;
      if (secondLook(node)) return;
      if (more.bigger && globalThis.pickBigger?.(node, pointer.x, pointer.y)) return;
      activate(node);
    }
    /** Closing by gaze can ask for a second look first. A key, a tap or a click closes at once. */
    function secondLook(node) {
      if (!more.close || !node.matches(".dialog-exit,.one-hand-foot .vs-primary") || asked === node) return false;
      asked = node;
      const note = el("p", "Look away, then look again to close.", "gaze-note");
      note.setAttribute("role", "status");
      scope().append(note);
      /** After a while the first look no longer counts. */
      setTimeout(() => {
        note.remove();
        if (asked === node) asked = null;
      }, 8000);
      return true;
    }
    /** Dwell: resting the pointer on a control starts a ring that fills; when it is full, the control is used. */
    document.addEventListener("pointerover", event => {
      if (mode.get() !== "dwell" || event.pointerType === "touch" || !(event.target instanceof Element)) return;
      const near = event.target.closest(CONTROLS + ",label"),
        node = near && (near.matches("label") || usable(near)) ? near : null,
        was = gaze;
      pointer = { x: event.clientX, y: event.clientY };
      // A new screen can put another answer under a pointer that hasn't moved. That one waits for a fresh look.
      if (picked && Math.hypot(pointer.x - picked.x, pointer.y - picked.y) > 16) picked = null;
      const now = performance.now();
      gaze = scanKit.look(gaze, node, now, more.lift && picked !== null);
      // A look that begins now, also on the same control after a real look away. Otherwise the ring goes on as it was, or, for a
      // control that was picked already, goes away with the pointer.
      const begins = gaze !== was && gaze.on !== null && gaze.since === now;
      if (!begins && !(gaze.left && gaze.done)) return;
      cancelAnimationFrame(frame);
      ring?.remove();
      ring = null;
      if (!begins) return;
      drawRing(node, gaze.done);
      if (!gaze.done) fill();
    });
    document.addEventListener("pointermove", event => (pointer = { x: event.clientX, y: event.clientY }), { passive: true });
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
      document.body.classList.toggle("dwell-rest", m === "dwell" && more.rest);
      if (m === "auto") step();
      else paint();
      clock();
    }
    /** The files that show close choices bigger are only loaded for someone who wants that. */
    const wantBigger = () => more.bigger && practiceLoader.loadGroup("magnify").catch(() => {});
    /** Changes one of the finer choices, keeps it on this device and uses it at once. */
    function setMore(key, value) {
      more = scanKit.clean({ ...more, [key]: value });
      try {
        localStorage.setItem(MORE, JSON.stringify(more));
      } catch {
        /* it stays until the app closes */
      }
      wantBigger();
      apply();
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
        ["answers", "The answers, then the rest"],
        ["tools", "The tools, then the rest"]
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
    practiceSettings.register({
      id: "steady",
      group: GROUP,
      label: "More for switch, eye gaze, touch and keys",
      type: "action",
      run: () => openSteadyHelp()
    });
    /** The page is ready: begin with the saved way of scanning, if there is one. */
    addEventListener(
      "load",
      () => {
        if (mode.get() !== "off") apply();
        wantBigger();
      },
      { once: true }
    );
    return { mode, first, speed, rest, apply, step, press, practise, setMore, more: () => ({ ...more }), state: () => state };
  })();
