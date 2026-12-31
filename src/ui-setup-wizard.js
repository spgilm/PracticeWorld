/** ui-setup-wizard.js — Runs the setup questions as big picture choices. Skip keeps everything as it is. */
/** @param {Object<string, string>} [known] Answers that are clear already, such as {who: "me"}. Those questions aren't asked. */
function openSetupWizard(known = {}) {
  const W = setupWizard,
    answers = { ...known },
    questions = W.questions.filter(q => !known[q.id]);
  const dialog = dayWorkspace.open("Let's set things up", { tools: false });
  dialog.classList.add("setup-wizard");
  const body = el("div");
  dialog.append(playerTag(), body);
  /** Remembers that setup was finished or skipped, closes it, and applies the answers if it was finished. */
  const finish = skipped => {
    if (playerChanged()) return;
    try {
      localStorage.setItem(W.KEY, skipped ? "skipped" : "done");
    } catch {}
    dialog.close();
    if (!skipped) applySetup(W.settingsFor(answers));
  };
  /** Asks question `i` of the setup. After the last one, it finishes. */
  function ask(i) {
    if (i >= questions.length) {
      finish(false);
      return;
    }
    const q = questions[i];
    const h = el("h3", q.title + " · " + (i + 1) + " of " + questions.length);
    h.tabIndex = -1;
    const grid = el("div", undefined, "setup-choices");
    // One picture button for each answer.
    for (const [value, label, pic] of q.options) {
      const b = button(
        "",
        /** Remembers this answer and goes on to the next question. */
        () => {
          answers[q.id] = value;
          ask(i + 1);
        },
        "setup-choice"
      );
      b.dataset.value = value;
      b.append(el("span", pic, "setup-pic"), el("span", label));
      grid.append(b);
    }
    const nav = el("div", undefined, "day-actions");
    if (i > 0) nav.append(button("Back", () => ask(i - 1)));
    nav.append(button("Skip setup", () => finish(true)));
    body.replaceChildren(h, grid, nav);
    h.focus();
  }
  ask(0);
}
/** Saves the setup choices (reading level, choices and role) on this device and says they can be changed in Settings. */
function applySetup(s) {
  try {
    localStorage.setItem("practiceworld.reading.v1", s.reading);
    localStorage.setItem("practiceworld.choices.v1", s.choices);
    localStorage.setItem("practiceworld.role.v1", s.role);
  } catch {}
  // Turn each display option on or off as the answers say.
  for (const [cls, on] of Object.entries(s.display)) practiceDisplay.setOption(cls, on);
  readingLevel.apply();
  if (s.role === "staff") goToPage("staff");
  // The page behind shows two or four pictures now. An activity stays as it is.
  else if (mode === "home") home();
  announce("All set. You can change these any time in Settings.");
}
