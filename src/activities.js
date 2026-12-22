/**
 * activities.js — Authored activity actions, AAC vocabulary categories and bounded custom words. Keep private communication out of persistence.
 * See docs/ARCHITECTURE.md and docs/MODULE_REFERENCE.md for ownership.
 */
(() => {
  "use strict";
  // Hands-on activity definitions, transitions and AAC board operations. Keep fictional practice voluntary and independent of the DOM.
  const activities = [
    {
      id: "shopping",
      title: "Pack a grocery order",
      tag: "Vocational practice",
      person: "Alex · supervisor",
      intro: "A fictional customer requested apples and cereal. Explore, choose items, or ask me to show you.",
      objects: [
        {
          id: "apple",
          name: "Apples",
          symbol: "🍎",
          destination: "bag"
        },
        {
          id: "cereal",
          name: "Cereal",
          symbol: "🥣",
          destination: "bag"
        },
        {
          id: "bag",
          name: "Order bag",
          symbol: "🛍️"
        }
      ],
      destination: "bag",
      task: "Prepare an optional grocery order",
      help: "Select apples or cereal, then select Put in order bag."
    },
    {
      id: "table",
      title: "Prepare a café table",
      tag: "Vocational practice",
      person: "Riley · coworker",
      intro: "We can prepare a table together, or you can observe.",
      objects: [
        {
          id: "cup",
          name: "Clean cup",
          symbol: "☕",
          destination: "table"
        },
        {
          id: "napkin",
          name: "Napkin",
          symbol: "▤",
          destination: "table"
        },
        {
          id: "table",
          name: "Table",
          symbol: "▦"
        }
      ],
      destination: "table",
      task: "Set out optional café supplies",
      help: "Select a cup or napkin and put it on the table."
    },
    {
      id: "outing",
      title: "Plan a personal outing",
      tag: "Independent living",
      person: "Jordan · support partner",
      intro: "Would you like to plan an outing? You can choose what to bring, change plans, or decide not to go.",
      objects: [
        {
          id: "water",
          name: "Water bottle",
          symbol: "💧",
          destination: "backpack"
        },
        {
          id: "card",
          name: "Travel card",
          symbol: "🎫",
          destination: "backpack"
        },
        {
          id: "backpack",
          name: "Backpack",
          symbol: "🎒"
        }
      ],
      destination: "backpack",
      task: "Choose what you would like to bring",
      help: "Select an item, then put it in your backpack. You decide what to take."
    }
  ];
  const groups = [
    {
      id: "core",
      label: "Core words",
      entries: [
        ["Hello", "👋"],
        ["I", "🙋"],
        ["want", "💬"],
        ["need", "🤲"],
        ["please", "🙏"],
        ["yes", "👍"],
        ["no", "👎"],
        ["thank you", "🙏"]
      ]
    },
    {
      id: "support",
      label: "Support and choices",
      entries: [
        ["help", "🤝"],
        ["a break", "⏸️"],
        ["more time", "⏳"],
        ["not now", "✋"],
        ["stop", "🛑"],
        ["water", "💧"],
        ["somewhere quiet", "🤫"],
        ["alone", "👤"],
        ["with someone", "👥"],
        ["finished", "✅"]
      ]
    },
    {
      id: "repair",
      label: "Communication repair",
      entries: [
        ["show me", "👁️"],
        ["again", "🔁"],
        ["I don't understand", "❓"],
        ["You misunderstood", "💬"],
        ["That's not what I meant", "↩️"],
        ["something else", "➕"]
      ]
    }
  ];
  /**
   * Look up a fixed authored activity.
   * @param {string} id Activity identifier.
   * @returns {object} Authored definition; treat as read-only.
   * @throws {Error} Unknown activity.
   */
  function get(id) {
    const d = activities.find(x => x.id === id);
    if (!d) throw Error("Unknown activity");
    return d;
  }
  /**
   * Create a new independent activity session.
   * @param {string} id Authored activity identifier.
   * @returns {object} Selection, packing, pause and notice state.
   */
  function start(id) {
    const d = get(id);
    return { id, selected: null, packed: [], paused: false, notice: d.intro };
  }
  /**
   * Resolve an ephemeral message to authored activity feedback.
   * @param {object} d Authored activity definition.
   * @param {string} value Participant message, at most 600 characters.
   * @returns {object} Authored response and pause information; no storage.
   */
  function message(d, value) {
    if (typeof value !== "string" || !value.trim() || value.length > 600) throw Error("Invalid message");
    const t = value.trim().toLowerCase().replace(/[’]/g, "'");
    if (
      /^(no|not now|stop|finished|leave me alone)[.! ]*$/.test(t) ||
      /\b(a break|more time|stop asking|need space|don't want to continue)\b/.test(t)
    )
      return { paused: true, notice: "Of course. You can stop or take as much time as you need. No reply is required." };
    if (/\b(misunderstood|not what i meant|clarify)\b/.test(t))
      return { paused: false, notice: "I may have misunderstood. You can clarify, use another method, or leave it there." };
    if (/\b(help|show me|again|repeat|don't understand)\b/.test(t))
      return { paused: false, notice: d.help + " You can also choose not to do the activity." };
    return { paused: false, notice: "Thank you for communicating. I may not understand every message. You can clarify or stop." };
  }
  /**
   * Apply a validated action to the active activity.
   * @param {object} s Current activity state.
   * @param {object} a Action and optional feature-specific value.
   * @returns {object} Next activity state, or unchanged state where blocked.
   */
  function transition(s, a) {
    const d = get(s.id);
    if (!a || typeof a.type !== "string") throw Error("Invalid action");
    if (a.type === "pause") return { ...s, paused: true, notice: "Take as much time as you need." };
    if (a.type === "resume") return { ...s, paused: false, notice: "Welcome back. Continue or stop whenever you choose." };
    if (s.paused) return s;
    if (a.type === "select") {
      const o = d.objects.find(x => x.id === a.id && x.destination);
      if (!o) throw Error("Unknown selectable item");
      if (s.packed.includes(o.id)) return { ...s, notice: o.name + " is already placed. You can remove it if you want." };
      return { ...s, selected: o.id, notice: "Selected " + o.name + ". You can place it or choose another item." };
    }
    if (a.type === "place") {
      if (!s.selected) return { ...s, notice: "Choose an item first, or continue exploring." };
      return { ...s, packed: [...s.packed, s.selected], selected: null, notice: "Item placed. You can continue, remove it, or finish." };
    }
    if (a.type === "remove") {
      if (!d.objects.some(o => o.id === a.id && o.destination)) throw Error("Unknown item");
      return { ...s, packed: s.packed.filter(x => x !== a.id), notice: "You can change your choices." };
    }
    if (a.type === "clearSelection") return { ...s, selected: null, notice: "Selection cleared." };
    if (a.type === "observe") return { ...s, notice: d.help + " Observing is also an option." };
    if (a.type === "message") return { ...s, ...message(d, a.value) };
    throw Error("Unknown action");
  }
  /**
   * Resolve the selected vocabulary category and optional custom words.
   * @param {string} group Authored category or all/custom.
   * @param {string[]} [custom=[]] Session-local vocabulary, up to 12 words.
   * @returns {Array<[string,string]>} Word and decorative symbol pairs.
   */
  function board(group, custom = []) {
    if (!Array.isArray(custom) || custom.length > 12 || custom.some(x => typeof x !== "string" || !x.trim() || x.length > 40))
      throw Error("Invalid vocabulary");
    if (group === "custom") return custom.map(x => [x, "💬"]);
    if (group === "all") return [...groups.flatMap(g => g.entries), ...custom.map(x => [x, "💬"])];
    const g = groups.find(g => g.id === group);
    if (!g) throw Error("Unknown group");
    return g.entries.map(x => [...x]);
  }
  /**
   * Add one validated nonduplicate word to the temporary vocabulary.
   * @param {string[]} custom Current session vocabulary.
   * @param {string} word Candidate text, trimmed and bounded to 40 characters.
   * @returns {string[]} New vocabulary; does not persist the input.
   */
  function addCustom(custom, word) {
    if (typeof word !== "string") throw Error("Invalid word");
    const t = word.trim();
    const all = board("all", custom);
    if (!t || t.length > 40 || custom.length >= 12 || all.some(([w]) => w.toLowerCase() === t.toLowerCase()))
      throw Error("Word is empty, duplicated or exceeds the limit");
    return [...custom, t];
  }
  const api = { activities, groups, get, start, transition, message, board, addCustom };
  if (typeof module !== "undefined") module.exports = api;
  else globalThis.activityKit = api;
})();
