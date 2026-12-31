/** interview-studio.js — See yourself in an interview (roadmap item 164). Clips stay on this device, in their own store.
 * They are never synced, backed up or shown to a supporter, and are deleted after a week unless you keep them. */
const interviewClips = (() => {
  "use strict";
  const DB = "practiceworld-interview",
    STORE = "clips",
    WEEK = 7 * 864e5,
    MOST_SECONDS = 120,
    CLIP_MAX = 25 * 1024 * 1024,
    TOTAL_MAX = 120 * 1024 * 1024;
  const liked = Object.freeze([
    "I looked at the camera",
    "I took my time",
    "I gave an example",
    "I smiled",
    "My voice was clear",
    "I said what I’m good at"
  ]);
  const trying = Object.freeze([
    "Slow down a little",
    "Give one example",
    "Look up more",
    "Speak a bit louder",
    "Say less",
    "Take a breath first"
  ]);
  /** Picture notes only change order on the screen. The recorder takes the camera stream directly. */
  const prompts = Object.freeze([
    ["🧰", "The job"],
    ["🙋", "What I did"],
    ["✅", "What happened"]
  ]);
  const movePrompt = (order, at, to) => {
    const next = [...order];
    if (at >= 0 && at < order.length && to >= 0 && to < order.length) next.splice(to, 0, ...next.splice(at, 1));
    return next;
  };
  /** A separate, random shelf travels with this player's local settings. No name or recording goes there. */
  const shelf = (storage, create = false) => {
    const key = "practiceworld.take-shelf.v1";
    let id = storage.getItem(key);
    if (!id && create) {
      id = crypto.randomUUID();
      storage.setItem(key, id);
    }
    return id;
  };
  /** Clips that are more than a week old and not kept. A date in the future counts as today. */
  const old = (clips, now = Date.now()) => clips.filter(c => !c.keep && now - c.at > WEEK).map(c => c.id);
  const daysLeft = (clip, now = Date.now()) => (clip.keep ? null : Math.max(0, Math.ceil((clip.at + WEEK - now) / 864e5)));
  /** Whether a new recording of `size` bytes can be kept: not empty, not too long, and room left for it. */
  function fits(size, clips) {
    const used = clips.reduce((n, c) => n + c.size, 0);
    if (!(size > 0)) return { ok: false, message: "Nothing was recorded. Try again." };
    if (size > CLIP_MAX) return { ok: false, message: "That recording is too long to keep. Try a shorter answer." };
    if (used + size > TOTAL_MAX) return { ok: false, message: "There is no room. Delete an old recording first." };
    return { ok: true, message: "" };
  }
  /** The first kind of recording this browser can make. */
  const kind = (sound, can = t => globalThis.MediaRecorder?.isTypeSupported?.(t)) =>
    (sound
      ? ["audio/webm;codecs=opus", "audio/webm", "audio/mp4"]
      : ["video/webm;codecs=vp9,opus", "video/webm;codecs=vp8,opus", "video/webm", "video/mp4"]
    ).find(can) || "";
  const time = s => Math.floor(s / 60) + ":" + String(Math.floor(s % 60)).padStart(2, "0");
  let opened = null;
  /** The recordings database, opened once. Without IndexedDB it rejects. */
  const db = () =>
    globalThis.indexedDB
      ? (opened ||= new Promise((res, rej) => {
          const r = indexedDB.open(DB, 1);
          r.onupgradeneeded = () => r.result.createObjectStore(STORE, { keyPath: "id" });
          r.onsuccess = () => res(r.result);
          /** Opening failed: allow another try later, and pass the error on. */
          r.onerror = () => {
            opened = null;
            rej(r.error);
          };
        }))
      : Promise.reject(new Error("Recordings can’t be kept in this browser."));
  /** Runs `run` in a transaction on the recordings and resolves with its result. */
  const tx = (mode, run) =>
    db().then(
      d =>
        new Promise((res, rej) => {
          const t = d.transaction(STORE, mode),
            r = run(t.objectStore(STORE));
          t.oncomplete = () => res(r?.result);
          t.onabort = t.onerror = () => rej(t.error || new Error("The recording could not be saved."));
        })
    );
  const list = () => tx("readonly", s => s.getAll()).then(all => all.sort((a, b) => b.at - a.at));
  const remove = id => tx("readwrite", s => s.delete(id));
  /** Deletes what is over a week old, then gives back the rest. */
  async function tidy(now = Date.now()) {
    const all = await list(),
      gone = old(all, now);
    // Delete each recording that is too old.
    for (const id of gone) await remove(id);
    return all.filter(c => !gone.includes(c.id));
  }
  /** Saves a recording if there is room. A full store throws a message to show. */
  async function add(clip, owner) {
    const room = fits(clip.blob.size, await list());
    if (!room.ok) throw new Error(room.message);
    const c = {
      id: "iv" + crypto.randomUUID(),
      owner,
      question: clip.question,
      sound: Boolean(clip.sound),
      seconds: clip.seconds,
      size: clip.blob.size,
      at: Date.now(),
      keep: false,
      liked: liked.includes(clip.liked) ? clip.liked : "",
      trying: trying.includes(clip.trying) ? clip.trying : "",
      blob: clip.blob
    };
    await tx("readwrite", s => s.add(c));
    return c;
  }
  /** Changes a saved recording (its name or a mark) and stores it. */
  const change = (clip, to) => {
    const c = { ...clip, ...to };
    return tx("readwrite", s => s.put(c)).then(() => c);
  };
  return {
    prompts,
    movePrompt,
    shelf,
    DB,
    WEEK,
    MOST_SECONDS,
    CLIP_MAX,
    TOTAL_MAX,
    liked,
    trying,
    old,
    daysLeft,
    fits,
    kind,
    time,
    list,
    remove,
    tidy,
    add,
    change
  };
})();
if (typeof module === "object" && module.exports) module.exports = interviewClips;
