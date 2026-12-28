/**
 * video-store.js — Video modeling: short videos (up to 30 seconds, 15 MB) of real tasks, attached
 * to a My day step, with captions a supporter types. Kept on this device in IndexedDB; 200 MB in all.
 * Record only people who agree to be filmed.
 */
const videoStore = (() => {
  const DB = "practiceworld-videos",
    STORE = "videos",
    MAP = "practiceworld.videos.v1",
    CLIP_MAX = 15 * 1024 * 1024,
    TOTAL_MAX = 200 * 1024 * 1024;
  /** Can this clip be added? Checks the clip cap and the total cap. */
  function fits(size, used) {
    if (!Number.isFinite(size) || size <= 0) return { ok: false, message: "That file is empty." };
    if (size > CLIP_MAX) return { ok: false, message: "That video is too big. Keep clips under 15 MB (about 30 seconds)." };
    if (used + size > TOTAL_MAX) return { ok: false, message: "Video space is full (200 MB). Delete a video first." };
    return { ok: true };
  }
  let dbPromise = null;
  /** Opens the browser's own database, once. */
  const db = (factory = globalThis.indexedDB) => {
    if (!factory) return Promise.reject(new Error("Videos can't be saved in this browser."));
    /** Opens the videos database once, making its store the first time. */
    return (dbPromise ||= new Promise((res, rej) => {
      const r = factory.open(DB, 1);
      r.onupgradeneeded = () => r.result.createObjectStore(STORE);
      r.onsuccess = () => res(r.result);
      r.onerror = () => rej(r.error);
    }));
  };
  /** Runs `fn` on the videos and waits until it is saved. */
  const tx = (mode, fn) =>
    db().then(
      d =>
        new Promise((res, rej) => {
          const t = d.transaction(STORE, mode),
            s = t.objectStore(STORE);
          const r = fn(s);
          t.oncomplete = () => res(r?.result);
          t.onerror = () => rej(t.error);
        })
    );
  /** Which video belongs to which step, without anything broken. */
  const cleanMap = raw =>
    Object.fromEntries(
      Object.entries(raw && typeof raw === "object" ? raw : {})
        .filter(([k, v]) => /^step:[a-z0-9:-]{1,60}$/.test(k) && v && /^vid-[a-z0-9-]{4,40}$/.test(v.id) && Number.isFinite(v.size))
        .map(([k, v]) => [
          k,
          { id: v.id, size: v.size, caption: typeof v.caption === "string" ? v.caption.replace(/[<>]/g, "").slice(0, 300) : "" }
        ])
    );
  /** The list as it is kept on this device. */
  const loadMap = () => {
    try {
      return cleanMap(JSON.parse(localStorage.getItem(MAP) || "null"));
    } catch {
      return {};
    }
  };
  /** Saves which video goes with each step. A browser that won't store it changes nothing. */
  const saveMap = m => {
    try {
      localStorage.setItem(MAP, JSON.stringify(cleanMap(m)));
    } catch {}
  };
  const used = m => Object.values(m).reduce((a, v) => a + v.size, 0);
  /** Stores a video for a step with its caption, replacing an older one there. */
  async function attach(slot, file, caption = "") {
    const m = loadMap(),
      old = m[slot],
      room = fits(file.size, used(m) - (old?.size || 0));
    if (!room.ok) throw new Error(room.message);
    const id = "vid-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 8);
    await tx("readwrite", s => s.put(file, id));
    m[slot] = { id, size: file.size, caption };
    saveMap(m);
    if (old) tx("readwrite", s => s.delete(old.id)).catch(() => {});
    return id;
  }
  /** Takes the video off a step and deletes it. */
  async function detach(slot) {
    const m = loadMap(),
      v = m[slot];
    delete m[slot];
    saveMap(m);
    if (v) await tx("readwrite", s => s.delete(v.id)).catch(() => {});
  }
  /** Changes the words under a video. */
  const setCaption = (slot, caption) => {
    const m = loadMap();
    if (m[slot]) {
      m[slot].caption = caption;
      saveMap(m);
    }
  };
  /** An address the page can play the step's video from, with its caption, or null when it has none. */
  async function url(slot) {
    const v = loadMap()[slot];
    if (!v) return null;
    const blob = await tx("readonly", s => s.get(v.id)).catch(() => null);
    return blob ? URL.createObjectURL(blob) : null;
  }
  return { CLIP_MAX, TOTAL_MAX, MAP, fits, cleanMap, loadMap, saveMap, used, attach, detach, setCaption, url };
})();
if (typeof module === "object" && module.exports) module.exports = videoStore;
else globalThis.videoStore = videoStore;
