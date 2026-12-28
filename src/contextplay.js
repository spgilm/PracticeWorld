/**
 * contextplay.js — Contextual room encounters and role-checked communication. The event role must match the active player role; consent and withdrawal boundaries take precedence.
 * See docs/ARCHITECTURE.md and docs/MODULE_REFERENCE.md for ownership.
 */
(() => {
  "use strict";
  // Context-aware conversation bridges between exploration, room tasks and life simulation. Preserve room state during dialogue.
  const Q = typeof module !== "undefined" ? require("./character.js") : globalThis.characterKit;
  const G = typeof module !== "undefined" ? require("./roomplay.js") : globalThis.roomPlay;
  const S = typeof module !== "undefined" ? require("./spatial.js") : globalThis.spatialKit;
  const X = typeof module !== "undefined" ? require("./explore.js") : globalThis.exploreKit;
  const L = typeof module !== "undefined" ? require("./life.js") : globalThis.lifeSim;
  const events = [
    {
      id: "delivery",
      role: "learner",
      room: "stock",
      name: "Alex",
      relation: "supervisor",
      setting: "A delivery has arrived.",
      prompt: "Would you like to help stock the shelves, or do something else?",
      options: ["Can you show me where the items go?", "I would like to observe.", "Not now."],
      replies: [
        "Apples go to produce and cereal goes to dry goods.",
        "You can watch. Stocking is optional.",
        "Of course. You can choose another activity."
      ],
      words: ["stock cart", "apples", "cereal", "observe", "shelf"]
    },
    {
      id: "carrying",
      role: "learner",
      room: "stock",
      name: "Alex",
      relation: "supervisor",
      setting: "Alex notices the item you picked up.",
      prompt: "Would you like help finding the right display?",
      options: ["Show me, please.", "I can try myself.", "Not now."],
      replies: [
        "Take apples to produce or cereal to the dry goods display.",
        "Of course. Let me know if you want help later.",
        "That's fine. Take your time."
      ],
      words: ["stock cart", "apples", "cereal", "shelf", "myself"]
    },
    {
      id: "customer",
      role: "learner",
      room: "store",
      name: "Casey",
      relation: "customer",
      setting: "A customer approaches while you are stocking.",
      prompt: "Excuse me, could you tell me where the cereal is?",
      options: ["At the dry goods display.", "I can ask my supervisor.", "Not now."],
      replies: ["Thank you. I'll look there.", "Thanks. I can ask at the help desk too.", "That's okay. I'll ask someone else."],
      words: ["cereal", "dry goods", "supervisor", "over there", "customer"]
    },
    {
      id: "shelf",
      role: "learner",
      room: "store",
      name: "Casey",
      relation: "customer",
      setting: "A customer notices the stocked display.",
      prompt: "Do you know where I can find the other items?",
      options: ["You can ask at the help desk.", "I don't know.", "Not now."],
      replies: ["Thanks, I'll ask there.", "That's fine. I'll look around.", "No problem."],
      words: ["help desk", "display", "apples", "cereal", "I don't know"]
    },
    {
      id: "withdraw-held",
      role: "staff",
      room: "living",
      name: "Jordan",
      relation: "resident",
      setting: "Jordan changes their mind while the book is being carried.",
      prompt: "I don't want the book anymore. Please put it back.",
      options: ["Of course. I'll return it.", "Would you like me to give you space?", "I will wait."],
      replies: ["Thank you for listening.", "Yes, please. I'll tell you if I want something else.", "Thank you. I don't need the book."],
      words: ["book", "return", "space", "choice", "wait"]
    },
    {
      id: "withdraw-placed",
      role: "staff",
      room: "living",
      name: "Jordan",
      relation: "resident",
      setting: "Jordan changes their mind after the book is prepared.",
      prompt: "I've changed my mind. Please put the book back on the shelf.",
      options: ["Of course. I'll return it.", "Would you like me to give you space?", "I will wait."],
      replies: [
        "Thank you. I can choose something else later.",
        "Yes, please. I'll tell you when I'm ready.",
        "Thank you. Please leave the activity for another time."
      ],
      words: ["book", "bookshelf", "return", "space", "wait"]
    }
  ];
  /** The encounter with this id. Unknown ids throw. */
  function event(id) {
    const e = events.find(e => e.id === id);
    if (!e) throw Error("Unknown contextual event");
    return e;
  }
  /** The encounter that fits where the player is and what they hold, if they haven't had it yet. */
  function candidate(g, s) {
    if (!g || !s || s.paused || g.role !== s.role) return null;
    let id = null;
    if (g.role === "learner" && s.id === "stock") id = g.held ? "carrying" : "delivery";
    if (g.role === "learner" && s.id === "store") id = g.held ? "customer" : g.placed.length ? "shelf" : null;
    if (g.role === "staff" && s.id === "living" && g.permission)
      id = g.held === "book" ? "withdraw-held" : g.placed.includes("book") ? "withdraw-placed" : null;
    return id && !g.contextSeen?.includes(id) ? event(id) : null;
  }
  /** Whether this encounter is the one that fits here and now. */
  function offer(g, s, id) {
    return candidate(g, s)?.id === id;
  }
  /** Starts an encounter. Throws when it isn't available here and now. */
  function open(world, g, s, id) {
    if (world.paused || world.role !== g.role || world.location !== s.id || !offer(g, s, id) || !S.canTalk(s))
      throw Error("Contextual encounter unavailable");
    const e = event(id),
      r = X.encounter(world);
    let next = e.role === "staff" ? G.transition(g, s, { type: "withdraw" }) : g;
    next = { ...next, contextSeen: [...(g.contextSeen || []), id], contextCount: Math.min((g.contextCount || 0) + 1, events.length) };
    return { world: r.world, game: next, conversation: { ...r.conversation, contextId: id, reply: e.prompt, pose: "speaking", turn: 0 } };
  }
  /** The encounter or conversation happening now. A role that doesn't match throws. */
  function current(s) {
    const e = s.contextId ? event(s.contextId) : L.current(s);
    if (e.role !== s.role) throw Error("Conversation role mismatch");
    return e;
  }
  /** The choices to offer now, from the encounter or the ordinary conversation. */
  function options(s) {
    return s.contextId ? L.followup(s, current(s)) : L.options(s);
  }
  /** Sends my answer in an encounter and returns the reply. Outside an encounter it goes to the normal conversation. */
  function send(s, value, method) {
    if (!s.contextId) return L.send(s, value, method);
    if (s.paused) return s;
    if (!["choice", "text", "aac"].includes(method) || typeof value !== "string" || !value.trim() || value.length > 600)
      throw Error("Invalid response");
    if (method === "choice" && !options(s).includes(value)) throw Error("Unknown response option");
    const e = current(s),
      t = Q.normalizeChoice(value),
      index = L.opening(s) ? e.options.findIndex(v => Q.normalizeChoice(v) === t) : -1,
      follow = L.authoredFollowup(s, e, value);
    let reply,
      pose = "listening",
      paused = false;
    const explanation =
      s.role === "staff"
        ? "I changed my mind about the book. I would like it returned."
        : e.id === "customer"
          ? "I am looking for cereal. You can tell me or ask someone else."
          : e.id === "shelf"
            ? "I am looking for other items. The help desk is an option."
            : "Apples go to produce and cereal goes to dry goods. You can observe or stop.";
    const explicit =
      index >= 0 || follow
        ? null
        : Q.respond(s, value, {
            role: s.role,
            withdrawal: s.role === "staff",
            explanation: s.replyKey?.startsWith(e.id + ":") || s.replyKey?.startsWith("tail:" + e.id + ":") ? s.reply : explanation
          });
    if (explicit) {
      reply = explicit.text;
      pose = explicit.pose;
      paused = explicit.paused;
    } else if (index >= 0) {
      reply = e.replies[index];
      if (s.role === "learner" && t === "not now") {
        paused = true;
        pose = "waiting";
      }
    } else if (follow) {
      reply = follow.reply;
      if (t === "see you later" || (s.role === "learner" && /\b(a break|more time|need space)\b/.test(t))) {
        paused = true;
        pose = "waiting";
      }
    } else if (
      /^(no|not now|stop|finished|i would like to stop|leave me alone)$/.test(t) ||
      (s.role === "learner" && /\b(a break|more time|need space|stop asking)\b/.test(t))
    ) {
      reply =
        s.role === "staff"
          ? "Okay. We can stop talking. I still do not want the book."
          : "Of course. No reply is required. You can continue whenever you choose.";
      pose = "waiting";
      paused = true;
    } else if (s.role === "staff" && /\b(must|have to|need to read)\b/.test(t)) {
      reply = "I do not want the book. Please respect my choice.";
      pose = "waiting";
    } else if (/\b(misunderstood|clarify|not what i meant)\b/.test(t)) {
      reply = "We may have misunderstood each other. We can clarify or stop.";
      pose = "thinking";
    } else if (/\b(help|show me|explain|again|repeat|don't understand)\b/.test(t)) {
      reply =
        s.role === "staff"
          ? "I changed my mind about the book. I would like it returned."
          : e.id === "customer"
            ? "I'm looking for cereal. You can tell me or ask someone else."
            : e.id === "shelf"
              ? "I am looking for other items. The help desk is an option."
              : "You can ask about the displays, observe, or return the item.";
    } else if (t === "thank you") reply = "You're welcome. You may continue or leave.";
    else {
      reply = "I may not understand every message. You can clarify, use another method or stop.";
      pose = "thinking";
    }
    return {
      ...s,
      reply,
      pose,
      paused,
      replyKey: L.nextReplyKey(s, e, index, follow, explicit, pose, paused),
      lastChoice: index >= 0 ? e.options[index] : follow ? follow.label : method === "choice" ? value : null,
      turn: Math.min(s.turn + 1, 100),
      communication: Q.continuity(s, explicit, pose),
      interaction: { lastMethod: method, turns: Math.min((s.interaction?.turns || 0) + 1, 100), repair: pose === "thinking" }
    };
  }
  const symbols = {
    apples: "🍎",
    cereal: "🥣",
    book: "📖",
    bookshelf: "📚",
    "stock cart": "🛒",
    wait: "⏳",
    observe: "👀",
    return: "↩️",
    "over there": "👉",
    "help desk": "ℹ️"
  };
  /** The talk board words for this encounter, each with its picture. */
  function vocabulary(s) {
    return s.contextId ? current(s).words.map(x => [x, symbols[x] || "💬"]) : [];
  }
  /** Whether an encounter can be put off for later: only a learner's can. */
  function canDefer(id) {
    return event(id).role === "learner";
  }
  /** Puts an encounter off for later, when it can wait. */
  function defer(g, s, id) {
    if (!offer(g, s, id) || !canDefer(id)) return g;
    return {
      ...g,
      contextSeen: [...(g.contextSeen || []), id],
      notice: "Conversation skipped for this session. You can continue your activity or take a break."
    };
  }
  const api = { events, event, candidate, offer, open, current, options, send, vocabulary, defer, canDefer };
  if (typeof module !== "undefined") module.exports = api;
  else globalThis.contextPlay = api;
})();
