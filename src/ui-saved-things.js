/** ui-saved-things.js — "What is saved here": see each kind of saved thing and delete it (saved-things.js). */
function openSavedThings() {
  const S = savedThings,
    dialog = dayWorkspace.open("What is saved here", { tools: false }),
    body = el("div", undefined, "saved-things"),
    status = el("p", undefined, "vs-note");
  status.setAttribute("role", "status");
  let found = [];
  try {
    found = S.look(localStorage);
  } catch {
    /* storage blocked */
  }
  /** Asks once, then deletes and starts the app again, so nothing old is left on the screen. */
  function askFirst(label, question, id) {
    const box = el("div", undefined, "saved-ask"),
      /** Shows Yes and Keep it under the question. */
      open = button(label, () => {
        const row = el("div", undefined, "day-actions"),
          /** Keeps it and puts the first button back. */
          no = button("Keep it", () => {
            box.replaceChildren(open);
            open.focus();
          });
        row.append(
          /** Deletes it, says so, and starts the app again. */
          button("Yes, delete it", () => {
            try {
              S.clear(localStorage, id);
              status.textContent = "Deleted. PracticeWorld starts again now.";
              setTimeout(() => location.reload(), 700);
            } catch {
              status.textContent = "This browser is not allowing changes.";
            }
          }),
          no
        );
        box.replaceChildren(el("p", question), row);
        no.focus();
      });
    box.dataset.setup = "true";
    box.append(open);
    return box;
  }
  body.append(
    el(
      "p",
      "Everything here is in this browser, on this device. Nobody else gets it, unless you make an account or a backup file.",
      "vs-note"
    ),
    status
  );
  const list = el("div", undefined, "saved-list");
  // A section for each kind of thing saved, with its size and what it holds.
  for (const { kind, keys, size } of found) {
    const part = el("section", undefined, "saved-kind"),
      h = el("h3", kind.title),
      names = el("details");
    h.id = "saved-" + kind.id;
    part.setAttribute("aria-labelledby", h.id);
    names.append(el("summary", S.sizeWords(size)), el("p", keys.map(key => key.slice(S.PREFIX.length)).join(", "), "saved-names"));
    part.append(h, el("p", kind.about), names);
    if (kind.stays) part.append(el("p", kind.stays, "vs-note"));
    else
      part.append(
        askFirst("Delete " + kind.title.toLowerCase(), "Delete these for good? You can’t get them back without a backup file.", kind.id)
      );
    list.append(part);
  }
  if (found.length) body.append(list);
  else body.append(el("p", "Nothing is saved yet."));
  if (found.some(entry => !entry.kind.stays)) {
    const end = el("section", undefined, "saved-all"),
      h = el("h3", "Start fresh");
    h.id = "saved-all";
    end.setAttribute("aria-labelledby", h.id);
    end.append(
      h,
      el("p", "This deletes everything above that can be deleted. Your privacy choices and the other people on this device stay."),
      /** Closes this and opens the backup screen. */
      button("Save a backup file first", () => {
        dialog.close();
        openBackup();
      }),
      askFirst(
        "Delete everything",
        "Delete all of it for good? If you have an account, the copy in your account stays until you delete it there.",
        "all"
      )
    );
    body.append(end);
  }
  dialog.append(body);
}
