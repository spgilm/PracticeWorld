/** Work and community practice dialog: choose a group, play a scenario with people in the scene,
 * review choices and retry any step. Nothing is saved; closing the dialog discards progress. */
"use strict";
/**
 * Open the work and community practice dialog.
 * @param {string} [storyId] Optional "skill-…" or bare id to open a scenario directly (from My day).
 * @returns {void} Mounts a native dialog owned by dayWorkspace.open.
 */
function openSkillsPractice(storyId) {
  const data = globalThis.jobCommunity;
  const dialog = dayWorkspace.open("Work and community practice");
  dialog.classList.add("lessons", "skills-practice");
  dialog.addEventListener("close", stopSpeech, { once: true });
  const body = el("div", undefined, "skills-practice-body");
  const page = el("div");
  const support = el("div", undefined, "lesson-support");
  support.append(
    button("Use the talk board", () => openTalkBoard()),
    button("Quiet space", openQuietSpace)
  );
  body.append(page, support);
  dialog.append(body);
  const wanted = storyId && data.stories.find(s => s.id === storyId || s.id === "skill-" + storyId);
  let group = wanted?.group || data.groups[0][0];
  const tracks = data.tracks || [];
  const isTrack = id => tracks.some(track => track[0] === id);

  function entries(items, key) {
    const inGroup = data.stories.filter(s => s.group === key);
    for (const story of globalThis.interestTags ? interestTags.rank(inGroup, interestTags.load()) : inGroup) {
      const entry = button(story.title, () => play(story), "lesson-entry");
      entry.dataset.story = story.id;
      entry.prepend(sceneWithPeople(story.setting, "practice-thumbnail", story.cast));
      items.append(entry);
    }
  }
  /** Job tracks: pick a kind of job, then practice its routine in My day and its stories here. */
  function showTracks(items) {
    const heading = el("h3", "Job tracks");
    heading.tabIndex = -1;
    items.replaceChildren(heading, el("p", "Pick a kind of job. Each track has a work routine and three stories."));
    for (const [id, title, , , setting, cast] of tracks) {
      const entry = button(
        title,
        () => {
          group = id;
          showTrack(items, id);
          items.querySelector("h3").focus();
        },
        "lesson-entry track-entry"
      );
      entry.dataset.track = id;
      entry.prepend(sceneWithPeople(setting, "practice-thumbnail", cast));
      items.append(entry);
    }
  }
  function showTrack(items, id) {
    const [, title, goal, routine] = tracks.find(track => track[0] === id);
    const activity = globalThis.dayKit.find(routine);
    const heading = el("h3", title);
    heading.tabIndex = -1;
    const routineBox = el("div", undefined, "track-routine");
    routineBox.append(
      el("p", "Work routine: " + activity.label + " (" + activity.steps.length + " steps)"),
      button("Add to My day and see the steps", () => {
        dialog.close();
        dayWorkspace.addToDay(routine, true);
      })
    );
    items.replaceChildren(heading, el("p", goal), routineBox);
    entries(items, id);
    items.append(
      button(
        "All job tracks",
        () => {
          group = "tracks";
          showTracks(items);
          items.querySelector("h3").focus();
        },
        "track-back"
      )
    );
  }
  function fill(items, key) {
    if (key === "tracks") return showTracks(items);
    if (isTrack(key)) return showTrack(items, key);
    const [, title, goal, note] = data.groups.find(([id]) => id === key);
    const heading = el("h3", title);
    heading.tabIndex = -1;
    items.replaceChildren(heading, el("p", goal), ...(note ? [el("p", note, "place-note")] : []));
    entries(items, key);
    if (key === "loss") items.append(button("Make a memory page", () => openMemoryPage(), "track-back"));
  }

  let shown = false;
  function list(previous) {
    stopSpeech();
    const items = el("div", undefined, "story-list"),
      wantedGroup = group;
    let ready = false;
    // On a phone the choices fill the screen. After one is picked, bring what it changed into view.
    const reveal = part => {
      const box = dialog.getBoundingClientRect();
      if (ready && items.getBoundingClientRect().top > box.top + box.height * 0.6) part.scrollIntoView({ block: "start" });
    };
    const names = new Map([...data.groups.map(([id, title]) => [id, title]), ["tracks", "Job tracks"]]),
      shownAs = id => (isTrack(id) ? "tracks" : id);
    const sectionOf = id => data.sections.find(([, , ids]) => ids.includes(shownAs(id))) || data.sections[0];
    // Two short rows of choices: a part of life, then what to practice.
    const inner = el("div");
    const outer = pageChoices("Part of life", data.sections, sectionOf(group)[0], key => {
      const [, , ids] = data.sections.find(s => s[0] === key);
      if (!ids.includes(shownAs(group))) group = ids[0];
      let built = false;
      const bar = pageChoices(
        "Practice group",
        ids.map(id => [id, names.get(id)]),
        shownAs(group),
        id => {
          group = id;
          fill(items, id);
          if (built) reveal(items);
        }
      );
      built = true;
      bar.classList.add("skills-groups");
      bar.hidden = ids.length < 2;
      inner.replaceChildren(bar);
      reveal(bar.hidden ? items : inner);
    });
    outer.classList.add("skills-sections");
    if (isTrack(wantedGroup)) {
      group = wantedGroup;
      fill(items, wantedGroup);
    }
    const { scene, words } = storySpread(page);
    scene.parentElement.classList.add("is-library");
    scene.append(outer, inner);
    words.append(items);
    ready = true;
    // The first time, stay on the dialog title so the practice groups are in view.
    const top = !shown && dialog.querySelector("h2");
    shown = true;
    ((previous && items.querySelector('[data-story="' + previous.id + '"]')) || top || items.querySelector("h3")).focus();
  }

  function play(story) {
    storyPlayer(page, story, {
      authored: true,
      photo: true,
      back: { label: "Back to scenarios", fn: () => list(story) },
      onEnd: (state, nav, where) => {
        globalThis.practiceEvents?.emit("story-ended", { id: story.id, group: story.group });
        // Volunteering counts as experience: offer to put it on the resume.
        const role = globalThis.resumeKit?.volunteerRoles?.[story.id];
        if (role)
          where.append(
            button(
              "Add this volunteering to my resume",
              () => {
                resumeKit.save(resumeKit.addVolunteer(resumeKit.load(), ...role));
                announce("Added to your resume: " + role[1] + " at " + role[0] + ".");
              },
              "vs-primary resume-add"
            )
          );
      }
    });
  }

  if (wanted) play(wanted);
  else list();
}
