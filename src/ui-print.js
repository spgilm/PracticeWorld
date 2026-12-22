"use strict";
/**
 * Print a clean paper sheet (a schedule, step cards, About me, a summary).
 * Only the sheet prints; the app itself is hidden on paper. Pictures are given a moment to load first.
 * @param {string} title Sheet heading.
 * @param {Node[]} parts Content nodes.
 * @returns {Promise<HTMLElement>} The sheet, left in place until the next print.
 */
async function printSheet(title, parts) {
  document.getElementById("print-sheet")?.remove();
  const sheet = el("section", undefined, "print-sheet");
  sheet.id = "print-sheet";
  sheet.setAttribute("aria-hidden", "true");
  sheet.append(el("h1", title), ...parts, el("p", "Made with PracticeWorld · " + new Date().toLocaleDateString(), "print-foot"));
  document.body.append(sheet);
  document.body.classList.add("printing");
  const pictures = [...sheet.querySelectorAll("img")].map(img => (img.decode ? img.decode().catch(() => {}) : null));
  await Promise.race([Promise.all(pictures), new Promise(done => setTimeout(done, 1500))]);
  addEventListener("afterprint", () => document.body.classList.remove("printing"), { once: true });
  window.print();
  return sheet;
}
