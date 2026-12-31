/**
 * potted-plants.js — Potted plants: what each of the five pots needs next, what Walt says, and how the plants look.
 * What grows is kept in personal-world.js for this visit. The window is in ui-potted-plants.js.
 */
const pottedPlants = (() => {
  "use strict";
  /** A name, whether it is more than one, and what Walt says when someone offers him some. `no` means he says no, thank you. */
  const plants = Object.freeze({
    basil: { name: "Basil", some: "some basil", walt: "Thank you! This goes in my pasta sauce." },
    sunflower: { name: "Sunflower", some: "a sunflower", walt: "What a beauty. It goes in my window." },
    tomato: { name: "Tomato", some: "tomatoes", walt: "Just what my sandwich needed. Thank you!" },
    mint: { name: "Mint", some: "some mint", walt: "No, thank you. I have so much mint at home.", no: true },
    lavender: { name: "Lavender", some: "some lavender", walt: "Thank you! My sister will love the smell." }
  });
  const ids = Object.keys(plants);
  /** What one tap does. `stage` is undefined for an empty pot, then 0, 1 and 2. */
  const next = stage => (stage === undefined ? "plant" : stage < 2 ? "water" : "harvest");
  /** The button for one pot: what it does, then which plant. */
  const label = (id, stage) => ({ plant: "Plant ", water: "Water ", harvest: "Pick " })[next(stage)] + id;
  /** How the pot is now, in a few words. */
  const state = stage => ["Empty pot", "Seedling", "Growing", "Ready to pick"][stage === undefined ? 0 : stage + 1];
  /** What to say after a tap. `stage` is how the pot was before it. */
  const after = (id, stage) =>
    stage === undefined
      ? "You planted " + id + ". Now it needs water."
      : stage === 0
        ? "You watered the " + id + ". It’s growing."
        : stage === 1
          ? "The " + id + " is ready. Tap it to pick it."
          : "You picked " + plants[id].some + ". It’s in your basket.";
  /**
   * Moves a pot one place along the bench (794). Only the places change: what grows in each pot goes along with it.
   * @param {string[]} order The pots from left to right.
   * @param {number} by -1 for left, 1 for right.
   */
  function move(order, id, by) {
    const from = order.indexOf(id),
      to = from + by;
    if (from < 0 || to < 0 || to >= order.length) return order;
    const next = order.filter(x => x !== id);
    next.splice(to, 0, id);
    return next;
  }
  /** Where a pot stands, in words. */
  const place = (order, id) => {
    const at = order.indexOf(id);
    return (
      "The " +
      id +
      " is pot " +
      (at + 1) +
      " of " +
      order.length +
      ". " +
      (at ? "The " + order[at - 1] + " is on its left." : "It is the first one on the left.")
    );
  };
  /** What else someone can offer Walt when he said no to `id`: up to three other things in the basket (795). */
  const instead = (harvests, id) => ids.filter(x => x !== id && harvests[x]).slice(0, 3);
  /** A tip from Walt: first what is ready, then what is dry, then what is empty. */
  function tip(garden) {
    const ready = ids.find(id => garden[id] === 2),
      dry = ids.find(id => garden[id] === 0 || garden[id] === 1),
      empty = ids.find(id => garden[id] === undefined);
    if (ready) return "Walt: The " + ready + " looks ready to pick.";
    if (dry) return "Walt: The " + dry + " looks thirsty.";
    return "Walt: How about " + plants[empty].some + "? That pot is empty.";
  }
  // ── Art: one pot, 140 wide and 200 high. The soil is at 132. ──
  const G = "#3aad22",
    G2 = "#0f852f",
    line = (d, c, w) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`,
    dot = (x, y, rx, ry, c, more = "") => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}"${more}/>`,
    leaf = (x, y, size, turn, c = G) =>
      `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${size})"><path d="M0 0Q-15 -15 0 -38Q15 -15 0 0Z" fill="${c}"/><path d="M0 -3V-28" stroke="#ffffff" stroke-width="1.6" opacity=".45"/></g>`,
    /** The same drawing for several numbers. */
    each = (list, draw) => list.map(draw).join("");
  const seedling = line("M70 132V112", G2, 5) + leaf(70, 114, 0.6, -58) + leaf(70, 114, 0.6, 58);
  /** Each plant when it is growing (`full` is false) and when it is ready. */
  const grown = {
    /** Basil: a stem with leaves, bushier when ready. */
    basil: full =>
      line(`M70 132V${full ? 74 : 94}`, G2, 6) +
      each(
        full
          ? [
              [118, 1],
              [100, 1.1],
              [82, 1]
            ]
          : [
              [118, 0.85],
              [102, 0.75]
            ],
        ([y, s]) =>
          leaf(70, y, s, -72) + leaf(70, y, s, 72) + leaf(70, y - 4, s * 0.9, -34, "#5fc435") + leaf(70, y - 4, s * 0.9, 34, "#5fc435")
      ) +
      leaf(70, full ? 78 : 96, full ? 0.9 : 0.7, 0, "#76d443"),
    /** Sunflower: a tall stem with leaves, and the flower when ready. */
    sunflower: full =>
      line(`M70 132V${full ? 52 : 80}`, G2, 6) +
      leaf(70, 116, 1, -64) +
      leaf(70, 104, 1, 64) +
      (full
        ? each(
            [...Array(14).keys()],
            i =>
              `<ellipse cx="70" cy="16" rx="7" ry="17" fill="${i % 2 ? "#f6b81d" : "#fed059"}" transform="rotate(${i * (360 / 14)} 70 42)"/>`
          ) +
          dot(70, 42, 17, 17, "#6b4229") +
          dot(70, 42, 9, 9, "#8a5a36")
        : dot(70, 74, 11, 14, G2) + dot(70, 68, 6, 8, "#e6bc11")),
    /** Tomato: a vine on a stake, with tomatoes when ready. */
    tomato: full =>
      line("M70 134V34", "#cc8113", 5) +
      line(`M70 132Q58 112 70 96T70 ${full ? 48 : 74}`, G2, 5) +
      each(full ? [114, 94, 74, 58] : [114, 94], (y, i) => leaf(70, y, 0.8, i % 2 ? 66 : -66) + leaf(70, y - 4, 0.65, i % 2 ? -72 : 72)) +
      each(
        full
          ? [
              [48, 112],
              [92, 104],
              [52, 80],
              [90, 74]
            ]
          : [
              [54, 104],
              [88, 88]
            ],
        /** One tomato: red with a shine when ready; before that, a yellow flower. */
        ([x, y]) =>
          full
            ? dot(x, y, 12, 11, "#d4322a") +
              dot(x - 4, y - 4, 3.4, 2.6, "#ff998e") +
              line(`M${x - 5} ${y - 10}L${x} ${y - 6}L${x + 5} ${y - 10}`, G2, 3)
            : each(
                [0, 72, 144, 216, 288],
                a => `<ellipse cx="${x}" cy="${y - 5}" rx="3" ry="5" fill="#fed857" transform="rotate(${a} ${x} ${y})"/>`
              )
      ),
    /** Mint: a few stems of leaves, more when ready. */
    mint: full =>
      each(full ? [-24, -9, 9, 24] : [-14, 14], (lean, i) => {
        const top = full ? 62 + (i % 2) * 10 : 88,
          at = t => [70 + lean * (0.35 + t), 132 - (132 - top) * t];
        return (
          line(`M${70 + lean * 0.35} 132L${at(1).join(" ")}`, "#1b9560", 4) +
          each(full ? [0.35, 0.62, 0.88] : [0.45, 0.85], t => leaf(...at(t), 0.55, -60, "#10cc8e") + leaf(...at(t), 0.55, 60, "#10b47d")) +
          leaf(...at(1), 0.5, 0, "#54e2aa")
        );
      }),
    /** Lavender: thin stems that end in purple flowers, more when ready. */
    lavender: full =>
      each(full ? [-34, -22, -10, 0, 10, 22, 34] : [-20, -7, 7, 20], (lean, i) => {
        const top = full ? 58 + (i % 2) * 12 : 92,
          x = t => round(70 + lean * (0.3 + 0.7 * t)),
          y = t => round(132 - (132 - top) * t);
        return (
          line(`M${x(0)} 132L${x(1)} ${y(1)}`, "#70a564", 3) +
          (full
            ? each(
                [0.62, 0.71, 0.8, 0.89, 0.98],
                /** Two lavender buds along a stem. */
                (t, n) =>
                  dot(x(t) - 3, y(t), 4, 4.6, n % 2 ? "#9262ec" : "#af7fff") +
                  dot(x(t) + 3, y(t) - 3, 4, 4.6, n % 2 ? "#af7fff" : "#9262ec")
              )
            : dot(x(1), y(1), 4, 7, "#93ba7a"))
        );
      })
  };
  const round = n => +n.toFixed(1);
  /** What the plant will be, on a small sign in the pot. */
  const picture = {
    basil: leaf(0, 14, 0.75, 0),
    sunflower:
      each(
        [0, 45, 90, 135, 180, 225, 270, 315],
        a => `<ellipse cx="0" cy="-10" rx="4.4" ry="8" fill="#f6b81d" transform="rotate(${a})"/>`
      ) + dot(0, 0, 6.5, 6.5, "#6b4229"),
    tomato: dot(0, 1, 12, 11, "#d4322a") + line("M-6 -9L0 -5L6 -9", G2, 3),
    mint: leaf(0, 12, 0.6, -38, "#10cc8e") + leaf(0, 12, 0.6, 38, "#10b47d") + leaf(0, 12, 0.6, 0, "#54e2aa"),
    lavender: line("M0 14V-2", "#70a564", 3) + each([4, -1, -6, -11], y => dot(-3.4, y, 4, 4, "#9262ec") + dot(3.4, y - 2, 4, 4, "#af7fff"))
  };
  /** A small sign in the pot with the plant's name. */
  const sign = id =>
    line("M70 136V108", "#a9784a", 5) +
    `<rect x="46" y="62" width="48" height="48" rx="8" fill="#fffaf0" stroke="#8a5a3c" stroke-width="3"/><g transform="translate(70 87)">${picture[id]}</g>`;
  const pot =
    '<path d="M28 138H112L100 194H40Z" fill="#e1690e"/><path d="M96 138H112L100 194H88Z" fill="#ba5205" opacity=".55"/><rect x="22" y="126" width="96" height="18" rx="6" fill="#d98c5f" stroke="#9f4500" stroke-width="2.5"/><path d="M28 144L40 194H100L112 144" fill="none" stroke="#9f4500" stroke-width="2.5"/>' +
    dot(70, 132, 41, 6, "#5b3e2c");
  /** A drop of water or a star above the plant: what it needs, without reading. */
  const cue = stage =>
    stage === 2
      ? each(
          [
            [18, 70, 1],
            [122, 52, 1.2],
            [118, 104, 0.8]
          ],
          ([x, y, s]) =>
            `<path d="M0 -11L3 -3L11 0L3 3L0 11L-3 3L-11 0L-3 -3Z" fill="#fed252" stroke="#a97801" stroke-width="1.6" transform="translate(${x} ${y}) scale(${s})"/>`
        )
      : stage === undefined
        ? ""
        : '<path d="M118 62Q106 80 106 88A12 12 0 0 0 130 88Q130 80 118 62Z" fill="#1aa4ed" stroke="#005f98" stroke-width="2.5"/><path d="M112 88A6 6 0 0 0 117 94" stroke="#ffffff" stroke-width="2.6" fill="none" stroke-linecap="round"/>';
  /** One pot as SVG markup, 140 by 200. */
  const art = (id, stage) =>
    pot +
    (stage === undefined ? sign(id) : stage === 0 ? seedling : grown[id](stage === 2)) +
    dot(70, 135, 36, 3.6, "#6f4d37") +
    cue(stage);
  /** What someone picked, for the basket: 60 by 60. */
  const picked = id => `<g transform="translate(30 32) scale(1.5)">${picture[id]}</g>`;
  return { plants, ids, next, label, state, after, move, place, instead, tip, art, picked };
})();
if (typeof module === "object" && module.exports) module.exports = pottedPlants;
