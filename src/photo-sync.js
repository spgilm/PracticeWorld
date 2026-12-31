/**
 * photo-sync.js — "Also save my photos" (roadmap item 198). Copies the photos on My day steps to a private folder
 * that only this account can open, so they show up on another device. Off until someone turns it on.
 * Memory page pictures, videos, interview recordings and health cards are never copied.
 * A photo on this device is never deleted by syncing.
 */
"use strict";
/** The rules of photo sync, which can run in Node: which photos go up, which come down, and what each photo's file is called. */
const photoSyncKit = (() => {
  const BUCKET = "pw-photos",
    MAX_FILE = 204800,
    ROOM = 20 * 1024 * 1024;
  const SLOT = /^(activity|step|place|talk):[a-z0-9:-]{1,60}$/,
    FILE = /^(activity|step|place|talk)_[a-z0-9_-]{1,60}\.jpg$/;
  const allowed = slot => SLOT.test(slot);
  /** "step:bus:0" and "step_bus_0.jpg" are the same photo. Ids never hold an underscore, so this works both ways. */
  const fileName = slot => slot.replace(/:/g, "_") + ".jpg";
  const slotOf = file => (FILE.test(file) ? file.slice(0, -4).replace(/_/g, ":") : null);
  /**
   * Decide what to do with each photo. Pure.
   * @param {{local:Object<string,string>,remote:Object<string,string>,meta:Object<string,{id:string,at:string}>}} now
   *   local: slot → photo id here; remote: slot → when the copy last changed; meta: how both looked after the last sync.
   * @returns {{up:string[],down:string[],removeCopy:string[],meta:Object}} meta keeps only slots that need no work.
   */
  function plan({ local, remote, meta }) {
    const up = [],
      down = [],
      removeCopy = [],
      keep = {};
    const slots = new Set([...Object.keys(local), ...Object.keys(remote), ...Object.keys(meta)].filter(allowed));
    // Compare each photo place on this device, in the cloud and as last synced: new here goes up, new there comes down, gone there is removed here, and a change on one side wins.
    for (const slot of [...slots].sort()) {
      const here = local[slot],
        there = remote[slot],
        last = meta[slot];
      if (here && !there) {
        if (last && last.id === here) keep[slot] = last;
        else up.push(slot);
      } else if (!here && there) {
        if (last && last.at === there) removeCopy.push(slot);
        else down.push(slot);
      } else if (here && there) {
        const changedHere = !!last && last.id !== here,
          changedThere = !!last && last.at !== there;
        if (changedHere && !changedThere) up.push(slot);
        else if (changedThere && !changedHere) down.push(slot);
        else keep[slot] = { id: here, at: there };
      }
    }
    return { up, down, removeCopy, meta: keep };
  }
  const roomText = bytes => (Math.max(0, bytes) / 1048576).toFixed(1) + " MB of 20 MB left.";
  return { BUCKET, MAX_FILE, ROOM, allowed, fileName, slotOf, plan, roomText };
})();
if (typeof module === "object" && module.exports) module.exports = photoSyncKit;
else globalThis.photoSyncKit = photoSyncKit;

/** Browser controller. Runs only when signed in with an email, with sync on and photos on. */
const photoSync =
  typeof window === "undefined"
    ? null
    : (() => {
        const ON = "pw-photo-sync-on",
          META = "pw-photo-sync-meta",
          OUT = "pw-photo-sync-out",
          EVERY = 300000;
        const K = photoSyncKit,
          listeners = new Set();
        let note = "",
          room = null,
          running = null,
          last = "",
          lastAt = 0,
          /** What happened to the photos in the last sync, in a few words. */
          did = "not yet";
        /** A line about the photos, for everything that shows it. */
        const say = text => {
          note = text;
          // Tell everything that shows the state. One that breaks doesn't stop the others.
          for (const f of listeners)
            try {
              f({ note, room });
            } catch {}
        };
        const user = () => practiceAccount.snapshot().user;
        /** Did this person turn photo saving on, on this device? */
        const enabled = () => {
          try {
            return localStorage.getItem(ON) === "true";
          } catch {
            return false;
          }
        };
        /** Did this person keep photos out for now? They stay out until someone puts them back in (958). */
        const out = () => {
          try {
            return localStorage.getItem(OUT) === "yes";
          } catch {
            return true;
          }
        };
        const OUT_WORDS = "Photos are kept out for now. None goes up or comes down until you press Save my photos again.";
        /** What was the same on both sides after the last time. */
        const readMeta = () => {
          try {
            return JSON.parse(localStorage.getItem(META) || "{}") || {};
          } catch {
            return {};
          }
        };
        const bucket = () => practiceAccount.client()?.storage?.from(K.BUCKET);
        /** Demo photos must never reach a real account. When unsure, it counts as demo. */
        const inDemo = () => {
          try {
            return !!localStorage.getItem("practiceworld.demo.v1");
          } catch {
            return true;
          }
        };
        const mine = () => Object.fromEntries(Object.entries(photoStore.loadMap()).filter(([slot]) => K.allowed(slot)));
        /** The data from a server answer, or throws its error. */
        const good = r => {
          if (r?.error) throw r.error;
          return r?.data;
        };

        /** Asks the server how much room is left for this person's photos. */
        async function readRoom() {
          room = Number(good(await practiceAccount.client().rpc("pw_photo_room")));
          return room;
        }
        /** One round of copying photos, both ways. */
        async function run() {
          const who = user(),
            store = bucket();
          if (!enabled() || !practiceSync.enabled() || !who || who.guest || !store || inDemo() || playerProfiles.visiting(localStorage))
            return;
          if (out()) {
            did = "skipped, because you keep them out for now";
            return say(OUT_WORDS);
          }
          if (navigator.onLine === false) return say("You're offline. Photos will be saved when you're back online.");
          if (running) return running;
          /** Saves new photos to the cloud and fetches ones from other devices, one run at a time. */
          running = (async () => {
            say("Saving photos…");
            try {
              const player = playerProfiles.active(localStorage).id,
                folder = who.id + "/" + player,
                slotKey = who.id + ":" + player,
                /** Stops before the next photo when someone signed out, switched players or keeps photos out now. */
                check = () => {
                  if (out() || user()?.id !== who.id || playerProfiles.active(localStorage).id !== player) throw new Error("stopped");
                };
              const files = good(await store.list(folder, { limit: 1000 })) || [];
              const remote = {};
              // Find the photo place each file in the cloud belongs to, with when it changed.
              for (const f of files) {
                const slot = K.slotOf(f.name);
                if (slot) remote[slot] = f.updated_at;
              }
              const all = readMeta(),
                work = K.plan({ local: mine(), remote, meta: all[slotKey] || {} });
              let left = await readRoom(),
                skipped = 0,
                came = 0;
              // Upload each photo that is new or changed here, skipping ones that are too big or that don't fit in the room left.
              for (const slot of work.up) {
                check();
                const id = photoStore.loadMap()[slot],
                  blob = id && (await photoStore.get(id));
                if (!blob) continue;
                if (blob.size > K.MAX_FILE || left <= K.MAX_FILE) {
                  skipped++;
                  continue;
                }
                good(
                  await store.upload(folder + "/" + K.fileName(slot), blob, { upsert: true, contentType: "image/jpeg", cacheControl: "0" })
                );
                left -= blob.size;
                work.meta[slot] = { id, at: "" };
              }
              // Download each photo that is new or changed in the cloud and put it in its place here.
              for (const slot of work.down) {
                const blob = good(await store.download(folder + "/" + K.fileName(slot)));
                check();
                if (!blob) continue;
                const id = await photoStore.put(blob),
                  map = photoStore.loadMap(),
                  old = map[slot];
                map[slot] = id;
                photoStore.saveMap(map);
                if (old) photoStore.remove(old).catch(() => {});
                work.meta[slot] = { id, at: remote[slot] };
                came++;
              }
              if (work.removeCopy.length) good(await store.remove(work.removeCopy.map(s => folder + "/" + K.fileName(s))));
              if (work.up.length) {
                // Note the cloud's time for each photo that went up, to compare next time.
                for (const f of good(await store.list(folder, { limit: 1000 })) || []) {
                  const m = work.meta[K.slotOf(f.name)];
                  if (m && !m.at) m.at = f.updated_at;
                }
                await readRoom();
              }
              all[slotKey] = work.meta;
              localStorage.setItem(META, JSON.stringify(all));
              last = JSON.stringify(mine());
              lastAt = Date.now();
              did = skipped
                ? skipped + (skipped === 1 ? " skipped, because it has" : " skipped, because they have") + " no room"
                : work.up.length + came
                  ? work.up.length + " copied to your account, " + came + " came from it"
                  : "nothing new";
              say(
                (skipped
                  ? skipped + (skipped === 1 ? " photo has" : " photos have") + " no room. "
                  : came
                    ? came + (came === 1 ? " photo" : " photos") + " came from your other device. "
                    : "Your photos are saved. ") + K.roomText(room)
              );
            } catch {
              did = out() ? "skipped, because you keep them out for now" : "stopped before they were done";
              say(
                out()
                  ? OUT_WORDS
                  : navigator.onLine === false
                    ? "You're offline. Photos will be saved when you're back online."
                    : "Your photos didn't save this time. They are still on this device."
              );
            } finally {
              running = null;
            }
          })();
          return running;
        }
        /** After each ordinary sync: go again only if a photo changed here, or five minutes have passed. */
        practiceSync.onChange(state => {
          if (state === "synced" && enabled() && (JSON.stringify(mine()) !== last || Date.now() - lastAt > EVERY)) run();
        });

        /** Delete every copy in the account, for all players. Photos on devices stay. */
        async function deleteCopies() {
          try {
            await practiceAccount.removePhotos();
          } catch {
            say("The copies couldn't be deleted. Try again when you're online.");
            return false;
          }
          localStorage.setItem(ON, "false");
          localStorage.removeItem(META);
          last = "";
          room = null;
          say("The copies are deleted. Your photos are still on this device.");
          return true;
        }
        return {
          ON,
          META,
          enabled,
          run,
          deleteCopies,
          out,
          /** Keeps photos out of syncing, or lets them in again. Copies that are in the account stay there (958). */
          keepOut(on) {
            localStorage.setItem(OUT, on ? "yes" : "no");
            did = on ? "skipped, because you keep them out for now" : did;
            if (on) return say(OUT_WORDS);
            return run();
          },
          last: () => (enabled() ? did : "not turned on"),
          state: () => ({ note, room }),
          /** Calls `f` whenever the state changes. Returns a function that stops it. */
          onChange: f => {
            listeners.add(f);
            return () => listeners.delete(f);
          },
          /** Turns photo sync on or off, and syncs at once when it is turned on. */
          setEnabled(on) {
            localStorage.setItem(ON, on ? "true" : "false");
            localStorage.removeItem(OUT);
            if (on) return run();
            say("Photo saving is off. Copies you made are still in your account.");
          }
        };
      })();
if (typeof window !== "undefined") globalThis.photoSync = photoSync;

/** The photo part of the Account screen, under Sync. */
function photoSyncPanel(acct) {
  const box = el("div", undefined, "photo-sync-panel"),
    guest = !!acct.snapshot().user?.guest;
  const label = el("label", undefined, "interview-check"),
    toggle = el("input");
  toggle.type = "checkbox";
  toggle.id = "photo-sync-toggle";
  toggle.checked = photoSync.enabled();
  toggle.disabled = guest;
  label.append(toggle, document.createTextNode(" Also save my photos"));
  const about = el(
    "p",
    guest
      ? "Add an email to your account first. Then you can save photos too."
      : "This saves the photos on your My day steps. Only you can open them. Memory page photos, videos and recordings stay on this device.",
    "vs-note"
  );
  const status = el("p", photoSync.state().note, "photo-sync-note");
  status.setAttribute("role", "status");
  const sure = el("div", undefined, "account-confirm");
  sure.hidden = true;
  /** Delete my saved photos: asks first. */
  const del = button("Delete my saved photos…", () => {
    sure.hidden = false;
    yes.focus();
  });
  /** Yes: deletes the copies in the account and turns photo sync off. Photos on the devices stay. */
  const yes = button("Yes, delete the copies", async () => {
    yes.disabled = true;
    const done = await photoSync.deleteCopies();
    yes.disabled = false;
    sure.hidden = true;
    if (done) toggle.checked = false;
    showOut();
    toggle.focus();
  });
  sure.append(
    el("p", "This deletes the copies in your account. Photos on your devices stay."),
    yes,
    /** Keep them: closes the question. */
    button("Keep them", () => {
      sure.hidden = true;
      del.focus();
    })
  );
  del.hidden = guest;
  /** Leaves photos out of this and the next syncs, and is also the way back in. */
  const keepOut = button("", () => {
    photoSync.keepOut(!photoSync.out());
    showOut();
  });
  /** The button says what it will do next. It is only there while photo saving is on. */
  const showOut = () => {
    keepOut.hidden = guest || !photoSync.enabled();
    keepOut.textContent = photoSync.out() ? "Save my photos again" : "Keep photos out for now";
  };
  showOut();
  toggle.addEventListener("change", () => {
    photoSync.setEnabled(toggle.checked);
    showOut();
  });
  let attached = false;
  /** Updates the photo sync box when sync changes, until the box is gone. */
  const off = photoSync.onChange(s => {
    if (attached && !box.isConnected) {
      off();
      return;
    }
    attached = box.isConnected;
    status.textContent = s.note;
  });
  box.append(label, about, status, keepOut, del, sure);
  return box;
}
