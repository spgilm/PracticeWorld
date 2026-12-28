/**
 * story-levels.js — How much help a story gives (roadmap item 112).
 *  - With help: choices keep their order, and Gus points at one that is good to try first.
 *  - On my own: the order is mixed, so the best answer isn't always on top.
 *  - Like real life: also mixed, and one small surprise happens, such as noise or a rushed reply.
 */
const storyLevels = (() => {
  "use strict";
  const KEY = "practiceworld.story-help.v1";
  const levels = Object.freeze([
    ["help", "With help", "Gus shows one answer that is good to try."],
    ["own", "On my own", "You choose. The order is mixed."],
    ["real", "Like real life", "Something unexpected happens."]
  ]);
  /** A repeatable number from text, so going back shows the same order. */
  const seedOf = text => {
    let h = 2166136261;
    // Mix each character's code into the number, the FNV-1a way.
    for (const ch of String(text)) {
      h ^= ch.codePointAt(0);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  };
  /** The choices in a mixed order. The same seed gives the same order. */
  function mix(list, seed) {
    const out = [...list];
    let s = seedOf(seed);
    // Shuffle with a seeded number maker, the Fisher–Yates way.
    for (let i = out.length - 1; i > 0; i--) {
      s = (Math.imul(s ^ (s >>> 15), 2246822507) + i) >>> 0;
      const j = s % (i + 1);
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  }
  const a = (label, feedback) => Object.freeze({ label, feedback });
  const s = (id, places, text, ...choices) => Object.freeze({ id, places, text, choices });
  /** Each surprise has three answers that all work. The story then goes on where it was. */
  const surprises = Object.freeze([
    s(
      "tray",
      ["cafe", "breakroom", "restaurant", "kitchen", "theater", "centerhall", "gym"],
      "Someone drops a tray. It is very loud.",
      a("Take a breath and keep going", "Your heart slows down. You are ready."),
      a("Cover my ears for a moment", "The noise stops. You look up again."),
      a("Say “Can we wait a second?”", "They nod and wait with you.")
    ),
    s(
      "truck",
      ["street", "crossing", "pickup", "bus", "stop", "park", "yard", "garden"],
      "A truck goes by, and you can’t hear.",
      a("Wait until it passes", "Now it is quiet enough to talk."),
      a("Say “Can you say that again?”", "They say it again, a little louder."),
      a("Point to a quieter spot", "You both step over. That is better.")
    ),
    s(
      "rush",
      ["store", "checkout", "warehouse", "office", "mailroom", "pharmacy", "postoffice", "bank", "salon"],
      "The other person talks very fast and looks at the clock.",
      a("Say “Please say that slower”", "They slow down and look at you."),
      a("Say “Give me a minute to think”", "They say, “Sure, take your time.”"),
      a("Ask them to write it down", "They write it on a small note for you.")
    ),
    s(
      "phone",
      ["home", "office", "breakroom", "library", "classroom", "leasing", "idoffice"],
      "Your phone buzzes in the middle of it.",
      a("Leave it for later", "You keep your mind on what is happening."),
      a("Say “Excuse me” and turn the sound off", "They smile. Now it is quiet."),
      a("Check that it isn’t urgent, then put it away", "It can wait. You look up again.")
    ),
    s(
      "helper",
      ["clinic", "urgentcare", "store", "stop", "restaurant", "leasing", "bank"],
      "The other person starts talking to the person beside you, not to you.",
      a("Say “Please talk to me”", "They turn to you and say sorry."),
      a("Show my card: “I can answer for myself”", "They read it and look at you."),
      a("Raise my hand and wait", "They notice, and it is your turn.")
    ),
    s(
      "wait",
      ["clinic", "urgentcare", "postoffice", "idoffice", "pharmacy", "laundromat", "hallway"],
      "There is a wait. Nobody says how long.",
      a("Ask “How long will it be?”", "They say about ten minutes. That helps."),
      a("Do something calm while I wait", "You listen to a song. The time goes by."),
      a("Tell them I’ll wait outside", "They promise to come and get you.")
    ),
    s(
      "crowd",
      ["store", "street", "theater", "centerhall", "bus", "busride", "stop", "gym", "laundromat"],
      "More people come in. It feels crowded.",
      a("Move to the side", "You have more room there."),
      a("Put on my headphones for a minute", "It feels calmer now."),
      a("Say “I need a little space, please”", "The person next to you steps back.")
    ),
    s(
      "name",
      [],
      "The other person calls you by the wrong name.",
      a("Say my name kindly", "They say it right this time."),
      a("Let it go for now", "You can tell them later if you want."),
      a("Point to my name tag or card", "They read it and say, “Oh, sorry!”")
    )
  ]);
  /** A surprise that fits the place. The same story and turn give the same one. */
  function surprise(story, turn = 0) {
    const fits = surprises.filter(x => x.places.includes(story.setting)),
      pool = fits.length ? fits : surprises.filter(x => !x.places.length);
    return pool[(seedOf(story.id) + turn) % pool.length];
  }
  return { KEY, levels, seedOf, mix, surprises, surprise };
})();
if (typeof module === "object" && module.exports) module.exports = storyLevels;
