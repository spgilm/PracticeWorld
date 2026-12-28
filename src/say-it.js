/**
 * say-it.js — "Say it my way": matches what someone typed, built or said to the closest choice in a story (roadmap item 114).
 * It compares words, counts words that mean the same, and gives more weight to words only one choice has. When it isn't
 * sure it says so, and the story asks again. It never guesses. Nothing is saved or sent.
 */
const sayIt = (() => {
  "use strict";
  const small = new Set(
    "a an the i i'm im me my mine we you your it its it's is are am be do does did to of in on at for with and or but so that this these those will would could can just please then than now what if up out some".split(
      " "
    )
  );
  /** Words that mean about the same in these stories. The first one stands for the group. */
  const groups = [
    "ask question wonder",
    "tell say talk speak explain mention let",
    "help support assist",
    "sorry apologize apology",
    "wait stay patient",
    "leave go walk away exit home",
    "call phone ring",
    "text message write note send",
    "stop quit enough",
    "yes yeah yep sure okay ok agree fine",
    "no nope nah don't dont not never refuse",
    "break rest pause breathe breath calm relax",
    "boss supervisor manager walt pat morgan",
    "friend buddy pal",
    "fix repair correct",
    "angry mad yell shout scream",
    "show point",
    "again repeat",
    "slow slower slowly",
    "take grab get bring",
    "give hand offer",
    "buy pay purchase",
    "look check see find search",
    "start begin",
    "keep continue",
    "ignore nothing quiet silent",
    "thanks thank",
    "happy glad good nice great",
    "move switch change",
    "tip money dollar cash",
    "together both",
    "later another time tomorrow",
    "police 911 emergency",
    "doctor nurse",
    "new different other",
    "sit seat join",
    "hi hello introduce name"
  ].map(g => g.split(" "));
  const root = new Map(groups.flatMap(g => g.map(w => [w, g[0]])));
  /** A word without -ing at the end, so walking and walk match. */
  const stem = w =>
    w.length > 5 && w.endsWith("ing")
      ? w.slice(0, -3)
      : w.length > 4 && w.endsWith("ed")
        ? w.slice(0, -2)
        : w.length > 4 && w.endsWith("es")
          ? w.slice(0, -2)
          : w.length > 3 && w.endsWith("s") && !w.endsWith("ss")
            ? w.slice(0, -1)
            : w;
  /** Text for matching: lower case, no accents, letters, digits and apostrophes only, split into words. */
  const plain = t =>
    String(t ?? "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/\p{M}/gu, "")
      .replace(/[’]/g, "'")
      .replace(/[^a-z0-9' ]+/g, " ")
      .split(/\s+/)
      .map(w => w.replace(/^'+|'+$/g, ""))
      .filter(Boolean);
  /** Meaningful words, each with its own form and the group it belongs to. */
  const tokens = t => {
    const all = plain(t).filter(w => !small.has(w));
    return all.map(w => ({ word: stem(w), group: root.get(w) || root.get(stem(w)) || null }));
  };
  /** Every choice with how close it is, the closest first. Empty when there is nothing to compare. */
  function rank(choices, text) {
    const said = tokens(text);
    if (!said.length) return [];
    const have = choices.map(c => tokens(c.label));
    // A word that only one choice has says more than a word they all share.
    const weight = t => {
      const n = have.filter(list => list.some(x => x.word === t.word || (t.group && x.group === t.group))).length;
      return n ? 1.4 / n : 0;
    };
    /** How well what was said matches each way of saying it. Rare words count more. */
    const scores = have.map(list => {
      let sum = 0;
      // Add up the weight of each word said that this way of saying it has.
      for (const t of said) {
        if (list.some(x => x.word === t.word)) sum += weight(t);
        else if (t.group && list.some(x => x.group === t.group)) sum += weight(t) * 0.85;
      }
      return sum / Math.sqrt(Math.max(1, Math.min(said.length, list.length)));
    });
    return scores.map((s, at) => ({ s, at })).sort((a, b) => b.s - a.s || a.at - b.at);
  }
  /**
   * @param {{label:string}[]} choices What the story offers now.
   * @param {string} text What the person said.
   * @returns {{at:number}|null} The position in `choices`, or null when it isn't clear.
   */
  function match(choices, text) {
    const [best, next] = rank(choices, text);
    if (!best || best.s < 0.45 || (next && best.s < next.s * 1.25)) return null;
    return { at: best.at };
  }
  /** When it isn't clear: one or two choices to ask about, so the person decides what they meant (item 254). */
  function maybe(choices, text) {
    if (match(choices, text)) return [];
    const order = rank(choices, text);
    return order
      .filter(x => x.s >= 0.25 && x.s >= order[0].s * 0.6)
      .slice(0, 2)
      .map(x => x.at);
  }
  return { match, maybe, tokens };
})();
if (typeof module === "object" && module.exports) module.exports = sayIt;
