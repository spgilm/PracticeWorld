/**
 * fish-look.js — A closer look at a fish (790): what to look for on each one, and what two of them have in common.
 * The words follow the drawings in ui-fishing.js. The names and facts are in hobby-rules.js.
 */
const fishLook = (() => {
  "use strict";
  /** For each fish: what someone can see on it, and the fish that people mix it up with most. */
  const looks = Object.freeze({
    bluegill: { marks: ["a round body", "an orange belly"], like: "shiner" },
    perch: { marks: ["a yellow belly", "dark stripes"], like: "shiner" },
    shiner: { marks: ["a round body", "a yellow belly"], like: "bluegill" },
    bass: { marks: ["a pale belly", "one dark line along its side"], like: "rainbow" },
    pickerel: { marks: ["a long, thin body", "marks like a chain"], like: "bass" },
    brook: { marks: ["dots", "an orange belly"], like: "rainbow" },
    rainbow: { marks: ["dots", "a pale belly", "a pink stripe"], like: "brook" },
    bullhead: { marks: ["whiskers", "plain brown sides"], like: "brook" }
  });
  /**
   * Which fish to compare with: the one that looks most like it, then others that someone has met, up to three.
   * @param {string} id The fish in hand.
   * @param {Object<string, number>} met How often each fish was met.
   */
  const others = (id, met) => {
    const like = looks[id].like;
    return [like, ...Object.keys(looks).filter(x => x !== id && x !== like && met[x])].slice(0, 3);
  };
  const list = marks => marks.join(" and ");
  /** What two fish share and what only one of them has, as short sentences. `name` gives a fish's name in lower case. */
  function compare(a, b, name) {
    const both = looks[a].marks.filter(m => looks[b].marks.includes(m)),
      only = id => looks[id].marks.filter(m => !both.includes(m));
    return [
      both.length ? "Both have " + list(both) + "." : "They don’t have the same marks.",
      ...[a, b].filter(id => only(id).length).map(id => "Only the " + name(id) + " has " + list(only(id)) + ".")
    ];
  }
  return { looks, others, compare };
})();
if (typeof module === "object" && module.exports) module.exports = fishLook;
