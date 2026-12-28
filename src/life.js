/**
 * life.js — Seeded life events and context-sensitive role-stable replies. Follow-up choices are authored for the preceding character response; private typed content is not retained as a transcript.
 * See docs/ARCHITECTURE.md and docs/MODULE_REFERENCE.md for ownership.
 */
(() => {
  "use strict";
  // Seeded staff and learner dialogue simulations; choices remain voluntary and ungraded.
  const Q = typeof module !== "undefined" ? require("./character.js") : globalThis.characterKit;
  const events = [
    {
      id: "event-0",
      role: "staff",
      place: "home",
      name: "Jordan",
      relation: "resident",
      setting: "A planned outing is about to begin.",
      prompt: "I don't want to go today.",
      options: ["I hear you. Would you like another activity?", "That's okay. We can change the plan."],
      follow: "Can we listen to music instead?"
    },
    {
      id: "event-1",
      role: "staff",
      place: "home",
      name: "Sam",
      relation: "resident",
      setting: "A person is using their communication device.",
      prompt: "I need more time.",
      options: ["Take your time.", "I'll wait until you're ready."],
      follow: "Thank you. I'll tell you when I'm ready."
    },
    {
      id: "event-2",
      role: "staff",
      place: "home",
      name: "Jordan",
      relation: "resident",
      setting: "A staff member offers to help you with a personal task.",
      prompt: "I want to try myself.",
      options: ["Of course. Let me know if you want help.", "Would you prefer me to wait nearby?"],
      follow: "Yes, I'd like to try on my own."
    },
    {
      id: "event-3",
      role: "staff",
      place: "home",
      name: "Sam",
      relation: "resident",
      setting: "A conversation was misunderstood.",
      prompt: "That's not what I meant.",
      options: ["I'm sorry. I may have misunderstood.", "Would you like to show me another way?"],
      follow: "I'd like to try again when I'm ready."
    },
    {
      id: "event-4",
      role: "learner",
      place: "work",
      name: "Alex",
      relation: "supervisor",
      setting: "A delivery has arrived while you are organizing shelves.",
      prompt: "Would you like to help with the delivery?",
      options: ["Can you show me what to do?", "Not now, I need a break."],
      follow: "We can look at the task together if you want."
    },
    {
      id: "event-5",
      role: "learner",
      place: "work",
      name: "Morgan",
      relation: "coworker",
      setting: "A coworker approaches your work area.",
      prompt: "Would you like to work together?",
      options: ["Yes, let's work together.", "I prefer to work on my own."],
      follow: "Okay. We can discuss how you prefer to work."
    },
    {
      id: "event-6",
      role: "learner",
      place: "work",
      name: "Casey",
      relation: "customer",
      setting: "A customer is looking for an item.",
      prompt: "Excuse me, where are the apples?",
      options: ["They are in the produce area.", "I don't know. Let's ask someone."],
      follow: "Thanks. I can ask at the help desk too."
    },
    {
      id: "event-7",
      role: "learner",
      place: "community",
      name: "Riley",
      relation: "bus driver",
      setting: "You are waiting for a bus at a fictional stop.",
      prompt: "Where would you like to go?",
      options: ["Can you tell me which bus goes downtown?", "I need more time to decide."],
      follow: "I can explain the route or give you time."
    },
    {
      id: "event-8",
      role: "learner",
      place: "community",
      name: "Casey",
      relation: "cashier",
      setting: "You are at a shop checkout.",
      prompt: "Would you like a bag?",
      options: ["Yes, please.", "No, thank you."],
      follow: "Thanks for letting me know."
    },
    {
      id: "event-9",
      role: "learner",
      place: "community",
      name: "Morgan",
      relation: "neighbor",
      setting: "You see a neighbor in the community.",
      prompt: "Would you like to chat?",
      options: ["Hello! How are you?", "Not now, thank you."],
      follow: "That's fine. You can choose when to chat."
    },
    {
      id: "event-10",
      role: "learner",
      place: "daily",
      name: "Jordan",
      relation: "housemate",
      setting: "You are deciding what to do at home.",
      prompt: "Would you like to prepare lunch together?",
      options: ["Yes, what could we make?", "I want to do something else."],
      follow: "We can choose a different plan."
    },
    {
      id: "event-11",
      role: "learner",
      place: "daily",
      name: "Sam",
      relation: "support partner",
      setting: "You are preparing to leave home.",
      prompt: "Would you like help getting ready?",
      options: ["Can you help me find my bag?", "I want to try myself."],
      follow: "I'll respect your choice. Let me know if you need anything."
    }
  ];
  const places = { staff: ["home"], learner: ["work", "community", "daily"] };
  /** The next number in a simple, repeatable random sequence (a linear congruential generator). */
  function nextSeed(seed) {
    return (Math.imul(seed >>> 0, 1664525) + 1013904223) >>> 0;
  }
  /** The events for a role and place. An unknown role or place throws. */
  function pool(role, place) {
    if (!Object.hasOwn(places, role) || !places[role].includes(place)) throw Error("Invalid role or location");
    return events.filter(e => e.role === role && e.place === place);
  }
  /** Moves to the next event for this role and place, one not seen yet. When all are seen, it starts over without repeating the last. */
  function nextEvent(s) {
    if (s.paused) return s;
    const all = pool(s.role, s.place);
    let candidates = all.filter(e => !s.seen.includes(e.id));
    let seen = s.seen;
    if (!candidates.length) {
      candidates = all.filter(e => e.id !== s.eventId);
      if (!candidates.length) candidates = all;
      seen = [];
    }
    const seed = nextSeed(s.seed);
    const e = candidates[seed % candidates.length];
    const { communication, interaction, replyKey, lastChoice, ...base } = s;
    return { ...base, seed, eventId: e.id, seen: [...seen, e.id], reply: e.prompt, turn: 0, pose: "speaking" };
  }
  /** Starts life practice for a role and place with a seed, at the first event. A bad seed throws. */
  function start(role, place, seed) {
    pool(role, place);
    if (!Number.isInteger(seed) || seed < 0 || seed > 4294967295) throw Error("Invalid seed");
    return nextEvent({ role, place, seed, eventId: null, seen: [], paused: false, reply: "", turn: 0, pose: "waiting" });
  }
  /** The event happening now. A state that points at no event throws. */
  function current(s) {
    const e = pool(s.role, s.place).find(x => x.id === s.eventId);
    if (!e) throw Error("Invalid event");
    return e;
  }
  const choiceReplies = {
    "event-0": ["Can we listen to music instead?", "Thank you. I'd like to stay home."],
    "event-1": ["Thank you. I'll tell you when I'm ready.", "Thanks for waiting."],
    "event-2": ["Thanks. I'll ask if I need help.", "Yes, please wait nearby."],
    "event-3": ["Thanks for checking. I'd like to try again when I'm ready.", "I can show you another way."],
    "event-4": ["We can look at the task together if you want.", "Of course. Take the time you need."],
    "event-5": ["Let's decide which part each of us wants to do.", "That's fine. I'll be nearby if you need me."],
    "event-6": ["Thank you. I'll look in produce.", "Thanks. I'll ask at the help desk."],
    "event-7": ["I can explain the route.", "Take the time you need."],
    "event-8": ["Here is a bag.", "No bag, then. Thank you."],
    "event-9": ["I'm doing well, thanks for asking.", "That's fine. See you another time."],
    "event-10": ["We could make a sandwich, if you like.", "We can choose a different plan."],
    "event-11": ["We can look for your bag together.", "I'll respect your choice. Let me know if you need anything."]
  };
  // Follow-up choices belong to the fictional character's preceding response, never to a different player role.
  const followupBranches = {
    "event-0": [
      [
        ["Yes, let's choose some music.", "That sounds good. I'd like to listen."],
        ["Would you prefer quiet time?", "Music would be nice, thank you."]
      ],
      [
        ["Of course. We can stay home.", "Thank you for respecting my choice."],
        ["Is there anything you want to do here?", "I'd like some quiet time."]
      ]
    ],
    "event-1": [
      [
        ["I'll wait until you are ready.", "Thank you. I'll let you know."],
        ["Would you like some space?", "Yes, please."]
      ],
      [
        ["You're welcome.", "Thanks."],
        ["I'll give you some space.", "Thank you."]
      ]
    ],
    "event-2": [
      [
        ["I'll be here if you need me.", "Thank you."],
        ["Would you like me to step away?", "Yes, please."]
      ],
      [
        ["I'll wait nearby.", "Thank you."],
        ["Let me know if you need space.", "I will."]
      ]
    ],
    "event-3": [
      [
        ["Take the time you need.", "Thank you for waiting."],
        ["We can try later.", "That works for me."]
      ],
      [
        ["Please show me when you're ready.", "I can point to what I mean."],
        ["Would you like more time?", "Yes, please."]
      ]
    ],
    "event-4": [
      [
        ["Please show me the delivery.", "Let's start with the items on the cart."],
        ["I'd like to watch first.", "You can watch while I demonstrate."]
      ],
      [
        ["I'll let you know when I'm ready.", "Of course."],
        ["Thank you for giving me time.", "You're welcome."]
      ]
    ],
    "event-5": [
      [
        ["I can organize the shelves.", "Great. I'll handle the delivery."],
        ["Can we choose the tasks together?", "Sure. We can decide together."]
      ],
      [
        ["Thanks. I'll ask if I need help.", "You're welcome."],
        ["I'll let you know when I'm done.", "Sounds good."]
      ]
    ],
    "event-6": [
      [
        ["You're welcome.", "Thanks for your help."],
        ["Would you like me to point it out?", "Yes, please."]
      ],
      [
        ["The help desk is near the front.", "Thank you. I'll head there."],
        ["I hope you find it.", "Thanks."]
      ]
    ],
    "event-7": [
      [
        ["Which bus should I take?", "Take the bus marked Town square in this fictional town."],
        ["Where do I get off?", "The Town square stop is where you can get off."]
      ],
      [
        ["I'll tell you when I've decided.", "Of course."],
        ["Thank you for waiting.", "You're welcome."]
      ]
    ],
    "event-8": [
      [
        ["Thank you for the bag.", "You're welcome."],
        ["Can I pack my items?", "Yes, take your time."]
      ],
      [
        ["I'll use my own bag.", "That works."],
        ["Thank you.", "You're welcome."]
      ]
    ],
    "event-9": [
      [
        ["What are you doing today?", "I'm thinking of visiting the community garden."],
        ["I'm doing well too.", "I'm glad to hear that."]
      ],
      [
        ["See you later.", "See you around."],
        ["Thanks for understanding.", "You're welcome."]
      ]
    ],
    "event-10": [
      [
        ["A sandwich sounds good.", "Let's choose what to put in it."],
        ["Could we make something else?", "Sure. What would you like instead?"]
      ],
      [
        ["I'd like some quiet time.", "Of course. Enjoy your time."],
        ["Maybe we can make lunch later.", "That sounds fine."]
      ]
    ],
    "event-11": [
      [
        ["Can we look near the door?", "Yes, let's check there."],
        ["I'll check my room first.", "Okay, I'll wait here."]
      ],
      [
        ["I'll ask if I need help.", "Of course."],
        ["Thanks for understanding.", "You're welcome."]
      ]
    ],
    delivery: [
      [
        ["I'll take the apples to produce.", "That's where they belong."],
        ["Where is dry goods?", "Look for the dry goods display."]
      ],
      [
        ["I'll watch from here.", "That's fine."],
        ["Can I try later?", "Of course."]
      ],
      [
        ["Thank you.", "You're welcome."],
        ["I'll choose another activity.", "That's fine."]
      ]
    ],
    carrying: [
      [
        ["I'll look for the produce display.", "The apples belong there."],
        ["Can you point out dry goods?", "Look for the cereal display."]
      ],
      [
        ["I'll ask if I need help.", "Of course."],
        ["Thank you.", "You're welcome."]
      ],
      [
        ["I'll take a break.", "Of course."],
        ["Thanks for waiting.", "You're welcome."]
      ]
    ],
    customer: [
      [
        ["You're welcome.", "Thanks for your help."],
        ["Would you like me to point it out?", "Yes, please."]
      ],
      [
        ["The help desk is nearby.", "Thank you."],
        ["I hope you find it.", "Thanks."]
      ],
      [
        ["Thank you for understanding.", "No problem."],
        ["See you later.", "See you."]
      ]
    ],
    shelf: [
      [
        ["You're welcome.", "Thanks."],
        ["Would you like directions to the help desk?", "Yes, please."]
      ],
      [
        ["You could ask another worker.", "I'll do that, thanks."],
        ["I hope you find it.", "Thank you."]
      ],
      [
        ["See you later.", "See you."],
        ["Thank you for understanding.", "No problem."]
      ]
    ],
    "withdraw-held": [
      [
        ["I'll put the book back.", "Thank you."],
        ["Let me know if you need anything else.", "I will."]
      ],
      [
        ["I'll give you space.", "Thank you."],
        ["I'll wait until you ask.", "Thanks."]
      ],
      [
        ["I understand. No book.", "Thank you."],
        ["I'll leave it for another time.", "That works."]
      ]
    ],
    "withdraw-placed": [
      [
        ["I'll put it back on the shelf.", "Thank you."],
        ["You can choose something else whenever you want.", "Thanks."]
      ],
      [
        ["I'll give you time.", "Thank you."],
        ["I'll wait until you ask.", "Thanks."]
      ],
      [
        ["I understand. We can stop.", "Thank you."],
        ["I'll leave it for another time.", "That's fine."]
      ]
    ]
  };
  const followupTail = {
    "event-0:0:1": [
      ["Okay, let's listen to music.", "Thank you."],
      ["I'll give you time to choose the music.", "That sounds good."]
    ],
    "event-1:0:1": [
      ["I'll give you some space.", "Thank you."],
      ["I'll be nearby if you need me.", "Thanks."]
    ],
    "event-2:0:1": [
      ["I'll step away.", "Thank you."],
      ["Let me know when you want help.", "I will."]
    ],
    "event-3:1:0": [
      ["Take your time. I'm listening.", "Thank you."],
      ["You can point when you're ready.", "Thanks."]
    ],
    "event-3:1:1": [
      ["Of course. I'll wait.", "Thank you."],
      ["We can talk later.", "That works."]
    ],
    "event-6:0:1": [
      ["The produce area is over there.", "Thanks, I'll look there."],
      ["I'll show you where the apples are.", "Thank you."]
    ],
    "event-10:0:1": [
      ["Could we make a salad?", "Sure, we could make a salad."],
      ["Let's look at other lunch ideas.", "Sounds good."]
    ],
    "customer:0:1": [
      ["The cereal is in dry goods.", "Thanks, I'll look there."],
      ["I'll show you the display.", "Thank you."]
    ],
    "shelf:0:1": [
      ["The help desk is near the front.", "Thank you."],
      ["I'll point you toward the help desk.", "Thanks."]
    ]
  };
  const closing = [
    ["Thank you.", "You're welcome."],
    ["See you later.", "See you later."]
  ];
  const recovery = [
    ["Can you say that again?", ""],
    ["I need more time.", "Of course. Take your time."]
  ];
  const stopChoice = "I would like to stop.";
  /** Whether the conversation is at its opening, where the event's own choices are offered. */
  function opening(s) {
    return s.turn === 0 || s.replyKey === "opening";
  }
  /** Resolve the authored rows shared by display and response matching. */
  function followupRows(s, e) {
    const rows = s.replyKey?.startsWith("tail:" + e.id + ":")
      ? followupTail[s.replyKey.slice(5)]
      : s.replyKey?.startsWith(e.id + ":")
        ? followupBranches[e.id]?.[Number(s.replyKey.split(":")[1])]
        : s.replyKey === "recovery"
          ? recovery
          : closing;
    return rows || closing;
  }
  /** The choices to offer now: the event's own at the opening, otherwise the follow-up rows, explain another way and stop. */
  function followup(s, e) {
    if (opening(s)) return e.options;
    return [...followupRows(s, e).map(row => row[0]), "Can you explain another way?", stopChoice].filter((v, i, a) => a.indexOf(v) === i);
  }
  /** A written follow-up reply that fits what was said, or null when there is none. */
  function authoredFollowup(s, e, message) {
    if (opening(s)) return null;
    const available = followupRows(s, e),
      normalized = Q.normalizeChoice(message),
      index = available.findIndex(row => Q.normalizeChoice(row[0]) === normalized),
      found = available[index];
    const tailKey = s.replyKey?.startsWith(e.id + ":") ? s.replyKey + ":" + index : null;
    return found
      ? {
          label: found[0],
          reply: found[1] || s.reply,
          repeat: !found[1],
          tailKey: tailKey && Object.hasOwn(followupTail, tailKey) ? "tail:" + tailKey : null
        }
      : null;
  }
  /** Which reply comes next: after a pause, a repeat, a rephrase or a normal answer. */
  function nextReplyKey(s, e, first, follow, explicit, pose, paused) {
    if (paused) return first >= 0 ? e.id + ":" + first : "closing";
    if (explicit?.kind === "repeat" || follow?.repeat) return opening(s) ? "opening" : s.replyKey || "recovery";
    if (explicit?.kind === "rephrase")
      return s.replyKey?.startsWith(e.id + ":") || s.replyKey?.startsWith("tail:" + e.id + ":") ? s.replyKey : "recovery";
    if (first >= 0) return e.id + ":" + first;
    if (follow) return follow.tailKey || "closing";
    return pose === "thinking" ? "recovery" : "closing";
  }
  /** The choices to offer for the current event. */
  function options(s) {
    return followup(s, current(s));
  }
  /** What the player is in this event, such as Support staff, Coworker or Neighbor. */
  function playerRole(e) {
    if (e.role === "staff") return "Support staff";
    return (
      {
        supervisor: "Employee",
        coworker: "Coworker",
        customer: "Store employee",
        "bus driver": "Bus passenger",
        cashier: "Customer",
        neighbor: "Neighbor",
        housemate: "Housemate",
        "support partner": "Person getting ready"
      }[e.relation] || "Learner"
    );
  }
  /** Takes my answer (a choice, typed words or AAC) and returns the conversation with the reply. Bad input throws. */
  function send(s, message, method) {
    if (s.paused) return s;
    if (!["choice", "text", "aac"].includes(method) || typeof message !== "string" || !message.trim() || message.length > 600)
      throw Error("Invalid response");
    const e = current(s),
      t = message.trim().toLowerCase().replace(/[’]/g, "'");
    let reply,
      pose = "listening",
      paused = false;
    if (method === "choice" && !options(s).includes(message)) throw Error("Unknown response option");
    const normalized = Q.normalizeChoice(message);
    const first = opening(s) ? e.options.findIndex(o => Q.normalizeChoice(o) === normalized) : -1,
      follow = authoredFollowup(s, e, message);
    const explicit =
      first >= 0 || follow
        ? null
        : Q.respond(s, message, {
            role: s.role,
            explanation: s.replyKey?.startsWith(e.id + ":") || s.replyKey?.startsWith("tail:" + e.id + ":") ? s.reply : e.follow
          });
    if (explicit) {
      reply = explicit.text;
      pose = explicit.pose;
      paused = explicit.paused;
    } else if (normalized === "i would like to stop") {
      reply = "Of course. We can stop here.";
      pose = "waiting";
      paused = true;
    } else if (first >= 0) {
      reply = choiceReplies[e.id][first];
      if (s.role === "learner" && first === 1 && ["event-4", "event-7", "event-9"].includes(e.id)) {
        paused = true;
        pose = "waiting";
      } else if (s.role === "staff" && e.id === "event-1") pose = "waiting";
    } else if (follow) {
      reply = follow.reply;
      if (normalized === "see you later" || (s.role === "learner" && /\b(a break|more time|need space)\b/.test(t))) {
        paused = true;
        pose = "waiting";
      }
    } else if (
      s.role === "learner" &&
      (/^(no|stop|not now|finished|leave me alone)[.! ]*$/.test(t) ||
        /^(not now|no, thank you)\b/.test(t) ||
        /\b(a break|more time|stop asking|need space)\b/.test(t))
    ) {
      reply = "Of course. Take the time you need. No response is required.";
      pose = "waiting";
      paused = true;
    } else if (s.role === "staff" && /\b(take your time|i'll wait|give you time)\b/.test(t)) {
      reply = "Thank you. I'll let you know when I'm ready.";
      pose = "waiting";
    } else if (s.role === "staff" && e.id === "event-0" && /\b(must go|have to go|need to go)\b/.test(t)) {
      reply = "I said I do not want to go. Please respect my choice.";
      pose = "waiting";
    } else if (/\b(misunderstood|not what i meant|clarify)\b/.test(t)) {
      reply = "We may have misunderstood each other. We can try again or stop.";
      pose = "thinking";
    } else if (normalized === "thank you") {
      reply = "You are welcome. You can continue or leave whenever you choose.";
    } else if (/\b(help|show me|repeat|don't understand|explain)\b/.test(t)) {
      reply =
        s.role === "staff" ? "I can try to explain what I want, when I'm ready." : "I can show you or explain another way, if you want.";
    } else {
      reply = "I may not understand every message in this simulation. You can clarify, choose another way to communicate, or stop.";
      pose = "thinking";
    }
    return {
      ...s,
      reply,
      pose,
      paused,
      replyKey: nextReplyKey(s, e, first, follow, explicit, pose, paused),
      lastChoice: first >= 0 ? e.options[first] : follow ? follow.label : method === "choice" ? message : null,
      turn: s.turn + 1,
      communication: Q.continuity(s, explicit, pose),
      interaction: { lastMethod: method, turns: Math.min((s.interaction?.turns || 0) + 1, 100), repair: pose === "thinking" }
    };
  }
  /** Pauses: the person waits, and nothing is expected. */
  function pause(s) {
    return { ...s, paused: true, pose: "waiting" };
  }
  /** Resumes: the person listens again. */
  function resume(s) {
    return { ...s, paused: false, pose: "listening" };
  }
  const api = {
    events,
    places,
    pool,
    start,
    nextEvent,
    current,
    options,
    send,
    pause,
    resume,
    nextSeed,
    opening,
    followup,
    authoredFollowup,
    nextReplyKey,
    playerRole
  };
  if (typeof module !== "undefined") module.exports = api;
  else globalThis.lifeSim = api;
})();
