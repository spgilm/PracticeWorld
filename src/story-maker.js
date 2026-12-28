/**
 * story-maker.js — Stories people make themselves (roadmap item 120). A story is a list of up to 8 parts. Each part has
 * what happens and two or three things to do; each of those leads to a later part or to the end. Parts only lead
 * forward, so a story always ends. compile() turns it into the same shape as the built-in stories.
 */
const storyMaker = (() => {
  "use strict";
  const KEY = "practiceworld.my-stories.v1",
    MAX = 20,
    PARTS = 8,
    CHOICES = 3;
  const places = Object.freeze([
    ["home", "Home"],
    ["kitchen", "Kitchen"],
    ["street", "Street"],
    ["bus", "Bus stop"],
    ["park", "Park"],
    ["cafe", "Café"],
    ["restaurant", "Restaurant"],
    ["store", "Store"],
    ["checkout", "Checkout"],
    ["warehouse", "Stockroom"],
    ["office", "Office"],
    ["classroom", "Classroom"],
    ["library", "Library"],
    ["bank", "Bank"],
    ["clinic", "Clinic"],
    ["urgentcare", "Urgent care"],
    ["pharmacy", "Pharmacy"],
    ["salon", "Hair salon"],
    ["gym", "Gym"],
    ["theater", "Movie theater"],
    ["laundromat", "Laundromat"],
    ["garden", "Garden"],
    ["centerhall", "Community center"],
    ["leasing", "Apartment office"]
  ]);
  const people = Object.freeze([
    "Alex",
    "Amina",
    "Andre",
    "Bea",
    "Casey",
    "Dana",
    "Drew",
    "Harjit",
    "Ines",
    "Jamie",
    "Jordan",
    "Kofi",
    "Lee",
    "Lena",
    "Mei",
    "Morgan",
    "Nia",
    "Omar",
    "Pat",
    "Priya",
    "Ray",
    "Riley",
    "Robin",
    "Rosa",
    "Sam",
    "Sofia",
    "Taylor",
    "Tomas",
    "Walt"
  ]);
  /** A line of text made safe: control characters and angle brackets become spaces, and it is cut to `max`. */
  const line = (value, max) =>
    typeof value === "string"
      ? value
          .replace(/[\u0000-\u001f\u007f<>]/g, " ")
          .replace(/\s+/g, " ")
          .trim()
          .slice(0, max)
      : "";
  const END = "end";
  const blankChoice = () => ({ label: "", result: "", next: END });
  const blankPart = () => ({ text: "", choices: [blankChoice(), blankChoice()] });
  const blank = () => ({ id: "", title: "", place: "home", cast: ["Morgan"], parts: [blankPart()], ending: "" });
  /** Makes any saved or shared value safe to use, or returns null when there is no story in it. */
  function clean(raw) {
    if (!raw || typeof raw !== "object" || !Array.isArray(raw.parts)) return null;
    /** Each part made safe: short text, and choices that go to a later part or to the end. */
    const parts = raw.parts.slice(0, PARTS).map((p, i, all) => ({
      text: line(p?.text, 220),
      /** Each choice made safe: a short label and result, and a next part that comes after this one. */
      choices: (Array.isArray(p?.choices) ? p.choices : []).slice(0, CHOICES).map(c => ({
        label: line(c?.label, 90),
        result: line(c?.result, 160),
        next: Number.isInteger(c?.next) && c.next > i && c.next < all.length ? c.next : END
      }))
    }));
    if (!parts.length) return null;
    // Every part needs at least two choices; add empty ones until it has them.
    for (const p of parts) while (p.choices.length < 2) p.choices.push(blankChoice());
    const cast = [...new Set((Array.isArray(raw.cast) ? raw.cast : []).filter(n => people.includes(n)))].slice(0, 2);
    return {
      id: typeof raw.id === "string" && /^my-[a-z0-9]{4,12}$/.test(raw.id) ? raw.id : "",
      title: line(raw.title, 60),
      place: places.some(([id]) => id === raw.place) ? raw.place : "home",
      cast,
      parts,
      ending: line(raw.ending, 200)
    };
  }
  /** What still needs filling in, as {part, field, text}. Empty when the story can be played. */
  function problems(story) {
    const out = [],
      add = (part, field, text) => out.push({ part, field, text });
    if (!story.title) add(-1, "title", "Give the story a name.");
    const lead = new Set([0]);
    /** Checks one part: it needs words and at least two different choices. */
    story.parts.forEach((p, i) => {
      if (!p.text) add(i, "text", "Part " + (i + 1) + ": say what happens.");
      const filled = p.choices.filter(c => c.label);
      if (filled.length < 2) add(i, "choice", "Part " + (i + 1) + ": add at least two things to do.");
      if (new Set(filled.map(c => c.label.toLowerCase())).size < filled.length)
        add(i, "choice", "Part " + (i + 1) + ": two answers are the same.");
      /** A part that can be reached passes that on to the parts its choices lead to. */
      if (lead.has(i)) for (const c of filled) if (c.next !== END) lead.add(c.next);
    });
    /** Any part that no choice leads to can never be reached; say so. */
    story.parts.forEach((p, i) => {
      if (!lead.has(i)) add(i, "text", "Part " + (i + 1) + ": nothing leads here yet. Pick it under “Then go to”.");
    });
    if (!story.ending) add(-1, "ending", "Write how the story ends.");
    return out;
  }
  /** The story in the shape engine.js plays. Call it only when problems() is empty. */
  function compile(story) {
    const nodes = {};
    /** Each part becomes a step of the story, with its choices leading to the next step or the end. */
    story.parts.forEach((p, i) => {
      nodes["p" + i] = {
        text: p.text,
        choices: p.choices
          .filter(c => c.label)
          .map(c => ({ label: c.label, feedback: c.result || "Okay.", next: c.next === END ? END : "p" + c.next }))
      };
    });
    nodes[END] = { text: story.ending, end: true };
    return { id: story.id || "my-story", title: story.title, setting: story.place, cast: story.cast, start: "p0", nodes };
  }
  /** @type {(label: string, result: string, next?: number | string) => {label: string, result: string, next: number | string}} */
  const c = (label, result, next = END) => ({ label, result, next });
  const t = (text, ...choices) => ({ text, choices });
  /** Four starting points. Everything in them can be changed. */
  const templates = Object.freeze([
    {
      id: "new-place",
      name: "Going somewhere new",
      about: "Get ready for a visit, such as the dentist or a new class.",
      story: {
        title: "My visit",
        place: "clinic",
        cast: ["Priya"],
        parts: [
          t(
            "I walk in. There is a desk with a person.",
            c("Say my name and why I am here", "They smile and check the list.", 1),
            c("Show my card", "They read it and say, “Got it.”", 1)
          ),
          t(
            "I wait in a chair. It is a little loud.",
            c("Put on my headphones", "It feels calmer.", 2),
            c("Ask how long it will be", "They say ten minutes.", 2)
          ),
          t(
            "It is my turn. I can ask for a break any time.",
            c("Say “I’m ready”", "We start."),
            c("Say “Can we go slowly?”", "They say, “Of course.”")
          )
        ],
        ending: "I did it. Next time it will feel more familiar."
      }
    },
    {
      id: "ask",
      name: "Asking for something",
      about: "Practice asking for help, a change or time off.",
      story: {
        title: "Asking for what I need",
        place: "office",
        cast: ["Pat"],
        parts: [
          t(
            "I need something. Pat is at the desk.",
            c("Ask “Do you have a minute?”", "Pat says, “Sure.”", 1),
            c("Write it down and give it to Pat", "Pat reads it.", 1)
          ),
          t("Pat asks what would help.", c("Say what I need and why", "Pat listens."), c("Show my list", "Pat nods and writes it down."))
        ],
        ending: "I asked for what I need. If the answer is no, I can ask what else would work."
      }
    },
    {
      id: "no",
      name: "Saying no",
      about: "Practice saying no and sticking to it.",
      story: {
        title: "Saying no",
        place: "park",
        cast: ["Drew"],
        parts: [
          t(
            "Drew wants me to do something I don’t want to do.",
            c("Say “No, thank you”", "Drew asks again.", 1),
            c("Shake my head and step back", "Drew asks again.", 1)
          ),
          t("What do I do now?", c("Say “I said no”", "Drew says, “Okay.”"), c("Leave and tell someone I trust", "They listen and help."))
        ],
        ending: "I can say no. I don’t need to give a reason."
      }
    },
    {
      id: "change",
      name: "A change of plan",
      about: "Get ready for something that is different today.",
      story: {
        title: "The plan changed",
        place: "home",
        cast: ["Dana"],
        parts: [
          t(
            "Dana tells me the plan is different today.",
            c("Ask what is changing and what stays the same", "Dana tells me both.", 1),
            c("Take a minute to breathe", "Dana waits.", 1)
          ),
          t(
            "I look at my day.",
            c("Move the picture to its new place", "Now I can see what comes next."),
            c("Pick something I like for later", "I have something to look forward to.")
          )
        ],
        ending: "Plans change sometimes. I know what comes next."
      }
    }
  ]);
  /** A new id for a story: my- and seven letters or digits. */
  const newId = (seed = Math.random()) =>
    "my-" +
    Math.floor(seed * 36 ** 7)
      .toString(36)
      .padStart(7, "0");
  /** My stories saved on this device, cleaned up, or none. */
  const load = storage => {
    try {
      const v = JSON.parse(storage.getItem(KEY) || "[]");
      return (Array.isArray(v) ? v : [])
        .map(clean)
        .filter(s => s && s.id)
        .slice(0, MAX);
    } catch {
      return [];
    }
  };
  const save = (storage, list) => storage.setItem(KEY, JSON.stringify(list.slice(0, MAX)));
  return {
    KEY,
    MAX,
    PARTS,
    CHOICES,
    END,
    places,
    people,
    blank,
    blankPart,
    blankChoice,
    clean,
    problems,
    compile,
    templates,
    newId,
    load,
    save
  };
})();
if (typeof module === "object" && module.exports) module.exports = storyMaker;
