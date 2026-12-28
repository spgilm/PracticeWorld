/** scene-maker.js — Make a picture of a place with people and things (roadmap item 421).
 * A place, a season, a time of day, up to three people with a face and something to do, and up to six things to put where you like.
 * Kept on this device. Nothing here is sent anywhere. */
const sceneMaker = (() => {
  "use strict";
  const KEY = "practiceworld.scenes.v1",
    MOST = 12,
    PEOPLE = 3,
    THINGS = 6,
    TITLE = 50;
  const seasons = Object.freeze([
    ["spring", "Spring", "🌷"],
    ["summer", "Summer", "☀️"],
    ["fall", "Fall", "🍂"],
    ["winter", "Winter", "❄️"]
  ]);
  const times = Object.freeze([
    ["day", "Day", "🌤️"],
    ["evening", "Evening", "🌇"],
    ["night", "Night", "🌙"]
  ]);
  /** Things to put in the picture: [id, name, picture]. */
  const things = Object.freeze([
    ["cat", "Cat", "🐈"],
    ["dog", "Dog", "🐕"],
    ["bird", "Bird", "🐦"],
    ["plant", "Plant", "🪴"],
    ["flowers", "Flowers", "💐"],
    ["tree", "Tree", "🌳"],
    ["bike", "Bike", "🚲"],
    ["ball", "Ball", "⚽"],
    ["cake", "Cake", "🎂"],
    ["pizza", "Pizza", "🍕"],
    ["gift", "Gift", "🎁"],
    ["balloon", "Balloon", "🎈"],
    ["radio", "Radio", "📻"],
    ["books", "Books", "📚"],
    ["suitcase", "Suitcase", "🧳"],
    ["star", "Star", "⭐"],
    ["heart", "Heart", "❤️"],
    ["kite", "Kite", "🪁"]
  ]);
  /** Where a thing can go: nine spots, so nobody has to drag. Percent of the picture from the left and the top. */
  const spots = Object.freeze([
    ["tl", "Top left", 14, 16],
    ["tc", "Top middle", 50, 14],
    ["tr", "Top right", 86, 16],
    ["ml", "Middle left", 12, 50],
    ["mc", "Middle", 50, 46],
    ["mr", "Middle right", 88, 50],
    ["bl", "Bottom left", 14, 86],
    ["bc", "Bottom middle", 50, 88],
    ["br", "Bottom right", 86, 86]
  ]);
  const sizes = Object.freeze([
    ["s", "Small", 34],
    ["m", "Medium", 54],
    ["l", "Large", 84]
  ]);
  const one = (v, list, first) => (list.some(x => x[0] === v) ? v : first);
  const name = (v, list) => (list.find(x => x[0] === v) || ["", ""])[1];
  /** An empty scene. */
  const blank = () => ({
    id: "",
    title: "",
    place: "park",
    season: "summer",
    time: "day",
    who: [{ n: "Player", m: "happy", d: "wave" }],
    things: []
  });
  /** The first spot that nothing is in, or the middle. */
  const freeSpot = s => (spots.find(p => !s.things.some(t => t.at === p[0])) || spots[4])[0];
  /** Adds a thing to the scene in a free spot, unless the scene is full or the thing is unknown. */
  const add = (s, id) =>
    s.things.length < THINGS && name(id, things) ? { ...s, things: [...s.things, { id, at: freeSpot(s), size: "m" }] } : s;
  /** Any saved value made safe, or null. `comic` holds the lists of places, people, faces and hands that the comic maker uses, too. */
  function clean(raw, comic) {
    if (!raw || typeof raw !== "object") return null;
    return {
      id: typeof raw.id === "string" && /^s\d{1,15}$/.test(raw.id) ? raw.id : "",
      title:
        typeof raw.title === "string"
          ? raw.title
              .replace(/[\u0000-\u001f\u007f<>]/g, " ")
              .replace(/\s+/g, " ")
              .trim()
              .slice(0, TITLE)
          : "",
      place: one(raw.place, comic.places, "park"),
      season: one(raw.season, seasons, "summer"),
      time: one(raw.time, times, "day"),
      who: (Array.isArray(raw.who) ? raw.who : [])
        .filter(p => comic.people.includes(p?.n))
        .slice(0, PEOPLE)
        .map(p => ({ n: p.n, m: one(p.m, comic.moods, ""), d: one(p.d, comic.doings, "") })),
      things: (Array.isArray(raw.things) ? raw.things : [])
        .filter(t => name(t?.id, things))
        .slice(0, THINGS)
        .map(t => ({ id: t.id, at: one(t.at, spots, "mc"), size: one(t.size, sizes, "m") }))
    };
  }
  /** The picture in words, for screen readers and reading aloud. */
  function say(s, comic) {
    const who = s.who.map(p => (p.n === "Player" ? "me" : p.n) + (p.m ? ", " + name(p.m, comic.moods).toLowerCase() : "")),
      list = s.things.map(t => name(t.id, things).toLowerCase() + " at the " + name(t.at, spots).toLowerCase());
    return (
      (s.title ? s.title + ". " : "") +
      name(s.place, comic.places) +
      ", " +
      name(s.season, seasons).toLowerCase() +
      ", " +
      name(s.time, times).toLowerCase() +
      ". " +
      (who.length ? "In the picture: " + who.join("; ") + ". " : "Nobody is in the picture. ") +
      (list.length ? "Also: " + list.join("; ") + "." : "")
    ).trim();
  }
  /** A new picture to start from. Everything in it can be changed. */
  function surprise(comic, random = Math.random) {
    const pick = list => list[Math.floor(random() * list.length)];
    let s = {
      ...blank(),
      place: pick(comic.places)[0],
      season: pick(seasons)[0],
      time: pick(times)[0],
      who: [
        { n: "Player", m: pick(comic.moods)[0], d: pick(comic.doings)[0] },
        { n: pick(comic.people.slice(1)), m: pick(comic.moods)[0], d: "" }
      ]
    };
    // Start a new scene with three random things.
    for (let i = 0; i < 3; i++) s = add(s, pick(things)[0]);
    return s;
  }
  /** My saved scenes, each cleaned with the comic maker’s lists of places and people, or none. */
  const load = (storage, comic) => {
    try {
      const all = JSON.parse(storage.getItem(KEY) || "null");
      return (Array.isArray(all) ? all : [])
        .map(s => clean(s, comic))
        .filter(s => s && s.id)
        .slice(0, MOST);
    } catch {
      return [];
    }
  };
  /** Saves my scenes (up to the most allowed). Returns false when the browser won't store them. */
  const save = (storage, list) => {
    try {
      storage.setItem(KEY, JSON.stringify(list.slice(0, MOST)));
      return true;
    } catch {
      return false;
    }
  };
  /** A safe name for the picture file. */
  const fileName = s =>
    (s.title || "my picture")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "my-picture";
  return {
    KEY,
    MOST,
    PEOPLE,
    THINGS,
    TITLE,
    seasons,
    times,
    things,
    spots,
    sizes,
    name,
    blank,
    add,
    clean,
    say,
    surprise,
    load,
    save,
    fileName
  };
})();
if (typeof module === "object" && module.exports) module.exports = sceneMaker;
