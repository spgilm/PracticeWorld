"use strict";
/** Back up or move my data: one file saved to and loaded from this device. Nothing is sent anywhere. */
function openBackup() {
  const B = practiceBackup,
    dialog = dayWorkspace.open("Back up or move my data"),
    body = el("div", undefined, "backup-body");
  const status = el("p", undefined, "vs-note");
  status.setAttribute("role", "status");
  let count = 0;
  try {
    count = B.keys(localStorage).length;
  } catch {
    /* storage blocked */
  }
  const save = button(
    "Save a backup file",
    () => {
      try {
        const link = el("a");
        link.href = URL.createObjectURL(new Blob([B.serialize(localStorage, new Date())], { type: "application/json" }));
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
          ". Loading it replaces what is saved in this browser."
      ),
      button(
        "Replace with this backup",
        () => {
          try {
            B.restore(localStorage, result.data);
            status.textContent = "Backup loaded. Restarting PracticeWorld.";
            setTimeout(() => location.reload(), 700);
          } catch {
            status.textContent = "This browser is not allowing saved data.";
          }
        },
        "vs-primary"
      ),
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
    save,
    pickLabel,
    confirm,
    status,
    button("See what is saved here", () => {
      dialog.close();
      openSavedThings();
    })
  );
  dialog.append(body);
}
