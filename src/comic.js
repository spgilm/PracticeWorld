/** comic.js — A comic of up to six boxes (roadmap item 178): a place, one or two people with a face and something to do,
 * what they say, and a line under the box. Kept on this device; a link holds the whole comic. */
const comicKit = (() => {
  "use strict";
  const KEY = "practiceworld.comics.v1",
    BOXES = 6,
    MOST = 12,
    SAY = 70,
    LINE = 90,
    TITLE = 50;
  const places = Object.freeze([
    ["home", "Home"],
    ["kitchen", "Kitchen"],
    ["street", "Street"],
    ["park", "Park"],
    ["cafe", "Café"],
    ["store", "Store"],
    ["bus", "Bus"],
    ["library", "Library"],
    ["office", "Office"],
    ["warehouse", "Stockroom"],
    ["classroom", "Classroom"],
    ["gym", "Gym"],
    ["bowling", "Bowling"],
    ["theater", "Theater"],
    ["clinic", "Clinic"],
    ["garden", "Garden"]
  ]);
  const people = Object.freeze([
    "Player",
    "Alex",
    "Amina",
    "Andre",
    "Bea",
    "Casey",
    "Dana",
    "Drew",
    "Gus",
    "Harjit",
    "Ines",
    "Jamie",
    "Jordan",
    "Kofi",
    "Kwame",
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
  const moods = Object.freeze([
    ["", "No special face", "😐"],
    ["happy", "Happy", "😀"],
    ["excited", "Excited", "🤩"],
    ["calm", "Calm", "😌"],
    ["sad", "Sad", "😢"],
    ["mad", "Mad", "😠"],
    ["worried", "Worried", "😟"],
    ["confused", "Confused", "😕"],
    ["tired", "Tired", "😴"]
  ]);
  const doings = Object.freeze([
    ["", "Nothing", "▫️"],
    ["wave", "Wave", "👋"],
    ["point", "Point", "👉"],
    ["shrug", "Shrug", "🤷"],
    ["cup", "Hold a cup", "☕"],
    ["phone", "Hold a phone", "📱"],
    ["book", "Hold a book", "📖"],
    ["box", "Carry a box", "📦"],
    ["bag", "Carry a bag", "🛍️"],
    ["ball", "Hold a ball", "🎳"],
    ["guitar", "Play a guitar", "🎸"],
    ["umbrella", "Hold an umbrella", "☂️"]
  ]);
  /** A line of text made safe and cut to `max`; anything that isn't text becomes empty. */
  const line = (v, max) =>
    typeof v === "string"
      ? v
          .replace(/[\u0000-\u001f\u007f<>]/g, " ")
          .replace(/\s+/g, " ")
          .trim()
          .slice(0, max)
      : "";
  const one = (v, list, first) => (list.some(x => x[0] === v) ? v : first);
  const person = (n = "Player") => ({ n, m: "", d: "", say: "" });
  const box = (place = "home") => ({ place, who: [person()], text: "" });
  const blank = () => ({ id: "", title: "", boxes: [box()] });
  /** Any saved or shared value made safe, or null when there is no comic in it. */
  function clean(raw) {
    if (!raw || typeof raw !== "object" || !Array.isArray(raw.boxes) || !raw.boxes.length) return null;
    /** One panel made safe: a known place, short text and known people. */
    const tidy = b => ({
      place: one(b?.place, places, "home"),
      text: line(b?.text, LINE),
      who: (Array.isArray(b?.who) ? b.who : [])
        .filter(p => people.includes(p?.n))
        .slice(0, 2)
        .map(p => ({ n: p.n, m: one(p.m, moods, ""), d: one(p.d, doings, ""), say: line(p.say, SAY) }))
    });
    return {
      id: typeof raw.id === "string" && /^c\d{1,15}$/.test(raw.id) ? raw.id : "",
      title: line(raw.title, TITLE),
      boxes: raw.boxes.slice(0, BOXES).map(tidy),
      // Another way it could end (item 415): one more box, only when the person made one.
      ...(raw.other && typeof raw.other === "object" && !Array.isArray(raw.other) ? { other: tidy(raw.other) } : {})
    };
  }
  const nameOf = n => (n === "Player" ? "Me" : n),
    wordFor = (list, v) => (list.find(x => x[0] === v) || ["", "", ""])[1];
  /** One box in words, for screen readers, reading aloud and printing. */
  function say(b, i) {
    const who = b.who
      .map(
        /** One person in the box, in words: their name, how they feel and what they are doing. */
        p =>
          nameOf(p.n) +
          (p.m ? ", " + wordFor(moods, p.m).toLowerCase() : "") +
          (p.d
            ? ", " + ({ wave: "waving", point: "pointing", shrug: "shrugging", guitar: "playing a guitar" }[p.d] || "with a " + p.d)
            : "")
      )
      .join(". ");
    return (
      "Box " +
      (i + 1) +
      ". " +
      wordFor(places, b.place) +
      ". " +
      (who ? who + ". " : "Nobody is here. ") +
      b.who
        .filter(p => p.say)
        .map(p => (p.n === "Player" ? "I say" : p.n + " says") + ": “" + p.say + "” ")
        .join("") +
      (b.text ? b.text : "")
    );
  }
  /** The whole comic in words: its title, then each box. */
  const read = c =>
    (c.title ? c.title + ". " : "") +
    c.boxes.map((b, i) => say(b, i).trim()).join(" ") +
    (c.other ? " Or it could end like this. " + say(c.other, c.boxes.length - 1).trim() : "");
  const p = (n, m, d, s) => ({ n, m, d, say: s });
  /** Three starting points. Everything in them can be changed. */
  const ideas = Object.freeze([
    {
      name: "What happened today",
      comic: {
        title: "My day",
        boxes: [
          { place: "home", text: "This morning…", who: [p("Player", "tired", "cup", "")] },
          { place: "bus", text: "Then…", who: [p("Player", "calm", "bag", ""), p("Kwame", "happy", "", "Good morning!")] },
          { place: "home", text: "Now I’m home.", who: [p("Player", "happy", "", "What a day!")] }
        ]
      }
    },
    {
      name: "A joke",
      comic: {
        title: "Knock, knock",
        boxes: [
          { place: "home", text: "", who: [p("Sam", "excited", "", "Knock, knock!"), p("Player", "", "", "Who’s there?")] },
          { place: "home", text: "", who: [p("Sam", "excited", "", "Lettuce."), p("Player", "confused", "shrug", "Lettuce who?")] },
          { place: "home", text: "", who: [p("Sam", "happy", "point", "Lettuce in! It’s cold out here!"), p("Player", "happy", "", "Ha!")] }
        ]
      }
    },
    {
      name: "How I’d like it to go",
      comic: {
        title: "Asking for help at work",
        boxes: [
          { place: "warehouse", text: "I don’t know where this goes.", who: [p("Player", "confused", "box", "")] },
          {
            place: "warehouse",
            text: "I ask.",
            who: [p("Player", "calm", "", "Can you show me, please?"), p("Pat", "happy", "", "Sure!")]
          },
          { place: "warehouse", text: "Now I know.", who: [p("Player", "happy", "", "Thank you!"), p("Pat", "happy", "wave", "Any time.")] }
        ]
      }
    }
  ]);
  /** Saved comics made safe: only well-formed ones, and no more than the most allowed. */
  const cleanAll = raw =>
    (Array.isArray(raw) ? raw : [])
      .map(clean)
      .filter(c => c && c.id)
      .slice(0, MOST);
  /** My comics from this device, cleaned, or none. */
  const load = storage => {
    try {
      return cleanAll(JSON.parse(storage.getItem(KEY) || "null"));
    } catch {
      return [];
    }
  };
  /** Saves my comics after cleaning them. Returns false when the browser won't store them. */
  const save = (storage, list) => {
    try {
      storage.setItem(KEY, JSON.stringify(cleanAll(list)));
      return true;
    } catch {
      return false;
    }
  };
  /** The comic as the start of a story: each box is a part, with two things to do left for the person to write. */
  function toStory(c, storyPlaces, storyPeople) {
    // Another ending becomes one more part, and the part before the end can go to either one.
    const boxes = c.other ? [...c.boxes, c.other] : c.boxes,
      last = c.boxes.length - 1,
      next = (i, way) => (i >= last ? "end" : c.other && i === last - 1 && way ? last + 1 : i + 1);
    return {
      id: "",
      title: c.title || "My comic",
      place: storyPlaces.includes(c.boxes[0].place) ? c.boxes[0].place : "home",
      cast: [...new Set(boxes.flatMap(b => b.who.map(x => x.n)))].filter(n => storyPeople.includes(n)).slice(0, 2),
      ending: c.boxes.at(-1).text || "",
      /** Each box becomes a part of the story: what happens and what each person says, with two choices that go on. */
      parts: boxes.map((b, i) => ({
        text: [b.text, ...b.who.filter(x => x.say).map(x => (x.n === "Player" ? "You say" : x.n + " says") + ", “" + x.say + "”")]
          .filter(Boolean)
          .join(" "),
        choices: [0, 1].map(way => ({ label: "", result: "", next: next(i, way) }))
      }))
    };
  }
  return {
    KEY,
    BOXES,
    MOST,
    SAY,
    LINE,
    TITLE,
    places,
    people,
    moods,
    doings,
    ideas,
    person,
    box,
    blank,
    clean,
    say,
    read,
    nameOf,
    toStory,
    load,
    save
  };
})();
if (typeof module === "object" && module.exports) module.exports = comicKit;
