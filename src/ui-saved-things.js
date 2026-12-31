/**
 * ui-saved-things.js — "What is saved here": whose things are here, how much room they take, and taking them off (saved-things.js,
 * saved-more.js). Something that was deleted stays in the list with Undo next to it until the window closes, and then it is gone.
 */
function openSavedThings() {
  const S = savedThings,
    M = savedMore,
    dialog = dayWorkspace.open("What is saved here", { tools: false }),
    body = el("div", undefined, "saved-things"),
    status = el("p", undefined, "vs-note"),
    list = el("div", undefined, "saved-list"),
    /** The kinds that were deleted in this window, each with its text, so Undo can put them back. @type {Map<string, Record<string, string>>} */
    deleted = new Map(),
    /** Photos of memory pages that were deleted. They leave the photo store when Undo isn't possible any more. @type {Set<string>} */
    photos = new Set();
  status.setAttribute("role", "status");
  // The random label on this player's interview recordings.
  const SHELF = "practiceworld.take-shelf.v1";
  const BLOCKED = "This browser is not allowing changes. Nothing was deleted.";
  /** What is here now. Nothing when the browser won't say. */
  const look = () => {
    try {
      return S.look(localStorage);
    } catch {
      return [];
    }
  };
  /** Is Sync on? Then a deleted thing would come back from the account. */
  const syncOn = () => {
    try {
      return localStorage.getItem("pw-sync-on") === "true" && Boolean(localStorage.getItem(accountKit.CONFIG.storageKey));
    } catch {
      return false;
    }
  };
  const playersHere = () => {
    try {
      return playerProfiles.list(localStorage).players.length;
    } catch {
      return 1;
    }
  };
  const titleOf = id => S.kinds.find(kind => kind.id === id)?.title || "Other things";
  /** Closing makes it final: what was deleted is deleted once more, in case the app wrote it again, and the app starts fresh. */
  dialog.addEventListener(
    "close",
    () => {
      // Each photo that belonged to a deleted memory page.
      for (const id of photos) photoStore.remove(id).catch(() => {});
      if (!deleted.size) return;
      try {
        // Each kind that wasn't put back.
        for (const saved of deleted.values()) for (const key of Object.keys(saved)) localStorage.removeItem(key);
      } catch {}
      location.reload();
    },
    { once: true }
  );
  /** Deletes the photos, videos and recordings of this player. They are too big to keep a second copy of. */
  async function dropFiles() {
    // Each photo, wherever it was used.
    for (const id of Object.values(photoStore.loadMap())) await photoStore.remove(id).catch(() => {});
    localStorage.removeItem(photoStore.MAP);
    if (localStorage.getItem("practiceworld.videos.v1")) {
      await practiceLoader.loadGroup("stepVideo");
      // Each video on a step.
      for (const slot of Object.keys(videoStore.loadMap())) await videoStore.detach(slot);
      localStorage.removeItem(videoStore.MAP);
    }
    // Each recording of an interview answer.
    for (const clip of (await myClips()) || []) await interviewClips.remove(clip.id);
    localStorage.removeItem(SHELF);
  }
  /** This player's interview recordings, without playing any. Null when they can't be looked at. */
  async function myClips() {
    try {
      if (!localStorage.getItem(SHELF)) return [];
      await practiceLoader.loadGroup("interview");
      const mine = interviewClips.shelf(localStorage);
      return (await interviewClips.list()).filter(clip => mine && clip.owner === mine);
    } catch {
      return null;
    }
  }
  /** Deletes these kinds. Those with text wait here for Undo; files don't. */
  async function remove(ids) {
    if (playerChanged()) return;
    try {
      // One kind at a time, so each can come back on its own.
      for (const id of M.undoable(ids).back) {
        const saved = M.clearKinds(localStorage, [id], S.keysOf);
        if (Object.keys(saved).length) deleted.set(id, saved);
      }
      status.textContent = "";
      if (ids.includes("files")) {
        await dropFiles();
        status.textContent = "Your pictures, videos and recordings are deleted. They can’t come back.";
      }
    } catch {
      status.textContent = BLOCKED;
    }
    draw();
    const undo = list.querySelector('[data-undo="' + ids[0] + '"]');
    if (undo) undo.focus();
    else status.focus();
  }
  /** Puts one kind back. */
  function bringBack(id) {
    if (playerChanged()) return;
    try {
      M.restoreKinds(localStorage, deleted.get(id));
      deleted.delete(id);
    } catch {
      status.textContent = "This browser is not saving right now. It’s still here: try Undo again.";
      return;
    }
    draw();
    list.querySelector('[data-kind="' + id + '"] button')?.focus();
    announce("It’s back.");
  }
  /** The question before deleting: what goes, what Undo can bring back, and what stays (948 and 950). */
  function question(words, ids, keep) {
    const box = el("div"),
      row = el("div", undefined, "day-actions"),
      stays = el("ul"),
      { back, gone } = M.undoable(ids),
      names = some => some.map(titleOf).join(", ");
    // One line for each thing that is still there afterwards.
    for (const line of M.remains(localStorage, ids, { sync: syncOn(), players: playersHere() })) stays.append(el("li", line));
    row.append(
      button("Yes, delete it", () => remove(ids)),
      button("Keep it", keep)
    );
    box.append(el("p", words));
    if (back.length)
      box.append(
        el(
          "p",
          "Undo can bring " + (gone.length ? "this back: " + names(back) + ". It works" : "them back") + " until you close this window."
        )
      );
    if (gone.length) box.append(el("p", "This can’t come back: " + names(gone) + ".", "saved-gone"));
    box.append(el("p", "What stays:"), stays, row);
    return box;
  }
  /** A Delete button that turns into the question, and back again. */
  function askFirst(label, words, ids) {
    const box = el("div", undefined, "saved-ask"),
      open = button(label, () => {
        box.replaceChildren(
          question(words, ids, () => {
            box.replaceChildren(open);
            open.focus();
          })
        );
        box.querySelector("button:last-of-type").focus();
      });
    box.dataset.setup = "true";
    box.append(open);
    return box;
  }
  /** The things someone made, one by one, each with its own Delete and Undo (949). */
  function oneByOne() {
    const part = el("details", undefined, "saved-one"),
      rows = el("ul", undefined, "saved-items"),
      all = M.creations(localStorage).map(item => ({ ...item, token: null }));
    if (!all.length) return "";
    part.append(el("summary", "Delete just one"), rows);
    /** Where a thing is now: the ones before it on the same shelf that are still there. */
    const place = item => all.filter(x => x.shelf === item.shelf && x.at < item.at && !x.token).length;
    /** One line: the name, and Delete or Undo. */
    function line(item, li = el("li")) {
      const change = run => () => {
        if (playerChanged()) return;
        try {
          run();
        } catch {
          status.textContent = BLOCKED;
        }
        line(item, li);
        li.querySelector("button")?.focus();
      };
      const b = item.token
        ? button(
            "Undo",
            change(() => {
              M.putBack(localStorage, { ...item.token, at: place(item) });
              photos.delete(item.token.photo);
              item.token = null;
              announce("It’s back.");
            })
          )
        : button(
            "Delete",
            change(() => {
              item.token = M.takeOff(localStorage, { ...item, at: place(item) });
              if (item.token?.photo) photos.add(item.token.photo);
              announce(
                item.token
                  ? "Deleted. Undo is right here until you close this window."
                  : "This changed somewhere else. Close this window and look again."
              );
            })
          );
      b.setAttribute("aria-label", (item.token ? "Undo, " : "Delete ") + item.name);
      li.classList.toggle("is-gone", Boolean(item.token));
      li.replaceChildren(el("span", item.name + (item.token ? " (deleted)" : "")), b);
      return li;
    }
    rows.append(...all.map(item => line(item)));
    return part;
  }
  /** One kind of saved thing: its name, what it is, how big it is, and Delete. After deleting, Undo is in the same place. */
  function section({ kind, keys, size }) {
    const part = el("section", undefined, "saved-kind"),
      h = el("h4", kind.title);
    h.id = "saved-" + kind.id;
    part.setAttribute("aria-labelledby", h.id);
    part.dataset.kind = kind.id;
    if (deleted.has(kind.id)) {
      const undo = button("Undo", () => bringBack(kind.id));
      undo.dataset.undo = kind.id;
      undo.setAttribute("aria-label", "Undo, " + kind.title);
      part.classList.add("is-gone");
      part.append(h, el("p", "Deleted. Undo works until you close this window."), undo);
      return part;
    }
    const names = el("details");
    names.append(el("summary", S.sizeWords(size)), el("p", keys.map(key => key.slice(S.PREFIX.length)).join(", "), "saved-names"));
    part.append(h, el("p", kind.about), names);
    if (kind.stays) part.append(el("p", kind.stays, "vs-note"));
    else
      part.append(
        ...(kind.id === "made" ? [oneByOne()] : []),
        askFirst("Delete " + kind.title.toLowerCase(), "Delete all of these?", [kind.id])
      );
    return part;
  }
  /** Several kinds in one go, files too. What Undo can't bring back is said before anything is deleted (950). */
  function several(found) {
    const part = el("details", undefined, "setting-fold saved-several"),
      ask = el("div", undefined, "saved-ask"),
      can = found.filter(entry => !entry.kind.stays || entry.kind.id === "files"),
      boxes = can.map(({ kind }) => {
        const label = el("label"),
          box = el("input");
        box.type = "checkbox";
        box.value = kind.id;
        label.append(box, el("span", kind.title));
        return { label, box };
      });
    part.append(el("summary", "Delete several at once"), ...boxes.map(b => b.label), ask);
    const open = button("See what would be deleted", () => {
      const ids = boxes.filter(b => b.box.checked).map(b => b.box.value);
      if (!ids.length) {
        ask.replaceChildren(open, el("p", "Tick at least one thing first."));
        return;
      }
      ask.replaceChildren(
        question("Delete " + ids.map(titleOf).join(", ") + "?", ids, () => {
          ask.replaceChildren(open);
          open.focus();
        })
      );
      ask.querySelector("button:last-of-type").focus();
    });
    // Another tick means another question.
    for (const { box } of boxes) box.addEventListener("change", () => ask.replaceChildren(open));
    ask.append(open);
    return part;
  }
  /** How much room each place takes. It is only looked up when someone opens it. */
  function room() {
    const part = el("details", undefined, "setting-fold saved-room"),
      table = el("table", undefined, "pay-table has-words"),
      note = el("p", "Looking…");
    part.append(el("summary", "Where the space goes"), note);
    part.addEventListener(
      "toggle",
      async () => {
        const all = await navigator.storage?.estimate?.().catch(() => null),
          clips = await myClips(),
          videos = Object.values(readVideos()),
          sizes = entries => entries.reduce((n, entry) => n + entry.size, 0),
          entries = look(),
          state = playerProfiles.list(localStorage),
          others = Math.max(0, state.players.length - (playerProfiles.visiting(localStorage) ? 0 : 1)),
          bucketSize = Object.keys(localStorage)
            .filter(key => key.startsWith(playerProfiles.BUCKET))
            .reduce((n, key) => n + localStorage.getItem(key).length, 0);
        const rows = M.space({
          mine: sizes(entries.filter(entry => !entry.kind.everyone)),
          others,
          otherSize: bucketSize,
          photos: Object.keys(photoStore.loadMap()).length,
          videos: { n: videos.length, size: sizes(videos) },
          clips: clips && { n: clips.length, size: sizes(clips) },
          offline: all?.usageDetails?.caches ?? null,
          all: all?.usage ?? null
        });
        table.setAttribute("aria-label", "Where the space goes");
        // One line for each place.
        for (const [name, words] of rows) {
          const tr = el("tr"),
            th = el("th", name);
          th.scope = "row";
          tr.append(th, el("td", words));
          table.append(tr);
        }
        note.textContent = "No photo, video or recording was opened to find this out. Where the size isn’t written down, it says so.";
        note.before(table);
      },
      { once: true }
    );
    return part;
  }
  /** The list of videos with their sizes, from the saved text alone. */
  function readVideos() {
    try {
      return Object.fromEntries(
        Object.entries(JSON.parse(localStorage.getItem("practiceworld.videos.v1") || "{}")).filter(([, v]) => Number.isFinite(v?.size))
      );
    } catch {
      return {};
    }
  }
  /** What is the same for everyone who plays here (946). None of it is deleted from this window. */
  function forEveryone(entries) {
    const part = el("div", undefined, "saved-list saved-everyone");
    part.append(...entries.map(section));
    /** One more part with a door to the window that takes care of it. */
    const more = (title, about, words, open) => {
      const s = el("section", undefined, "saved-kind"),
        h = el("h4", title);
      h.id = "saved-" + words.toLowerCase().replace(/[^a-z]+/g, "-");
      s.setAttribute("aria-labelledby", h.id);
      s.append(
        h,
        el("p", about),
        button(words, () => {
          dialog.close();
          open();
        })
      );
      return s;
    };
    try {
      if (localStorage.getItem(accountKit.CONFIG.storageKey))
        part.append(
          more("The account", "Someone is signed in on this device. Everyone who plays here can see that.", "Open Account", openAccount)
        );
    } catch {}
    part.append(
      more(
        "The app itself",
        "PracticeWorld’s own files, for opening it without internet. Nothing of yours is in them.",
        "Use without internet",
        openOffline
      )
    );
    return part;
  }
  const mine = el("h3", undefined, "saved-whose"),
    rest = el("div"),
    end = el("div");
  mine.tabIndex = -1;
  /** Draws everything again, after something was deleted or came back. */
  function draw() {
    const found = look(),
      here = new Set(found.map(entry => entry.kind.id));
    // What was deleted keeps its place in the list, so Undo is where the person was looking.
    for (const id of deleted.keys())
      if (!here.has(id)) found.push({ kind: S.kinds.find(k => k.id === id) || { id, title: titleOf(id) }, keys: [], size: 0 });
    const order = entry => (S.kinds.findIndex(kind => kind.id === entry.kind.id) + 100) % 100;
    found.sort((a, b) => order(a) - order(b));
    const own = found.filter(entry => !entry.kind.everyone);
    let whose = "Yours";
    try {
      if (severalPlay()) whose = "Saved by " + playerProfiles.label(playerProfiles.active(localStorage));
    } catch {}
    mine.textContent = whose;
    list.replaceChildren(...(own.length ? own.map(section) : [el("p", "Nothing is saved yet.")]));
    const left = own.filter(entry => !deleted.has(entry.kind.id));
    rest.replaceChildren(
      ...(left.length > 1 ? [several(left)] : []),
      room(),
      el("h3", "The same for everyone who plays here", "saved-whose"),
      forEveryone(found.filter(entry => entry.kind.everyone))
    );
    const all = left.filter(entry => !entry.kind.stays).map(entry => entry.kind.id);
    end.replaceChildren();
    if (!all.length) return;
    const fresh = el("section", undefined, "saved-all"),
      h = el("h3", "Start fresh");
    h.id = "saved-all";
    fresh.setAttribute("aria-labelledby", h.id);
    fresh.append(
      h,
      el(
        "p",
        "This deletes everything above that can be deleted. Your privacy choices, your pictures and the other people on this device stay."
      ),
      /** Closes this and opens the backup screen. */
      button("Save a backup file first", () => {
        dialog.close();
        if (!deleted.size) openBackup();
      }),
      askFirst("Delete everything", "Delete all of it?", all)
    );
    end.append(fresh);
  }
  status.tabIndex = -1;
  body.append(
    el(
      "p",
      "Everything here is in this browser, on this device. Nobody else gets it, unless you make an account or a backup file.",
      "vs-note"
    ),
    status,
    mine,
    list,
    rest,
    end
  );
  draw();
  dialog.append(body);
}
