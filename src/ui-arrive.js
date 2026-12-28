/** ui-arrive.js — A window opens from the picture that was tapped, so it's clear where it came from (roadmap item 105).
 * Only the position and size move, for a quarter of a second. Nothing moves with reduced motion or in Quiet space. */
const arriveFrom = (() => {
  "use strict";
  const TILES = ".picture-tile,.academy-tile,.lesson-entry,.main-street-place,.find-result,.vs-now-main,.town-event-go",
    WAIT = 1500,
    LENGTH = 260;
  let from = null;
  /** The transform that puts `box` where `start` is. Kept above a fifth of its size, so it never looks like a dot. */
  function placeOver(start, box) {
    const scale = Math.max(0.2, Math.min(1, start.width / box.width));
    return (
      "translate(" +
      Math.round(start.left + start.width / 2 - box.left - box.width / 2) +
      "px," +
      Math.round(start.top + start.height / 2 - box.top - box.height / 2) +
      "px) scale(" +
      scale.toFixed(3) +
      ")"
    );
  }
  /** Remembers where a tile was pressed, so the next screen can grow out of it. Not with reduced motion. */
  function remember(event) {
    const tile = event.target instanceof Element && event.target.closest(TILES);
    if (!tile || (typeof reduceMotion !== "undefined" && reduceMotion)) {
      from = null;
      return;
    }
    const box = (tile.querySelector(".picture-figure,svg") || tile).getBoundingClientRect();
    from = { left: box.left, top: box.top, width: box.width, height: box.height, at: performance.now() };
  }
  /** Called when a window has just opened. */
  function play(dialog) {
    const start = from;
    from = null;
    if (!start || performance.now() - start.at > WAIT || typeof dialog.animate !== "function") return;
    const box = dialog.getBoundingClientRect();
    if (box.width)
      dialog.animate([{ transform: placeOver(start, box) }, { transform: "none" }], {
        duration: LENGTH,
        easing: "cubic-bezier(.2,.8,.3,1)"
      });
  }
  if (typeof document !== "undefined") document.addEventListener("click", remember, true);
  return { placeOver, play };
})();
if (typeof module === "object" && module.exports) module.exports = arriveFrom;
