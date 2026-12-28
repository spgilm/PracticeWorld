/** med-routine.js — Pill organizer practice with pretend medicine only ("Pill A", "Pill B").
 * No real drug names or doses anywhere. Practice only: follow your real medicine plan. */
const medRoutine = (() => {
  const BANNER = "Practice only. Follow your real medicine plan and ask your pharmacist or nurse.";
  const pills = Object.freeze(
    [
      ["A", "Pill A", "🔵", "blue circle"],
      ["B", "Pill B", "⚪", "white oval"],
      ["C", "Pill C", "🟡", "yellow square"]
    ].map(([id, label, pic, look]) => Object.freeze({ id, label, pic, look }))
  );
  const times = Object.freeze([
    ["morning", "Morning", "🌅"],
    ["noon", "Noon", "☀️"],
    ["evening", "Evening", "🌆"],
    ["bedtime", "Bedtime", "🌙"]
  ]);
  const days = Object.freeze(["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]);
  /** The pretend medicine card: which pill at which time, every day. */
  const card = Object.freeze({ morning: ["A", "B"], noon: [], evening: ["A"], bedtime: ["C"] });
  const empty = () => Object.fromEntries(days.map(d => [d, Object.fromEntries(times.map(([t]) => [t, []]))]));
  /** Puts a pretend pill in a slot or takes it out, on a copy of the organizer. */
  const toggle = (org, day, time, pill) => {
    const next = JSON.parse(JSON.stringify(org));
    const slot = next[day]?.[time];
    if (!slot || !pills.some(p => p.id === pill)) return org;
    next[day][time] = slot.includes(pill) ? slot.filter(x => x !== pill) : [...slot, pill].sort();
    return next;
  };
  /** Checks one day against the card. Returns the slots that are missing pills or have extra ones. */
  function checkDay(org, day) {
    const problems = [];
    // Compare each time of day with the card: the same pills, in any order.
    for (const [t, label] of times) {
      const want = [...card[t]].sort().join(),
        got = [...(org[day]?.[t] || [])].sort().join();
      if (want !== got) problems.push({ time: t, label, want: card[t], got: org[day]?.[t] || [] });
    }
    return { ok: !problems.length, problems };
  }
  return { BANNER, pills, times, days, card, empty, toggle, checkDay };
})();
if (typeof module === "object" && module.exports) module.exports = medRoutine;
else globalThis.medRoutine = medRoutine;
