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
    for (let i = 0; i < storage.length; i++) {
      const k = storage.key(i);
      if (k && KEY.test(k)) out.push(k);
    }
    return out.sort();
  }
  /** @returns {{app:string,format:number,exported:string,data:Object<string,string>}} */
  function collect(storage, now = new Date()) {
    /** @type {Record<string, string>} */
    const data = {};
    for (const k of keys(storage)) {
      const v = storage.getItem(k);
      if (typeof v === "string" && v.length <= MAX_VALUE) data[k] = v;
    }
    return { app: "PracticeWorld", format: FORMAT, exported: now.toISOString(), data };
  }
  const serialize = (storage, now) => JSON.stringify(collect(storage, now), null, 1);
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
    for (const [k, v] of entries) {
      if (!KEY.test(k) || typeof v !== "string" || v.length > MAX_VALUE)
        return { ok: false, error: "This backup has an item PracticeWorld cannot use." };
      data[k] = v;
    }
    const date = typeof o.exported === "string" && !Number.isNaN(Date.parse(o.exported)) ? o.exported.slice(0, 10) : null;
    return { ok: true, data, count: entries.length, date };
  }
  /** Replace every PracticeWorld save in this storage with the backup's. @returns {number} items written */
  function restore(storage, data) {
    for (const k of keys(storage)) storage.removeItem(k);
    for (const [k, v] of Object.entries(data)) storage.setItem(k, v);
    return Object.keys(data).length;
  }
  const fileName = (now = new Date()) => "practiceworld-backup-" + now.toISOString().slice(0, 10) + ".json";
  return { keys, collect, serialize, parse, restore, fileName };
})();
if (typeof module === "object" && module.exports) module.exports = practiceBackup;
globalThis.practiceBackup = practiceBackup;
