"use strict";
/**
 * read-highlight.js — Reads text aloud and highlights each word on screen as it is spoken, when the voice reports word positions.
 * When a Talk message comes in between, the reading can go on from the sentence it stopped in (851).
 */
/** Where the sentence begins that the character at `index` is in. */
function sentenceStart(text, index) {
  let start = 0;
  // Each end of a sentence before that character moves the start along.
  for (const end of text.matchAll(/[.!?…]["”’)]*\s+/g)) if (end.index + end[0].length <= index) start = end.index + end[0].length;
  return start;
}
if (typeof module === "object" && module.exports) module.exports = { sentenceStart };

if (typeof document !== "undefined")
  // Closing Talk also stops what is being read. This is true while that happens, so it doesn't look like someone pressed Stop.
  document.addEventListener(
    "close",
    event => {
      if (event.target.id !== "shared-aac") return;
      readWithHighlight.talkCloses = true;
      setTimeout(() => (readWithHighlight.talkCloses = false));
    },
    true
  );
/**
 * The element's words are wrapped once; its text does not change.
 * @param {HTMLElement|null} element Text on screen to highlight.
 * @param {string} text What to read.
 * @param {(from:number)=>void} [speak] Starts the voice. `from` is where to begin in the element's text, 0 for all of it.
 */
function readWithHighlight(element, text, speak = from => globalThis.practiceAudio?.readText(text.slice(from)), from = 0) {
  speak(from);
  if (!element) return;
  if (!element.querySelector(".read-word")) {
    const words = element.textContent.split(/(\s+)/);
    element.replaceChildren(
      ...words.map(part => (/\s+/.test(part) || !part ? document.createTextNode(part) : el("span", part, "read-word")))
    );
  }
  const whole = element.textContent,
    places = [...whole.matchAll(/\S+/g)].map(m => m.index),
    spans = [...element.querySelectorAll(".read-word")],
    norm = w => w.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
  let at = Math.max(
      0,
      places.findIndex(place => place >= from)
    ),
    heard = false,
    begun = false;
  const clear = () => spans.forEach(s => s.classList.remove("is-reading"));
  /** A word is being said: highlight the next matching word on screen, if this is the line being read. */
  const onWord = event => {
    heard = true;
    // Another line, such as the reply before this one, may be read first.
    if (!text.includes(event.detail.text)) return;
    const word = norm((event.detail.text.slice(event.detail.index).match(/^\S+/) || [""])[0]);
    if (!word) return;
    const found = spans.findIndex((s, i) => i >= at && norm(s.textContent) === word);
    if (found < 0) return;
    begun = true;
    clear();
    spans[found].classList.add("is-reading");
    at = found + 1;
  };
  /** Reading ended: take the highlight off and stop listening. */
  const done = () => {
    clear();
    removeEventListener("practice-speech-word", onWord);
    removeEventListener("practice-speech-end", onEnd);
  };
  /** The voice stopped. Starting one first ends whatever was speaking, so an end only counts once a word has been said. */
  const onEnd = () => {
    if (!heard) return;
    const talk = document.getElementById("shared-aac"),
      left = at < spans.length;
    if (!begun && !talk?.open && !readWithHighlight.talkCloses) return;
    done();
    // Someone talked in between. When Talk is closed, and the same words are still here, the rest can be read (851).
    const offer = () =>
      left &&
      element.isConnected &&
      element.textContent === whole &&
      readingNote(element, "Reading stopped while you talked.", [
        ["Go on reading", () => readWithHighlight(element, text, speak, begun ? sentenceStart(whole, places[at - 1] || 0) : from)]
      ]);
    if (talk?.open) talk.addEventListener("close", () => setTimeout(offer), { once: true });
    else if (readWithHighlight.talkCloses) offer();
  };
  addEventListener("practice-speech-word", onWord);
  addEventListener("practice-speech-end", onEnd);
  setTimeout(done, 60000);
}
/** A line under the words with something to press, after the voice stopped by itself. Nothing is read until someone asks. */
function readingNote(element, words, actions) {
  const old = element.parentElement.querySelector(".reading-note"),
    note = el("div", undefined, "helper-line reading-note");
  old?.remove();
  note.append(
    el("span", words),
    // Each way to go on. Pressing one takes the line away.
    ...actions.map(([label, run]) => {
      const b = button(label, () => {
        note.remove();
        run();
      });
      b.dataset.explicitAudio = "true";
      return b;
    })
  );
  element.after(note);
  announce(words);
}
