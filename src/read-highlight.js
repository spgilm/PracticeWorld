"use strict";
/**
 * Read text aloud and highlight each word on screen as it is spoken, when the device's voice reports word positions.
 * The element's words are wrapped once; its text does not change.
 * @param {HTMLElement|null} element Text on screen to highlight.
 * @param {string} text What to read.
 */
function readWithHighlight(element, text) {
  globalThis.practiceAudio?.readText(text);
  if (!element) return;
  if (!element.querySelector(".read-word")) {
    const words = element.textContent.split(/(\s+)/);
    element.replaceChildren(...words.map(part => /\s+/.test(part) || !part ? document.createTextNode(part) : el("span", part, "read-word")));
  }
  const spans = [...element.querySelectorAll(".read-word")], norm = w => w.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
  let at = 0;
  const clear = () => spans.forEach(s => s.classList.remove("is-reading"));
  const onWord = event => {
    const word = norm((event.detail.text.slice(event.detail.index).match(/^\S+/) || [""])[0]);
    if (!word) return;
    const found = spans.findIndex((s, i) => i >= at && norm(s.textContent) === word);
    if (found < 0) return;
    clear(); spans[found].classList.add("is-reading"); at = found + 1;
  };
  const done = () => { clear(); removeEventListener("practice-speech-word", onWord); };
  addEventListener("practice-speech-word", onWord);
  addEventListener("practice-speech-end", done, { once: true });
  setTimeout(done, 60000);
}
