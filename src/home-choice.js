/** home-choice.js — Three places to live, and what matters to me (roadmap item 159). None of them is best; each has good and hard things. */
const homeChoice = (() => {
  "use strict";
  const matters = Object.freeze([
    ["quiet", "It’s quiet", "🤫"],
    ["pets", "I can have a pet", "🐈"],
    ["bus", "It’s near the bus", "🚌"],
    ["bath", "My own bathroom", "🚿"],
    ["help", "Help is there at night", "🌙"],
    ["people", "People to talk to", "💬"],
    ["cost", "It costs less", "💵"],
    ["cook", "I cook what I want", "🍳"]
  ]);
  const h = (id, name, setting, cast, about, facts, rent) =>
    Object.freeze({ id, name, setting, cast, about, facts: Object.freeze(facts), rent });
  /** yes, no or some, with the reason in words. */
  const homes = Object.freeze([
    h(
      "alone",
      "My own apartment",
      "home",
      ["Player"],
      "One bedroom on the second floor. Staff visit twice a week.",
      {
        quiet: ["yes", "It’s just you."],
        pets: ["yes", "Cats are okay. Dogs are not."],
        bus: ["no", "The bus is a 15 minute walk."],
        bath: ["yes", "It’s all yours."],
        help: ["no", "You call someone if you need help at night."],
        people: ["no", "You’d plan time with friends."],
        cost: ["no", "You pay all of the rent."],
        cook: ["yes", "It’s your kitchen."]
      },
      "$850 a month"
    ),
    h(
      "roommate",
      "An apartment with a roommate",
      "kitchen",
      ["Player", "Omar"],
      "Two bedrooms. You and Omar share the kitchen and the living room.",
      {
        quiet: ["some", "Omar likes music, but he has headphones."],
        pets: ["no", "Omar is allergic to cats."],
        bus: ["yes", "The stop is right outside."],
        bath: ["no", "You share one bathroom."],
        help: ["some", "Omar is there, but he isn’t staff."],
        people: ["yes", "You’ll have someone to talk to."],
        cost: ["yes", "You each pay half."],
        cook: ["some", "You take turns with the stove."]
      },
      "$475 a month"
    ),
    h(
      "shared",
      "A shared home with staff",
      "centerhall",
      ["Player", "Casey", "Pat"],
      "Four people live here. Staff are there day and night.",
      {
        quiet: ["some", "It’s busy at dinner. Your room is quiet."],
        pets: ["some", "There’s one house cat."],
        bus: ["yes", "It’s a 3 minute walk."],
        bath: ["some", "Two people share each bathroom."],
        help: ["yes", "Someone is awake all night."],
        people: ["yes", "There’s always someone around."],
        cost: ["yes", "Part of your income pays for it."],
        cook: ["some", "You cook together on Tuesdays."]
      },
      "Depends on your income"
    )
  ]);
  const words = Object.freeze({ yes: "Yes", some: "Some", no: "No" });
  const questions = Object.freeze([
    "What do I pay for each month?",
    "Can I lock my door?",
    "Can friends come over? Can they stay the night?",
    "Who has a key to my room?",
    "What happens if I want to move out?",
    "Can I see it at night, too?"
  ]);
  /** A decision board made from one home and what the person said matters. */
  function cards(home, picked) {
    return (picked.length ? matters.filter(m => picked.includes(m[0])) : matters).map(([id, , pic]) => [pic, home.facts[id][1]]);
  }
  const find = id => homes.find(x => x.id === id);
  return { matters, homes, words, questions, cards, find };
})();
if (typeof module === "object" && module.exports) module.exports = homeChoice;
