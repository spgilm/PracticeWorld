/** calm-plan.js — My calm plan (roadmap item 148). The person writes it and owns it. It stays on this device unless they print or show it. */
const calmPlan = (() => {
  "use strict";
  const KEY = "practiceworld.calm-plan.v1",
    TEXT = 100;
  const part = (id, name, about, ...picks) => Object.freeze({ id, name, about, picks: Object.freeze(picks) });
  const parts = Object.freeze([
    part(
      "bothers",
      "What bothers me",
      "Things that make it hard.",
      ["🔊", "Loud noise"],
      ["👥", "Too many people"],
      ["🔄", "A change of plan"],
      ["⏳", "Waiting"],
      ["✋", "Being touched"],
      ["🗣️", "Being told no"],
      ["💡", "Bright lights"],
      ["😴", "Being tired"],
      ["🍽️", "Being hungry"]
    ),
    part(
      "looks",
      "How I look when it builds up",
      "So people can tell, even if I can’t say it.",
      ["🤐", "I get quiet"],
      ["📢", "I get loud"],
      ["🚶", "I walk back and forth"],
      ["✊", "My hands get tight"],
      ["😢", "I cry"],
      ["🙈", "I hide my face"],
      ["🔁", "I say things again and again"],
      ["🔥", "My face gets hot"]
    ),
    part(
      "helps",
      "What helps me",
      "Things I can do.",
      ["🎧", "My headphones"],
      ["🚶", "A walk"],
      ["🌬️", "Slow breaths"],
      ["🛏️", "A quiet room"],
      ["🧸", "Something to hold"],
      ["🎵", "My music"],
      ["💧", "A drink of water"],
      ["🤫", "Time alone"],
      ["🐶", "My pet"]
    ),
    part(
      "people",
      "What I want people to do",
      "And what I don’t want.",
      ["↔️", "Give me space"],
      ["🤲", "Don’t touch me"],
      ["🤫", "Talk less"],
      ["🐢", "Talk slowly"],
      ["🪑", "Stay close, but quiet"],
      ["🖼️", "Show me pictures"],
      ["⏰", "Give me ten minutes"],
      ["📞", "Call the person I trust"]
    )
  ]);
  /** One line of the person's own words, without code and not too long. */
  const text = value =>
    typeof value === "string"
      ? value
          .replace(/[\u0000-\u001f<>]/g, " ")
          .replace(/\s+/g, " ")
          .trim()
          .slice(0, TEXT)
      : "";
  /** A saved plan with only the parts this version knows. */
  const clean = raw =>
    Object.fromEntries(
      parts.map(p => [
        p.id,
        {
          picks: (Array.isArray(raw?.[p.id]?.picks) ? raw[p.id].picks : []).filter(x => p.picks.some(y => y[1] === x)).slice(0, 6),
          own: text(raw?.[p.id]?.own)
        }
      ])
    );
  /** The plan as lines for printing: each part with its picks and the person's own words, empty parts left out. */
  const lines = plan =>
    parts
      .map(p => ({ name: p.name, items: [...plan[p.id].picks, ...(plan[p.id].own ? [plan[p.id].own] : [])] }))
      .filter(x => x.items.length);
  /** Ideas to try now, one at a time: what helps, then what people can do. The person's own words come first (item 364). */
  const ideas = plan => ["helps", "people"].flatMap(id => [...(plan[id].own ? [plan[id].own] : []), ...plan[id].picks]);
  /** If someone may get hurt, a person comes first. */
  const now = Object.freeze({
    ask: "I might hurt myself, or someone is hurting me",
    steps: [
      "Go to a person you trust, right now.",
      "Call or text 988. Someone will talk with you, day or night.",
      "If you are in danger, call 911."
    ]
  });
  /** The plan kept on this device, or an empty one. */
  const load = storage => {
    try {
      return clean(JSON.parse(storage.getItem(KEY) || "null"));
    } catch {
      return clean(null);
    }
  };
  /** Keeps the plan on this device. Returns false when the browser won't. */
  const save = (storage, plan) => {
    try {
      storage.setItem(KEY, JSON.stringify(clean(plan)));
      return true;
    } catch {
      return false;
    }
  };
  return { KEY, TEXT, parts, clean, lines, ideas, now, load, save };
})();
if (typeof module === "object" && module.exports) module.exports = calmPlan;
