/**
 * sync.js — "Keep my stuff on my other devices" (roadmap item 82). Off until someone signed in turns it on.
 * Syncs the active player's My day, display settings, stickers, goals, Staff academy progress and resume.
 * Photos, videos, notes, drafts, AAC and talk board messages, demo data and team files never sync.
 *
 * Rules:
 *  - Stickers and finished courses merge as sets, so nothing earned is lost. When anything else changed both here and in the
 *    account, neither copy is touched until the person picks one (item 957).
 *  - The person can keep a category on this device. It then goes neither up nor down (item 956).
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
  /** The same saves the way a person sees them: one name for each category, with the keys in it. */
  const CATEGORIES = Object.freeze([
    { id: "day", title: "My day", keys: ["daySun", "dayMoon", "dayStar"] },
    { id: "display", title: "Colors, text and reading", keys: ["display"] },
    { id: "stickers", title: "Stickers", keys: ["stickers"] },
    { id: "goals", title: "Goals", keys: ["goals"] },
    { id: "academy", title: "Staff academy progress", keys: ["academy"] },
    { id: "resume", title: "My resume", keys: ["resume"] }
  ]);
  const categoryOf = key => CATEGORIES.find(c => c.keys.includes(key)).id;
  // These two are sets, so both copies fit together without a choice.
  const JOINED = ["academy", "stickers"];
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

  /** Joins the two copies of a save that is a set. */
  function merge(key, local, remote) {
    if (key === "academy") return union(local, remote).sort();
    const seen = {};
    // Join the stickers seen on both devices, kind by kind, up to 500 of each.
    for (const src of [local?.seen, remote?.seen])
      if (src && typeof src === "object")
        // Each kind of sticker seen: the ids from both devices, once each.
        for (const [type, ids] of Object.entries(src)) seen[type] = union(seen[type], ids).slice(0, 500);
    return { earned: union(local?.earned, remote?.earned), seen };
  }
  /** The same thing, whatever order its parts are in. The database puts the parts in an order of its own. */
  const same = (a, b) => {
    const tidy = v =>
      Array.isArray(v)
        ? v.map(tidy)
        : v && typeof v === "object"
          ? Object.fromEntries(
              Object.keys(v)
                .sort()
                .map(k => [k, tidy(v[k])])
            )
          : v;
    return JSON.stringify(tidy(a)) === JSON.stringify(tidy(b));
  };

  /**
   * Decide what to pull and push for one player.
   * @param {{local:Object<string,string|null>,remote:Object<string,{value:object,updated_at:string}>,meta:Object<string,{hash:string,at:number,remote:string}>,held?:string[],answers?:Object<string,{pick:string,there:string}>}} input
   *   local: raw localStorage text per sync key; meta: what was true at the last sync; held: categories that stay on this device;
   *   answers: which copy the person picked for a category, and how the account's copy looked then.
   * @returns {{write:Object<string,string>,push:Object<string,object>,meta:Object,replaced:Object<string,string>,asks:Object,skipped:Object<string,string>}}
   *   replaced: this device's own changed text that the account's copy replaced (kept so it can come back);
   *   asks: saves that changed on both sides, with when; skipped: why a save went nowhere.
   */
  function plan({ local, remote, meta = {}, held = [], answers = {} }) {
    const write = {},
      push = {},
      next = {},
      replaced = {},
      asks = {},
      skipped = {};
    // Decide for each kind of save: keep this device's copy, take the cloud's newer one, join the two, or send this one up.
    for (const key of Object.keys(KEYS)) {
      const raw = local[key] ?? null,
        m = meta[key] || {},
        r = remote[key];
      if (held.includes(categoryOf(key))) {
        skipped[key] = "held";
        if (meta[key]) next[key] = meta[key];
        continue;
      }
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
      } else if (r && remoteChanged && localChanged && JOINED.includes(key)) {
        out = merge(key, value, r.value);
        source = same(out, r.value) ? "remote" : "both";
        if (source === "remote") replaced[key] = raw;
      } else if (r && remoteChanged && localChanged && !same(value, r.value)) {
        const answer = answers[key];
        // No answer yet, or the account's copy changed after the answer: ask, and touch nothing.
        if (answer?.there !== r.updated_at) {
          asks[key] = { here: m.at || 0, there: r.updated_at };
          skipped[key] = "ask";
          if (meta[key]) next[key] = meta[key];
          continue;
        }
        if (answer.pick === "there") {
          out = r.value;
          source = "remote";
          replaced[key] = raw;
        } else source = "both";
      }
      if (out === null) {
        skipped[key] = raw === null ? "empty" : "unreadable";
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
    return { write, push, meta: next, replaced, asks, skipped };
  }
  /** How each category stands without asking the account: "held", "none", "same" as at the last sync, or "waiting" to go up (956). */
  function standing({ local, meta = {}, held = [] }) {
    return CATEGORIES.map(({ id, title, keys }) => {
      const saved = keys.filter(key => (local[key] ?? null) !== null),
        waiting = saved.some(key => hash(local[key]) !== meta[key]?.hash);
      return { id, title, state: held.includes(id) ? "held" : !saved.length ? "none" : waiting ? "waiting" : "same" };
    });
  }
  /** Total size of what would be in the cloud for this player. */
  function size(values) {
    let n = 0;
    // Add up the size of every save.
    for (const v of Object.values(values)) n += bytes(JSON.stringify(v));
    return n;
  }
  /** What the last sync did, by category: names and reasons only, never what is in them (960). */
  function report({ push, write, skipped }) {
    return CATEGORIES.map(({ id, title, keys }) => {
      const some = list => keys.some(key => Object.hasOwn(list, key)),
        why = ["ask", "held", "unreadable"].find(reason => keys.some(key => skipped[key] === reason));
      return {
        id,
        title,
        did:
          why ||
          (some(push)
            ? some(write)
              ? "both"
              : "up"
            : some(write)
              ? "down"
              : keys.every(key => skipped[key] === "empty")
                ? "empty"
                : "same")
      };
    });
  }
  return { LIMIT, KEYS, CATEGORIES, categoryOf, hash, merge, same, plan, standing, report, size, bytes };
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
          KEPT = "pw-sync-kept",
          WHO = "pw-sync-who",
          HELD = "pw-sync-held";
        let state = "off",
          note = "",
          timer = null,
          running = null,
          /** What changed on both sides and waits for an answer, the answers, and what the last sync did. None of it is saved. */
          asks = {},
          answers = {},
          last = null;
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
        /** Who is signed in now, or an empty text. */
        const account = () => globalThis.practiceAccount?.snapshot().user?.id || "";
        /** Did this person turn sync on, on this device? Someone else's choice doesn't count for a new account (959). */
        const enabled = () => {
          try {
            const who = localStorage.getItem(WHO);
            return localStorage.getItem(ON) === "true" && (!who || !account() || who === account());
          } catch {
            return false;
          }
        };
        /** The player in use. Each player's things are kept apart. */
        const player = () => {
          try {
            return playerProfiles.active(localStorage).id;
          } catch {
            return "p1";
          }
        };
        const slotNow = () => account() + ":" + player();
        /** The categories this player keeps on this device. */
        const held = () => {
          try {
            const list = JSON.parse(localStorage.getItem(HELD) || "{}")?.[slotNow()];
            return Array.isArray(list) ? list.filter(id => syncKit.CATEGORIES.some(c => c.id === id)) : [];
          } catch {
            return [];
          }
        };
        /** The text of every save that may sync, as it is now. */
        const localNow = () => Object.fromEntries(Object.entries(syncKit.KEYS).map(([k, ls]) => [k, localStorage.getItem(ls)]));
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
          if (playerProfiles.visiting(localStorage)) return set("off", "Sync waits while a guest is playing.");
          if (typeof samePlayer === "function" && !samePlayer()) return set("off");
          if (navigator.onLine === false) return set("offline", "You're offline. Changes will sync when you're back online.");
          if (running) return running;
          /** Sends my changes and fetches newer ones from other devices, one run at a time, then says how it went. */
          running = (async () => {
            set("syncing");
            try {
              const id = player(),
                slot = slotNow(),
                /** Still the same account and the same player? After a sign-out or a switch, nothing old goes on (959). */
                still = () => globalThis.practiceAccount?.client() === client && slotNow() === slot && enabled();
              localStorage.setItem(WHO, account());
              const { data, error } = await client.from("sync_blobs").select("key,value,updated_at").eq("profile_id", id);
              if (!still()) return set("off");
              if (error) throw error;
              const remote = Object.fromEntries((data || []).map(r => [r.key, r]));
              const all = readMeta(),
                result = syncKit.plan({ local: localNow(), remote, meta: all[slot] || {}, held: held(), answers });
              // An answer counts once.
              answers = {};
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
                if (!still()) return set("off");
                if (e2) throw e2;
                // Remember the time the cloud gave each save that went up, to compare next time.
                for (const r of up || []) if (result.meta[r.key]) result.meta[r.key].remote = r.updated_at;
              }
              all[slot] = result.meta;
              localStorage.setItem(META, JSON.stringify(all));
              const changed = Object.keys(result.write).length;
              asks = result.asks;
              last = { at: Date.now(), list: syncKit.report(result) };
              if (Object.keys(asks).length)
                set("ask", "Something changed here and on your other device. Pick which one to keep. Until then both stay as they are.");
              else set("synced", changed ? "Updated from your other devices. Reload to see the changes." : "");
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
          const words = {
            synced: "Synced",
            syncing: "Syncing",
            offline: "Offline",
            "too-big": "Too big to sync",
            error: "Not synced",
            ask: "Needs a choice"
          };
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
            asks = {};
            answers = {};
            last = null;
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
          /** How each category stands: up to date, waiting to go up, kept here, or nothing saved. */
          standing: () => syncKit.standing({ local: localNow(), meta: readMeta()[slotNow()] || {}, held: held() }),
          /** What the last sync did and skipped since this page opened, or null. */
          last: () => last,
          /** What waits for an answer: category by category, with when the account's copy was saved. */
          asks: () =>
            syncKit.CATEGORIES.flatMap(({ id, title, keys }) => {
              const mine = keys.filter(key => asks[key]);
              return mine.length
                ? [
                    {
                      id,
                      title,
                      here: Math.max(...mine.map(key => asks[key].here)),
                      there: mine
                        .map(key => asks[key].there)
                        .sort()
                        .pop()
                    }
                  ]
                : [];
            }),
          /** Keeps the copy "here" or takes the one from "there" for these categories, then syncs. */
          async answer(ids, pick) {
            await running;
            for (const [key, ask] of Object.entries(asks))
              if (ids.includes(syncKit.categoryOf(key))) answers[key] = { pick, there: ask.there };
            return run();
          },
          /** Keeps a category on this device, or lets it sync again. */
          hold(id, on) {
            const all = JSON.parse(localStorage.getItem(HELD) || "{}") || {};
            all[slotNow()] = [...held().filter(x => x !== id), ...(on ? [id] : [])];
            localStorage.setItem(HELD, JSON.stringify(all));
            if (!on) run();
          },
          /** Calls `f` whenever the sync state changes. Returns a function that stops it. */
          onChange: f => {
            listeners.add(f);
            return () => listeners.delete(f);
          },
          /** Turns sync on or off for this device. */
          setEnabled(on) {
            try {
              localStorage.setItem(ON, on ? "true" : "false");
              if (on) localStorage.setItem(WHO, account());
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

/** The sync part of the Account screen: the switch, a choice when both copies changed, what goes to the account, and what the last sync did. */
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
  const choice = el("div"),
    goes = el("fieldset", undefined, "sync-goes"),
    did = el("details", undefined, "setting-fold sync-did");
  let attached = false,
    shown = "";
  const time = at => (at ? new Date(at).toLocaleString([], { month: "long", day: "numeric", hour: "numeric", minute: "2-digit" }) : "");
  /** When both copies of something changed: when each was saved, and which one to keep (957). Nothing changes until someone picks. */
  function drawChoice() {
    const asks = practiceSync.asks();
    // Sync looks again every half minute. The same question stays as it is, with the focus in it.
    if (JSON.stringify(asks) === shown) return;
    shown = JSON.stringify(asks);
    if (!asks.length) {
      choice.replaceChildren();
      return;
    }
    const part = el("section", undefined, "sync-choice"),
      h = el("h4", "Which one do you want to keep?");
    h.id = "sync-choice";
    part.setAttribute("aria-labelledby", h.id);
    part.append(h);
    /** Two buttons for these categories. */
    const pick = (ids, what) => {
      const row = el("div", undefined, "day-actions"),
        /** Answers, says that it's working, and puts the focus where the answer will be. */
        go = way => () => {
          if (playerChanged()) return;
          practiceSync.answer(ids, way);
          now.focus();
        },
        here = button("Keep this device’s", go("here")),
        there = button("Use my account’s", go("there"));
      here.setAttribute("aria-label", "Keep this device’s, " + what);
      there.setAttribute("aria-label", "Use my account’s, " + what);
      row.append(here, there);
      return row;
    };
    // One category at a time, with when each copy was saved.
    for (const ask of asks)
      part.append(
        el("h5", ask.title),
        el("p", "This device: changed " + (ask.here ? "after the last sync, " + time(ask.here) : "before it was ever synced") + "."),
        el("p", "Your account: saved " + time(ask.there) + "."),
        pick([ask.id], ask.title)
      );
    if (asks.length > 1)
      part.append(
        el("h5", "All of them"),
        pick(
          asks.map(ask => ask.id),
          "all of them"
        )
      );
    choice.replaceChildren(part);
  }
  const STATE = { same: "up to date", waiting: "waiting to go up", held: "stays on this device", none: "nothing saved yet" };
  /** Each category with a tick. Without the tick it stays on this device (956). Someone can do this before turning Sync on. */
  function drawGoes() {
    const rows = practiceSync.standing();
    // The same boxes stay, so the focus does too. Only the words after the name change.
    if (goes.children.length > 1) {
      rows.forEach(row => {
        goes.querySelector('[value="' + row.id + '"]').checked = row.state !== "held";
        goes.querySelector('[data-state-of="' + row.id + '"]').textContent = STATE[row.state];
      });
      return;
    }
    goes.append(el("legend", "What goes to my account"));
    for (const row of rows) {
      const line = el("label"),
        tick = el("input"),
        words = el("span", STATE[row.state], "sync-state");
      tick.type = "checkbox";
      tick.value = row.id;
      tick.checked = row.state !== "held";
      words.dataset.stateOf = row.id;
      /** Off: it goes nowhere. On: it goes with the next sync. */
      tick.addEventListener("change", () => {
        try {
          practiceSync.hold(row.id, !tick.checked);
        } catch {
          tick.checked = true;
          status.textContent = "This browser is not saving right now.";
        }
        drawGoes();
      });
      const name = el("span", row.title + ": ");
      name.append(words);
      line.append(tick, name);
      goes.append(line);
    }
    goes.append(el("p", "Without a tick it stays on this device. What is in your account already stays there, too.", "vs-note"));
  }
  const DID = {
    up: "copied to your account",
    down: "came from your account",
    both: "joined from both",
    same: "nothing new",
    held: "skipped, because you keep it on this device",
    ask: "skipped, because it needs your choice",
    unreadable: "skipped, because it couldn’t be read here",
    empty: "skipped, because nothing is saved yet"
  };
  /** What the last sync did, one line for each category: names and reasons, never what is in them (960). */
  function drawDid() {
    const last = practiceSync.last();
    did.hidden = !last;
    if (!last) return;
    const list = el("ul");
    for (const row of last.list) list.append(el("li", row.title + ": " + DID[row.did] + "."));
    if (globalThis.photoSync) list.append(el("li", "Photos: " + photoSync.last() + "."));
    list.append(el("li", "Videos, recordings, notes and messages: never leave this device."));
    // The words to open it stay the same element, so the focus stays too.
    did.replaceChildren(
      did.querySelector("summary") || el("summary", "What the last sync did"),
      el("p", time(last.at)),
      list,
      el("p", "This list is only on this screen. It isn’t saved or sent.", "vs-note")
    );
  }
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
    drawGoes();
    // While it is busy, a choice someone is reading stays where it is.
    if (s !== "syncing") {
      drawChoice();
      drawDid();
    }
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
    playerTag("Sync is for "),
    label,
    el("p", "Syncs the player using PracticeWorld right now. Videos and notes stay on this device.", "vs-note"),
    status,
    choice,
    goes,
    now,
    reload,
    back,
    did
  );
  if (photos) box.append(photos);
  return box;
}
