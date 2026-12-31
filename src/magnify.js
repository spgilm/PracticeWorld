/**
 * magnify.js — Choices that are close together, shown bigger first (roadmap item 870). A tap, or a look with eye gaze, that is near more
 * than one thing opens a small window with those things on large buttons. Go back leaves the screen as it was. Off until someone turns
 * it on under "Switch, eye gaze, touch and keys", and only then is this file loaded. The first part is pure and is tested.
 */
const magnifyKit = (() => {
  "use strict";
  const REACH = 24, // how near a tap has to be to count, in pixels. That is the size of a small button.
    MOST = 4;
  /** How far a point is from a box. Inside it is 0. */
  const far = (box, x, y) => Math.hypot(Math.max(box.left - x, 0, x - box.right), Math.max(box.top - y, 0, y - box.bottom));
  /**
   * The boxes near a point: up to four, the nearest ones, in the order they have on the screen.
   * @param {{left:number, top:number, right:number, bottom:number}[]} boxes
   * @returns {number[]} Their places in `boxes`.
   */
  const near = (boxes, x, y, reach = REACH) =>
    boxes
      .map((box, i) => ({ i, away: far(box, x, y) }))
      .filter(b => b.away <= reach)
      .sort((a, b) => a.away - b.away)
      .slice(0, MOST)
      .map(b => b.i)
      .sort((a, b) => a - b);
  return { REACH, MOST, near };
})();
if (typeof module === "object" && module.exports) module.exports = magnifyKit;

if (typeof window !== "undefined")
  (() => {
    /** Things that do something when tapped. The `data-tap` areas are the answers inside the picture of a trip. */
    const THINGS = "button,a[href],summary,input[type=checkbox],input[type=radio],[data-tap]";
    const topWindow = () => [...document.querySelectorAll("dialog[open]")].pop() || document.body;
    /** The words for a thing. An area in a picture has the words of the button that goes with it. */
    function nameOf(node) {
      const twin = node.dataset.tap && node.closest("dialog")?.querySelector('[data-action="' + CSS.escape(node.dataset.tap) + '"]');
      return (node.getAttribute("aria-label") || (twin || node.labels?.[0] || node).textContent).replace(/\s+/g, " ").trim();
    }
    /** Whether a thing can be picked now. */
    const ready = node =>
      !node.disabled &&
      node.getClientRects().length > 0 &&
      !node.closest("[inert]") &&
      (node.matches("summary") || !node.closest("details:not([open])")) &&
      nameOf(node);
    /** Does what a tap on the thing itself would do. */
    function use(node, x, y) {
      if (node.click) {
        node.focus();
        node.click();
      } else node.dispatchEvent(new MouseEvent("click", { bubbles: true, clientX: x, clientY: y }));
    }
    /**
     * Opens the small window when more than one thing is near. Nothing has been picked yet.
     * @returns {boolean} False when only one thing is near, so it can be used at once.
     */
    function pickBigger(node, x, y) {
      const scope = topWindow();
      if (scope.matches(".pick-bigger")) return false;
      const things = [...scope.querySelectorAll(THINGS)].filter(ready),
        close = magnifyKit.near(
          things.map(n => n.getBoundingClientRect()),
          x,
          y
        );
      if (!things.includes(node) || close.length < 2) return false;
      const dialog = el("dialog", undefined, "pick-bigger"),
        title = el("h2", "Which one?"),
        list = el("div", undefined, "bigger-list"),
        top = scope.scrollTop,
        page = [scrollX, scrollY];
      title.tabIndex = -1;
      dialog.setAttribute("aria-label", "Which one?");
      /** Closes the small window, with the screen where it was. */
      const shut = () => {
        dialog.close();
        scope.scrollTop = top;
        scrollTo(...page);
      };
      // A large button for each thing that is near, in the order they have on the screen.
      for (const at of close) {
        const thing = things[at];
        list.append(
          button(nameOf(thing), () => {
            shut();
            use(thing, x, y);
          })
        );
      }
      dialog.append(title, list, button("Go back", shut, "bigger-back"));
      dialog.addEventListener("close", () => dialog.remove(), { once: true });
      document.body.append(dialog);
      dialog.showModal();
      title.focus();
      return true;
    }
    globalThis.pickBigger = pickBigger;
    /** Looks at each tap before the screen gets it. Keys and switches come without a finger (`detail` is 0) and go straight on. */
    document.addEventListener(
      "click",
      event => {
        if (!event.isTrusted || !event.detail || !practiceScanner.more().bigger || !(event.target instanceof Element)) return;
        const node = event.target.closest(THINGS);
        if (!node || !pickBigger(node, event.clientX, event.clientY)) return;
        event.preventDefault();
        event.stopImmediatePropagation();
      },
      true
    );
  })();
