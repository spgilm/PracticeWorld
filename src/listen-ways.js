/**
 * listen-ways.js — More ways to listen in a trip (roadmap items 846–850): bit by bit, with no sound, slower for this trip only, or only
 * what changed. None of it answers for the player. Loads when someone presses More ways to listen. The first part is pure and is tested.
 */
const listenKit = (() => {
  "use strict";
  const tidy = text =>
    String(text || "")
      .replace(/\s+/g, " ")
      .trim();
  /** The sentences of a text. A quote with its speaker, such as “Where to?” asks Pat, stays in one piece. */
  const sentences = text => (tidy(text).match(/.*?[.!?…]+["”’)]*(?=\s+["“‘(]?[A-Z0-9$]|\s*$)|.+$/g) || []).map(tidy).filter(Boolean);
  const count = words => tidy(words).split(" ").length;
  /** Shorter pieces for reading along: a sentence is cut after a comma when at least three words are on each side. */
  const phrases = text =>
    sentences(text).flatMap(sentence => {
      const pieces = sentence.match(/.*?[,;]["”’)]*\s+|.+$/g) || [sentence],
        out = [];
      /** A piece begins a new line, or goes on the line before when one of the two would be very short. */
      pieces.forEach((piece, i) => {
        if (!out.length || (count(out.at(-1)) > 2 && count(pieces.slice(i).join("")) > 2)) out.push(piece);
        else out[out.length - 1] += piece;
      });
      return out.map(tidy);
    });
  /** The sentences that are new since the last step. Empty when nothing was the same, because then all of it is new. */
  function changed(before, now) {
    const old = new Set(sentences(before)),
      list = sentences(now),
      fresh = list.filter(s => !old.has(s));
    return fresh.length && fresh.length < list.length ? fresh : [];
  }
  /** The next place in a list, `by` steps on. It stops at both ends. */
  const move = (at, by, length) => Math.max(0, Math.min(length - 1, at + by));
  return { sentences, phrases, changed, move };
})();
if (typeof module === "object" && module.exports) module.exports = listenKit;

/**
 * The bar with more ways to listen, for one trip window. Slower and the place in the text are gone when the window closes.
 * @param {{hear:Function, cancel:Function, setPace:Function}} voice This trip's own voice (tripVoice in audio.js).
 * @param {HTMLElement} say Where the words are on the screen.
 * @returns {{box:HTMLElement, update:(words:string, before:string)=>void}} `update` is called for each new step.
 */
function listenWays(voice, say) {
  const box = el("section", undefined, "listen-ways"),
    line = el("p", undefined, "listen-line"),
    keys = el("div", undefined, "listen-keys");
  let words = "",
    before = "",
    silent = false,
    at = -1;
  box.setAttribute("aria-label", "More ways to listen");
  keys.setAttribute("role", "group");
  keys.setAttribute("aria-label", "Bit by bit");
  /** The pieces to move through: whole sentences to hear, or shorter phrases to read along with no sound. */
  const pieces = () => (silent ? listenKit.phrases(words) : listenKit.sentences(words));
  /** Colors this piece in the words above, where the browser can. The words themselves aren't touched, so nothing is read again. */
  function light(piece) {
    if (!globalThis.CSS?.highlights || typeof Highlight !== "function") return;
    CSS.highlights.delete("reading");
    const node = say.firstChild,
      // A time such as 2 PM has a space there that keeps it on one line.
      start = piece ? (node?.nodeValue || "").replace(/\s/g, " ").indexOf(piece) : -1;
    if (start < 0) return;
    const range = new Range();
    range.setStart(node, start);
    range.setEnd(node, start + piece.length);
    CSS.highlights.set("reading", new Highlight(range));
  }
  /** Shows a piece, and says it unless sound is off here. */
  function show() {
    const list = pieces(),
      piece = list[at] || "";
    // With no sound, a screen reader may say the piece. With sound, the voice does.
    line.setAttribute("aria-live", silent ? "polite" : "off");
    line.textContent = piece
      ? piece
      : silent
        ? "Press Next bit to read along with no sound."
        : "Press Next bit to hear one sentence at a time.";
    line.classList.toggle("is-on", Boolean(piece));
    back.disabled = at < 1;
    next.disabled = at >= list.length - 1;
    light(piece);
  }
  /** Goes on or back one piece. With no sound, nothing is ever sent to the voice. */
  function go(by) {
    at = listenKit.move(at, by, pieces().length);
    show();
    if (silent) voice.cancel();
    else voice.hear(pieces()[at]);
    // At an end, the button that was pressed can't be used any more.
    if (document.activeElement === document.body || document.activeElement?.disabled) (by > 0 ? back : next).focus();
  }
  /** A button that can be reached by a switch, too. */
  const key = (label, run) => {
      const b = button(label, run);
      b.dataset.scan = "true";
      b.dataset.explicitAudio = "true";
      return b;
    },
    /** A button that is on or off. */
    toggle = (label, on, flip) => {
      const b = key(label, () => {
        flip();
        b.setAttribute("aria-pressed", String(on()));
      });
      b.setAttribute("aria-pressed", String(on()));
      return b;
    };
  let pace = 1;
  const back = key("Back a bit", () => go(-1)),
    next = key("Next bit", () => go(1)),
    fresh = key("Hear what changed", () => voice.hear(listenKit.changed(before, words).join(" "))),
    all = key("Hear all of it", () => voice.hear(words)),
    quiet = toggle(
      "With no sound",
      () => silent,
      () => {
        const now = pieces()[at];
        silent = !silent;
        voice.cancel();
        // The place stays about the same: the piece that has these words, or is in them.
        at = now ? pieces().findIndex(p => p.includes(now) || now.includes(p)) : -1;
        show();
      }
    ),
    slow = toggle(
      "Slower here",
      () => pace < 1,
      () => {
        pace = pace < 1 ? 1 : 0.7;
        voice.setPace(pace);
      }
    ),
    first = toggle(
      "Hear answers first",
      () => practiceAudio.hearFirst.get(),
      () => {
        practiceAudio.hearFirst.set(!practiceAudio.hearFirst.get());
        practiceAudio.wantHearFirst();
        announce(
          practiceAudio.hearFirst.get()
            ? "The first press on an answer says it. Press it again to pick it."
            : "One press picks an answer again."
        );
      }
    );
  keys.append(back, next, quiet, slow, fresh, all, first);
  box.append(line, keys);
  /** A new step, or a hint: begin again, and see what is new in it. */
  function update(now, was) {
    words = now;
    before = was;
    at = -1;
    fresh.hidden = !listenKit.changed(before, words).length;
    all.hidden = fresh.hidden;
    show();
  }
  /** The color goes away with the window. */
  say.closest("dialog").addEventListener("close", () => globalThis.CSS?.highlights?.delete("reading"), { once: true });
  return { box, update, off: () => light("") };
}
