/**
 * photo-store.js — The person's own photos, kept on this device in IndexedDB. Photos are made
 * smaller first (at most 512 pixels on the long side), so each is roughly 60 KB. Which photo goes
 * with which step is a small map in localStorage; the pictures stay on the device
 * unless someone signed in turns on "Also save my photos" (photo-sync.js).
 */
const photoStore = (() => {
  const DB = "practiceworld-photos",
    STORE = "photos",
    MAP = "practiceworld.photos.v1",
    MAX_SIDE = 512;
  /** Fits width×height inside a max side, keeping the aspect ratio. */
  function fit(width, height, max = MAX_SIDE) {
    const scale = Math.min(1, max / Math.max(width, height));
    return { width: Math.max(1, Math.round(width * scale)), height: Math.max(1, Math.round(height * scale)) };
  }
  let dbPromise = null;
  /** The photos database, opened once. Without IndexedDB it rejects with a message. */
  function db(factory = globalThis.indexedDB) {
    if (!factory) return Promise.reject(new Error("Photos can't be saved in this browser."));
    /** Opens the photos database once, making its store the first time. */
    return (dbPromise ||= new Promise((resolve, reject) => {
      const req = factory.open(DB, 1);
      req.onupgradeneeded = () => req.result.createObjectStore(STORE);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    }));
  }
  /** Runs `fn` in a transaction on the photos and resolves with its result. */
  const tx = (mode, fn) =>
    db().then(
      d =>
        new Promise((resolve, reject) => {
          const t = d.transaction(STORE, mode),
            s = t.objectStore(STORE);
          const r = fn(s);
          t.oncomplete = () => resolve(r?.result);
          t.onerror = () => reject(t.error);
        })
    );
  const newId = () => "ph-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 8);
  /** Stores a photo and returns its new id. */
  async function put(blob) {
    const id = newId();
    await tx("readwrite", s => s.put(blob, id));
    return id;
  }
  const get = id => tx("readonly", s => s.get(id));
  const remove = id => tx("readwrite", s => s.delete(id));
  /** The ids of all photos here, without opening one. */
  const ids = () => tx("readonly", s => s.getAllKeys());
  /** Shrinks an image file on the device. Returns a JPEG blob. */
  async function shrink(file) {
    const bitmap = await createImageBitmap(file);
    const size = fit(bitmap.width, bitmap.height);
    const canvas = document.createElement("canvas");
    canvas.width = size.width;
    canvas.height = size.height;
    canvas.getContext("2d").drawImage(bitmap, 0, 0, size.width, size.height);
    return await new Promise(r => canvas.toBlob(r, "image/jpeg", 0.8));
  }
  // Which photo belongs to what: {"activity:bus": id, "step:bus:0": id}
  const cleanMap = raw =>
    Object.fromEntries(
      Object.entries(raw && typeof raw === "object" ? raw : {}).filter(
        ([k, v]) => /^(activity|step|about|place|talk):[a-z0-9:-]{1,60}$/.test(k) && /^ph-[a-z0-9-]{4,40}$/.test(v)
      )
    );
  /** Which photo goes with each place (step, activity and so on), read from this device and cleaned. */
  const loadMap = () => {
    try {
      return cleanMap(JSON.parse(localStorage.getItem(MAP) || "null"));
    } catch {
      return {};
    }
  };
  /** Saves which photo goes with each place. A browser that won't store it changes nothing. */
  const saveMap = m => {
    try {
      localStorage.setItem(MAP, JSON.stringify(cleanMap(m)));
    } catch {}
  };
  /** Makes the photo smaller, stores it and links it to `slot`, replacing an older photo there. */
  async function attach(slot, file) {
    const blob = await shrink(file);
    const id = await put(blob);
    const m = loadMap();
    const old = m[slot];
    m[slot] = id;
    saveMap(m);
    if (old) remove(old).catch(() => {});
    return id;
  }
  /** Takes the photo off a place and deletes it. */
  async function detach(slot) {
    const m = loadMap();
    const id = m[slot];
    delete m[slot];
    saveMap(m);
    if (id) await remove(id).catch(() => {});
  }
  /** An address the page can show the place's photo from, or null when it has none. */
  async function url(slot) {
    const id = loadMap()[slot];
    if (!id) return null;
    const blob = await get(id).catch(() => null);
    return blob ? URL.createObjectURL(blob) : null;
  }
  /** Ask the browser to keep photos even when space is low, and report how much is used. */
  async function persist() {
    try {
      await navigator.storage?.persist?.();
      const e = await navigator.storage?.estimate?.();
      return e ? { used: e.usage || 0, quota: e.quota || 0 } : null;
    } catch {
      return null;
    }
  }
  return { DB, STORE, MAP, MAX_SIDE, fit, db, put, get, remove, ids, shrink, cleanMap, loadMap, saveMap, attach, detach, url, persist };
})();
if (typeof module === "object" && module.exports) module.exports = photoStore;
else globalThis.photoStore = photoStore;
