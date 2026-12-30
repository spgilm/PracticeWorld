/** health-cards.js — A card for a visit and a card for the hospital (roadmap item 142), what was answered at the visit, and practice for a break signal. The person picks what goes on the cards. Empty parts are left out. */
const healthCards = (() => {
  "use strict";
  const KEY = "practiceworld.health-cards.v1",
    TEXT = 120;
  const f = (id, name, ...picks) => Object.freeze({ id, name, picks: Object.freeze(picks) });
  const cards = Object.freeze({
    visit: {
      title: "My visit card",
      about: "Take it to a doctor, dentist or eye exam.",
      fields: [
        f("why", "Why I’m here", "A check-up", "Something hurts", "I feel sick", "My medicine", "I need a form"),
        f(
          "ask",
          "What I want to ask",
          "What is this medicine for?",
          "Will it hurt?",
          "What happens next?",
          "When do I come back?",
          "Can I say no?"
        ),
        f(
          "helps",
          "What helps me at a visit",
          "Tell me before you touch me",
          "Go slowly",
          "Show me first",
          "Let me hold something",
          "Turn down the lights",
          "Let my support person stay"
        ),
        f("break", "How I ask for a break", "I put my hand up", "I say stop", "I show a card", "I turn away")
      ]
    },
    hospital: {
      title: "My hospital card",
      about: "For anyone who takes care of me when I’m in the hospital.",
      fields: [
        f(
          "talk",
          "How I communicate",
          "I talk",
          "I use a device",
          "I use pictures",
          "I use signs",
          "I type or write",
          "Give me time to answer"
        ),
        f("yes", "How I say yes and no", "I say it", "I nod or shake my head", "I point", "I look at my choice", "I squeeze your hand"),
        f(
          "helps",
          "What helps me",
          "Quiet",
          "Headphones",
          "A blanket",
          "My own pillow",
          "Knowing the plan",
          "The door open",
          "The lights low"
        ),
        f(
          "upset",
          "What upsets me",
          "Loud alarms",
          "Being touched without asking",
          "Needles",
          "Many people at once",
          "Not knowing what is next"
        ),
        f(
          "body",
          "How I eat, drink and move",
          "I eat by myself",
          "Cut my food for me",
          "I drink with a straw",
          "I walk by myself",
          "I use a wheelchair",
          "Help me get up"
        ),
        f("call", "Who to call", "My family", "My staff", "My guardian", "A friend")
      ]
    }
  });
  /** Text made safe and cut to size; anything that isn't text becomes empty. */
  const text = value =>
    typeof value === "string"
      ? value
          .replace(/[\u0000-\u001f<>]/g, " ")
          .replace(/\s+/g, " ")
          .trim()
          .slice(0, TEXT)
      : "";
  /** Saved health cards made safe: only the known cards and fields, with text cut to size. */
  function clean(raw) {
    const out = {};
    // For each known card...
    for (const [id, card] of Object.entries(cards)) {
      out[id] = {};
      // ...keep only its known fields, as short text.
      for (const field of card.fields) {
        const v = raw?.[id]?.[field.id];
        out[id][field.id] = { picks: (Array.isArray(v?.picks) ? v.picks : []).filter(p => field.picks.includes(p)), own: text(v?.own) };
      }
    }
    return out;
  }
  /** What prints: only the parts with something in them. */
  const lines = (id, data) =>
    cards[id].fields
      .map(field => ({
        name: field.name,
        items: [...data[id][field.id].picks, ...(data[id][field.id].own ? [data[id][field.id].own] : [])]
      }))
      .filter(x => x.items.length);
  /** The questions on the visit card, picked and in the person's own words. */
  const questions = data => {
    const { picks, own } = data.visit.ask;
    return [...picks, ...(own ? [own] : [])];
  };
  /** After the visit: which questions were answered and which are still open. It adds no advice, and nothing is kept (594). */
  const takeaway = (asked, answered) =>
    [
      { name: "Answered", items: asked.filter(q => answered.includes(q)) },
      { name: "Still open", items: asked.filter(q => !answered.includes(q)) }
    ].filter(part => part.items.length);

  /**
   * Try my break signal with Dana (595). The signal always works, at any part of the check. She waits until the person
   * chooses, and nothing goes on by itself.
   */
  const signal = {
    parts: [
      "Dana looks at your left arm.",
      "Dana looks at your right arm.",
      "Dana writes down what she saw. She has one more thing to look at."
    ],
    start: () => ({ step: "going", part: 0 }),
    /** What happens now, and what the person can do. `mine` are the signals on their card. */
    view({ step, part, waited }, mine = []) {
      const mySignals = (mine.length ? mine : ["I put my hand up"]).map(s => ["signal", s]);
      return {
        going: {
          words: signal.parts[part] + " Use your signal whenever you want a break.",
          choices: [...mySignals, ["on", "I’m fine. Keep going"]]
        },
        waiting: {
          words: waited
            ? "Dana still waits. There’s no hurry."
            : "Dana stops right away. “I see your signal,” she says. She waits for you.",
          choices: [
            ["on", "Go on"],
            ["longer", "I need more time"],
            ["stop", "Stop for today"]
          ]
        },
        stopped: { words: "“OK. We stop for today,” says Dana. “You can come back another day.”", choices: [["again", "Try it again"]] },
        finished: { words: "Dana is done. You could use your signal the whole time.", choices: [["again", "Try it again"]] }
      }[step];
    },
    /** A press that isn't offered changes nothing. */
    choose(state, id) {
      const { step, part } = state;
      if (step === "going" && id === "signal") return { step: "waiting", part };
      if (step === "going" && id === "on") return part + 1 < signal.parts.length ? { step, part: part + 1 } : { step: "finished", part };
      if (step === "waiting" && id === "longer") return { step, part, waited: true };
      if (step === "waiting" && id === "on") return { step: "going", part };
      if (step === "waiting" && id === "stop") return { step: "stopped", part };
      if (["stopped", "finished"].includes(step) && id === "again") return signal.start();
      return state;
    }
  };
  return { KEY, TEXT, cards, clean, lines, questions, takeaway, signal };
})();
if (typeof module === "object" && module.exports) module.exports = healthCards;
