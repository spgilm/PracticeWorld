/**
 * backup-check.js — Looking at a backup before it is loaded (roadmap items 951 to 955): bringing back only some kinds, noticing that
 * something here changed since the comparison, finding pictures that can't travel in the file, and saying what an old file has.
 * Pure rules; ui-backup.js shows them.
 */
const backupCheck = (() => {
  "use strict";
  const PREFIX = "practiceworld.";
  const idOf = (key, kindOf) => kindOf(key)?.id || "other";
  /** Only the picked kinds of a backup: their saves, and the note that says which kinds it covers. */
  const pickKinds = (parsed, ids, kindOf) => ({
    data: Object.fromEntries(Object.entries(parsed.data).filter(([key]) => ids.includes(idOf(key, kindOf)))),
    only: [...ids]
  });
  /** How the saves of these kinds look right now, to compare again before anything is replaced (951). */
  const snapshot = (storage, keys, ids, kindOf) =>
    JSON.stringify(keys.filter(key => ids.includes(idOf(key, kindOf))).map(key => [key, storage.getItem(key)]));

  /** Reads saved text as an object. Anything else counts as nothing. */
  const read = text => {
    try {
      const v = JSON.parse(text);
      return v && typeof v === "object" ? v : {};
    } catch {
      return {};
    }
  };
  /** The photos and videos a backup talks about. Only their names are in the file, never the pictures (953). */
  const mediaIn = data => [
    ...Object.entries(read(data[PREFIX + "photos.v1"])).map(([place, id]) => ({ kind: "photo", place, id: String(id) })),
    ...Object.entries(read(data[PREFIX + "videos.v1"])).map(([place, v]) => ({ kind: "video", place, id: String(v?.id) }))
  ];
  /** The same backup without the photos and videos that aren't on this device, so a step shows its picture symbol again. */
  function withoutMedia(data, missing) {
    const out = { ...data };
    // The two lists: photos and videos, each by its place.
    for (const [kind, name] of [
      ["photo", "photos.v1"],
      ["video", "videos.v1"]
    ]) {
      const places = missing.filter(m => m.kind === kind).map(m => m.place),
        key = PREFIX + name;
      if (places.length)
        out[key] = JSON.stringify(Object.fromEntries(Object.entries(read(data[key])).filter(([p]) => !places.includes(p))));
    }
    return out;
  }
  /** The activity a photo place is about, for showing its symbol: "step:bus:0" is about "bus". Null for other places. */
  const activityOf = place => /^(?:step|activity):([a-z0-9-]+)/.exec(place)?.[1] || null;

  /** What an old or a new file is, in words (955): its format, its date, the kinds this version knows, and how many things it doesn't. */
  function about(parsed, kindOf) {
    const keys = Object.keys(parsed.data),
      kinds = [...new Set(keys.map(key => kindOf(key)?.title).filter(Boolean))],
      unknown = keys.filter(key => !kindOf(key)).length;
    return { format: parsed.format, date: parsed.date, kinds, unknown };
  }
  return { pickKinds, snapshot, mediaIn, withoutMedia, activityOf, about };
})();
if (typeof module === "object" && module.exports) module.exports = backupCheck;
