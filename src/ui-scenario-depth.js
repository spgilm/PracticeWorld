/**
 * Optional, in-memory practice after an authored ending. The original window remains open;
 * completion, recordings, private text, chapter flags and scores are never changed here.
 * `place` is {setting, cast}: where the story ended, for the picture.
 */
function openScenarioFollowup(id, trigger, previous = "", staff = false, place = null) {
  const owner = trigger?.closest("dialog");
  if (trigger && (!trigger.isConnected || (owner && !owner.open))) return;
  const graph = scenarioDepth.build(id),
    E = practiceEngine,
    t = text => (staff ? staffT(text) : text),
    dialog = dayWorkspace.open(t("Another situation"), { tools: !staff }),
    page = el("div");
  dialog.classList.add("lessons");
  if (staff) dialog.lang = practiceLanguage.htmlLang();
  dialog.append(page);
  /** Stops reading aloud and puts the focus back where the window was opened from. */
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
    // Where the story was, when it had a picture. The words then stand beside it on a laptop.
    const { scene, words } = storySpread(page, heading);
    if (place) scene.append(sceneWithPeople(place.setting, "role-scene", place.cast, place.sky || practiceSky.at()));
    if (previous && path.length === 1) {
      const recap = el("details");
      recap.append(el("summary", t("Previous outcome")), el("p", previous));
      words.append(recap);
    }
    if (last) words.append(el("p", t(last.feedback), "lesson-feedback"));
    words.append(el("p", t(view.text), view.end ? "lesson-outcome" : "lesson-prompt"));
    const read = button(t("Read aloud"), () => {
      // Only the curated graph strings go to the existing authored speech route. Never the recap.
      const lines = [last?.feedback, view.text, ...view.choices.map(choice => choice.label)].filter(Boolean);
      if (staff) practiceLanguage.read(lines);
      else practiceAudio.readAuthored(lines.join(". "));
    });
    read.dataset.explicitAudio = "true";
    read.dataset.authoredAudio = "true";
    actions.append(read, button(t("Stop reading"), stopSpeech));
    words.append(actions);
    if (!view.end) {
      const choices = el("div", undefined, "lesson-choices");
      choices.setAttribute("role", "group");
      choices.setAttribute("aria-label", t("Choices"));
      // A button for each choice here. Choosing one adds a step to the path.
      for (const choice of view.choices) {
        const choose = () => show([...path, E.selectId(graph, state, choice.id)]);
        choices.append(button(t(choice.label), choose, "lesson-answer"));
      }
      words.append(choices);
    }
    const nav = el("div", undefined, "day-actions");
    if (path.length > 1) nav.append(button(t("Go back one step"), () => show(path.slice(0, -1))));
    if (view.end) nav.append(button(t("Try it again"), () => show([E.begin(graph)])));
    nav.append(button(t("Return to original practice"), () => dialog.close()));
    words.append(nav);
    // Players have these at the top of the window. Staff may read this in another language, so theirs are here.
    if (staff)
      words.append(
        button(t("Use the talk board"), () => openTalkBoard()),
        button(t("Quiet space"), openQuietSpace)
      );
    heading.focus();
    dialog.scrollTop = 0;
  }
  show([E.begin(graph)]);
}
