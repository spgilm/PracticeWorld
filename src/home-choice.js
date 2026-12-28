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
  /** One home to visit, frozen: its id, name, place, people, what it is like, its facts and the rent. */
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
  const words = Object.freeze({ yes: "Yes", some: "Some", no: "No", unknown: "Not known yet" });
  /** Where each home's bus stop is on the Travel training map. Only the roommate apartment needs a change of bus (556). */
  const stops = Object.freeze({ alone: "bank", roommate: "home", shared: "grocery" });
  /** What isn't known about a home until someone asks at a viewing (557). The answer is in its facts. */
  const unknown = Object.freeze({ alone: ["pets"], roommate: ["quiet"], shared: [] });
  /** What each month costs besides the rent, for the two listings with a rent. null: not known yet (559). */
  const bills = Object.freeze({
    alone: { rent: 850, heat: 0, power: 45, internet: null },
    roommate: { rent: 475, heat: 30, power: 25, internet: 0 }
  });
  /** What a second visit, in the evening, shows (560). The first impression stays beside it. */
  const evening = Object.freeze({
    alone: "In the evening, the street is quiet, but the light in the hall is out.",
    roommate: "In the evening, Omar’s music is on. He turns it down when you ask.",
    shared: "In the evening, dinner is busy and loud. After 8, the house is calm."
  });
  /** A sample bedroom: where a bed and a work table can go. Next to the door blocks the doorway (558). */
  const spots = Object.freeze([
    ["window", "By the window"],
    ["wall", "Along the far wall"],
    ["door", "Next to the door"]
  ]);
  const questions = Object.freeze([
    "What do I pay for each month?",
    "Can I lock my door?",
    "Can friends come over? Can they stay the night?",
    "Who has a key to my room?",
    "What happens if I want to move out?",
    "Can I see it at night, too?"
  ]);
  /** One fact about a home. Until it has been asked at a viewing, an unknown one says so (557). */
  const fact = (home, id, asked = []) =>
    unknown[home.id].includes(id) && !asked.includes(id) ? ["unknown", "Not known yet. Ask at a viewing."] : home.facts[id];
  /** A decision board made from one home and what the person said matters. */
  function cards(home, picked, asked = []) {
    return (picked.length ? matters.filter(m => picked.includes(m[0])) : matters).map(([id, , pic]) => [pic, fact(home, id, asked)[1]]);
  }
  /** The trip from a home to the fictional job at the Job Center, leaving at 7:30 (556). */
  function commute(home, travel) {
    const trip = travel.plan(stops[home.id], "jobs", 450);
    return {
      minutes: trip.arrive - 450,
      change: trip.legs.length > 1 ? travel.stops[trip.legs[1].from] : null,
      steps: travel.steps(trip)
    };
  }
  /** A month's total: the rent, and the bills too if they are counted. Bills not known yet are listed, not guessed (559). */
  function monthly(home, counted) {
    const b = bills[home.id];
    if (!b) return null;
    const extra = ["heat", "power", "internet"];
    return {
      total: b.rent + (counted ? extra.reduce((sum, k) => sum + (b[k] || 0), 0) : 0),
      unknown: extra.filter(k => b[k] === null)
    };
  }
  /** Whether the doorway stays clear with the bed and table where they are (558). They can't share a spot. */
  const layout = (bed, table) => ({ fits: bed !== table, clear: bed !== "door" && table !== "door" });
  const find = id => homes.find(x => x.id === id);
  return { matters, homes, words, questions, cards, find, fact, commute, monthly, layout, spots, evening, bills, unknown, stops };
})();
if (typeof module === "object" && module.exports) module.exports = homeChoice;
