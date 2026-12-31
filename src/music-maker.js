/** music-maker.js — A song is six sounds over eight beats (roadmap item 171). The tune uses one scale, so any mix sounds good. Sounds are made with Web Audio; nothing is downloaded.
 * A song can have a second part of eight beats (`two`) and softer sounds (`levels`), items 776–780. Both are only there when they are used. */
const musicMaker = (() => {
  "use strict";
  const KEY = "practiceworld.songs.v1",
    STEPS = 8,
    MAX = 12;
  /** id, name, color, what it is. */
  const sounds = Object.freeze([
    ["drum", "Drum", "rose"],
    ["clap", "Clap", "gold"],
    ["shaker", "Shaker", "green"],
    ["bass", "Bass", "blue"],
    ["low", "Low tune", "plum"],
    ["high", "High tune", "slate"]
  ]);
  /** Beats a minute, the notes for each of the 8 beats (Hz), and the shape of the tune's sound. */
  const moods = Object.freeze({
    happy: {
      name: "Happy",
      bpm: 112,
      wave: "triangle",
      root: 130.81,
      low: [261.63, 261.63, 329.63, 329.63, 392, 392, 329.63, 293.66],
      high: [523.25, 659.25, 783.99, 659.25, 880, 783.99, 659.25, 587.33]
    },
    calm: {
      name: "Calm",
      bpm: 76,
      wave: "sine",
      root: 110,
      low: [220, 261.63, 329.63, 261.63, 220, 293.66, 329.63, 261.63],
      high: [440, 523.25, 659.25, 523.25, 587.33, 523.25, 440, 392]
    },
    dance: {
      name: "Dance",
      bpm: 124,
      wave: "sawtooth",
      root: 98,
      low: [196, 196, 233.08, 196, 261.63, 261.63, 233.08, 293.66],
      high: [392, 466.16, 523.25, 587.33, 523.25, 466.16, 392, 349.23]
    },
    space: {
      name: "Space",
      bpm: 92,
      wave: "square",
      root: 123.47,
      low: [246.94, 293.66, 369.99, 293.66, 246.94, 220, 293.66, 329.63],
      high: [493.88, 587.33, 739.99, 880, 739.99, 587.33, 493.88, 440]
    }
  });
  const empty = () => ({ mood: "happy", beats: Object.fromEntries(sounds.map(([id]) => [id, Array(STEPS).fill(false)])) });
  /** How loud a sound is. Full is how it always was, so nothing gets louder than before. */
  const volumes = Object.freeze([
    ["Off", 0],
    ["Soft", 0.3],
    ["Medium", 0.6],
    ["Full", 1]
  ]);
  const FULL = volumes.length - 1;
  /** One part's beats made safe: each one only on or off. */
  const cleanBeats = raw =>
    Object.fromEntries(sounds.map(([id]) => [id, Array.from({ length: STEPS }, (_, i) => raw?.[id]?.[i] === true)]));
  /** A saved song made safe: a known mood, and each sound's beats as on or off. */
  function clean(raw) {
    const song = empty();
    if (!raw || typeof raw !== "object") return song;
    if (typeof raw.mood === "string" && Object.hasOwn(moods, raw.mood)) song.mood = raw.mood;
    song.beats = cleanBeats(raw.beats);
    const two = cleanBeats(raw.two),
      levels = sounds.flatMap(([id]) =>
        Number.isInteger(raw.levels?.[id]) && raw.levels[id] >= 0 && raw.levels[id] < FULL ? [[id, raw.levels[id]]] : []
      );
    if (Object.values(two).flat().includes(true)) song.two = two;
    if (levels.length) song.levels = Object.fromEntries(levels);
    return song;
  }
  const toggle = (song, id, step) => ({ ...song, beats: { ...song.beats, [id]: song.beats[id].map((on, i) => (i === step ? !on : on)) } });
  const count = song => sounds.reduce((n, [id]) => n + song.beats[id].filter(Boolean).length, 0);
  /** Part 1 or part 2 of a song, as a song of its own. */
  const part = (song, n) => (n === 2 ? { ...song, beats: song.two || empty().beats } : song);
  /** Puts new beats into part 1 or part 2. The other part stays the same. */
  const setPart = (song, n, beats) => (n === 2 ? { ...song, two: beats } : { ...song, beats });
  /** Moves one sound's beats later (1) or earlier (-1). What leaves at one end comes back at the other. */
  const shift = (song, id, by) => ({
    ...song,
    beats: { ...song.beats, [id]: song.beats[id].map((_, i) => song.beats[id][(i - by + STEPS) % STEPS]) }
  });
  /** Copies the first four beats of every sound into the last four, as the start of an answer. */
  const reply = song => ({
    ...song,
    beats: Object.fromEntries(sounds.map(([id]) => [id, [...song.beats[id].slice(0, STEPS / 2), ...song.beats[id].slice(0, STEPS / 2)]]))
  });
  /** Puts back the last four beats of `old`. The first four stay as they are now. */
  const lastHalf = (song, old) => ({
    ...song,
    beats: Object.fromEntries(sounds.map(([id]) => [id, [...song.beats[id].slice(0, STEPS / 2), ...old.beats[id].slice(STEPS / 2)]]))
  });
  const levelOf = (song, id) => song.levels?.[id] ?? FULL;
  /** Makes one sound softer, or as it was. Its beats stay where they are, also when it is off. */
  function setLevel(song, id, level) {
    const levels = { ...song.levels, [id]: level },
      out = { ...song, levels };
    if (level >= FULL) delete levels[id];
    if (!Object.keys(levels).length) delete out.levels;
    return out;
  }
  /** What is heard: every sound, or only one of them. */
  const heard = (song, only) =>
    only
      ? { ...song, beats: Object.fromEntries(sounds.map(([id]) => [id, id === only ? song.beats[id] : Array(STEPS).fill(false)])) }
      : song;
  /** Seconds from the start of the song to a step. Each step is half a beat. */
  const at = (song, step) => (step * 30) / moods[song.mood].bpm;
  /** A song to start from. The same number gives the same song. */
  function idea(seed) {
    /** A number below `n` that always comes out the same for this seed and salt. */
    const pick = (n, salt) => {
      let h = Math.imul(seed + 1, 2654435761) ^ Math.imul(salt + 1, 1597334677);
      h = Math.imul(h ^ (h >>> 15), 2246822519);
      h ^= h >>> 13;
      h = Math.imul(h, 3266489917);
      h ^= h >>> 16;
      return (h >>> 0) % n;
    };
    const drums = [
        [0, 4],
        [0, 3, 4],
        [0, 2, 4, 6],
        [0, 5]
      ],
      claps = [[2, 6], [4], [2, 6, 7], [6]],
      shakes = [
        [0, 2, 4, 6],
        [1, 3, 5, 7],
        [0, 1, 2, 3, 4, 5, 6, 7],
        [3, 7]
      ],
      basses = [
        [0, 3, 4],
        [0, 4],
        [0, 2, 5],
        [0, 3, 6]
      ],
      tunes = [
        [0, 2, 4],
        [0, 3, 6],
        [1, 4, 6],
        [2, 5, 7]
      ];
    const song = empty();
    song.mood = Object.keys(moods)[pick(4, 9)];
    [
      ["drum", drums],
      ["clap", claps],
      ["shaker", shakes],
      ["bass", basses],
      ["low", tunes],
      ["high", tunes]
    ].forEach(([id, set], i) => {
      // For each sound, pick one of its four patterns from the seed and turn those beats on.
      for (const s of set[pick(4, i)]) song.beats[id][s] = true;
    });
    return song;
  }
  /** My saved songs, cleaned up, or none. */
  const load = storage => {
    try {
      const v = JSON.parse(storage.getItem(KEY) || "[]");
      return (Array.isArray(v) ? v : [])
        .filter(x => x && typeof x.name === "string")
        .map(x => ({ ...clean(x), name: x.name.replace(/[<>]/g, "").slice(0, 30) }))
        .slice(0, MAX);
    } catch {
      return [];
    }
  };
  /** Saves my songs (up to the most allowed). Returns false when the browser won't store them. */
  const save = (storage, list) => {
    try {
      storage.setItem(KEY, JSON.stringify(list.slice(0, MAX)));
      return true;
    } catch {
      return false;
    }
  };
  return {
    KEY,
    STEPS,
    MAX,
    FULL,
    sounds,
    moods,
    volumes,
    empty,
    clean,
    toggle,
    count,
    part,
    setPart,
    shift,
    reply,
    lastHalf,
    levelOf,
    setLevel,
    heard,
    at,
    idea,
    load,
    save
  };
})();
if (typeof module === "object" && module.exports) module.exports = musicMaker;
