/**
 * reading.js — Reading level and choice count for stories.
 *  - Pictures first: big pictures, one short line, and screens are read aloud on their own.
 *  - Short: one sentence. An authored `short` line wins; otherwise a question keeps its last
 *    sentence (usually the question) and an outcome keeps its first.
 *  - Full: the whole text.
 * Two choices: stories show two choices and a "More choices" button when there are more.
 */
const readingLevel = (() => {
  const levels = Object.freeze([
    ["pictures", "Pictures first"],
    ["short", "Short sentences"],
    ["full", "Full text"]
  ]);
  /** Splits text into sentences, never inside a quotation. */
  function sentences(text) {
    const out = [];
    let depth = 0,
      start = 0;
    const t = String(text);
    for (let i = 0; i < t.length; i++) {
      const ch = t[i];
      if (ch === "“") depth++;
      else if (ch === "”") depth = Math.max(0, depth - 1);
      // A quotation that ends a sentence: …around.” Then
      if (ch === "”" && depth === 0 && /[.!?]/.test(t[i - 1] || "") && /\s/.test(t[i + 1] || "")) {
        out.push(t.slice(start, i + 1).trim());
        start = i + 1;
        continue;
      }
      if (depth === 0 && /[.!?]/.test(ch) && (i === t.length - 1 || /\s/.test(t[i + 1]) || t[i + 1] === "”")) {
        let end = i + 1;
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
  /** The line to show for a story node at a reading level. */
  function nodeText(node, level = "full") {
    if (level === "full" || !node) return node?.text || "";
    if (typeof node.short === "string" && node.short.trim()) return node.short;
    const parts = sentences(node.text);
    return node.end ? parts[0] : parts.at(-1);
  }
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
      set: v => {
        level.set(v);
        apply();
      }
    });
    practiceSettings.register({
      id: "choices",
      label: "Choices at once in stories",
      type: "select",
      options: [
        ["all", "All choices"],
        ["2", "Two at a time"]
      ],
      get: count.get,
      set: count.set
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
  if (typeof document !== "undefined") document.body ? apply() : document.addEventListener("DOMContentLoaded", apply, { once: true });
  return { levels, sentences, nodeText, choiceText, split, apply, choiceButtons, current };
})();
if (typeof module === "object" && module.exports) module.exports = readingLevel;
else globalThis.readingLevel = readingLevel;
