/**
 * saved-more.js — What someone wants to know before they delete something (roadmap items 947 to 950): where the space goes, what stays
 * when one kind is deleted, how to take off just one thing, and what Undo can bring back. Pure rules; ui-saved-things.js shows them.
 */
const savedMore = (() => {
  "use strict";
  const PREFIX = "practiceworld.";
  const many = (n, one, more = one + "s") => n + " " + (n === 1 ? one : more);
  /** Reads saved text. Anything broken counts as nothing. */
  const read = (storage, name) => {
    try {
      return JSON.parse(storage.getItem(PREFIX + name) || "null");
    } catch {
      return null;
    }
  };

  /* ---- Just one thing (949) ---- */
  /** Where the things someone made are kept: the key, what one is called, its title, the list in it, and the photo places it uses. */
  const SHELVES = [
    { key: "paint.v1", one: "Painting" },
    { key: "mosaic.v1", one: "Mosaic", inside: "kept" },
    { key: "comics.v1", one: "Comic", title: x => x.title },
    { key: "scenes.v1", one: "Picture", title: x => x.title },
    { key: "songs.v1", one: "Song", title: x => x.name },
    { key: "memory-pages.v1", one: "Memory page", title: x => x.name, photo: x => "about:memory-" + x.id }
  ];
  const listOf = (shelf, value) => (shelf.inside ? value?.[shelf.inside] : value);
  const withList = (shelf, value, list) => (shelf.inside ? { ...value, [shelf.inside]: list } : list);
  /** Everything someone made and kept, one by one: {shelf, at, name, text}. A thing without a title gets its number. */
  function creations(storage) {
    return SHELVES.flatMap((shelf, n) => {
      const list = listOf(shelf, read(storage, shelf.key));
      return (Array.isArray(list) ? list : []).map((item, at) => {
        const title = String((item && shelf.title?.(item)) || "")
          .replace(/[<>]/g, "")
          .slice(0, 40);
        return { shelf: n, at, name: title ? shelf.one + ": " + title : shelf.one + " " + (at + 1), text: JSON.stringify(item) };
      });
    });
  }
  /**
   * Takes off one thing and nothing else. Gives back what putBack needs, or null when something else is in its place by now.
   * Its photo stays in the photo store, only its place goes, so Undo can bring both back.
   */
  function takeOff(storage, { shelf: n, at, text }) {
    const shelf = SHELVES[n],
      value = read(storage, shelf.key),
      list = listOf(shelf, value);
    if (!Array.isArray(list) || JSON.stringify(list[at]) !== text) return null;
    const item = list[at],
      place = shelf.photo?.(item),
      photos = read(storage, "photos.v1") || {},
      photo = place && photos[place];
    storage.setItem(
      PREFIX + shelf.key,
      JSON.stringify(
        withList(
          shelf,
          value,
          list.filter((_, i) => i !== at)
        )
      )
    );
    if (photo) {
      delete photos[place];
      storage.setItem(PREFIX + "photos.v1", JSON.stringify(photos));
    }
    return { shelf: n, at, item, ...(photo ? { place, photo } : {}) };
  }
  /** Puts back what takeOff took, where it was. Anything made or changed since then stays. */
  function putBack(storage, { shelf: n, at, item, place, photo }) {
    const shelf = SHELVES[n],
      value = read(storage, shelf.key),
      now = listOf(shelf, value),
      list = Array.isArray(now) ? [...now] : [];
    list.splice(Math.min(at, list.length), 0, item);
    storage.setItem(PREFIX + shelf.key, JSON.stringify(withList(shelf, value, list)));
    if (photo) storage.setItem(PREFIX + "photos.v1", JSON.stringify({ ...read(storage, "photos.v1"), [place]: photo }));
  }

  /* ---- What stays (948) ---- */
  // The kinds that also go to an account when someone turned on Sync.
  const SYNCED = Object.freeze(["day", "look", "play", "rights", "staff", "work"]);
  /** Which photo and video places belong to a kind. */
  const PLACES = { day: /^(step|activity|place|about):(?!memory-)/, talk: /^talk:/, made: /^about:memory-/ };
  /** How many photos and videos of this player belong to a kind. */
  function filesOf(storage, id) {
    const fits = PLACES[id],
      count = name => (fits ? Object.keys(read(storage, name) || {}).filter(place => fits.test(place)).length : 0);
    return { photos: count("photos.v1"), videos: count("videos.v1") };
  }
  /** What is still there after deleting these kinds, in sentences. */
  function remains(storage, ids, { sync = false, players = 1 } = {}) {
    const files = ids.map(id => filesOf(storage, id)),
      photos = files.reduce((n, f) => n + f.photos, 0),
      videos = files.reduce((n, f) => n + f.videos, 0),
      out = [];
    if ((photos || videos) && !ids.includes("files"))
      out.push(
        "Your own " +
          [photos && many(photos, "photo"), videos && many(videos, "video")].filter(Boolean).join(" and ") +
          (photos + videos === 1 ? " stays." : " stay.")
      );
    if (ids.includes("stories") && !ids.includes("play") && read(storage, "stickers.v1")?.earned?.length)
      out.push("The stickers you earned stay. They are in Play.");
    if (ids.includes("play") && !ids.includes("stories") && storage.getItem(PREFIX + "story-endings.v1"))
      out.push("The endings you found stay. They are in Stories.");
    if (sync && ids.some(id => SYNCED.includes(id)))
      out.push("The copy in your account stays, and Sync brings it back. Turn Sync off first.");
    if (players > 1) out.push("The other players keep all of theirs.");
    out.push("Backup files you saved stay where you put them.");
    return out;
  }

  /* ---- What Undo covers (950) ---- */
  // Photos, videos and recordings are too big to keep a second copy of, so they can't come back.
  const NO_UNDO = Object.freeze(["files"]);
  /** Splits what was picked into what Undo can bring back and what is gone for good. */
  const undoable = ids => ({ back: ids.filter(id => !NO_UNDO.includes(id)), gone: ids.filter(id => NO_UNDO.includes(id)) });
  /** Deletes these kinds and gives back their text, so it can be put back while the window is open. */
  function clearKinds(storage, ids, keysOf) {
    const saved = {};
    // Every key of every kind that was picked.
    for (const key of ids.flatMap(id => keysOf(storage, id))) {
      saved[key] = storage.getItem(key);
      storage.removeItem(key);
    }
    return saved;
  }
  /** Puts the text back. What someone saved again in the meantime stays as it is now. */
  function restoreKinds(storage, saved) {
    for (const [key, text] of Object.entries(saved)) if (storage.getItem(key) === null) storage.setItem(key, text);
  }

  /* ---- Where the space goes (947) ---- */
  const UNKNOWN = "size not known";
  /** Bytes in words. When the browser won't say, that is what it says. */
  const size = bytes =>
    !Number.isFinite(bytes)
      ? UNKNOWN
      : bytes < 1024
        ? "less than 1 KB"
        : bytes < 1048576
          ? Math.round(bytes / 1024) + " KB"
          : (bytes / 1048576).toFixed(1) + " MB";
  /**
   * One line for each place things are kept. Nothing private is opened to find out: a photo's size isn't written down, so it isn't known.
   * @param {{mine:number,others:number,otherSize:number,photos:number,videos:{n:number,size:number},clips:{n:number,size:number}|null,offline:(number|null),all:(number|null)}} f
   */
  function space(f) {
    return [
      ["Words, choices and things you made", size(f.mine)],
      ...(f.others ? [[many(f.others, "other player"), size(f.otherSize)]] : []),
      ["Your photos", f.photos ? many(f.photos, "photo") + ", " + UNKNOWN : "none"],
      ["Your videos", f.videos.n ? many(f.videos.n, "video") + ", " + size(f.videos.size) : "none"],
      ["Interview recordings", !f.clips ? UNKNOWN : f.clips.n ? many(f.clips.n, "recording") + ", " + size(f.clips.size) : "none"],
      ["Files for using it without internet", size(f.offline ?? NaN)],
      ["All of PracticeWorld on this device", f.all == null ? UNKNOWN : (f.all < 1024 ? "" : "about ") + size(f.all)]
    ];
  }
  return { SHELVES, SYNCED, creations, takeOff, putBack, filesOf, remains, undoable, clearKinds, restoreKinds, size, space };
})();
if (typeof module === "object" && module.exports) module.exports = savedMore;
