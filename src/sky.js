/** Time of day and season for outdoor scenes. Pure, with one saved choice. */
const practiceSky = (() => {
  "use strict";
  const KEY = "practiceworld.sky";
  const phases = ["morning", "day", "evening", "night"],
    seasons = ["winter", "spring", "summer", "fall"];
  /** morning 5–10, day 10–17, evening 17–20, night 20–5 (device clock). */
  function phaseOf(date) {
    const h = date.getHours();
    return h >= 5 && h < 10 ? "morning" : h >= 10 && h < 17 ? "day" : h >= 17 && h < 20 ? "evening" : "night";
  }
  /** Northern-hemisphere seasons by month. */
  function seasonOf(date) {
    const m = date.getMonth();
    return m === 11 || m <= 1 ? "winter" : m <= 4 ? "spring" : m <= 7 ? "summer" : "fall";
  }
  /** The saved time-of-day setting: "clock" follows the real time, "day" keeps it daytime. Anything else reads as "clock". */
  function mode() {
    try {
      const v = localStorage.getItem(KEY);
      return ["clock", "day"].includes(v) ? v : "clock";
    } catch {
      return "clock";
    }
  }
  /** What outdoor scenes should show right now. */
  function now(date = new Date()) {
    return mode() === "day" ? { phase: "day", season: "none" } : { phase: phaseOf(date), season: seasonOf(date) };
  }
  /** The sky in a practice scene: daytime, unless the scene says a time such as "5:30 PM". The real clock doesn't matter there. */
  function at(clock = "") {
    const said = /(\d{1,2})(?::\d\d)?\s*([AP])M/i.exec(clock),
      hour = said ? (Number(said[1]) % 12) + (/p/i.test(said[2]) ? 12 : 0) : 12;
    return { ...now(), phase: mode() === "day" ? "day" : phaseOf(new Date(2026, 0, 1, hour)) };
  }
  const api = { KEY, phases, seasons, phaseOf, seasonOf, mode, now, at };
  if (typeof module !== "undefined") module.exports = api;
  globalThis.practiceSky = api;
  if (globalThis.practiceSettings)
    practiceSettings.register({
      id: "sky",
      label: "Outdoor scenes",
      type: "select",
      options: [
        ["clock", "Follow the clock and seasons"],
        ["day", "Always daytime"]
      ],
      get: mode,
      /** Saves the time-of-day setting. A browser that won't store it changes nothing. */
      set: v => {
        try {
          localStorage.setItem(KEY, v);
        } catch {}
      }
    });
  return api;
})();
