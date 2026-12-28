"use strict";
/** How do they feel? Read a face and a situation, pick a feeling, then see something kind to say. */
function openFeelingsPractice() {
  const K = feelingsKit;
  const dialog = dayWorkspace.open("How do they feel?");
  dialog.classList.add("lessons", "feelings-practice");
  const body = el("div");
  dialog.append(body);
  const emoji = { happy: "🙂", sad: "😢", mad: "😠", worried: "😟", confused: "😕", tired: "😴", excited: "🤩", calm: "😌" };
  /** One feeling to name from a face and a moment, or the end when all are done. */
  function show(index) {
    if (index >= K.items.length) {
      const heading = el("h3", "You finished!");
      heading.tabIndex = -1;
      body.replaceChildren(
        heading,
        el(
          "p",
          "Faces, eyebrows and what is happening are all clues to how someone feels. If you aren’t sure, you can ask: “Are you okay?”",
          "lesson-outcome"
        ),
        button("Start again", () => show(0), "vs-primary"),
        button("Find words for how I feel", () => openKits("feelings"))
      );
      heading.focus();
      return;
    }
    const item = K.items[index];
    const heading = el("h3", "Picture " + (index + 1) + " of " + K.items.length);
    heading.tabIndex = -1;
    const face = setExpression(characterIllustration(item.name, "listening"), item.feeling);
    cropCharacter(face, "10 0 220 208");
    face.classList.add("feelings-face");
    face.setAttribute("aria-hidden", "true");
    const stage = el("div", undefined, "feelings-stage");
    stage.append(sceneWithPeople(item.setting, "practice-thumbnail", [{ name: item.name, feeling: item.feeling }]), face);
    const feedback = el("p", undefined, "lesson-feedback");
    feedback.setAttribute("role", "status");
    const choices = el("div", undefined, "lesson-choices");
    const next = button(index + 1 < K.items.length ? "Next picture" : "Finish", () => show(index + 1), "vs-primary");
    next.hidden = true;
    // One button for each feeling this picture offers. Pressing one says whether it fits and shows Next.
    for (const option of item.options) {
      const b = button(
        K.names[option],
        /** Checks the answer and, when it is right, gives words to say it. */
        () => {
          const r = K.check(item, option);
          feedback.textContent = r.message + (r.right ? " You could say: " + item.say : "");
          if (r.right) {
            next.hidden = false;
            next.focus();
          }
        },
        "lesson-answer"
      );
      const mark = el("span", emoji[option], "feelings-emoji");
      mark.setAttribute("aria-hidden", "true");
      b.prepend(mark);
      choices.append(b);
    }
    const { scene, words } = storySpread(body, heading);
    scene.append(stage, el("p", item.context, "lesson-prompt"));
    words.append(
      el("p", "How does " + item.name + " feel?", "feelings-question"),
      choices,
      feedback,
      next,
      authoredLineButton("Read aloud", () => item.context + " How does " + item.name + " feel?")
    );
    heading.focus();
  }
  show(0);
}
