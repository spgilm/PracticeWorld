/**
 * Authored adventure renderer. Reads and updates the shell's adventure state through adventureKit; no independent persistence.
 * Classic deferred script: definitions are loaded before app.js; shell state is read only when called.
 */
"use strict";

/**
 * Render the current authored adventure situation and available choices.
 * @returns {void} Replaces panel and binds transition handlers; does not choose for the player.
 */
function renderAdventure() {
  const d = adventureKit.get(adventure.id),
    p = panel(d.title);
  p.classList.add("story-panel");
  /** Takes one step in the adventure and draws it. */
  const act = (type, index) => {
    adventure = adventureKit.transition(adventure, { type, index });
    render();
    focusTitle();
  };
  /** Ends the adventure and goes Home. */
  const end = () => {
    home();
    focusTitle();
  };
  const hear = authoredLineButton;
  /** The displayed sentences and the words read aloud come from the same text. */
  function words(tag, text, cls) {
    const node = el(tag, undefined, cls),
      lines = readingLevel.lines(text, readingLevel.current());
    if (lines.length < 2) node.textContent = text;
    else
      /** Each line of the situation on its own line, so it can be read one at a time. */
      lines.forEach((line, i) => {
        const sentence = el("span", line, "one-line");
        sentence.style.display = "block";
        node.append(...(i ? [" "] : []), sentence);
      });
    return node;
  }
  if (adventure.paused) {
    p.append(
      el("p", "Take as much time as you need."),
      button("Resume adventure", () => act("resume"), "primary"),
      button("End adventure", end)
    );
    return;
  }
  if (adventure.done) {
    const outcome = adventureKit.ending(adventure);
    p.append(el("h3", "How it ended"), words("p", outcome.text, "reply"), hear("Hear ending", outcome.text));
    if (adventure.history.length) {
      const recap = el("ol", undefined, "story-recap");
      // What was chosen at each step so far, and whether it was another response.
      for (const { step, choice, way } of adventure.history) {
        const label = adventureKit.situation(adventure, step).choices[choice][0];
        recap.append(words("li", label + (way ? " (another response)" : "")));
      }
      p.append(el("h3", "Your choices"), recap);
    }
    p.append(
      words(
        "p",
        "Your adventure is finished. You explored " + adventure.history.length + " situations. You can try another adventure or stop."
      ),
      button("Play again", () => act("reset"), "primary"),
      scenarioFollowupButton("adventure-" + d.id),
      button("Choose another adventure", end)
    );
    return;
  }
  const step = adventureKit.situation(adventure);
  p.append(el("p", "Situation " + (adventure.index + 1) + " of " + d.steps.length));
  const scene = characterLocationPreview({ id: step.setting, person: step.person }, avatarProfile.outfit);
  const stage = el("div", undefined, "story-stage"),
    copy = el("div");
  copy.append(words("h3", step.prompt), hear("Hear situation", step.prompt));
  stage.append(scene, copy);
  p.append(stage);
  const board = el("div", undefined, "grid story-decisions");
  if (adventure.feedback === null) {
    // Keep the original indices on every page. Skip, break and exit stay outside the pager.
    const choices = step.choices.map(([label], index) => ({ label, index }));
    const replies = readingLevel.choiceButtons({ choices }, i => act("choose", i));
    replies.classList.add("adventure-choices");
    replies.style.gridColumn = "1 / -1";
    const scanReplies = () => replies.querySelectorAll("button").forEach(b => (b.dataset.scan = "true"));
    scanReplies();
    replies.addEventListener("click", scanReplies);
    board.append(replies);
    const skip = button("Skip this situation", () => act("skip"));
    skip.dataset.scan = "true";
    board.append(skip);
  } else {
    const selected = step.choices[adventure.history.at(-1).choice][0];
    p.append(words("p", "Your choice: " + selected), words("p", adventure.feedback, "reply"), hear("Hear feedback", adventure.feedback));
    if (adventureKit.canTryAnother(adventure)) {
      const another = button(adventure.history.at(-1).way ? "See the first response" : "See another response", () => act("another"));
      another.dataset.scan = "true";
      board.append(another);
    }
    // The buttons to go on, or to choose again.
    for (const [label, type] of [
      ["Continue adventure", "next"],
      ["Change my choice", "change"]
    ]) {
      // Going on is the one filled button. Changing my mind is a light one beside it.
      const b = button(label, () => act(type), type === "next" ? "primary" : undefined);
      b.dataset.scan = "true";
      board.append(b);
    }
  }
  // The buttons to take a break or end the adventure.
  for (const [label, fn] of [
    ["Take a break", () => act("pause")],
    ["End adventure", end]
  ]) {
    const b = button(label, fn);
    b.dataset.scan = "true";
    board.append(b);
  }
  p.append(board);
  const scan = el("div", undefined, "actions");
  scan.append(...manualScanControls(board));
  p.append(scan);
  p.append(guidance("No score or timer. You can skip, change your mind, or stop."));
}
