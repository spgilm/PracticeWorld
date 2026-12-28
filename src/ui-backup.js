"use strict";
/** Back up or move my data: one file saved to and loaded from this device. Nothing is sent anywhere. */
function openBackup() {
  const B = practiceBackup,
    dialog = dayWorkspace.open("Back up or move my data", { tools: false }),
    body = el("div", undefined, "backup-body");
  const status = el("p", undefined, "vs-note");
  status.setAttribute("role", "status");
  let count = 0;
  try {
    count = B.keys(localStorage).length;
  } catch {
    /* storage blocked */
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
    return ids.length === ticks.length ? undefined : { ids, kindOf: savedThings.kindOf };
  };
  const save = button(
    "Save a backup file",
    /** Saves the things ticked to a file the person downloads. */
    () => {
      const only = picked();
      if (only && !only.ids.length) {
        status.textContent = "Tick at least one thing first.";
        return;
      }
      try {
        const link = el("a");
        link.href = URL.createObjectURL(new Blob([B.serialize(localStorage, new Date(), only)], { type: "application/json" }));
        link.download = B.fileName();
        document.body.append(link);
        link.click();
        link.remove();
        setTimeout(() => URL.revokeObjectURL(link.href), 2000);
        status.textContent = "Backup file saved. Keep it somewhere private.";
      } catch {
        status.textContent = "This browser is not allowing files to be saved.";
      }
    },
    "vs-primary"
  );
  const pick = el("input");
  pick.type = "file";
  pick.accept = ".json,application/json";
  const pickLabel = el("label", "Load a backup file", "vs-field backup-pick");
  pickLabel.append(pick);
  const confirm = el("div", undefined, "backup-confirm");
  /** What would change, in words, before the person says yes (item 462). */
  const changes = result => {
    const rows = B.preview(localStorage, result, savedThings.kindOf);
    if (!rows.length) return el("p", "It’s the same as what is here now. Nothing would change.");
    const list = el("ul", undefined, "backup-changes");
    // What each kind of thing in the file would change: how many new, different or deleted.
    for (const r of rows) {
      const parts = [r.fresh && r.fresh + " new", r.changed && r.changed + " different", r.gone && r.gone + " deleted"].filter(Boolean);
      list.append(el("li", r.title + ": " + parts.join(", ")));
    }
    return list;
  };
  /** Reads a chosen backup file, checks it, and asks before anything here is replaced. */
  pick.addEventListener("change", async () => {
    confirm.replaceChildren();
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
    confirm.append(
      el(
        "p",
        "This backup has " +
          result.count +
          " saved " +
          (result.count === 1 ? "item" : "items") +
          (result.date ? " from " + result.date : "") +
          (result.only
            ? ". Loading it replaces only these kinds. Everything else stays."
            : ". Loading it replaces what is saved in this browser.")
      ),
      changes(result),
      button(
        "Replace with this backup",
        /** Loads the backup, all of it or just what was ticked, then starts the app again. */
        () => {
          try {
            B.restore(localStorage, result.data, result.only ? { ids: result.only, kindOf: savedThings.kindOf } : undefined);
            status.textContent = "Backup loaded. Restarting PracticeWorld.";
            setTimeout(() => location.reload(), 700);
          } catch {
            status.textContent = "This browser doesn’t have room for that, or doesn’t allow saving. Nothing changed.";
          }
        },
        "vs-primary"
      ),
      /** Cancels loading the file and changes nothing. */
      button("Cancel", () => {
        confirm.replaceChildren();
        pick.value = "";
        status.textContent = "Nothing changed.";
      })
    );
    confirm.querySelector("button").focus();
  });
  body.append(
    el(
      "p",
      "My day, My tools, your avatar and course progress are saved only in this browser. Save a backup file to keep a copy or to move to another device. The file can include About me, so keep it private.",
      "vs-note"
    ),
    el("p", "This browser has " + count + " saved " + (count === 1 ? "item" : "items") + ".", "vs-note backup-count"),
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
