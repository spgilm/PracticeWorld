/** pet-school.js — Teach a pet at its own pace (roadmap item 180). Every try is short and ends well. A pet never fails:
 * it learns, looks at you, or takes a rest and does better after. */
const petSchool = (() => {
  "use strict";
  const KEY = "practiceworld.pet-school.v1",
    ENOUGH = 4;
  // Every kind of animal can learn all four, in its own way: [word you say, what it looks like when it works].
  const lessons = Object.freeze([
    {
      id: "sit",
      name: "Sit",
      say: "Sit",
      does: {
        dog: "sits down and looks up at you",
        cat: "sits and curls its tail around",
        rabbit: "sits up on its back legs",
        bird: "sits still on its perch",
        "guinea pig": "sits by your hand",
        turtle: "stops and looks at you"
      }
    },
    {
      id: "wait",
      name: "Wait",
      say: "Wait",
      does: {
        dog: "waits, even with a treat on the floor",
        cat: "waits and blinks slowly",
        rabbit: "waits with its ears up",
        bird: "waits with its head to one side",
        "guinea pig": "waits and squeaks softly",
        turtle: "waits. It’s very good at that"
      }
    },
    {
      id: "walk",
      name: "Walk with me",
      say: "Let’s go",
      does: {
        dog: "walks next to you on a loose lead",
        cat: "walks with you across the room",
        rabbit: "hops next to you",
        bird: "steps onto your hand and rides along",
        "guinea pig": "follows you around the table",
        turtle: "walks next to you, one slow step at a time"
      }
    },
    {
      id: "spin",
      name: "Spin",
      say: "Spin",
      does: {
        dog: "spins in a circle",
        cat: "turns around one time",
        rabbit: "hops in a circle",
        bird: "turns around on its perch",
        "guinea pig": "runs in a small circle",
        turtle: "turns all the way around. It takes a minute"
      }
    }
  ]);
  /** What you can do in one try: [words, steps learned, what happens]. "break" makes the next try count double. */
  const tries = Object.freeze([
    { id: "show", label: "Show it with a treat", gain: 1, then: "follows the treat with its nose. That’s how it starts." },
    { id: "once", label: "Say the word once, then wait", gain: 1, then: "thinks for a moment. Then it tries." },
    { id: "praise", label: "Say “Good!” right away and give a treat", gain: 1, then: "likes that. Now it knows it was right." },
    { id: "loud", label: "Say it louder", gain: 0, then: "looks at you and steps back. Loud words don’t help. A treat might." },
    { id: "rest", label: "Take a short break", gain: 0, then: "has some water and lies down. After a rest, it learns faster." }
  ]);
  /** Saved pet lessons made safe: known pets and lessons only. */
  const clean = raw => {
    const out = {};
    if (raw && typeof raw === "object")
      // For each kind of pet...
      for (const kind of Object.keys(lessons[0].does))
        // ...and each lesson, keep how many times it was practiced, as a whole number up to ENOUGH.
        for (const l of lessons) {
          const n = raw[kind]?.[l.id];
          if (Number.isInteger(n) && n > 0) (out[kind] ??= {})[l.id] = Math.min(ENOUGH, n);
        }
    return out;
  };
  const level = (all, kind, lesson) => all[kind]?.[lesson] || 0,
    knows = (all, kind, lesson) => level(all, kind, lesson) >= ENOUGH;
  /** One try. @returns {{all:object, rested:boolean, learned:boolean, text:string}} */
  function attempt(all, kind, lessonId, tryId, rested = false, name = "Your pet") {
    const t = tries.find(x => x.id === tryId),
      l = lessons.find(x => x.id === lessonId);
    if (!t || !l || !l.does[kind]) return { all, rested, learned: false, text: "" };
    const before = level(all, kind, lessonId),
      now = Math.min(ENOUGH, before + t.gain * (rested && t.gain ? 2 : 1)),
      next = clean({ ...all, [kind]: { ...all[kind], [lessonId]: now } }),
      learned = now >= ENOUGH && before < ENOUGH;
    return {
      all: next,
      rested: tryId === "rest" ? true : t.gain ? false : rested,
      learned,
      text: name + " " + (now >= ENOUGH && t.gain ? l.does[kind] + "!" : t.then)
    };
  }
  /** The pet lessons from this device, cleaned, or none. */
  const load = storage => {
    try {
      return clean(JSON.parse(storage.getItem(KEY) || "null"));
    } catch {
      return {};
    }
  };
  /** Saves the pet lessons after cleaning them. Returns false when the browser won't store them. */
  const save = (storage, all) => {
    try {
      storage.setItem(KEY, JSON.stringify(clean(all)));
      return true;
    } catch {
      return false;
    }
  };
  /** A small heart at x, y, of size `s`. */
  const heart = (x, y, s) =>
    `<path d="M0 6Q-12 -2 -8 -9Q-4 -13 0 -6Q4 -13 8 -9Q12 -2 0 6Z" fill="#d6336c" transform="translate(${x} ${y}) scale(${s})"/>`;
  const poses = Object.freeze(["sit", "wait", "walk", "spin", "happy", "rest"]);
  /** A pet in a pose, around 0,0. `art` draws the pet itself (pet-care.js). Only some pets walk on a lead. */
  function pose(art, name, lead = true) {
    const pet = art(name === "rest"),
      l = (d, c, w, more = "") => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"${more}/>`;
    if (name === "walk")
      return (
        `<g transform="rotate(-5)">${pet}</g>` +
        (lead ? l("M10 -14Q50 -60 96 -72", "#c9302c", 3) : "") +
        l("M-64 30H-50M-72 18H-56", "#8d9aa8", 4)
      );
    if (name === "spin")
      return (
        `<g transform="rotate(9)">${pet}</g>` +
        l("M-54 24A56 18 0 0 0 48 34", "#1f8a8a", 5, ' stroke-dasharray="10 9"') +
        `<path d="M40 22L62 26L48 44Z" fill="#1f8a8a"/>`
      );
    if (name === "wait") return pet + `<g transform="translate(-56 24)"><ellipse rx="9" ry="5" fill="#c98a4b"/></g>`;
    if (name === "happy")
      return `<g transform="translate(0 -6)">${pet}</g>` + heart(-44, -52, 1.3) + heart(46, -60, 1) + heart(56, -26, 0.8);
    if (name === "rest")
      return (
        pet +
        `<text x="34" y="-52" font-size="22" font-weight="800" fill="#33507c">z</text><text x="48" y="-68" font-size="28" font-weight="800" fill="#33507c">z</text>`
      );
    return pet;
  }
  return { KEY, ENOUGH, lessons, tries, poses, clean, level, knows, attempt, pose, load, save };
})();
if (typeof module === "object" && module.exports) module.exports = petSchool;
