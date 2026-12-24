/** ui-setup-wizard.js — Runs the three setup questions as big picture choices. Skip keeps everything as it is. */
function openSetupWizard(onDone) {
  const W = setupWizard,
    answers = {};
  const dialog = dayWorkspace.open("Let's set things up", { tools: false });
  dialog.classList.add("setup-wizard");
  const body = el("div");
  dialog.append(body);
  const finish = skipped => {
    try {
      localStorage.setItem(W.KEY, skipped ? "skipped" : "done");
    } catch {}
    dialog.close();
    if (!skipped) applySetup(W.settingsFor(answers));
    onDone?.();
  };
  function ask(i) {
    if (i >= W.questions.length) {
      finish(false);
      return;
    }
    const q = W.questions[i];
    const h = el("h3", q.title + " · " + (i + 1) + " of " + W.questions.length);
    h.tabIndex = -1;
    const grid = el("div", undefined, "setup-choices");
    for (const [value, label, pic] of q.options) {
      const b = button(
        "",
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
function applySetup(s) {
  try {
    localStorage.setItem("practiceworld.reading.v1", s.reading);
    localStorage.setItem("practiceworld.choices.v1", s.choices);
    localStorage.setItem("practiceworld.role.v1", s.role);
  } catch {}
  for (const [cls, on] of Object.entries(s.display)) practiceDisplay.setOption(cls, on);
  readingLevel.apply();
  if (s.role === "staff") goToPage("staff");
  // The page behind shows two or four pictures now. An activity stays as it is.
  else if (mode === "home") home();
  announce("All set. You can change these any time in Settings.");
}
