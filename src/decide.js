/** decide.js — Help me decide (roadmap item 153). The person puts each card where it belongs for them. The board never adds up a score or picks an answer. */
const decideKit = (() => {
  "use strict";
  const KEY = "practiceworld.decisions.v1",
    MAX = 20;
  const bins = Object.freeze([
    ["good", "Good for me", "👍"],
    ["hard", "Hard for me", "👎"],
    ["none", "Doesn’t matter to me", "🤷"],
    ["unknown", "I need more information", "❓"]
  ]);
  /** One decision to practice, frozen: its id, title, picture and its cards, each with a side and words. */
  const d = (id, title, pic, ...cards) =>
    Object.freeze({ id, title, pic, cards: Object.freeze(cards.map(([p, t], i) => Object.freeze([id + i, t, p]))) });
  const examples = Object.freeze([
    d(
      "job",
      "A new job",
      "💼",
      ["💵", "More money"],
      ["⏰", "I start at 6 in the morning"],
      ["🚌", "Two buses to get there"],
      ["👥", "I meet new people"],
      ["🔊", "It’s loud"],
      ["📅", "More days a week"],
      ["🏅", "I learn something new"],
      ["👋", "I leave people I know"]
    ),
    d(
      "roommate",
      "Living with a roommate",
      "🏠",
      ["💵", "I pay less rent"],
      ["🗣️", "Someone to talk to"],
      ["🔊", "Less quiet"],
      ["🧹", "We share the chores"],
      ["🍳", "We share the kitchen"],
      ["🚪", "Less time alone"],
      ["🐈", "They have a cat"]
    ),
    d(
      "haircut",
      "A big change to my hair",
      "💇",
      ["✨", "A new look"],
      ["🚿", "Easy to wash"],
      ["😬", "I may not like it"],
      ["🌱", "It grows back"],
      ["💵", "It costs money"],
      ["👀", "People will notice"]
    ),
    d(
      "trip",
      "A trip with friends",
      "🧳",
      ["🏖️", "I see a new place"],
      ["🛏️", "I sleep in a new bed"],
      ["💵", "It costs money"],
      ["🧑‍🤝‍🧑", "Time with friends"],
      ["🔄", "My days will be different"],
      ["📷", "Good pictures"]
    ),
    d(
      "class",
      "Taking a class",
      "🎨",
      ["🏅", "I learn something"],
      ["🌙", "It’s in the evening"],
      ["👥", "A room full of people"],
      ["📝", "There is homework"],
      ["😊", "It could be fun"],
      ["🚌", "I need a ride"]
    ),
    d(
      "tell",
      "Telling work about my disability",
      "🧩",
      ["🤝", "I can ask for changes that help"],
      ["💬", "I don’t have to hide it"],
      ["👀", "Someone may treat me in a new way"],
      ["🔒", "It’s private, and I like that"],
      ["📝", "My boss may ask for a note"],
      ["🧘", "I may feel less stress"]
    )
  ]);
  const ask = Object.freeze([
    ["family", "Someone in my family", "👪"],
    ["friend", "A friend", "🧑‍🤝‍🧑"],
    ["staff", "My staff or coach", "🧑‍🏫"],
    ["did", "Someone who has done it", "🙋"],
    ["me", "Just me", "🧠"]
  ]);
  const choices = Object.freeze([
    ["yes", "Yes", "✅"],
    ["no", "No", "❌"],
    ["try", "Try it for a week", "📅"],
    ["notyet", "Not yet", "⏳"]
  ]);
  /** The cards as a set for the sort board. Every place is right. */
  const board = example => ({
    title: example.title,
    bins,
    items: example.cards.map(([id, text, pic]) => [id, text, pic, bins.map(b => b[0]), ""])
  });
  /** A decision preview belongs to one person. Moving a card or marking one priority never ranks the choices. */
  function summary(cards, placed, priority) {
    /** List cards for one column in the original order. */
    const inBin = id => cards.filter(([key]) => placed[key] === id).map(([, name]) => name);
    return {
      good: inBin("good"),
      hard: inBin("hard"),
      unknown: inBin("unknown"),
      priority: cards.find(([key]) => key === priority)?.[1] || ""
    };
  }
  const find = id => examples.find(e => e.id === id);
  /** The person's own words, without code and at most `n` letters. */
  const text = (v, n) =>
    typeof v === "string"
      ? v
          .replace(/[\u0000-\u001f<>]/g, " ")
          .replace(/\s+/g, " ")
          .trim()
          .slice(0, n)
      : "";
  /** The saved decisions that still make sense. */
  const clean = raw =>
    (Array.isArray(raw) ? raw : [])
      .filter(x => x && choices.some(c => c[0] === x.choice) && text(x.title, 60) && /^\d{4}-\d{2}-\d{2}$/.test(x.date))
      .map(x => ({
        title: text(x.title, 60),
        choice: x.choice,
        date: x.date,
        good: (Array.isArray(x.good) ? x.good : [])
          .map(t => text(t, 60))
          .filter(Boolean)
          .slice(0, 12),
        hard: (Array.isArray(x.hard) ? x.hard : [])
          .map(t => text(t, 60))
          .filter(Boolean)
          .slice(0, 12)
      }))
      .slice(0, MAX);
  /** The decisions kept on this device. */
  const load = storage => {
    try {
      return clean(JSON.parse(storage.getItem(KEY) || "[]"));
    } catch {
      return [];
    }
  };
  /** Keeps them on this device. Returns false when the browser won't. */
  const save = (storage, list) => {
    try {
      storage.setItem(KEY, JSON.stringify(clean(list)));
      return true;
    } catch {
      return false;
    }
  };
  return { KEY, MAX, bins, examples, ask, choices, board, summary, find, clean, load, save };
})();
if (typeof module === "object" && module.exports) module.exports = decideKit;
