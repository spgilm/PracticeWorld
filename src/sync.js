/**
 * sync.js — "Keep my stuff on my other devices" (roadmap item 82). Off until someone signed in turns it on.
 * Syncs the active player's My day, display settings, stickers, goals, Staff academy progress and resume.
 * Photos, videos, notes, drafts, AAC and talk board messages, demo data and team files never sync.
 *
 * Rules:
 *  - Last write wins per save; stickers and finished courses merge as sets, so nothing earned is lost.
 *  - The local saves are the offline queue: a save that changed since the last sync stays "dirty"
 *    (its hash differs from the one recorded in pw-sync-meta) and goes up when the device is back online.
 *  - Each player's cloud copy must stay under 100 KB (the database enforces the same limit).
 * Bookkeeping lives under pw-sync-*, outside practiceworld.*, so backups and player switching skip it.
 */
const syncKit = (() => {
  "use strict";
  const LIMIT = 100000;
  const KEYS = Object.freeze({
    display: "practiceworld.display.v1",
    stickers: "practiceworld.stickers.v1",
    goals: "practiceworld.goals.v2",
    academy: "practiceworld.academy.v1",
    resume: "practiceworld.resume.v1",
    daySun: "practiceworld.myday.v2.Sun",
    dayMoon: "practiceworld.myday.v2.Moon",
    dayStar: "practiceworld.myday.v2.Star"
  });
  /** Small stable string hash (FNV-1a), enough to notice a change. */
  const hash = s => {
    let h = 0x811c9dc5;
    // Mix each character's code into the number, the FNV-1a way.
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 0x01000193);
    }
    return (h >>> 0).toString(36);
  };
  /** Reads saved text as an object. Anything else counts as nothing saved. */
  const parse = raw => {
    try {
      const v = JSON.parse(raw);
      return v && typeof v === "object" ? v : null;
    } catch {
      return null;
    }
  };
  const bytes = s => (typeof TextEncoder !== "undefined" ? new TextEncoder().encode(s).length : globalThis.Buffer.byteLength(s));
  const union = (a, b) => [...new Set([...(Array.isArray(a) ? a : []), ...(Array.isArray(b) ? b : [])])];

  /** Merge two values of one key. Sets combine; anything else keeps the newer one. */
  function merge(key, local, remote, localAt, remoteAt) {
    if (key === "academy") return union(local, remote).sort();
    if (key === "stickers") {
      const seen = {};
      // Join the stickers seen on both devices, kind by kind, up to 500 of each.
      for (const src of [local?.seen, remote?.seen])
        if (src && typeof src === "object")
          // Each kind of sticker seen: the ids from both devices, once each.
          for (const [type, ids] of Object.entries(src)) seen[type] = union(seen[type], ids).slice(0, 500);
      return { earned: union(local?.earned, remote?.earned), seen };
    }
    return remoteAt > localAt ? remote : local;
  }

  /**
   * Decide what to pull and push for one player.
   * @param {{local:Object<string,string|null>,remote:Object<string,{value:object,updated_at:string}>,meta:Object<string,{hash:string,at:number,remote:string}>}} input
   *   local: raw localStorage text per sync key; meta: what was true at the last sync.
   * @returns {{write:Object<string,string>,push:Object<string,object>,meta:Object,replaced:Object<string,string>}}
   *   replaced: this device's own changed text that the other device's newer copy replaced (kept so it can come back).
   */
  function plan({ local, remote, meta = {} }) {
    const write = {},
      push = {},
      next = {},
      replaced = {};
    // Decide for each kind of save: keep this device's copy, take the cloud's newer one, join the two, or send this one up.
    for (const key of Object.keys(KEYS)) {
      const raw = local[key] ?? null,
        m = meta[key] || {},
        r = remote[key];
      const value = raw === null ? null : parse(raw);
      const h = raw === null ? "" : hash(raw);
      const localChanged = raw !== null && h !== m.hash;
      const remoteChanged = !!r && r.updated_at !== m.remote;
      let out = value,
        source = "local";
      if (r && value === null) {
        out = r.value;
        source = "remote";
      } else if (r && remoteChanged && !localChanged) {
        out = r.value;
        source = "remote";
      } else if (r && remoteChanged && localChanged) {
        out = merge(key, value, r.value, m.at || 0, Date.parse(r.updated_at) || 0);
        source = JSON.stringify(out) === JSON.stringify(r.value) ? "remote" : "both";
        if (source === "remote") replaced[key] = raw;
      }
      if (out === null) {
        continue;
      }
      const text = JSON.stringify(out);
      if (source !== "local" && text !== raw) write[key] = text;
      if (source !== "remote" && (localChanged || !r)) push[key] = out;
      next[key] = {
        hash: hash(source === "local" ? raw : text),
        at: localChanged ? Date.now() : m.at || 0,
        remote: r?.updated_at || m.remote || ""
      };
    }
    return { write, push, meta: next, replaced };
  }
  /** Total size of what would be in the cloud for this player. */
  function size(values) {
    let n = 0;
    // Add up the size of every save.
    for (const v of Object.values(values)) n += bytes(JSON.stringify(v));
    return n;
  }
  return { LIMIT, KEYS, hash, merge, plan, size, bytes };
})();
if (typeof module === "object" && module.exports) module.exports = syncKit;
else globalThis.syncKit = syncKit;

/** Browser controller: runs only when signed in and switched on. */
const practiceSync =
  typeof window === "undefined"
    ? null
    : (() => {
        const ON = "pw-sync-on",
          META = "pw-sync-meta",
          KEPT = "pw-sync-kept";
        let state = "off",
          note = "",
          timer = null,
          running = null;
        const listeners = new Set();
        /** Says where the sync is now, to everything that shows it. */
        const set = (s, n = "") => {
          state = s;
          note = n;
          // Tell everything that shows the sync state. One that breaks doesn't stop the others.
          for (const f of listeners)
            try {
              f(s, n);
            } catch {}
          badge();
        };
        /** Did this person turn sync on, on this device? */
        const enabled = () => {
          try {
            return localStorage.getItem(ON) === "true";
          } catch {
            return false;
          }
        };
        /** The player in use. Each player's things are kept apart. */
        const player = () => {
          try {
            return playerProfiles.list(localStorage).active;
          } catch {
            return "p1";
          }
        };
        /** What was the same on both sides after the last sync. */
        const readMeta = () => {
          try {
            return JSON.parse(localStorage.getItem(META) || "{}") || {};
          } catch {
            return {};
          }
        };
        /** Demo data must never reach a real account. When unsure, it counts as demo. */
        const inDemo = () => {
          try {
            return !!localStorage.getItem("practiceworld.demo.v1");
          } catch {
            return true;
          }
        };

        /** One round of syncing: compares this device with the account and saves each change to the side that doesn't have it yet. */
        async function run() {
          const client = globalThis.practiceAccount?.client();
          if (!enabled() || !client) return set("off");
          if (inDemo()) return set("off", "Sync is paused in demo mode.");
          if (navigator.onLine === false) return set("offline", "You're offline. Changes will sync when you're back online.");
          if (running) return running;
          /** Sends my changes and fetches newer ones from other devices, one run at a time, then says how it went. */
          running = (async () => {
            set("syncing");
            try {
              const id = player(),
                slot = (globalThis.practiceAccount?.snapshot().user?.id || "") + ":" + id;
              const { data, error } = await client.from("sync_blobs").select("key,value,updated_at").eq("profile_id", id);
              if (error) throw error;
              const remote = Object.fromEntries((data || []).map(r => [r.key, r]));
              const local = Object.fromEntries(Object.entries(syncKit.KEYS).map(([k, ls]) => [k, localStorage.getItem(ls)]));
              const all = readMeta(),
                result = syncKit.plan({ local, remote, meta: all[slot] || {} });
              // Size guard: everything this player would keep in the cloud.
              const cloud = {};
              // Start from what is in the cloud now, then add what would go up.
              for (const [k, r] of Object.entries(remote)) cloud[k] = r.value;
              Object.assign(cloud, result.push);
              if (syncKit.size(cloud) > syncKit.LIMIT) {
                set("too-big", "This player's things are over 100 KB, so they can't sync. Remove some custom activities or resume text.");
                return;
              }
              // Keep one copy of anything a newer copy replaced, so "Bring back" can undo it.
              if (Object.keys(result.replaced).length)
                localStorage.setItem(
                  KEPT,
                  JSON.stringify({
                    player: id,
                    at: Date.now(),
                    saves: Object.fromEntries(Object.entries(result.replaced).map(([k, v]) => [syncKit.KEYS[k], v]))
                  })
                );
              // Write each newer copy from the cloud into this device.
              for (const [k, text] of Object.entries(result.write)) localStorage.setItem(syncKit.KEYS[k], text);
              const rows = Object.entries(result.push).map(([key, value]) => ({ profile_id: id, key, value }));
              if (rows.length) {
                const { data: up, error: e2 } = await client
                  .from("sync_blobs")
                  .upsert(rows, { onConflict: "user_id,profile_id,key" })
                  .select("key,updated_at");
                if (e2) throw e2;
                // Remember the time the cloud gave each save that went up, to compare next time.
                for (const r of up || []) if (result.meta[r.key]) result.meta[r.key].remote = r.updated_at;
              }
              all[slot] = result.meta;
              localStorage.setItem(META, JSON.stringify(all));
              const changed = Object.keys(result.write).length;
              set("synced", changed ? "Updated from your other devices. Reload to see the changes." : "");
            } catch (e) {
              const m = String(e?.message || e);
              set(
                navigator.onLine === false || /fetch|network/i.test(m) ? "offline" : "error",
                /100 KB/.test(m)
                  ? "This player's things are over 100 KB, so they can't sync."
                  : navigator.onLine === false
                    ? "You're offline. Changes will sync when you're back online."
                    : "Sync didn't work this time. Your things are safe on this device."
              );
            } finally {
              running = null;
            }
          })();
          return running;
        }
        /** Syncs now and every 30 seconds after that. */
        function start() {
          if (!enabled()) return;
          clearInterval(timer);
          timer = setInterval(run, 30000);
          run();
        }
        /** The small "saved" or "waiting" line, only while sync is on. */
        function badge() {
          let b = document.getElementById("sync-status");
          if (!enabled() || state === "off") {
            b?.remove();
            return;
          }
          if (!b) {
            b = document.createElement("span");
            b.id = "sync-status";
            b.setAttribute("role", "status");
            document.querySelector(".world-brand")?.append(b);
          }
          const words = { synced: "Synced", syncing: "Syncing", offline: "Offline", "too-big": "Too big to sync", error: "Not synced" };
          b.textContent = "☁ " + (words[state] || "");
          b.dataset.state = state;
        }
        /** Put back what sync replaced on this device (the newer copy then syncs as a change). */
        function bringBack() {
          let kept = null;
          try {
            kept = JSON.parse(localStorage.getItem(KEPT) || "null");
          } catch {}
          if (!kept || kept.player !== player()) return false;
          // Put back each kept copy, but only for keys that sync and only text.
          for (const [k, v] of Object.entries(kept.saves || {}))
            if (Object.values(syncKit.KEYS).includes(k) && typeof v === "string") localStorage.setItem(k, v);
          localStorage.removeItem(KEPT);
          return true;
        }
        /** Is there an older copy this player could go back to? */
        const hasKept = () => {
          try {
            return JSON.parse(localStorage.getItem(KEPT) || "null")?.player === player();
          } catch {
            return false;
          }
        };
        /** Start syncing when someone signs in with sync on; stop when they sign out. */
        globalThis.practiceAccount?.onChange(s => {
          if (s.status === "signed-in" && enabled()) start();
          else if (s.status === "signed-out") {
            clearInterval(timer);
            set("off");
          }
        });
        // This file loads on demand, often just after sign-in: start now if that already happened.
        if (globalThis.practiceAccount?.snapshot().status === "signed-in" && enabled()) setTimeout(start, 0);
        if (typeof window !== "undefined") {
          /** Back online: sync now. */
          addEventListener("online", () => {
            if (enabled()) run();
          });
          /** Gone offline: say so, and wait. */
          addEventListener("offline", () => {
            if (enabled()) set("offline", "You're offline. Changes will sync when you're back online.");
          });
          /** When the page is hidden, sync what changed before it closes. */
          addEventListener("visibilitychange", () => {
            if (document.visibilityState === "hidden" && enabled()) run();
          });
        }
        return {
          ON,
          META,
          KEPT,
          run,
          start,
          enabled,
          bringBack,
          hasKept,
          state: () => ({ state, note }),
          /** Calls `f` whenever the sync state changes. Returns a function that stops it. */
          onChange: f => {
            listeners.add(f);
            return () => listeners.delete(f);
          },
          /** Turns sync on or off for this device. */
          setEnabled(on) {
            try {
              localStorage.setItem(ON, on ? "true" : "false");
            } catch {}
            if (on) start();
            else {
              clearInterval(timer);
              set("off");
            }
          }
        };
      })();
if (typeof window !== "undefined") globalThis.practiceSync = practiceSync;

/** The sync part of the Account screen. */
function syncPanel(acct) {
  const box = el("section", undefined, "sync-panel");
  const label = el("label", undefined, "interview-check");
  const toggle = el("input");
  toggle.type = "checkbox";
  toggle.id = "sync-toggle";
  toggle.checked = practiceSync.enabled();
  label.append(toggle, document.createTextNode(" Keep my stuff on my other devices"));
  const status = el("p", undefined, "sync-note");
  status.setAttribute("role", "status");
  let attached = false;
  /** Writes the state in the settings panel, for as long as the panel is on the page. */
  const show = (s, n) => {
    if (attached && !box.isConnected) {
      off();
      return;
    }
    attached = box.isConnected;
    if (typeof back !== "undefined") back.hidden = !practiceSync.hasKept();
    status.textContent =
      n ||
      { synced: "Synced.", syncing: "Syncing…", offline: "Offline.", "too-big": "Too big to sync.", error: "Not synced." }[s] ||
      "Sync is off.";
    reload.hidden = !/Reload/.test(n || "");
  };
  const reload = button("Show the latest", () => location.reload());
  reload.hidden = true;
  const now = button("Sync now", () => practiceSync.run());
  const back = button(
    "Bring back what this device had before syncing",
    /** Bring back: puts back what this device had before the last sync, then offers to reload. */
    () => {
      if (practiceSync.bringBack()) {
        back.hidden = true;
        status.textContent = "Put back. Reload to see it.";
        reload.hidden = false;
        practiceSync.run();
      }
    },
    "sync-bring-back"
  );
  back.hidden = !practiceSync.hasKept();
  const photos = globalThis.photoSyncPanel ? photoSyncPanel(acct) : null;
  if (photos) photos.hidden = !toggle.checked;
  /** Turning sync on or off for this device, and showing photo sync only when it is on. */
  toggle.addEventListener("change", () => {
    practiceSync.setEnabled(toggle.checked);
    if (photos) photos.hidden = !toggle.checked;
  });
  const off = practiceSync.onChange(show);
  show(practiceSync.state().state, practiceSync.state().note);
  box.append(
    el("h3", "Sync"),
    label,
    el("p", "Syncs the player using PracticeWorld right now. Videos and notes stay on this device.", "vs-note"),
    status,
    now,
    reload,
    back
  );
  if (photos) box.append(photos);
  return box;
}
