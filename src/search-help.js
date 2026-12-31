/**
 * search-help.js — What helps with a list of results (roadmap items 821–830): asking what someone means, showing one kind,
 * counting each word alone, telling two look-alikes apart, and where a result has its picture in the menu. Pure rules. The
 * screen is in ui-search.js and ui-search-help.js.
 */
const searchHelp = (() => {
  "use strict";
  /** One name for a result. An activity is the same thing on Play and on Practice. */
  const keyOf = entry => (entry.type === "skill" ? "tile" : entry.type) + ":" + entry.id;

  /* ---- One word, more than one meaning (821) ---- */
  const meanings = Object.freeze([
    {
      words: ["locked", "lock", "lockout"],
      ask: "Locked out of what?",
      picks: [
        { label: "A door", scene: "lost-keys", first: ["tile:lost-keys", "tile:my-door"] },
        { label: "A phone", scene: "lost-phone", first: ["tile:lost-phone", "tile:practice-phone"] },
        { label: "An account", scene: "phone-safety", first: ["kit:recover", "story:skill-dg-locked"] }
      ]
    },
    {
      words: ["lost", "missing"],
      ask: "What is lost?",
      picks: [
        { label: "My keys", scene: "lost-keys", first: ["tile:lost-keys"] },
        { label: "My phone", scene: "lost-phone", first: ["tile:lost-phone", "story:skill-lost-phone"] },
        { label: "My group", scene: "find-group", first: ["tile:find-group"] },
        { label: "I am", scene: "openTravelTraining", first: ["story:skill-lost-place", "tile:town-map"] }
      ]
    }
  ]);
  /** The question to ask about these words, or null when they are clear. */
  const meaningOf = text => {
    const words = searchWords().asked(text);
    return meanings.find(m => m.words.some(w => words.includes(w))) || null;
  };
  /** search-index.js, in the browser and in a test. */
  const searchWords = () => (typeof searchIndex === "undefined" ? require("./search-index.js") : searchIndex);
  /** The results with these on top. Nothing is taken out, and one that wasn't found yet comes in. */
  function lift(found, keys, all) {
    const first = keys.map(k => found.find(e => keyOf(e) === k) || all.find(e => keyOf(e) === k)).filter(Boolean);
    return [...first, ...found.filter(e => !first.includes(e))];
  }

  /* ---- Things to do, or stories (823) ---- */
  /** Kinds that are neither a story nor something to try: they show when nothing is filtered. */
  const neither = new Set(["job", "course", "setting", "tool"]);
  const kindOf = type => (["story", "chapter"].includes(type) ? "story" : neither.has(type) ? "" : "do");
  const only = (found, kind) => (kind === "all" ? found : found.filter(e => kindOf(e.type) === kind));
  /** Whether there is something to choose between. */
  const hasBoth = found => ["do", "story"].every(kind => found.some(e => kindOf(e.type) === kind));

  /* ---- Words as pieces (827 and 828) ---- */
  /** The words without one of them. */
  const without = (text, word) => {
    const words = String(text).trim().split(/\s+/),
      at = words.findIndex(w => w.toLowerCase() === word.toLowerCase());
    return words.filter((_, i) => i !== at).join(" ");
  };
  /** How many results each word has when it is alone, for words that have nothing together. A word without any is left out. */
  function alone(text, count) {
    const words = [...new Set(searchWords().asked(text))];
    return words.length < 2 ? [] : words.map(word => ({ word, matches: count(word) })).filter(w => w.matches);
  }

  /* ---- Two that are easy to mix up (829) ---- */
  const twins = Object.freeze([
    [
      {
        key: "tile:my-garden",
        does: "Six plots outside. Plant a seed, water it, and it grows while you’re away. Pick it when it’s ready."
      },
      { key: "tile:garden-beds", does: "Five pots. Look at what each plant needs now, and give it that." }
    ],
    [
      { key: "tile:music-maker", does: "Tap boxes to make a beat that goes round and round." },
      { key: "hobby:music", does: "Pick notes one at a time to make a tune." }
    ],
    [
      { key: "tile:paint", does: "Color a picture, or paint your own with brushes and stamps." },
      { key: "tile:art-studio", does: "Color small tiles, one at a time, to make a pattern." }
    ],
    [
      { key: "tile:pet-school", does: "Teach a pet a trick, one small step at a time." },
      { key: "tile:pet-room", does: "Look after one pet of your own. It grows and learns tricks as you care for it." }
    ]
  ]);
  /** Two look-alikes that are both in the results, or null. */
  const twinsIn = found => twins.find(pair => pair.every(t => found.some(e => keyOf(e) === t.key))) || null;

  /* ---- Someone's face (824) ---- */
  /** What someone is in, and what they are only talked about in. Things to do come before stories. */
  function withPerson(all, who) {
    const mine = keys => all.filter(e => keys.includes(keyOf(e))),
      /** Those of these keys that are here, things to do first. */
      pick = keys => [...only(mine(keys), "do"), ...only(mine(keys), "story")];
    return { in: pick(who?.in || []), named: pick(who?.named || []) };
  }

  /* ---- Where its picture is (830 and 840) ---- */
  /** Results that open from another activity's picture, by their kind. */
  const inside = Object.freeze({
    place: "main-street",
    recipe: "recipes",
    job: "careers",
    conversation: "conversations",
    call: "phone",
    video: "video",
    social: "social",
    chapter: "chapters"
  });
  /** Tools whose picture has a shorter name than the function that opens them. */
  const toolTiles = Object.freeze({
    openInterviewStudio: "interview",
    openMoneyPractice: "money-practice",
    openTravelTraining: "travel-training",
    openMyMeeting: "meeting",
    openFeelingsPractice: "feelings"
  });
  /** Older names that search uses for a picture with another name on its page. */
  const otherName = Object.freeze({ music: "music", gallery: "gallery", snack: "cafe-snack", shop: "grocery-game", pet: "pet-play" });
  /** The picture in the menu that leads to a result, or null when it has none of its own (a story, a setting, a staff course). */
  function tileOf(entry) {
    if (entry.type === "tile" || entry.type === "skill") return entry.id;
    if (entry.type === "moment") return entry.id.split("/")[0];
    if (entry.type === "tool") return toolTiles[entry.id] || null;
    if (entry.type === "hobby" || entry.type === "go") return otherName[entry.id] || null;
    return inside[entry.type] || null;
  }
  /** What starts over when the words change: it belonged to the words before. */
  const anew = Object.freeze({
    meant: null,
    kind: "all",
    open: [],
    pieces: false,
    adding: false,
    faces: false,
    manyFaces: false,
    twins: false
  });
  /** What is asked when Find something opens. */
  const fresh = Object.freeze({ ...anew, text: "", person: null, more: false, why: false, where: false });
  return { anew, fresh, keyOf, meanings, meaningOf, lift, kindOf, only, hasBoth, without, alone, twins, twinsIn, withPerson, tileOf };
})();
if (typeof module === "object" && module.exports) module.exports = searchHelp;
