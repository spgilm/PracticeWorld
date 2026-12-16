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
    return function visible(node) {
      if (!node) return false;
      const pending = [];
      let current = node;
      while (current && !cache.has(current)) {
        pending.push(current);
        current = parent(current);
      }
      let result = current ? cache.get(current) : true;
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
 * @param {string} value Fixed authored line to read.
 * @returns {HTMLButtonElement} Button marked for explicit audio routing.
 */
function authoredLineButton(label, value) {
  const control = button(label, () => practiceAudio.readAuthored(value));
  control.dataset.explicitAudio = "true";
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
  // Query once; stop on the first matching enabled control without copying the NodeList.
  for (const control of root.querySelectorAll(selector)) {
    if (control.dataset[datasetKey] === previous && !control.disabled) {
      control.focus();
      return;
    }
  }
  fallback();
}
