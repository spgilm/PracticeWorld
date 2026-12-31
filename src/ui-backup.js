/**
 * ui-backup.js — Back up or move my data: one file saved to and loaded from this device. Nothing is sent anywhere. Before a file is
 * loaded, the window says what would change, and which pictures aren't in it (backup-check.js, roadmap items 951 to 955).
 */
"use strict";
function openBackup() {
  const B = practiceBackup,
    C = backupCheck,
    kindOf = savedThings.kindOf,
    dialog = dayWorkspace.open("Back up or move my data", { tools: false }),
    body = el("div", undefined, "backup-body");
  const status = el("p", undefined, "vs-note");
  status.setAttribute("role", "status");
  let count = 0,
    others = 0,
    visit = false;
  try {
    count = B.keys(localStorage).length;
    others = playerProfiles.list(localStorage).players.length - 1;
    visit = playerProfiles.visiting(localStorage);
  } catch {
    /* storage blocked */
  }
  // A backup has everyone's things in it, so a guest can't take one along.
  if (visit) {
    dialog.append(
      el("p", "A guest is playing now. End the visit first, then make or load a backup."),
      button("Who's playing?", () => {
        dialog.close();
        openWhosPlaying();
      })
    );
    return;
  }
  // Everything, or only some kinds. Nothing leaves this browser that isn't ticked (item 463).
  const here = savedThings.look(localStorage),
    choose = el("details", undefined, "backup-choose"),
    /** A checkbox for one kind of saved thing, with its size. All are ticked to start. */
    ticks = here.map(({ kind, size }) => {
      const box = el("input"),
        label = el("label");
      box.type = "checkbox";
      box.checked = true;
      box.value = kind.id;
      label.append(box, el("span", kind.title + " (" + savedThings.sizeWords(size) + ")"));
      choose.append(label);
      return box;
    });
  choose.prepend(el("summary", "Choose what goes in the file"));
  /** The things ticked to save. All of them ticked means everything, written as undefined. */
  const picked = () => {
    const ids = ticks.filter(t => t.checked).map(t => t.value);
    return ids.length === ticks.length ? undefined : { ids, kindOf };
  };
  /** Gives the person a file with this text in it. */
  function download(text) {
    try {
      const link = el("a");
      link.href = URL.createObjectURL(new Blob([text], { type: "application/json" }));
      link.download = B.fileName();
      document.body.append(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(link.href), 2000);
      status.textContent = "Backup file saved. Keep it somewhere private.";
    } catch {
      status.textContent = "This browser is not allowing files to be saved.";
    }
  }
  const save = button(
    "Save a backup file",
    /** Saves the things ticked to a file the person downloads. */
    () => {
      const only = picked();
      if (only && !only.ids.length) {
        status.textContent = "Tick at least one thing first.";
        return;
      }
      download(B.serialize(localStorage, new Date(), only));
    },
    "vs-primary"
  );
  const pick = el("input");
  pick.type = "file";
  pick.accept = ".json,application/json";
  const pickLabel = el("label", "Load a backup file", "vs-field backup-pick");
  pickLabel.append(pick);
  const confirm = el("div", undefined, "backup-confirm");
  /** "December 20, 2026" for the date in a file. */
  const day = date => new Date(date + "T12:00:00").toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
  /** What is in the file: its format, its date, and anything this version doesn't use (955). */
  function whatItIs(parsed) {
    const { format, date, kinds, unknown } = C.about(parsed, kindOf),
      fold = el("details", undefined, "setting-fold backup-about");
    fold.append(
      el("summary", "About this file"),
      el("p", "Format " + format + (date ? ", saved on " + day(date) : ", without a date") + "."),
      el("p", kinds.length ? "It has: " + kinds.join(", ") + "." : "It has nothing this version uses."),
      ...(unknown
        ? [
            el(
              "p",
              unknown +
                (unknown === 1 ? " thing is" : " things are") +
                " from an older version. It comes back too, but nothing uses it now."
            )
          ]
        : [])
    );
    return fold;
  }
  /** Which photos and videos of the file are on this device. Only their names are looked up; no picture is opened. */
  async function missingMedia(parsed) {
    const media = C.mediaIn(parsed.data),
      here = new Set();
    // Two stores: photos, and videos when the file has any.
    if (media.some(m => m.kind === "photo")) for (const id of await photoStore.ids().catch(() => [])) here.add(id);
    if (media.some(m => m.kind === "video")) {
      const mine = Object.values(await videosHere());
      for (const v of mine) here.add(v.id);
    }
    return media.filter(m => !here.has(m.id));
  }
  /** The videos this device has, by the saved list. */
  async function videosHere() {
    try {
      await practiceLoader.loadGroup("stepVideo");
      return videoStore.loadMap();
    } catch {
      return {};
    }
  }
  /** Says which pictures aren't in the file, and shows the picture symbols that will be there instead (953). */
  function mediaNote(missing) {
    const box = el("div", undefined, "backup-media"),
      row = el("p", undefined, "backup-symbols"),
      n = kind => missing.filter(m => m.kind === kind).length,
      words = [
        n("photo") && n("photo") + (n("photo") === 1 ? " photo" : " photos"),
        n("video") && n("video") + (n("video") === 1 ? " video" : " videos")
      ]
        .filter(Boolean)
        .join(" and "),
      about = [...new Set(missing.map(m => C.activityOf(m.place)).filter(Boolean))].map(id => dayKit.find(id)).filter(Boolean);
    box.append(
      el(
        "p",
        words +
          (missing.length === 1 ? " isn’t" : " aren’t") +
          " in the file, because a backup has words and choices only. The picture symbol is there instead."
      )
    );
    // Up to six activities with the symbol they will show.
    for (const a of about.slice(0, 6)) {
      const pic = el("span", a.emoji, "backup-symbol");
      pic.setAttribute("aria-hidden", "true");
      row.append(pic, el("span", a.label));
    }
    if (about.length) box.append(row);
    return box;
  }
  /** Putting everything back after a failed load didn't work for some things: says which, and keeps a way to get them (954). */
  function recovery(error, again) {
    const names = [...new Set(error.lost.map(key => kindOf(key)?.title || "Other things"))];
    status.textContent = "";
    confirm.replaceChildren(
      el("h3", "Some things are not back yet"),
      el("p", "The file didn’t fit, and these could not be put back: " + names.join(", ") + "."),
      el("p", "They are still in this window. Keep it open until you try again or save them to a file."),
      button(
        "Put them back",
        /** Another try, for example after closing other tabs. */
        () => {
          const lost = B.putBack(localStorage, error.before);
          if (lost.length) return recovery({ ...error, lost, before: error.before }, again);
          confirm.replaceChildren();
          status.textContent = "Everything is back as it was.";
          pickLabel.querySelector("input").focus();
        },
        "vs-primary"
      ),
      button("Save them to a file", () =>
        download(
          JSON.stringify({ app: "PracticeWorld", format: B.FORMAT, exported: new Date().toISOString(), data: error.before }, null, 1)
        )
      )
    );
    confirm.querySelector("button").focus();
  }
  /**
   * What would change, kind by kind, each with a tick, before the person says yes (items 462 and 952).
   * @param {object} parsed The checked file. @param {object[]} missing Its photos and videos that aren't here. @param {string} [why] A line on top.
   */
  function compare(parsed, missing, why = "") {
    const rows = B.preview(localStorage, parsed, kindOf),
      ids = rows.map(row => row.id),
      seen = C.snapshot(localStorage, B.keys(localStorage), ids, kindOf),
      list = el("ul", undefined, "backup-changes"),
      boxes = [];
    /** Forgets the file and changes nothing. */
    const cancel = () => {
      confirm.replaceChildren();
      pick.value = "";
      status.textContent = "Nothing changed.";
      pick.focus();
    };
    // What each kind of thing in the file would change: how many new, different or deleted.
    for (const row of rows) {
      const parts = [row.fresh && row.fresh + " new", row.changed && row.changed + " different", row.gone && row.gone + " deleted"].filter(
          Boolean
        ),
        li = el("li"),
        label = el("label"),
        box = el("input");
      box.type = "checkbox";
      box.checked = true;
      box.value = row.id;
      boxes.push(box);
      label.append(box, el("span", row.title + ": " + parts.join(", ")));
      li.append(label);
      if (row.id === "device")
        li.append(el("p", "This is the list of everyone who plays here, with their things. It replaces all of them.", "vs-note"));
      list.append(li);
    }
    /** Loads what is ticked. When something here changed since the comparison, it shows a new one instead (951). */
    const load = () => {
      if (playerChanged()) return;
      const want = boxes.filter(box => box.checked).map(box => box.value);
      if (!want.length) {
        status.textContent = "Tick at least one thing first.";
        return;
      }
      if (C.snapshot(localStorage, B.keys(localStorage), ids, kindOf) !== seen) {
        compare(parsed, missing, "Something here changed after you opened the file, so this is a new comparison. Look at it again.");
        return;
      }
      const all = want.length === ids.length,
        some = all ? parsed : C.pickKinds(parsed, want, kindOf);
      try {
        B.restore(
          localStorage,
          C.withoutMedia(
            some.data,
            missing.filter(m => some.data["practiceworld." + m.kind + "s.v1"])
          ),
          some.only ? { ids: some.only, kindOf } : undefined
        );
        status.textContent = "Backup loaded. Restarting PracticeWorld.";
        setTimeout(() => location.reload(), 700);
      } catch (error) {
        if (error.lost?.length) return recovery(error, load);
        status.textContent = "This browser doesn’t have room for that, or doesn’t allow saving. Everything is as it was.";
      }
    };
    confirm.replaceChildren(
      ...(why ? [el("p", why, "form-error")] : []),
      playerTag("This is about "),
      el(
        "p",
        "This backup has " +
          parsed.count +
          " saved " +
          (parsed.count === 1 ? "item" : "items") +
          (parsed.date ? " from " + day(parsed.date) : "") +
          (parsed.only
            ? ". It only has these kinds. Everything else stays."
            : ". Loading it replaces what is saved in this browser. Take off a tick to keep what you have now. Your sign-in stays as it is.")
      ),
      rows.length ? list : el("p", "It’s the same as what is here now. Nothing would change."),
      ...(missing.length ? [mediaNote(missing)] : []),
      whatItIs(parsed),
      ...(rows.length ? [button("Replace with this backup", load, "vs-primary")] : []),
      button("Cancel", cancel)
    );
    (why ? confirm.querySelector("input") : confirm.querySelector("button")).focus();
    if (why) announce(why);
  }
  /** Reads a chosen backup file, checks it, and asks before anything here is replaced. */
  pick.addEventListener("change", async () => {
    confirm.replaceChildren();
    status.textContent = "";
    const file = pick.files && pick.files[0];
    if (!file) return;
    if (file.size > 5e6) {
      status.textContent = "That file is too big to be a PracticeWorld backup.";
      return;
    }
    const result = B.parse(await file.text());
    if (!result.ok) {
      status.textContent = result.error;
      return;
    }
    compare(result, await missingMedia(result));
  });
  body.append(
    el(
      "p",
      "My day, My tools, your avatar and course progress are saved only in this browser. Save a backup file to keep a copy or to move to another device. The file can include About me, so keep it private.",
      "vs-note"
    ),
    el("p", "This browser has " + count + " saved " + (count === 1 ? "item" : "items") + ".", "vs-note backup-count"),
    ...(others > 0
      ? [
          el(
            "p",
            "The file also has the things of " +
              (others === 1 ? "the other player" : "the " + others + " other players") +
              ". To leave them out, open Choose what goes in the file and take off People on this device.",
            "vs-note"
          )
        ]
      : []),
    ...(here.length > 1 ? [choose] : []),
    save,
    pickLabel,
    confirm,
    status,
    /** Closes this and opens What is saved here. */
    button("See what is saved here", () => {
      dialog.close();
      openSavedThings();
    })
  );
  dialog.append(body);
}
