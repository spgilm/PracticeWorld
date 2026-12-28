"use strict";
/**
 * Back up and move PracticeWorld's browser-only saves (My day, My tools, avatar, course progress) as one file.
 * Nothing is sent anywhere: the file is saved to and loaded from the person's own device.
 */
const practiceBackup = (() => {
  const FORMAT = 1,
    MAX_KEYS = 200,
    MAX_VALUE = 200000;
  const KEY = /^practiceworld\.[A-Za-z0-9._-]{1,80}$/;
  const NOT_BACKUP = "This file is not a PracticeWorld backup.";

  /** @returns {string[]} Sorted PracticeWorld keys in this storage. */
  function keys(storage) {
    const out = [];
    // Go through every key in storage and keep the ones that belong to PracticeWorld.
    for (let i = 0; i < storage.length; i++) {
      const k = storage.key(i);
      if (k && KEY.test(k)) out.push(k);
    }
    return out.sort();
  }
  /**
   * @param {Storage} storage
   * @param {Date} [now]
   * @param {{ids:string[],kindOf:function(string):({id:string}|null)}} [only] Some kinds of saved-things.js, when someone picked them.
   * @returns {{app:string,format:number,exported:string,only?:string[],data:Object<string,string>}}
   */
  function collect(storage, now = new Date(), only) {
    /** @type {Record<string, string>} */
    const data = {};
    // Copy each PracticeWorld save, skipping kinds that weren't picked and anything too big.
    for (const k of keys(storage)) {
      const v = storage.getItem(k);
      if (only && !only.ids.includes(only.kindOf(k)?.id || "other")) continue;
      if (typeof v === "string" && v.length <= MAX_VALUE) data[k] = v;
    }
    return { app: "PracticeWorld", format: FORMAT, exported: now.toISOString(), ...(only ? { only: [...only.ids] } : {}), data };
  }
  const serialize = (storage, now, only) => JSON.stringify(collect(storage, now, only), null, 1);
  /**
   * What loading this backup would do, kind by kind, before anything changes. A backup of some kinds leaves the other kinds alone.
   * @returns {{id:string,title:string,fresh:number,changed:number,gone:number}[]}
   */
  function preview(storage, parsed, kindOf) {
    const rows = new Map(),
      /** The row of the summary for the kind of save this key is, made the first time it is needed. */
      row = k => {
        const kind = kindOf(k) || { id: "other", title: "Other things" };
        if (!rows.has(kind.id)) rows.set(kind.id, { id: kind.id, title: kind.title, fresh: 0, changed: 0, gone: 0 });
        return rows.get(kind.id);
      };
    // For each save in the backup: new here, or different from what is here.
    for (const [k, v] of Object.entries(parsed.data)) {
      const now = storage.getItem(k);
      if (now === null) row(k).fresh++;
      else if (now !== v) row(k).changed++;
    }
    // Saves here that the backup would remove: not in it, and of a kind it covers.
    for (const k of keys(storage))
      if (!Object.hasOwn(parsed.data, k) && (!parsed.only || parsed.only.includes(kindOf(k)?.id || "other"))) row(k).gone++;
    return [...rows.values()].filter(r => r.fresh + r.changed + r.gone);
  }
  /**
   * Check a backup file before anything is changed. Never throws.
   * @returns {{ok:true,data:Object<string,string>,count:number,date:(string|null)}|{ok:false,error:string}}
   */
  function parse(text) {
    let o;
    try {
      if (typeof text !== "string" || text.length > 5e6) throw 0;
      o = JSON.parse(text);
    } catch {
      return { ok: false, error: NOT_BACKUP };
    }
    if (!o || o.app !== "PracticeWorld" || !o.data || typeof o.data !== "object" || Array.isArray(o.data))
      return { ok: false, error: NOT_BACKUP };
    if (o.format !== FORMAT) return { ok: false, error: "This backup was made by a different version of PracticeWorld." };
    const entries = Object.entries(o.data);
    if (entries.length > MAX_KEYS) return { ok: false, error: "This backup has too many items." };
    /** @type {Record<string, string>} */
    const data = {};
    // Each item must have a PracticeWorld key and a text value that isn't too big; otherwise the whole backup is refused.
    for (const [k, v] of entries) {
      if (!KEY.test(k) || typeof v !== "string" || v.length > MAX_VALUE)
        return { ok: false, error: "This backup has an item PracticeWorld cannot use." };
      data[k] = v;
    }
    const only = Array.isArray(o.only) ? o.only.filter(id => typeof id === "string" && /^[a-z]{1,20}$/.test(id)).slice(0, 40) : null;
    const date = typeof o.exported === "string" && !Number.isNaN(Date.parse(o.exported)) ? o.exported.slice(0, 10) : null;
    return { ok: true, data, count: entries.length, date, ...(only ? { only } : {}) };
  }
  /**
   * Replace the PracticeWorld saves in this storage with the backup's. With `only`, just those kinds.
   * If the browser runs out of room on the way, everything goes back to how it was.
   * @returns {number} items written
   */
  function restore(storage, data, only) {
    const before = {},
      mine = keys(storage).filter(k => !only || only.ids.includes(only.kindOf(k)?.id || "other"));
    // Keep a copy of every save as it is now, in case writing fails halfway.
    for (const k of keys(storage)) before[k] = storage.getItem(k);
    try {
      // Take out the saves the backup replaces.
      for (const k of mine) storage.removeItem(k);
      // Write each save from the backup.
      for (const [k, v] of Object.entries(data)) storage.setItem(k, v);
    } catch (error) {
      // Writing failed (the browser is full): take out everything that was written...
      for (const k of keys(storage)) storage.removeItem(k);
      // ...and put every save back as it was.
      for (const [k, v] of Object.entries(before)) storage.setItem(k, v);
      throw error;
    }
    return Object.keys(data).length;
  }
  const fileName = (now = new Date()) => "practiceworld-backup-" + now.toISOString().slice(0, 10) + ".json";
  return { keys, collect, serialize, preview, parse, restore, fileName };
})();
if (typeof module === "object" && module.exports) module.exports = practiceBackup;
globalThis.practiceBackup = practiceBackup;
