/** ui-pick-row.js — Buttons that can be picked, one or many, with a picture on each. Shared by the health, rights and celebration tools. */
/** `options` are [value, words, picture]. A picture is an emoji, or "@Bea" for someone's face. `picked()` returns the values picked now; `change(value)` is told after each tap. */
function pickRow(label, options, picked, change, many) {
  const box = el("div", undefined, "pick-row");
  box.setAttribute("role", "group");
  box.setAttribute("aria-label", label);
  // One chip for each option, with its words and picture.
  for (const [value, text, pic] of options) {
    const b = button(
      "",
      /** Tells the screen the pick changed, then shows which chips are pressed now. */
      () => {
        change(value);
        // Every chip is pressed or not, as the screen's list of picks says.
        for (const x of box.children) x.setAttribute("aria-pressed", String(picked().includes(x.dataset.value)));
      },
      "pick-chip"
    );
    b.dataset.value = value;
    // The check mark is decoration. A selected button keeps the same name and reports its state through aria-pressed.
    if (text) b.setAttribute("aria-label", text);
    if (pic) {
      const face = pic[0] === "@",
        p = el("span", face ? undefined : pic, "pick-pic" + (face ? " is-face" : ""));
      if (face) p.append(characterPortrait(pic.slice(1)));
      p.setAttribute("aria-hidden", "true");
      b.append(p);
    }
    b.append(el("span", text));
    b.setAttribute("aria-pressed", String(picked().includes(value)));
    box.append(b);
  }
  if (many) box.classList.add("is-many");
  // Choices with a picture stand in a grid of equal cards, the picture over its words, so nobody has to search a ragged row.
  if (options.some(([, , pic]) => pic)) box.classList.add("has-pictures");
  return box;
}
