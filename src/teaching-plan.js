/** teaching-plan.js — Plan how to teach a skill, step by step, with help that fades (roadmap item 187).
 * Practice only: the learners are made up, and nothing about a real person is asked for or kept.
 * Help goes from least to most: wait, say a hint, point, show it, and touch, which always needs a yes. */
const teachingPlan = (() => {
  "use strict";
  const levels = Object.freeze([
    { id: "wait", name: "Wait", about: "Give time. Count to ten." },
    { id: "hint", name: "Say a hint", about: "One short hint, not every step." },
    { id: "point", name: "Point", about: "Point to the thing or to the picture list." },
    { id: "show", name: "Show it", about: "Do it once yourself, then give it back." },
    { id: "touch", name: "Guide with your hand", about: "Only after a yes, and only if showing didn’t work." }
  ]);
  const learners = Object.freeze([
    { id: "Nia", line: "Nia likes to try things herself. She learns fast from pictures." },
    { id: "Alex", line: "Alex likes to take his time. A hint in the middle can break his focus." },
    { id: "Lena", line: "Lena uses a picture board. She likes to see it once first." }
  ]);
  const TRIES = 5,
    MOST = levels.length - 1;
  /** A new practice run. `needs` is how much help each step takes on the first try: never touch. */
  function start(steps, random = Math.random) {
    const list = steps.slice(0, 8);
    return {
      steps: list,
      needs: list.map(() => 1 + Math.floor(random() * 3)),
      used: [],
      now: list.map(() => null),
      at: 0,
      tries: 0,
      over: false,
      no: false,
      asked: false,
      yes: false
    };
  }
  /** The help to start with: one less than what worked last time, so help fades. The first time, wait. */
  function suggest(state, i) {
    const last = state.used.at(-1)?.[i];
    return last === undefined || last === null ? 0 : Math.max(0, last - 1);
  }
  /** One more step of help. It never jumps, and never reaches touch without a yes. */
  function more(level, yes = false) {
    const up = Math.min(level + 1, MOST);
    return up === MOST && !yes ? MOST - 1 : up;
  }
  /** Offer help at one level for the step that is up now. Returns the new state and what happened. */
  function help(state, level) {
    if (state.over || state.at >= state.steps.length) return { state, result: "over" };
    if (level === MOST && !state.yes) return { state, result: "ask" };
    const i = state.at,
      need = state.needs[i];
    if (level < need) return { state: { ...state, now: state.now.map((v, k) => (k === i ? level : v)) }, result: "stuck" };
    const now = state.now.map((v, k) => (k === i ? level : v)),
      at = i + 1,
      extra = level > need + 1;
    // The right amount of help builds the skill. Too much help gets it done, but the step stays as hard as it was.
    const needs = state.needs.map((v, k) => (k === i && !extra ? Math.max(0, v - 1) : v));
    return { state: { ...state, now, at, needs }, result: extra ? "toomuch" : "done" };
  }
  /** The learner says no. The try stops there, and what was done still counts. */
  const sayNo = state =>
    state.over
      ? state
      : {
          ...state,
          used: [...state.used, state.now],
          now: state.steps.map(() => null),
          at: 0,
          tries: state.tries + 1,
          no: true,
          yes: false,
          over: state.tries + 1 >= TRIES
        };
  /** Finish a try that reached the end, and get ready for the next one. */
  function finish(state) {
    if (state.over || state.at < state.steps.length) return state;
    const tries = state.tries + 1;
    return {
      ...state,
      used: [...state.used, state.now],
      now: state.steps.map(() => null),
      at: 0,
      tries,
      no: false,
      yes: false,
      over: tries >= TRIES
    };
  }
  /** How much help each try took, from 0 (none) to 100 (the most). Steps that weren't reached don't count. */
  const amounts = state =>
    state.used.map(row => {
      const got = row.filter(v => v !== null);
      return got.length ? Math.round((100 * got.reduce((a, b) => a + b, 0)) / (got.length * MOST)) : 0;
    });
  /** Steps someone typed: one a line, no empty ones, short, at most eight. */
  const parse = text =>
    String(text || "")
      .split(/\n/)
      .map(s => s.replace(/[<>]/g, "").trim().slice(0, 60))
      .filter(Boolean)
      .slice(0, 8);
  return { levels, learners, TRIES, MOST, start, suggest, more, help, sayNo, finish, amounts, parse };
})();
if (typeof module === "object" && module.exports) module.exports = teachingPlan;
