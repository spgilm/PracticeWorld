/**
 * keep-place.js — When a screen is drawn again after an action, the keyboard, screen reader and switch highlight stay on the
 * control that was used, and what changed is said out loud. A control with an action id of its own is found by that, wherever it moved. Without this, every "Cast line" would throw people back to the title.
 * `keepPlace` is pure where it can be: `match` decides from plain lists, so it is tested without a browser.
 */
const keepPlace = (() => {
  "use strict";
  // The first word of a two-way button changes with its state: "Display Plant" becomes "Remove Plant".
  const turns =
    /^(plant|water|harvest|display|remove|add|choose|pick up|retrieve|buy|show|hide|save|open|close|return|pack|unpack|start|stop|pause|resume|turn on|turn off|mute|unmute)\s+/i;
  /** A control's name without anything in brackets, such as a count, and with single spaces. */
  const plain = name =>
    name
      .replace(/\([^)]*\)/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  const bare = name => plain(name).replace(turns, "");
  /**
   * Which control on the new screen is the one that was used?
   * @param {{name:string,nth:number,id?:string}} was Its name, which of the same-named controls it was, and its action id if it has one.
   * @param {Array<{name:string,disabled:boolean,group:number,id?:string}>} now Controls in order. `group` numbers their containers.
   * @returns {number} Position in `now`, or -1 to go to the title instead.
   */
  function match(was, now) {
    const same = test => now.map((c, i) => (test(c.name) ? i : -1)).filter(i => i >= 0);
    // The same action, even in another place or with other words (873). An id that several controls share doesn't say which.
    let found = was.id ? now.map((c, i) => (c.id === was.id ? i : -1)).filter(i => i >= 0) : [];
    if (found.length !== 1) found = same(name => name === was.name);
    if (!found.length) found = same(name => plain(name) === plain(was.name));
    if (!found.length) found = same(name => bare(name) === bare(was.name));
    if (!found.length) return -1;
    const at = found[was.nth] ?? found[0];
    if (!now[at].disabled) return at;
    // It can't be used right now, so take the nearest one beside it.
    for (let step = 1; step < now.length; step++)
      // Look one step further each time, on both sides, for a control in the same group that can be used.
      for (const i of [at + step, at - step]) if (now[i] && !now[i].disabled && now[i].group === now[at].group) return i;
    return -1;
  }
  const CONTROLS = "button,select,input,textarea,summary,a[href]",
    LINES = "p,h3,h4,li,.memory-card";
  /** The name a person hears for a control: its label, its words or its field name, with single spaces. */
  const nameOf = node =>
    (node.getAttribute("aria-label") || node.closest("label")?.textContent || node.textContent || node.name || "")
      .replace(/\s+/g, " ")
      .trim();
  /** The lines of text on the screen that aren't inside a control or hidden. */
  const linesOf = root =>
    [...root.querySelectorAll(LINES)]
      .filter(n => !n.closest("button,summary,[aria-hidden=true]"))
      .map(n => n.textContent.replace(/\s+/g, " ").trim())
      .filter(Boolean);
  /** Words that were not on the screen before, short enough to listen to. */
  function news(before, after, limit = 220) {
    const old = new Set(before),
      out = [];
    // Keep each line that is new on the screen, once, as long as all of them together stay short enough to hear.
    for (const line of after) if (!old.has(line) && !out.includes(line) && [...out, line].join(" ").length <= limit) out.push(line);
    return out.join(" ");
  }
  const titleOf = root => root?.querySelector("h2")?.textContent || "";
  /** Call before a screen is cleared. */
  function note(root, control) {
    if (!root || !control || !root.contains(control) || !control.matches(CONTROLS)) return null;
    const name = nameOf(control),
      twins = [...root.querySelectorAll(CONTROLS)].filter(c => nameOf(c) === name);
    return { title: titleOf(root), name, nth: twins.indexOf(control), id: control.dataset.action, lines: linesOf(root) };
  }
  /** Call after the new screen is drawn. */
  function find(root, place) {
    if (!place || !root || titleOf(root) !== place.title) return null;
    const controls = [...root.querySelectorAll(CONTROLS)].filter(c => c.getClientRects().length),
      parents = [...new Set(controls.map(c => c.parentElement))];
    return (
      controls[
        match(
          place,
          controls.map(c => ({ name: nameOf(c), disabled: !!c.disabled, group: parents.indexOf(c.parentElement), id: c.dataset.action }))
        )
      ] || null
    );
  }
  /** Keeps the control in view, and the picture too when both fit in the window. */
  function show(root, control) {
    const picture = root.querySelector(".hobby-scene,.game-stage,.recreation-art,.downtown-scene,.skill-room,.leisure-scene");
    const box = control.getBoundingClientRect();
    if (box.top < 0 || box.bottom > innerHeight) control.scrollIntoView({ block: "nearest" });
    if (!picture?.getClientRects().length) return;
    const top = picture.getBoundingClientRect().top;
    if (top < 0 && control.getBoundingClientRect().bottom - top + 16 <= innerHeight) scrollBy(0, top - 8);
  }
  return { match, news, note, find, show, linesOf };
})();
if (typeof module === "object" && module.exports) module.exports = keepPlace;
