/**
 * row-reader.js — Hear a paper or a table one row at a time, with the names of its columns (roadmap item 877). Moving across a row says
 * only that one part. Reading never answers a question about the paper. The first part is pure and is tested.
 */
const rowKit = (() => {
  "use strict";
  /** One part of a row: the name of the column, then what is in it. An empty place says so. */
  const part = (columns, row, at) => (columns[at] + ": " + (row[at] || "nothing here") + ".").replace(/([.?!])\.$/, "$1");
  /** What to say for a place. `column` is -1 for the whole row, which says where it is first. */
  const say = (columns, rows, { row, column }) =>
    column < 0
      ? "Row " +
        (row + 1) +
        " of " +
        rows.length +
        ". " +
        columns
          .map((_, at) => (rows[row][at] ? part(columns, rows[row], at) : ""))
          .filter(Boolean)
          .join(" ")
      : part(columns, rows[row], column);
  /** The place after a move: "next" and "before" go to a whole row, "across" goes to the next part of this row and around. */
  function move({ row, column }, way, columns, rows) {
    if (way === "across") return { row: Math.max(0, row), column: (column + 1) % columns.length };
    return { row: Math.min(rows.length - 1, Math.max(0, row + (way === "next" ? 1 : -1))), column: -1 };
  }
  return { say, move };
})();
if (typeof module === "object" && module.exports) module.exports = rowKit;

/**
 * A part to open under a paper or a table: Next row, Row before, Across this row and Say it again.
 * @param {string[]} columns The names of the columns.
 * @param {string[][]} rows What is in them.
 * @param {(row:number)=>Element|undefined} line The row on the screen, which gets a mark while it is read.
 */
function rowReader(columns, rows, line) {
  const box = el("details", undefined, "setting-fold row-reader"),
    say = el("p", undefined, "row-said"),
    keys = el("div", undefined, "day-actions");
  let at = { row: -1, column: -1 };
  say.setAttribute("role", "status");
  /** Takes the mark off every row. */
  const clear = () => rows.forEach((_, i) => line(i)?.classList.remove("is-read"));
  /** Moves, marks the row, and says it: to a screen reader through the words here, and aloud when sound was asked for. */
  const go = way => {
    at = rowKit.move(at, way, columns, rows);
    clear();
    line(at.row)?.classList.add("is-read");
    say.textContent = rowKit.say(columns, rows, at);
    again.disabled = false;
    globalThis.practiceAudio?.readStatus(say.textContent);
  };
  const again = authoredLineButton("Say it aloud", () => say.textContent);
  again.disabled = true;
  keys.append(
    button("Next row", () => go("next")),
    button("Row before", () => go("before")),
    button("Across this row", () => go("across")),
    again
  );
  box.addEventListener("toggle", () => {
    if (!box.open) clear();
  });
  box.append(el("summary", "Hear it one row at a time"), say, keys);
  return box;
}
