/**
 * Optional, in-memory practice after an authored ending. The original window remains open;
 * completion, recordings, private text, chapter flags and scores are never changed here.
 */
function openScenarioFollowup(id, trigger, previous = "", staff = false) {
  const owner = trigger?.closest("dialog");
  if (trigger && (!trigger.isConnected || (owner && !owner.open))) return;
  const graph = scenarioDepth.build(id),
    E = practiceEngine,
    t = text => (staff ? staffT(text) : text),
    dialog = dayWorkspace.open(t("Another situation")),
    page = el("div");
  dialog.classList.add("lessons");
  if (staff) dialog.lang = practiceLanguage.htmlLang();
  dialog.append(page);
  function close() {
    stopSpeech();
    if (trigger?.isConnected) restoreDialogFocus(dialog, trigger);
  }
  dialog.addEventListener("close", close, { once: true });

  /** Replace exactly the follow-up view; the path contains only authored choices. */
  function show(path) {
    stopSpeech();
    const state = path.at(-1),
      view = E.look(graph, state),
      last = state.history.at(-1),
      heading = el("h3", t(view.end ? "Outcome" : "What happens next?")),
      actions = el("div", undefined, "day-actions");
    heading.tabIndex = -1;
    page.replaceChildren(heading);
    if (previous && path.length === 1) {
      const recap = el("details");
      recap.append(el("summary", t("Previous outcome")), el("p", previous));
      page.append(recap);
    }
    if (last) page.append(el("p", t(last.feedback), "lesson-feedback"));
    page.append(el("p", t(view.text), view.end ? "lesson-outcome" : "lesson-prompt"));
    const read = button(t("Read aloud"), () => {
      // Only the curated graph strings go to the existing authored speech route. Never the recap.
      const lines = [last?.feedback, view.text, ...view.choices.map(choice => choice.label)].filter(Boolean);
      if (staff) practiceLanguage.read(lines);
      else practiceAudio.readAuthored(lines.join(". "));
    });
    read.dataset.explicitAudio = "true";
    read.dataset.authoredAudio = "true";
    actions.append(read, button(t("Stop reading"), stopSpeech));
    page.append(actions);
    if (!view.end) {
      const choices = el("div", undefined, "lesson-choices");
      choices.setAttribute("role", "group");
      choices.setAttribute("aria-label", t("Choices"));
      for (const choice of view.choices) {
        const choose = () => show([...path, E.select(graph, state, choice.index)]);
        choices.append(button(t(choice.label), choose, "lesson-answer"));
      }
      page.append(choices);
    }
    const nav = el("div", undefined, "day-actions");
    if (path.length > 1) nav.append(button(t("Go back one step"), () => show(path.slice(0, -1))));
    if (view.end) nav.append(button(t("Try it again"), () => show([E.begin(graph)])));
    nav.append(button(t("Return to original practice"), () => dialog.close()));
    page.append(nav);
    page.append(
      button(t("Use the talk board"), () => openTalkBoard()),
      button(t("Quiet space"), openQuietSpace)
    );
    heading.focus();
    dialog.scrollTop = 0;
  }
  show([E.begin(graph)]);
}
