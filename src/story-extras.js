/** story-extras.js — How long a story is, a start in the middle, who helped, what each choice takes, and a journal of endings
 * (roadmap items 213, 218, 223, 228, 233 and 237). Pure functions; nothing here tells someone which choice is right. */
const storyExtras = (() => {
  "use strict";
  const ways = c => [c.next, ...(c.or || []).map(o => o.next)];
  /** The fewest and the most choices from the start to an ending. */
  function span(story) {
    const memo = new Map();
    /** The fewest and most steps from one node to an ending, worked out once per node. */
    const walk = id => {
      if (memo.has(id)) return memo.get(id);
      const node = story.nodes[id];
      memo.set(id, [0, 0]);
      const next = node.end ? [] : node.choices.flatMap(ways).map(walk),
        out = next.length ? [1 + Math.min(...next.map(n => n[0])), 1 + Math.max(...next.map(n => n[1]))] : [0, 0];
      memo.set(id, out);
      return out;
    };
    return walk(story.start);
  }
  /** "Short · 2 or 3 choices". It counts choices, never minutes. */
  function length(story) {
    const [least, most] = span(story),
      name = most <= 3 ? "Short" : most <= 5 ? "Medium" : "Longer";
    return name + " · " + (least === most ? most : least + (most - least === 1 ? " or " : " to ") + most) + " choices";
  }
  /**
   * A way into the middle of a story: the states up to its last big choice, or null when the story is too short for that.
   * It follows what is written first, so what happened before always fits.
   */
  function later(story, E, facts) {
    if (span(story)[1] < 4) return null;
    const path = [E.begin(story, facts)];
    let best = null;
    // Walk up to twelve steps, always taking the choice with the longest way left, and keep the latest step that had more than one choice.
    for (let i = 0; i < 12; i++) {
      const state = path.at(-1),
        view = E.look(story, state);
      if (view.end) break;
      if (i >= 2 && view.choices.length > 1) best = [...path];
      const left = c => span({ ...story, start: story.nodes[state.node].choices[c.index].next })[1],
        pick = view.choices.reduce((a, b) => (left(b) > left(a) ? b : a));
      path.push(E.select(story, state, pick.index, 0));
    }
    return best;
  }
  /** Who helped, read from the choices themselves. Each kind is fine; none is better. */
  const kinds = Object.freeze([
    [
      "job",
      "You asked someone whose job it is",
      /\b(911|988|nurse|doctor|pharmacist|pharmacy|clinic|manager|boss|supervisor|driver|librarian|worker|staff|office|bank|desk|police|landlord|dentist|interpreter|company)\b/i
    ],
    [
      "someone",
      "You talked with someone you know",
      /\b(someone I trust|a friend|my friend|my (mom|mother|dad|father|sister|brother|cousin|aunt|uncle|support person|job coach|roommate|housemate|coworker)|Ask [A-Z][a-z]+|Tell [A-Z][a-z]+|Call [A-Z][a-z]+|Text [A-Z][a-z]+)\b/
    ],
    ["me", "You looked or checked it yourself", /^(Look|Read|Check|Find|Take a (picture|photo)|Write|Count|Search|Open|Go back|Try)\b/]
  ]);
  /** The kinds of help a set of choices used, such as asking someone I trust or checking myself. */
  const helped = labels =>
    kinds
      .filter(([id, , words]) =>
        labels.some(l =>
          id === "me" ? words.test(l) : /\b(ask|call|tell|text|show|talk|write|say|go to|help)\b/i.test(l) && words.test(l)
        )
      )
      .map(([id, name]) => ({ id, name }));

  // ── What each choice takes: time, money and effort in this pretend story. ──
  const cost = Object.freeze({
    "skill-hl-receipt/line": ["About 20 minutes", "A bus ride tomorrow", "One question"],
    "skill-hl-dinner/full": ["15 to 30 minutes", "Free, but you eat at home", "No wait, but the seat doesn’t work well"],
    "skill-hl-washer/start": ["40 minutes", "One question", "20 minutes, and only one clean shirt"],
    "skill-hl-washer/long": ["20 minutes tonight", "An early start", "A call, and maybe no answer tonight"],
    "skill-hl-meals/again": ["One hard sentence", "20 minutes of cooking", "More cooking, and what you like"],
    "skill-out-three/early": ["A 10-minute walk", "It’s warm, and you have time", "One text"],
    "skill-out-route/broken": ["15 more minutes", "A call, and maybe help", "No walk today"],
    "skill-out-missed/start": ["One question", "30 minutes at the stop", "A call"],
    "skill-out-missed/wait": ["Warm, and you can still see the bus", "One call or text", "Quicker, and someone has to be free"],
    "skill-out-pickup/gone": ["30 minutes, already paid", "A call, and maybe a new time", "Quicker, if someone is free"],
    "skill-out-try/swim": ["Free, and one question", "Free, and it feels different", "Money, and a week"],
    "skill-out-vote/how": ["Private, with headphones", "Quick, and your friend sees your vote", "Private, with small print"],
    "skill-out-visit/start": ["20 minutes, and maybe late", "On time, without the thing", "A call"],
    "skill-hv-move/start": ["A call today", "One hard question", "A little longer, with company"],
    "skill-hv-worse/start": ["A walk to the desk", "No effort, and nobody knows it’s worse", "One question"],
    "skill-wk-shift/talk": ["Later start, the same bus", "One day changes", "You need a ride each week"],
    "skill-dg-shoes/start": ["Five minutes", "One minute", "No time, and $19 may be gone"],
    "skill-dg-shoes/shop": ["Free, and no shoes yet", "One message", "A bus ride, and about $8"],
    "skill-dg-answer/start": ["Two minutes", "One minute, and it may say the same thing", "No time, and maybe no bus home"],
    "skill-dg-answer/page": ["You miss the end", "Free, and no big screen", "You need someone to drive"]
  });
  /** [{label, takes}] for a step where we wrote it down, or []. */
  const takes = (story, node) => {
    const row = cost[story.id + "/" + node],
      choices = story.nodes[node]?.choices || [];
    return row && row.length === choices.length ? choices.map((c, i) => ({ label: c.label, takes: row[i] })) : [];
  };

  // ── A journal of endings. Off until someone turns it on. ──
  const KEY = "practiceworld.story-journal.v1",
    MOST = 60;
  /** Saved journal data made safe: on or off, and days with valid dates and ids only. */
  function clean(raw) {
    const data = raw && typeof raw === "object" && !Array.isArray(raw) ? raw : {};
    return {
      on: data.on === true,
      days: (Array.isArray(data.days) ? data.days : [])
        .filter(d => d && /^\d{4}-\d\d-\d\d$/.test(d.day) && /^[\w-]{1,80}$/.test(d.id) && /^[\w-]{1,80}$/.test(d.end))
        .map(d => ({ day: d.day, id: d.id, end: d.end }))
        .slice(-MOST)
    };
  }
  /** Adds an ending when the journal is on. The same ending on the same day is one line. */
  function write(data, id, end, day) {
    const now = clean(data);
    if (!now.on || now.days.some(d => d.day === day && d.id === id && d.end === end)) return now;
    return clean({ ...now, days: [...now.days, { day, id, end }] });
  }
  /** Takes one day out of the journal. */
  const drop = (data, at) => {
    const now = clean(data);
    return { ...now, days: now.days.filter((_, i) => i !== at) };
  };
  return { span, length, later, kinds, helped, cost, takes, KEY, MOST, clean, write, drop };
})();
if (typeof module === "object" && module.exports) module.exports = storyExtras;
