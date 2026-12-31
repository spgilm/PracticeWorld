/**
 * profiles.js — Several players on one device. The active player's saves are the normal
 * practiceworld.* keys, so every feature works unchanged. Other players' saves wait in one bucket
 * each (practiceworld.player.<id>), and switching swaps them. No passwords: a supporter can lock
 * switching with the setup lock. The first run adopts today's saves as player 1 without copying.
 */
const playerProfiles = (() => {
  const PREFIX = "practiceworld.",
    LIST = "practiceworld.players.v1",
    BUCKET = "practiceworld.player.",
    // Here while a guest is visiting (item 944). The saved player waits in a bucket until the visit ends.
    VISIT = "practiceworld.visit.v1";
  const pictures = Object.freeze(["🌻", "🐱", "🚲", "⭐", "🎸", "🌈", "⚽", "🍎", "🐢", "🚀", "🎨", "🌙"]);
  // What each picture is called, in the same order, for a screen reader and for telling two players apart (942).
  const pictureNames = Object.freeze("Sunflower,Cat,Bike,Star,Guitar,Rainbow,Soccer ball,Apple,Turtle,Rocket,Paint,Moon".split(","));
  const pictureName = p => pictureNames[pictures.indexOf(p.picture)] || "Guest";
  const MAX = 8;
  // Keys that belong to the device, not to one player.
  const isDevice = key =>
    key === LIST || key === VISIT || key.startsWith(BUCKET) || key === "practiceworld.demo.v1" || key === "practiceworld.demo.backup";
  /** The keys in storage that belong to the current player, not to the device. */
  const liveKeys = storage => {
    const out = [];
    // Go through every key in storage and keep the current player's, not the device's own.
    for (let i = 0; i < storage.length; i++) {
      const k = storage.key(i);
      if (k && k.startsWith(PREFIX) && !isDevice(k)) out.push(k);
    }
    return out.sort();
  };
  /** A player's name made safe: text only, without angle brackets, and short. */
  const cleanName = v =>
    typeof v === "string"
      ? v
          .replace(/[\u0000-\u001f<>]/g, "")
          .trim()
          .slice(0, 20)
      : "";
  /** Saved profiles made safe: valid ids and names only, with one active player. */
  function clean(raw) {
    const players = (Array.isArray(raw?.players) ? raw.players : [])
      .filter(p => typeof p?.id === "string" && /^p\d{1,3}$/.test(p.id))
      .slice(0, MAX)
      .map(p => ({ id: p.id, name: cleanName(p.name), picture: pictures.includes(p.picture) ? p.picture : pictures[0] }));
    const unique = players.filter((p, i) => players.findIndex(q => q.id === p.id) === i);
    if (!unique.length) unique.push({ id: "p1", name: "", picture: pictures[0] });
    const active = unique.some(p => p.id === raw?.active) ? raw.active : unique[0].id;
    return { active, players: unique };
  }
  /** Reads the player list, creating it on the first run (today's saves become player 1). */
  function list(storage) {
    let raw = null;
    try {
      raw = JSON.parse(storage.getItem(LIST) || "null");
    } catch {}
    const state = clean(raw);
    if (!raw) storage.setItem(LIST, JSON.stringify(state));
    return state;
  }
  const write = (storage, state) => storage.setItem(LIST, JSON.stringify(clean(state)));
  const label = p => p.picture + " " + (p.name || "Player " + p.id.slice(1));
  /** @param {Storage} storage @param {{name?: string, picture?: string}} [who] */
  function add(storage, { name, picture } = {}) {
    const state = list(storage);
    if (state.players.length >= MAX) throw new Error("This device has room for " + MAX + " players.");
    let n = 1;
    // Find the lowest player number not taken yet.
    while (state.players.some(p => p.id === "p" + n)) n++;
    const player = {
      id: "p" + n,
      name: cleanName(name),
      picture: pictures.includes(picture) ? picture : pictures[(n - 1) % pictures.length]
    };
    write(storage, { ...state, players: [...state.players, player] });
    storage.setItem(BUCKET + player.id, "{}");
    return player;
  }
  /** Puts what is out now in the bucket of `id`. Nothing is taken out before the copy is written. */
  function putAway(storage, id) {
    const mine = {};
    for (const k of liveKeys(storage)) mine[k] = storage.getItem(k);
    storage.setItem(BUCKET + id, JSON.stringify(mine));
    // The copy is safe, so take the saves out.
    for (const k of Object.keys(mine)) storage.removeItem(k);
  }
  /** Brings out what waits in the bucket of `id`. The bucket goes first, so there is always room for what was in it. */
  function bringOut(storage, id) {
    let theirs = {};
    try {
      const v = JSON.parse(storage.getItem(BUCKET + id) || "{}");
      if (v && typeof v === "object" && !Array.isArray(v)) theirs = v;
    } catch {}
    storage.removeItem(BUCKET + id);
    // Only PracticeWorld keys with text values.
    for (const [k, v] of Object.entries(theirs)) if (k.startsWith(PREFIX) && !isDevice(k) && typeof v === "string") storage.setItem(k, v);
  }
  /** Puts the active player's saves away and brings out another player's. */
  function switchTo(storage, id) {
    const state = list(storage);
    if (id === state.active || !state.players.some(p => p.id === id)) return false;
    putAway(storage, state.active);
    bringOut(storage, id);
    write(storage, { ...state, active: id });
    return true;
  }
  /** Removes another player and their saves. The active player can't be removed. */
  function remove(storage, id) {
    const state = list(storage);
    if (id === state.active || !state.players.some(p => p.id === id)) return false;
    storage.removeItem(BUCKET + id);
    write(storage, { ...state, players: state.players.filter(p => p.id !== id) });
    return true;
  }
  /** Is a guest playing, just for now? */
  const visiting = storage => storage.getItem(VISIT) !== null;
  const guest = Object.freeze({ id: "guest", name: "Guest", picture: "👋" });
  /** The player whose things are out now. */
  const active = storage => {
    if (visiting(storage)) return guest;
    const s = list(storage);
    return s.players.find(p => p.id === s.active);
  };
  return {
    LIST,
    BUCKET,
    VISIT,
    pictures,
    pictureName,
    MAX,
    isDevice,
    liveKeys,
    clean,
    cleanName,
    list,
    write,
    add,
    putAway,
    bringOut,
    switchTo,
    remove,
    visiting,
    guest,
    active,
    label
  };
})();
if (typeof module === "object" && module.exports) module.exports = playerProfiles;
else globalThis.playerProfiles = playerProfiles;
