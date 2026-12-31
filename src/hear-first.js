/**
 * hear-first.js — Hear an answer before it is picked (roadmap item 849). The first press on an answer says it. A second press on the same
 * one picks it. A press on another answer says that one. Loads only for someone who turned it on, under More ways to listen or Settings.
 */
(() => {
  "use strict";
  /** The answers of stories, tools and trips, and the places to touch in the picture of a trip. Games and menus aren't answers. */
  const ANSWERS =
    ".lesson-choices button,.kit-choices button,.word-choices button,.odd-choices button,.hobby-keys [data-action],[data-tap]";
  let heard = null,
    note = null;
  /** An answer in a picture and its button beside it are the same answer. */
  const same = node => node.dataset.tap || node.dataset.action || node;
  /** Forgets what was heard, with its mark and its note. */
  function forget() {
    heard?.node.classList.remove("is-heard");
    note?.remove();
    heard = note = null;
  }
  document.addEventListener(
    "click",
    /** Says an answer the first time. Everything else, and the second press, goes on as usual. */
    event => {
      if (!practiceAudio.hearFirst.get() || !(event.target instanceof Element)) return;
      const node = event.target.closest(ANSWERS),
        dialog = node?.closest("dialog") || null;
      if (!node || node.disabled || node.closest("[data-explicit-audio]")) return forget();
      if (heard && heard.answer === same(node) && heard.dialog === dialog) return forget();
      event.preventDefault();
      event.stopImmediatePropagation();
      forget();
      // The place in a picture has no words of its own, so it uses the whole answer from its button.
      const twin = node.dataset.tap && dialog?.querySelector('[data-action="' + CSS.escape(node.dataset.tap) + '"]'),
        name = (twin ? twin.textContent.trim() : practiceAudio.nameOf(node)) || node.textContent.trim();
      heard = { answer: same(node), node, dialog };
      node.classList.add("is-heard");
      note = el("p", "“" + name.replace(/^[“"]|[”"]$/g, "") + "” Press it again to pick it.", "gaze-note is-low");
      (dialog || document.body).append(note);
      practiceAudio.readText(name);
    },
    true
  );
})();
