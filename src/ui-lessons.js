"use strict";

/** One question at a time. Closing the dialog discards all responses. */
function openLessons(audience, practice = false) {
  const lessons = practiceLessons[audience];
  const dialog = dayWorkspace.open(practice ? "Practice real situations" : audience === "student" ? "Everyday lessons" : "Staff lessons", {
    poster: practice || audience === "student" ? "situations" : "staff-lessons"
  });
  dialog.classList.add("lessons");
  dialog.addEventListener("close", stopSpeech, { once: true });
  const page = el("div");
  dialog.append(page);

  let mode = "topics";
  const firstCount = audience === "student" ? 4 : 6;
  /** The stories for this audience, the first topics, or the rest. */
  function entriesFor(key) {
    if (key === "stories") return rolePractice[audience];
    return key === "topics" ? lessons.slice(0, firstCount) : lessons.slice(firstCount);
  }
  /** The lessons menu: a tab for lessons and a tab for scenarios. */
  function menu(previous) {
    stopSpeech();
    const list = el("div", undefined, "lesson-list");
    const bar = pageChoices(
      "Lesson type",
      [
        ["topics", "Short lessons"],
        ["more", audience === "student" ? "Daily living" : "Safety at work"],
        ["stories", "Try a scenario"]
      ],
      mode,
      /** Shows the lessons or the scenarios when a tab is chosen. */
      key => {
        mode = key;
        const stories = key === "stories";
        list.replaceChildren(
          el(
            "p",
            stories
              ? "Choose what happens next. You can go back and try another choice."
              : "Pick a topic. Take your time. You can stop at any point."
          )
        );
        if (stories && audience === "student") {
          const open = button("More scenarios", () => library(), "lesson-entry");
          open.prepend(toolIcon("book"));
          list.append(open);
        }
        // A button for each lesson or story here.
        for (const lesson of entriesFor(key)) {
          const entry = button(
            lesson.title,
            () => (stories ? play(lesson, [practiceEngine.begin(lesson)]) : show(lesson, 0)),
            "lesson-entry"
          );
          entry.dataset.topic = "true";
          entry.prepend(toolIcon(lesson.emergency ? "heart" : lesson.art));
          list.append(entry);
        }
      }
    );
    page.replaceChildren(bar, list);
    if (previous) {
      const entries = entriesFor(mode);
      list.querySelectorAll("[data-topic]")[entries.indexOf(previous)].focus();
    }
  }

  /** Read aloud and stop for a lesson's words. */
  function readingControls(text) {
    const audio = el("div", undefined, "day-actions");
    audio.append(
      authoredLineButton("Read aloud", () => text()),
      button("Stop reading", stopSpeech)
    );
    return audio;
  }

  // Keep the selected track and page while replaying or returning from a story.
  let track = studentSituations.tracks[0],
    offset = 0;
  /** The scenario library: a tab for each track and its stories three to a page. */
  function library(previous) {
    stopSpeech();
    const list = el("div");
    const tabs = pageChoices(
      "Practice area",
      studentSituations.tracks.map(t => [t.id, t.title]),
      track.id,
      /** Shows the stories of another practice area, from the first one. */
      id => {
        stopSpeech();
        if (id !== track.id) offset = 0;
        track = studentSituations.tracks.find(t => t.id === id);
        renderList();
      }
    );
    page.replaceChildren(tabs, list);
    if (!practice)
      page.append(
        /** Back to the topics, with focus on the one chosen. */
        button("Back to topics", () => {
          menu();
          page.querySelector("[aria-pressed=true]").focus();
        })
      );
    tabs.querySelector("[aria-pressed=true]").focus();
    if (previous) list.querySelector('[data-story="' + previous.id + '"]').focus();

    /** One page of a track's stories, with the page number and next and back. */
    function renderList() {
      const all = studentSituations.stories.filter(s => s.track === track.id);
      const title = el("h3", track.title + " · Page " + (offset / 3 + 1) + " of " + Math.ceil(all.length / 3));
      title.tabIndex = -1;
      list.replaceChildren(title, el("p", track.goal));
      // Three stories at a time, each with its place and people.
      for (const item of all.slice(offset, offset + 3)) {
        const entry = button(item.title, () => play(item, [practiceEngine.begin(item)]), "lesson-entry");
        entry.dataset.story = item.id;
        const [where, who] = practiceTools.scenes[item.id.slice("practice-".length)];
        entry.prepend(sceneWithPeople(where, "practice-thumbnail", [who]));
        list.append(entry);
      }
      const nav = el("div", undefined, "day-actions");
      /** Shows the stories `amount` further on. */
      function move(amount) {
        stopSpeech();
        offset += amount;
        renderList();
        list.querySelector("h3").focus();
        dialog.scrollTop = 0;
      }
      if (offset) nav.append(button("Previous scenarios", () => move(-3)));
      if (offset + 3 < all.length) nav.append(button("More scenarios", () => move(3)));
      list.append(nav);
    }
  }

  /** Tips for a scenario, with an example to hear. */
  function practiceHelp(story) {
    const tips = el("details");
    const model = authoredLineButton("Hear example", () => story.phrase);
    tips.append(
      el("summary", "Show a hint and example"),
      el("p", story.hint),
      el("p", "You could say or show “" + story.phrase + "”"),
      model
    );
    return tips;
  }

  /** The choice that led from this step to the next one. Its label can be the player’s own line, so go by what happened. */
  const pickedAt = (story, path, i) =>
    story.nodes[path[i].node].choices.find(c =>
      practiceEngine.responses(c).some(r => r.next === path[i + 1].node && r.feedback === path[i + 1].history.at(-1).feedback)
    );

  /** Review my choices: each step I took and what it led to. */
  function reviewPath(story, path) {
    const review = el("details");
    review.append(el("summary", "Review my choices"));
    const steps = el("ol");
    /** Each step taken, with what was chosen and what it led to. */
    path.at(-1).history.forEach((item, i) => {
      const line = el("li");
      if (story.track) line.append(el("p", story.nodes[path[i].node].text));
      line.append(el("strong", item.label), el("p", item.feedback));
      if (story.track) line.append(button("Retry choice " + (i + 1), () => play(story, path.slice(0, i + 1))));
      steps.append(line);
    });
    review.append(steps);
    return review;
  }

  // Which way each choice went, until this window closes.
  const went = new Map();

  /** Keep prior immutable states only while this branch is on screen. */
  function play(story, path, another = false) {
    stopSpeech();
    const state = path.at(-1);
    const node = story.nodes[state.node];
    const last = state.history.at(-1);
    const heading = el("h3", story.title + (node.end ? " · Outcome" : " · Choice " + path.length));
    heading.tabIndex = -1;
    /** People don’t always answer the same way. The first time goes as written (engine.js, wayFor). */
    function take(before, index, label) {
      const from = before.at(-1),
        key = story.id + "|" + from.node + "|" + index,
        taken = went.get(key) || [],
        way = practiceEngine.wayFor(story, from, index, [], taken),
        next = practiceEngine.select(story, from, index, way);
      went.set(key, [...taken, way]);
      // Only the new history entry belongs to this decision.
      if (label) next.history.at(-1).label = label;
      play(story, [...before, next], taken.length > 0 && taken.at(-1) !== way);
    }
    const choose = (index, label) => take(path, index, label);
    // The first choice here that can go another way, for the end.
    const again = node.end ? path.findIndex((step, i) => i < path.length - 1 && pickedAt(story, path, i)?.or) : -1;
    const kind = story.id.split("-")[1],
      setting = { work: "cafe", bus: "bus", photo: "home", break: "classroom" }[kind],
      people = { work: ["Robin"], bus: ["Drew"], photo: ["Taylor"], break: ["Sam", "Alex"] }[kind];
    // An ending has only words, but keeps the same window so nothing jumps.
    const { scene, words } = storySpread(page, heading);
    if (!node.end && story.track) scene.append(practiceScene(story, state, choose));
    else if (!node.end && setting) scene.append(sceneWithPeople(setting, "role-scene", people));
    const prop = story.track && practiceTools.prop(story.id.slice("practice-".length), state.node);
    const reference = !prop || node.end ? "" : prop.updated ? "Update · " + prop.lines.split("|").join(". ") : last ? "" : story.card;
    if (reference) scene.append(el("p", reference, "practice-card"));
    if (another) words.append(el("p", "Same choice, another day. This time it goes differently.", "story-another"));
    if (last) words.append(el("p", last.feedback, "lesson-feedback"));
    words.append(
      el("p", node.text, "lesson-question"),
      readingControls(() => [reference, last?.feedback, node.text, ...(node.choices || []).map(c => c.label)].filter(Boolean).join(". "))
    );
    if (node.end) {
      words.append(
        reviewPath(story, path),
        ...(again >= 0
          ? [
              /** Goes back to that step and makes the same choice, to see how it can go on another day. */
              button("Same choice, another day", () =>
                take(
                  path.slice(0, again + 1),
                  story.nodes[path[again].node].choices.indexOf(pickedAt(story, path, again)),
                  path[again + 1].history.at(-1).label
                )
              )
            ]
          : []),
        button("Start over", () => play(story, [practiceEngine.begin(story)])),
        scenarioFollowupButton(story.id, node.text)
      );
    } else {
      if (story.track && !last) words.append(practiceHelp(story));
      /** A button for each choice here. */
      node.choices.forEach((choice, index) => {
        words.append(button(choice.label, () => choose(index), "lesson-answer"));
      });
    }
    if (last) words.append(button("Try another choice", () => play(story, path.slice(0, -1))));
    if (story.track) {
      if (last && !node.end) words.append(reviewPath(story, path));
      words.append(button("Back to scenarios", () => library(story)));
    } else words.append(button("Back to topics", () => menu(story)));
    heading.focus();
    dialog.scrollTop = 0;
  }

  /** One step of a lesson: the question, the answers, and why the right one is right. */
  function show(lesson, index) {
    stopSpeech();
    const [prompt, options, correct, why] = lesson.steps[index];
    const last = index === lesson.steps.length - 1;
    const heading = el("h3", lesson.title + " · " + (index + 1) + " of " + lesson.steps.length);
    heading.tabIndex = -1;
    page.replaceChildren(heading);
    const warning = lesson.emergency
      ? "U.S. practice only. In an emergency call 911. This is not certification or a substitute for hands-on training."
      : "";
    if (warning) page.append(el("p", warning, "lesson-warning"));
    const question = el("p", prompt, "lesson-question");
    const feedback = el("p", undefined, "lesson-feedback");
    feedback.setAttribute("role", "status");
    const audio = readingControls(() => [warning, prompt, ...options, feedback.textContent].filter(Boolean).join(". "));
    const choices = el("div");
    const next = button(last ? "Finish lesson" : "Next question", () => (last ? finish(lesson) : show(lesson, index + 1)), "primary");
    next.hidden = true;
    /** One answer. Choosing it says whether it is right and why. */
    options.forEach((option, i) => {
      const answer = button(
        option,
        /** Says whether this answer is right, and why. */
        () => {
          stopSpeech();
          const match = i === correct;
          feedback.textContent = (match ? "Yes. " : "Try again. ") + why;
          next.hidden = !match;
          // Clear the mark from every answer, then mark this one.
          for (const item of choices.children) item.removeAttribute("data-answer");
          answer.dataset.answer = match ? "correct" : "retry";
          feedback.scrollIntoView({ block: "nearest" });
        },
        "lesson-answer"
      );
      choices.append(answer);
    });
    page.append(
      question,
      audio,
      choices,
      feedback,
      next,
      button("Back to topics", () => menu(lesson))
    );
    if (lesson.refs) {
      const sources = el("details");
      sources.append(el("summary", "Learning resources"));
      // A link for each source of the lesson, opening in a new tab.
      for (const key of lesson.refs) {
        const [name, url] = practiceLessons.references[key];
        const link = el("a", name + " (opens new tab)");
        link.href = url;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        sources.append(link);
      }
      page.append(sources);
    }
    heading.focus();
    dialog.scrollTop = 0;
  }

  /** Lesson complete: why each answer was right, a safety note for emergency lessons, and practice again or back to topics. */
  function finish(lesson) {
    stopSpeech();
    const heading = el("h3", "Lesson complete");
    heading.tabIndex = -1;
    const review = el("ul");
    // Each step of the lesson, as a list to review.
    for (const step of lesson.steps) review.append(el("li", step[3]));
    page.replaceChildren(heading, el("p", lesson.title), review);
    if (lesson.emergency)
      page.append(
        el(
          "p",
          "Practice only. Arrange hands-on training with a qualified instructor. Review your workplace emergency plan and age-specific procedures."
        )
      );
    page.append(
      button("Practice again", () => show(lesson, 0)),
      button("Back to topics", () => menu(lesson))
    );
    heading.focus();
    dialog.scrollTop = 0;
  }
  if (practice) library();
  else menu();
}
