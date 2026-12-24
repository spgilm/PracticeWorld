/**
 * ui-hobby-play.js — What fishing, mini golf and bowling share: a picture someone touches, a message under it, and buttons for a
 * keyboard, a switch or eye gaze that stay folded for everyone else. The rules are in hobby-rules.js.
 */
const hobbyPlay = (() => {
  "use strict";
  const NS = "http://www.w3.org/2000/svg";
  const still = () => reduceMotion || matchMedia("(prefers-reduced-motion: reduce)").matches;
  /** A picture to touch. `label` says what it shows. */
  function picture(viewBox, label, markup) {
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("viewBox", viewBox);
    svg.setAttribute("role", "img");
    svg.setAttribute("aria-label", label);
    svg.innerHTML = markup;
    return svg;
  }
  /** Where a finger or a mouse is, in the picture's own units. */
  function pointIn(svg, event) {
    const at = new DOMPoint(event.clientX, event.clientY).matrixTransform(svg.getScreenCTM().inverse());
    return [at.x, at.y];
  }
  /**
   * Shows something moving. Without motion it goes straight to the end.
   * @param {Element} node Stops when this is no longer on the page.
   * @param {number} steps How many steps there are.
   * @param {number} ms How long it takes.
   * @param {(step:number)=>void} draw Draws one step.
   * @param {()=>void} done Runs once, after the last step.
   */
  function move(node, steps, ms, draw, done) {
    if (still() || steps < 2) {
      draw(steps - 1);
      done();
      return;
    }
    const start = performance.now();
    const frame = now => {
      if (!node.isConnected) return;
      // A frame's clock can begin just before the tap, so the first part is never less than nothing.
      const part = Math.min(1, Math.max(0, (now - start) / ms));
      draw(Math.floor(part * (steps - 1)));
      if (part < 1) requestAnimationFrame(frame);
      else done();
    };
    requestAnimationFrame(frame);
  }
  /**
   * The window: the picture and its message on one side, what to do on the other.
   * @returns {{dialog:HTMLDialogElement, stage:HTMLElement, side:HTMLElement, tell:(words:string)=>void, keys:HTMLDetailsElement}}
   */
  function open(title, cls) {
    const dialog = dayWorkspace.open(title),
      stage = el("div", undefined, "hobby-stage"),
      side = el("div", undefined, "hobby-side"),
      say = el("p", undefined, "hobby-say"),
      keys = el("details", undefined, "setting-fold hobby-keys");
    dialog.classList.add("lessons", "is-wide", "hobby-play", cls);
    say.setAttribute("role", "status");
    keys.append(el("summary", "Play with buttons"));
    keys.open = pressedBy.buttons();
    dialog.append(playSpread([stage, say], [side, keys]));
    return { dialog, stage, side, keys, tell: words => (say.textContent = words) };
  }
  /** Buttons in a group with a name of its own. */
  function group(name, ...buttons) {
    const box = el("div", undefined, "hobby-buttons");
    box.setAttribute("role", "group");
    box.setAttribute("aria-label", name);
    for (const b of buttons) b.dataset.scan = "true";
    box.append(...buttons);
    return box;
  }
  /** When pictures are hidden, expose the alternative controls even after a setting changes. */
  function showKeysWithoutPictures(stage, keys) {
    const show = () => {
      if (stage.firstElementChild && !stage.firstElementChild.getClientRects().length) keys.open = true;
    };
    const observer = new MutationObserver(show);
    observer.observe(document.body, { attributes: true, attributeFilter: ["class"] });
    keys.closest("dialog").addEventListener("close", () => observer.disconnect(), { once: true });
    show();
  }
  /** "Save a memory" for the Adventure album, which someone opens in the town. */
  function memory(id, tell) {
    const b = button("Save a memory", () => {
      personal = personalWorld.transition(personal, { type: "memory", id });
      b.setAttribute("aria-pressed", "true");
      tell("Saved in your adventure album.");
    });
    b.setAttribute("aria-pressed", String(personal.memories.includes(id)));
    return b;
  }
  /** Tells stickers, "Again" on Home and the counts that someone played. */
  const played = id => globalThis.practiceEvents?.emit("game-tried", { id });
  return { picture, pointIn, move, open, group, memory, played, still, showKeysWithoutPictures };
})();
