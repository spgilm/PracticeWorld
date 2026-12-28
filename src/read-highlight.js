"use strict";
/**
 * Read text aloud and highlight each word on screen as it is spoken, when the device's voice reports word positions.
 * The element's words are wrapped once; its text does not change.
 * @param {HTMLElement|null} element Text on screen to highlight.
 * @param {string} text What to read.
 */
function readWithHighlight(element, text, speak = () => globalThis.practiceAudio?.readText(text)) {
  speak();
  if (!element) return;
  if (!element.querySelector(".read-word")) {
    const words = element.textContent.split(/(\s+)/);
    element.replaceChildren(
      ...words.map(part => (/\s+/.test(part) || !part ? document.createTextNode(part) : el("span", part, "read-word")))
    );
  }
  const spans = [...element.querySelectorAll(".read-word")],
    norm = w => w.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
  let at = 0,
    begun = false;
  const clear = () => spans.forEach(s => s.classList.remove("is-reading"));
  /** A word is being said: highlight the next matching word on screen, if this is the line being read. */
  const onWord = event => {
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
  // Starting a voice first ends whatever was speaking, so an end only counts once a word has been said.
  const onEnd = () => {
    if (begun) done();
  };
  addEventListener("practice-speech-word", onWord);
  addEventListener("practice-speech-end", onEnd);
  setTimeout(done, 60000);
}
