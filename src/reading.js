/**
 * reading.js — Reading level and choice count for stories.
 *  - Pictures first: big pictures, each sentence on its own line, and screens are read aloud on their own.
 *  - Short lines: each sentence on its own line. Nothing is left out, because a choice only makes sense with what led to it.
 *    An authored `short` text is used where a story has one.
 *  - Full: the text as one paragraph.
 * Every sentence is short already: tests/plain-language.test.js keeps them under 20 words.
 * Two at a time: a page shows two pictures and a story shows two choices. The rest is one tap away.
 */
const readingLevel = (() => {
  const levels = Object.freeze([
    ["pictures", "Pictures first"],
    ["short", "Short lines"],
    ["full", "Full text"]
  ]);
  /** What can follow a quotation in the same sentence: “Are you okay?” she asks. Or: “Hi!” Pat says. */
  const TAG = /^\s+(?:[a-z]|(?:[A-Z][\w’.]*\s+){1,2}(?:asks?|says?|calls?|adds?|whispers?|shouts?|answers?|writes?|texts?|yells?)\b)/;
  /** Titles that end in a period without ending a sentence. */
  const TITLE = /(?:^|\s)(?:Mr|Mrs|Ms|Dr|St)$/;
  /** Splits text into sentences, never inside a quotation. */
  function sentences(text) {
    const out = [];
    let depth = 0,
      start = 0;
    const t = String(text);
    // Go letter by letter, counting how deep inside quotation marks we are; a sentence ends only outside them.
    for (let i = 0; i < t.length; i++) {
      const ch = t[i];
      if (ch === "“") depth++;
      else if (ch === "”") depth = Math.max(0, depth - 1);
      // A quotation that ends a sentence: …around.” Then
      if (ch === "”" && depth === 0 && /[.!?]/.test(t[i - 1] || "") && /\s/.test(t[i + 1] || "") && !TAG.test(t.slice(i + 1))) {
        out.push(t.slice(start, i + 1).trim());
        start = i + 1;
        continue;
      }
      if (depth === 0 && /[.!?]/.test(ch) && (i === t.length - 1 || /\s/.test(t[i + 1])) && !TITLE.test(t.slice(start, i))) {
        let end = i + 1;
        // Include closing quotes and brackets right after the full stop.
        while (/["”’)]/.test(t[end] || "")) end++;
        if (depth === 0) {
          out.push(t.slice(start, end).trim());
          start = end;
          i = end - 1;
        }
      }
    }
    if (t.slice(start).trim()) out.push(t.slice(start).trim());
    return out.length ? out : [t];
  }
  /** The words of a story node at a reading level. */
  const nodeText = (node, level = "full") =>
    (level !== "full" && typeof node?.short === "string" && node.short.trim() ? node.short : node?.text) || "";
  /** The same words, as the lines to show. */
  const lines = (text, level = "full") => (level === "full" ? [text] : sentences(text));
  /** The words on a choice: its short version when the reading level asks for one and it has one, otherwise the full label. */
  const choiceText = (choice, level = "full") =>
    level !== "full" && typeof choice.short === "string" && choice.short.trim() ? choice.short : choice.label;
  /** Which choices to show first. "2" shows two and holds the rest behind More choices. */
  const split = (choices, count = "all") =>
    count === "2" && choices.length > 2 ? { shown: choices.slice(0, 2), more: choices.slice(2) } : { shown: choices, more: [] };
  let level = null,
    count = null;
  if (typeof practiceSettings !== "undefined") {
    level = practiceSettings.choice(
      "practiceworld.reading.v1",
      "full",
      levels.map(l => l[0])
    );
    count = practiceSettings.choice("practiceworld.choices.v1", "all", ["all", "2"]);
    practiceSettings.register({
      id: "reading",
      label: "How stories read",
      type: "select",
      options: levels,
      get: level.get,
      /** Changing the reading level redraws the page with it. */
      set: v => {
        level.set(v);
        apply();
      }
    });
    practiceSettings.register({
      id: "choices",
      label: "Pictures and choices at once",
      type: "select",
      options: [
        ["all", "Four or more"],
        ["2", "Two at a time"]
      ],
      get: count.get,
      /** Changing how many choices show first redraws the page with it. */
      set: v => {
        count.set(v);
        // The page behind the settings shows the change right away.
        if (mode === "home") home();
      }
    });
  }
  /** Pictures first: a body class for bigger pictures, and new screens read aloud. */
  function apply() {
    if (typeof document === "undefined" || !level) return;
    const pictures = level.get() === "pictures";
    document.body?.classList.toggle("pictures-first", pictures);
    const auto = document.getElementById("audio-auto");
    if (auto && pictures && !auto.checked) {
      auto.checked = true;
      auto.dispatchEvent(new Event("change"));
    }
  }
  /** Adds the choice buttons for a node, honoring the choice count. */
  function choiceButtons(node, onPick, cls = "lesson-answer") {
    const box = el("div", undefined, "lesson-choices");
    const { shown, more } = split(node.choices, count?.get() || "all");
    const make = option => button(choiceText(option, level?.get() || "full"), () => onPick(node.choices.indexOf(option)), cls);
    box.append(...shown.map(make));
    if (more.length) {
      const m = button(
        "More choices",
        /** More choices: shows the rest and moves focus to the first new one. */
        () => {
          m.replaceWith(...more.map(make));
          box.querySelectorAll("." + cls)[2]?.focus();
        },
        "lesson-more"
      );
      box.append(m);
    }
    return box;
  }
  const current = () => level?.get() || "full";
  /** Someone asked for two at a time. */
  const few = () => count?.get() === "2";
  if (typeof document !== "undefined") document.body ? apply() : document.addEventListener("DOMContentLoaded", apply, { once: true });
  return { levels, sentences, nodeText, lines, choiceText, split, apply, choiceButtons, current, few };
})();
if (typeof module === "object" && module.exports) module.exports = readingLevel;
else globalThis.readingLevel = readingLevel;
