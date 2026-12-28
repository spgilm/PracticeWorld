/**
 * kit.js — The rules behind the hands-on activities (roadmap items 321–410): sort things, put things where they go, read a paper,
 * make a card, compare choices, go shopping one thing at a time, and fix a full day. The activities themselves are data, in kits-*.js.
 * Nothing here gives a score, and every activity can be left at any point.
 */
const kitPlay = (() => {
  "use strict";
  const KEY = "practiceworld.kits.v1",
    KINDS = Object.freeze(["sort", "place", "read", "make", "compare", "rounds", "day", "lab"]);
  const find = (list, id) => list.find(x => (Array.isArray(x) ? x[0] : x.id) === id) || null;

  // Sort and place. A thing can fit in more than one place. In "place", everything fits everywhere, because the person decides.
  /** The set that ui-sort-board.js draws: [id, name, picture, places, hint]. */
  function board(kit) {
    const all = kit.bins.map(b => b[0]);
    return {
      title: kit.title,
      bins: kit.bins,
      items: kit.items.map(([id, label, pic, where, hint]) => [id, label, pic, kit.kind === "place" ? all : where, hint || ""])
    };
  }

  // Read: tap the line that answers the question.
  /** What a tap on a line does: {ok, say}. */
  function tap(kit, task, line) {
    const t = kit.tasks[task];
    return t.ok.includes(line) ? { ok: true, say: t.say } : { ok: false, say: t.hint };
  }

  // Make: pick parts for a card, then something may change.
  const start = kit => Object.fromEntries(kit.parts.map(p => [p.id, []]));
  /** Pick or unpick. A part with `max` 1 swaps; a full part stays as it is. */
  function pick(kit, picks, partId, option) {
    const part = find(kit.parts, partId);
    if (!part || !find(part.options, option)) return picks;
    const now = picks[partId] || [],
      max = part.max || part.options.length;
    if (now.includes(option)) return { ...picks, [partId]: now.filter(x => x !== option) };
    if (max === 1) return { ...picks, [partId]: [option] };
    return now.length >= max ? picks : { ...picks, [partId]: [...now, option] };
  }
  /** The finished card, only with the parts that have something in them. */
  const lines = (kit, picks) =>
    kit.parts
      .map(p => ({ id: p.id, name: p.name, items: (picks[p.id] || []).map(id => ({ id, text: find(p.options, id)[1] })) }))
      .filter(p => p.items.length);
  /** The change that fits this card: one about something on it, or one that fits any card. */
  function change(kit, picks) {
    const on = new Set(Object.values(picks).flat());
    return (kit.changes || []).find(c => c.when && on.has(c.when)) || (kit.changes || []).find(c => !c.when) || null;
  }
  /**
   * What can come up once the card is made (541–545): a request from either side. One with `when` only comes up when that
   * option is on the card. A choice with `note` is for now only: it goes beside the card and never changes it.
   */
  function asks(kit, picks) {
    const on = new Set(Object.values(picks).flat());
    return (kit.asks || []).filter(a => !a.when || on.has(a.when));
  }
  /** What a choice does to the card: `off` takes something away, `on` is [part, option]. */
  function settle(kit, picks, choice) {
    let next = Object.fromEntries(Object.entries(picks).map(([part, ids]) => [part, ids.filter(id => id !== choice.off)]));
    if (choice.on && !(next[choice.on[0]] || []).includes(choice.on[1]))
      next = { ...next, [choice.on[0]]: [...(next[choice.on[0]] || []), choice.on[1]] };
    return next;
  }

  // Compare: a few choices side by side, on the things that matter to this person.
  const WORDS = Object.freeze({ yes: "Yes", no: "No", some: "Partly" });
  const rows = (kit, matters) => (matters.length ? kit.matters.filter(m => matters.includes(m[0])) : kit.matters);
  /** The facts of one choice, after a change if there was one. */
  const facts = (option, twist) => ({ ...option.facts, ...(twist?.facts || {}) });

  // Rounds: one thing at a time, with a list and pretend money.
  const begin = kit => ({ at: next(kit, 0, []), got: [], spent: 0, said: "", log: [] });
  /** The next round that applies. Some only happen after an earlier choice. */
  function next(kit, from, log) {
    let i = from;
    // Skip rounds that only come after a choice that wasn't made.
    while (i < kit.rounds.length && kit.rounds[i].after && !log.includes(kit.rounds[i].after)) i++;
    return i;
  }
  /** Takes choice `index` in the current round of a gather kit, adding what it gives and its cost. A choice that isn't there changes nothing. */
  function choose(kit, state, index) {
    const choice = kit.rounds[state.at]?.choices[index];
    if (!choice) return state;
    const log = choice.id ? [...state.log, choice.id] : state.log;
    return {
      at: next(kit, state.at + 1, log),
      log,
      said: choice.say,
      got: choice.gets ? [...state.got, { text: choice.gets, cost: choice.cost || 0 }] : state.got,
      spent: state.spent + (choice.cost || 0)
    };
  }
  /** Take one thing back at the end. */
  function giveBack(state, index) {
    const item = state.got[index];
    return item ? { ...state, got: state.got.filter((_, i) => i !== index), spent: state.spent - item.cost } : state;
  }
  const finished = (kit, state) => state.at >= kit.rounds.length;

  // Day: things with a time. Times are minutes after midnight.
  const sorted = items => [...items].sort((a, b) => a.at - b.at || a.id.localeCompare(b.id));
  /** Pairs that are on at the same time. */
  function clashes(items) {
    const list = sorted(items),
      out = [];
    /** Compare each thing with every later one: they clash if the later one starts before the earlier one ends. */
    list.forEach((a, i) => {
      // Every later thing.
      for (const b of list.slice(i + 1)) if (b.at < a.at + a.len) out.push([a.id, b.id]);
    });
    return out;
  }
  /** What can be done with one thing: [action, words, value]. */
  const moves = item => [
    ...(item.moves || []).filter(t => t !== item.at).map(t => ["move", "Move it to " + clock(t), t]),
    ...(item.short && item.short < item.len ? [["short", "Make it shorter: " + span(item.short), item.short]] : []),
    ...(item.skip ? [["skip", "Not today", 0]] : [])
  ];
  /** Changes one thing. "Not today" takes it off the day. */
  function adjust(items, id, action, value) {
    if (action === "skip") return items.filter(x => x.id !== id || !x.skip);
    return items.map(x => (x.id !== id ? x : action === "move" ? { ...x, at: value } : action === "short" ? { ...x, len: value } : x));
  }
  /** The first free half hour between two things, for a rest. Null when the day has no room. */
  function room(items, len = 30) {
    const list = sorted(items);
    // Look at each gap between one thing and the next; the first gap at least `len` minutes long has room for a rest.
    for (let i = 0; i < list.length - 1; i++) {
      const free = Math.max(...list.slice(0, i + 1).map(x => x.at + x.len));
      if (list[i + 1].at - free >= len) return free;
    }
    return null;
  }
  const clock = m => (Math.floor(m / 60) % 12 || 12) + ":" + String(m % 60).padStart(2, "0") + (m % 1440 < 720 ? " AM" : " PM");
  /** A length of time in words, such as 1 hour and 30 minutes. */
  const span = m =>
    m < 60
      ? m + " minutes"
      : m % 60
        ? Math.floor(m / 60) + " hour" + (m >= 120 ? "s" : "") + " and " + (m % 60) + " minutes"
        : m / 60 + (m === 60 ? " hour" : " hours");
  const money = cents => (cents < 0 ? "-" : "") + "$" + (Math.abs(cents) / 100).toFixed(2);

  // Lab: change settings on a pretend screen.
  const settings = kit => Object.fromEntries(kit.controls.map(c => [c.id, c.start]));
  const setOne = (kit, now, id, value) => (find(find(kit.controls, id)?.options || [], value) ? { ...now, [id]: value } : now);
  const same = (kit, now) => kit.controls.every(c => now[c.id] === c.start);

  // What someone asked to keep, on this device only.
  /** @param {unknown} raw @param {object[]} kits Every activity, so anything unknown is left out. */
  function clean(raw, kits) {
    const out = {};
    // Keep each activity's saved picks: where things went in a sort, or the parts chosen in a make. Anything unknown is left out.
    for (const kit of kits) {
      const saved = raw && typeof raw === "object" && Object.hasOwn(raw, kit.id) ? raw[kit.id] : null;
      if (!saved || typeof saved !== "object") continue;
      if (kit.kind === "place") {
        const placed = Object.fromEntries(kit.items.filter(i => find(kit.bins, saved[i[0]])).map(i => [i[0], saved[i[0]]]));
        if (Object.keys(placed).length) out[kit.id] = placed;
      } else if (kit.kind === "make") {
        const picks = Object.fromEntries(
          kit.parts.map(p => [p.id, Array.isArray(saved[p.id]) ? [...new Set(saved[p.id].filter(id => find(p.options, id)))] : []])
        );
        if (Object.values(picks).flat().length) out[kit.id] = picks;
      }
    }
    return out;
  }
  return {
    KEY,
    KINDS,
    WORDS,
    find,
    board,
    tap,
    start,
    pick,
    lines,
    change,
    asks,
    settle,
    rows,
    facts,
    begin,
    choose,
    giveBack,
    finished,
    sorted,
    clashes,
    moves,
    adjust,
    room,
    clock,
    span,
    money,
    settings,
    setOne,
    same,
    clean
  };
})();
if (typeof module === "object" && module.exports) module.exports = kitPlay;
