/**
 * skillplay.js — Hands-on object transitions and contextual helper replies for daily and kitchen skills. Preserve underlying domain validation.
 * See docs/ARCHITECTURE.md and docs/MODULE_REFERENCE.md for ownership.
 */
(() => {
  "use strict";
  // Hands-on life-skill state, item manipulation and bounded contextual helper conversations.
  const Q = typeof module !== "undefined" ? require("./character.js") : globalThis.characterKit;
  const F = typeof module !== "undefined" ? require("./followup.js") : globalThis.followupKit;
  const J = typeof module !== "undefined" ? require("./kitchen.js") : globalThis.kitchenKit,
    Y = typeof module !== "undefined" ? require("./daily.js") : globalThis.dailyKit;
  /** A hands-on skill: a kitchen recipe, or a daily skill (shopping, travel, laundry, tidying or a routine), with who is there, the things and the first instruction. Unknown kinds throw. */
  function definition(kind, id) {
    if (kind === "kitchen") {
      const r = J.recipe(id);
      return {
        kind,
        id,
        person: "Jordan",
        destination: "Plate",
        items: r.ingredients.map(([id, label]) => ({ id, label, art: id })),
        intro: "Wash your hands, choose an ingredient, and place it on your plate.",
        help: "You can choose any prepared ingredient or leave it out."
      };
    }
    if (kind === "daily") {
      const d = Y.get(id);
      return {
        kind,
        id,
        person: d.person,
        destination: d.destination,
        items: d.items.map(([id, label, art]) => ({ id, label, art })),
        intro: d.intro,
        help:
          id === "shopping"
            ? "Check the prices and your remaining practice money."
            : id === "travel"
              ? "Check the destination before boarding."
              : id === "laundry"
                ? "Choose clothes and put them in the washer."
                : id === "tidy"
                  ? "Choose an object and move it to storage."
                  : "Choose any routine you want to practice."
      };
    }
    throw Error("Unknown skill type");
  }
  /** Hands at the start of a skill: not in hands-on mode, holding nothing. Unknown skills throw. */
  function initial(kind, id) {
    definition(kind, id);
    return { kind, id, enabled: false, held: null };
  }
  /** Whether the hands and the activity belong to the same skill and kind. */
  function matched(h, s) {
    return !!h && !!s && h.id === s.id && (h.kind === "kitchen" ? Array.isArray(s.items) : h.kind === "daily" && Array.isArray(s.chosen));
  }
  /** What is placed so far: the kitchen's items or the daily skill's choices. */
  function selected(h, s) {
    return h.kind === "kitchen" ? s.items : s.chosen;
  }
  /** Whether things can be picked up now: the same skill, not paused, and hands washed (kitchen) or still choosing. */
  function available(h, s) {
    return matched(h, s) && !s.paused && (h.kind === "kitchen" ? s.washed : s.stage === "choosing");
  }
  /** The result of an action: the new hands and activity, a line to say, and whether it was accepted. */
  function outcome(h, s, notice, accepted = false) {
    return { hands: h, activity: s, notice, accepted };
  }
  /**
   * Apply one bounded hands-on action; caller owns subsequent rendering and sound.
   * @param {object} h - Current hands state, including carried item.
   * @param {object} s - Matching activity state.
   * @param {object} a - Action type and optional authored item ID.
   * @returns {object} Next hands/activity pair, notice and acceptance flag.
   */
  function operate(h, s, a) {
    if (!matched(h, s) || !a || typeof a.type !== "string") throw Error("Invalid scene state");
    const d = definition(h.kind, h.id);
    if (s.paused) return outcome(h, s, "Practice is paused.");
    if (a.type === "toggle")
      return outcome(
        { ...h, enabled: !h.enabled, held: null },
        s,
        h.enabled ? "Quick selection." : "Hands-on mode. Choose an object, then its destination.",
        true
      );
    if (!h.enabled) return outcome(h, s, "Choose hands-on mode first.");
    if (a.type === "return") return outcome({ ...h, held: null }, s, "Item returned.", !!h.held);
    if (!available(h, s))
      return outcome(h, s, h.kind === "kitchen" ? "Wash your hands first." : "Change your plan before moving an object.");
    if (a.type === "pick") {
      const i = d.items.find(i => i.id === a.id);
      if (!i) throw Error("Unknown scene object");
      if (h.held) return outcome(h, s, "Place or return the carried item first.");
      if (selected(h, s).includes(i.id)) return outcome(h, s, "That item is already at its destination.");
      return outcome({ ...h, held: i.id }, s, "Carrying " + i.label + ". Choose " + d.destination + ".", true);
    }
    if (a.type === "place") {
      if (!h.held) return outcome(h, s, "Choose an object first.");
      const next = h.kind === "kitchen" ? J.transition(s, { type: "add", id: h.held }) : Y.transition(s, { type: "select", id: h.held });
      if (!selected(h, next).includes(h.held)) return outcome(h, next, next.notice);
      return outcome({ ...h, held: null }, next, next.notice, true);
    }
    if (a.type === "remove") {
      const i = d.items.find(i => i.id === a.id);
      if (!i) throw Error("Unknown scene object");
      if (h.held || !selected(h, s).includes(i.id)) return outcome(h, s, "Return the carried item or choose a placed object.");
      const next = h.kind === "kitchen" ? J.transition(s, { type: "remove", id: i.id }) : Y.transition(s, { type: "remove", id: i.id });
      return outcome({ ...h, held: i.id }, next, "Retrieved " + i.label + ". Return it or place it again.", true);
    }
    throw Error("Unknown scene action");
  }
  /**
   * Describe authored scene items without including typed or AAC messages.
   * @param {object} h - Hands state for the current activity.
   * @param {object} s - Matching kitchen or daily activity state.
   * @returns {string} Non-mutating inventory and destination summary for optional narration.
   */
  function review(h, s) {
    if (!matched(h, s)) throw Error("Invalid scene state");
    const d = definition(h.kind, h.id);
    const items = d.items.filter(item => selected(h, s).includes(item.id)).map(item => item.label);
    const held = d.items.find(item => item.id === h.held);
    return (
      d.destination + ": " + (items.length ? items.join(", ") : "empty") + ". " + (held ? "Carrying: " + held.label : "Hands empty") + "."
    );
  }

  /** The things of this skill, each marked as placed or held. */
  function options(h, s) {
    if (!matched(h, s)) throw Error("Invalid scene state");
    return definition(h.kind, h.id).items.map(i => ({ ...i, placed: selected(h, s).includes(i.id), held: h.held === i.id }));
  }
  const choices = ["Show me, please.", "I want to try myself.", "I need a break.", "No, thank you."];
  /** The conversation that goes with a hands-on skill. */
  function conversation(kind, id) {
    const d = definition(kind, id);
    return {
      kind,
      id,
      person: d.person,
      reply: "Would you like help with this activity, or would you prefer to try yourself?",
      paused: false,
      turn: 0
    };
  }
  /**
   * Resolve a bounded fictional helper conversation without changing activity state.
   * @param {object} c - Conversation state.
   * @param {object} s - Matching activity state.
   * @param {string} value - Participant response.
   * @param {string} method - choice, text or AAC.
   * @returns {object} New conversation state, or existing state during a pause.
   */
  function reply(c, s, value, method) {
    if (!matched(c, s)) throw Error("Wrong activity conversation");
    if (c.paused || s.paused) return c;
    if (!["choice", "text", "aac"].includes(method) || typeof value !== "string" || !value.trim() || value.length > 600)
      throw Error("Invalid reply");
    if (method === "choice" && !choices.includes(value)) throw Error("Unknown choice");
    const d = definition(c.kind, c.id),
      t = Q.normalizeChoice(value);
    let message,
      paused = false,
      pose = "listening";
    const explanation =
      c.kind === "daily" && F.available(s) && s.followup?.open
        ? F.describe(s.followup)
        : c.kind === "kitchen" && !s.washed
          ? "Start at the sink to wash your hands, if you want to prepare food."
          : d.help;
    const explicit = Q.respond(c, value, { role: "learner", explanation });
    if (explicit) {
      message = explicit.text;
      paused = explicit.paused;
      pose = explicit.pose;
    } else if (
      /^(no|no thank you|no, thank you|stop|not now|leave me alone|i would like to stop)$/.test(t) ||
      /^(i (need|want|would like) (a break|more time|some space)|a break|more time)$/.test(t)
    ) {
      message = "Of course. No response is required. You can return whenever you choose.";
      paused = true;
    } else if (/^(i (want|would like) to try myself|i can try myself|myself)$/.test(t))
      message = "Of course. You can try independently. I am here if you ask.";
    else if (/\b(misunderstood|not what i meant|clarify)\b/.test(t)) {
      message = "I may have misunderstood. You can try another way, or stop.";
      pose = "thinking";
    } else if (/\b(help|show me|repeat|again|don't understand)\b/.test(t)) message = explanation;
    else if (t === "thank you") message = "You're welcome. You can continue or stop.";
    else {
      message = "I may not understand every message. You can show me another way or continue independently.";
      pose = "thinking";
    }
    return {
      ...c,
      reply: message,
      paused,
      pose: paused ? "waiting" : pose,
      communication: Q.continuity(c, explicit, pose),
      turn: Math.min(c.turn + 1, 100)
    };
  }
  /** Resumes the conversation, with a line saying to go on whenever the person chooses. */
  function resume(c) {
    return { ...c, paused: false, reply: "You can continue whenever you choose." };
  }
  // Context words are authored; no participant messages enter the room inventory.
  function vocabulary(kind, id, session) {
    const d = definition(kind, id);
    return d.items
      .map(i => [i.label, "💬"])
      .concat(
        [
          [d.destination, "📍"],
          ["myself", "👤"],
          ["more time", "⏳"]
        ],
        kind === "daily" ? F.vocabulary(session) : []
      );
  }
  const api = { definition, initial, matched, available, operate, options, review, choices, conversation, reply, resume, vocabulary };
  if (typeof module !== "undefined") module.exports = api;
  else globalThis.skillPlay = api;
})();
