/** Work and community practice dialog: choose a group, play a scenario with people in the scene,
 * review choices and retry any step. Only what someone asks to keep is saved: a place, a list, a note, and which endings they found. */
"use strict";
/**
 * Open the work and community practice dialog.
 * @param {string} [storyId] Optional "skill-…" or bare id to open a scenario directly (from My day), or a group such as "homelife".
 * @returns {Promise<void>|void} Mounts a native dialog owned by dayWorkspace.open. Waits for a story that isn't here yet.
 */
function openSkillsPractice(storyId) {
  const data = globalThis.jobCommunity;
  const wanted = storyId && data.stories.find(s => s.id === storyId || s.id === "skill-" + storyId);
  const asked = wanted?.group || data.groups.find(g => g[0] === storyId)?.[0];
  const dialog = dayWorkspace.open("Work and community practice", { poster: posterFor(asked) });
  dialog.classList.add("lessons", "skills-practice");
  dialog.addEventListener("close", stopSpeech, { once: true });
  const body = el("div", undefined, "skills-practice-body");
  const page = el("div");
  body.append(page);
  dialog.append(body);
  let group = asked || data.groups[0][0],
    // Someone who came for one topic sees its stories first. On a phone the other topics wait in a fold.
    topicsOpen = !asked;
  /** The poster of the tile that leads to a group of stories: its own, or the one for that part of life. */
  function posterFor(group) {
    const own = {
        emergency: "emergency",
        helpers: "helpers",
        job: "job",
        money: "money",
        mychoice: "rights",
        mystaff: "staff",
        understood: "help"
      },
      parts = { people: "people", body: "health", safe: "safe", out: "out", trips: "out", home: "home", online: "phone" },
      part = data.sections.find(([, , ids]) => ids.includes(group))?.[0];
    return "stories-" + (own[group] || parts[part] || "work");
  }
  /** Story groups with hands-on activities (kits-*.js), and what the button to them says. */
  const handsOn = {
    homelife: ["home", "Try it yourself: shop, plan and sort"],
    trips: ["town", "Try it yourself: plan a trip and read the signs"],
    together: ["people", "Try it yourself: invitations, dates and feelings"],
    healthtalk: ["health", "Try it yourself: questions, papers and privacy"],
    working: ["work", "Try it yourself: jobs, forms, pay and a month of money"],
    digital: ["phone", "Try it yourself: an inbox, settings and permissions"],
    joinin: ["town", "Try it yourself: pick, plan and speak up"],
    mychoice: ["mylife", "Try it yourself: who decides, papers and plans"],
    livewith: ["support", "Try it yourself: share costs and a home"],
    mystaff: ["support", "Try it yourself: what staff may do, and a backup plan"],
    messages: ["phone", "Try it yourself: messages, warnings and settings"],
    fitwork: ["work", "Try it yourself: how I learn, and a note for the next shift"]
  };
  /** The hands-on task for a job (job-tasks.js), when there is one. */
  const handsOnTask = {
    retail: "shelf",
    office: "mail",
    packaging: "pack",
    food: "table",
    libraryjob: "books",
    laundryjob: "tags",
    gardenjob: "plants",
    hospitaljob: "tray",
    recyclejob: "recycle",
    bakeryjob: "bakerybox",
    cafejob: "cups",
    theaterjob: "tickets",
    childjob: "toys",
    deliveryjob: "van",
    computerjob: "scans"
  };
  const tracks = data.tracks || [];
  const isTrack = id => tracks.some(track => track[0] === id);

  /** A button for each story in this group, what someone likes first, and starts loading the group's stories. */
  function entries(items, key) {
    const inGroup = data.stories.filter(s => s.group === key);
    // Each story, ranked by interests when the interests are loaded.
    for (const story of globalThis.interestTags ? interestTags.rank(inGroup, interestTags.load()) : inGroup) {
      items.append(storyEntry(story, () => play(story)));
    }
    storyPacks.warm(key);
  }
  /** A story with its picture, and how many ways it can end. */
  function storyEntry(story, open) {
    const entry = button("", open, "lesson-entry"),
      words = el("span", undefined, "entry-words"),
      { ends: all, size: long } = storyPacks.brief(story),
      found = storyEndings.of(story.id).filter(id => all.includes(id)).length,
      ends = el("small", found ? found + " of " + all.length + " endings found" : all.length + " ways it can end");
    ends.id = "ends-" + story.id;
    // The name stays short. How many ways it can end is read after it.
    ends.setAttribute("aria-hidden", "true");
    entry.setAttribute("aria-describedby", ends.id);
    entry.dataset.story = story.id;
    const size = el("small", long, "story-size");
    size.id = "size-" + story.id;
    size.setAttribute("aria-hidden", "true");
    entry.setAttribute("aria-describedby", ends.id + " " + size.id);
    words.append(el("span", story.title), ends, size);
    storyPacks.sayReady(words, story.id);
    const sky = story.season ? { ...practiceSky.now(), season: story.season } : undefined;
    entry.append(sceneWithPeople(story.setting, "practice-thumbnail", story.cast, sky), words);
    return entry;
  }
  const byId = id => data.stories.find(story => story.id === id);
  /** Places, list, notes and endings that belong to the stories in this window. */
  function shelf() {
    const mine = storyShelf.load(),
      places = savedPlaces.load();
    return {
      // Whether a place still fits its story shows once the story is here.
      places: data.stories.filter(({ id }) => {
        const story = storyPacks.here(id);
        return story ? storyPlaces.open(places, story, Date.now()) : storyPlaces.kept(places, id, Date.now());
      }),
      list: mine.list.map(byId).filter(Boolean),
      notes: data.stories.filter(story => mine.notes[story.id]),
      ended: data.stories.filter(story => storyEndings.of(story.id).length)
    };
  }
  /** "My stories": go on, the next one on the list, notes and endings. It is there once something is in it. */
  function shelfButton() {
    const now = shelf(),
      parts = [
        now.places.length && now.places.length + (now.places.length === 1 ? " saved place" : " saved places"),
        now.list.length && now.list.length + " on your list",
        now.notes.length && now.notes.length + (now.notes.length === 1 ? " note" : " notes"),
        now.ended.length && now.ended.length + " played"
      ].filter(Boolean);
    if (!parts.length) return null;
    const bar = el("div", undefined, "my-stories-bar");
    bar.append(
      button("My stories", () => showShelf()),
      el("span", parts.join(", "))
    );
    return bar;
  }
  /** Endings by day, if someone wants to keep them (item 233). Off until they turn it on, and it holds no words of theirs. */
  function journal(section) {
    const data = storyJournal.load(),
      /** Saves the journal, says what changed and shows My stories again. */
      keep = (next, said) => {
        storyJournal.keep(next);
        announce(said);
        showShelf(true);
      };
    if (!data.on) {
      section(
        "My story journal",
        "Off. If you turn it on, this device keeps the day and the ending of each story.",
        button("Turn on my journal", () => keep({ ...data, on: true }, "Your journal is on."))
      );
      return;
    }
    const lines = data.days
      .map((d, at) => ({ ...d, at, story: storyPacks.here(d.id) }))
      .filter(d => d.story?.nodes[d.end])
      .reverse()
      /** One journal entry: the story, the day and how it ended. */
      .map(d => {
        const box = el("div", undefined, "my-note");
        box.append(
          el(
            "strong",
            new Date(d.day + "T12:00:00").toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" }) +
              " · " +
              d.story.title
          ),
          el("p", d.story.nodes[d.end].text),
          named("Delete this line", d.story, () => keep(storyExtras.drop(data, d.at), "That line is gone."))
        );
        return box;
      });
    // Lines whose story couldn't load are still kept, so say that they are there.
    const hidden = data.days.filter(d => byId(d.id) && !storyPacks.here(d.id)).length;
    if (hidden) {
      const box = el("div", undefined, "my-note");
      box.append(
        el(
          "p",
          (hidden === 1 ? "1 line is" : hidden + " lines are") + " saved, but can’t show right now. The story didn’t load.",
          "journal-hidden"
        ),
        button("Try again", () => showShelf(true))
      );
      lines.push(box);
    }
    section(
      "My story journal",
      lines.length ? "Only on this device." : "Your journal is on. Play a story, and its ending shows up here.",
      ...lines,
      /** Turns the journal off. What was kept stays. */
      button("Turn off my journal", () =>
        keep({ ...data, on: false }, "Your journal is off. What you kept is still here if you turn it on again.")
      ),
      ...(lines.length ? [button("Delete my whole journal", () => keep({ on: true, days: [] }, "Your journal is empty."))] : [])
    );
  }
  /** Opens the shelf. A saved place and a line in the journal need the words of their stories, so those come first. */
  function showShelf(focus) {
    const need = [...shelf().places.map(story => story.id), ...storyJournal.load().days.map(d => d.id)],
      wanted = practiceDoors.pick(),
      draw = () => page.isConnected && drawShelf(focus);
    if (need.every(id => storyPacks.here(id) || !byId(id))) return draw();
    // Without a connection, or after Stop, what is here still shows.
    const shown = () => wanted() && draw();
    return practiceLoader
      .busy(storyPacks.open(need), "Opening your stories…", () => {
        // Stop leaves the loading note and shows what is here already.
        practiceDoors.leave();
        draw();
      })
      .then(shown, shown);
  }
  /** My stories: the places I keep, my list to play in order, and my notes, each with ways to change them. */
  function drawShelf(focus) {
    stopSpeech();
    const now = shelf(),
      mine = storyShelf.load(),
      heading = el("h3", "My stories"),
      parts = [];
    heading.tabIndex = -1;
    /** A titled part of the shelf with a line about it. */
    const section = (title, about, ...rest) => {
      const box = el("section", undefined, "my-stories-part"),
        h = el("h4", title);
      h.id = "mine-" + parts.length;
      box.setAttribute("aria-labelledby", h.id);
      box.append(h, el("p", about), ...rest);
      parts.push(box);
    };
    /** One story on the shelf with its buttons beside it. */
    const row = (story, ...actions) => {
      const line = el("div", undefined, "my-story"),
        side = el("div", undefined, "day-actions");
      side.append(...actions.filter(Boolean));
      line.append(
        storyEntry(story, () => play(story)),
        side
      );
      return line;
    };
    /** Saves My stories and says what changed. */
    const change = (next, said) => {
      storyShelf.keep(next);
      announce(said);
    };
    if (now.places.length)
      section(
        "Go on where you stopped",
        "Your place is kept for " + storyPlaces.DAYS + " days.",
        /** A place I keep, with Let go of this place. */
        ...now.places.map(story =>
          row(
            story,
            /** Forgets my place in this story. */
            named("Let go of this place", story, () => {
              savedPlaces.drop(story.id);
              announce("Your place in " + story.title + " is gone.");
              showShelf(true);
            })
          )
        )
      );
    if (now.list.length)
      section(
        "My list",
        "Play them in any order. After each one you can go on to the next.",
        ...(now.list.length > 1 ? [button("Start my list", () => play(now.list[0]), "vs-primary")] : []),
        /** A story on my list, with Move up (not for the first one) and Take off. */
        ...now.list.map((story, i) =>
          row(
            story,
            i &&
              /** Moves this story one up my list. */
              named("Move up", story, () => {
                change(myStories.up(storyShelf.load(), story.id), story.title + " is number " + i + " now.");
                showShelf(true);
              }),
            /** Takes this story off my list. */
            named("Take off my list", story, () => {
              change(myStories.take(storyShelf.load(), story.id), story.title + " is off your list.");
              showShelf(true);
            })
          )
        )
      );
    if (now.notes.length)
      section(
        "My notes",
        "They stay on this device.",
        /** One of my notes on a story. */
        ...now.notes.map(story => {
          const box = el("div", undefined, "my-note");
          box.append(
            el("strong", story.title),
            el("p", mine.notes[story.id]),
            /** Deletes my note on this story. */
            named("Delete this note", story, () => {
              change(myStories.note(storyShelf.load(), story.id, ""), "Your note is gone.");
              showShelf(true);
            })
          );
          return box;
        })
      );
    if (now.ended.length) {
      const endings = now.ended.reduce((sum, story) => sum + storyEndings.of(story.id).length, 0),
        /** Asks first before forgetting the endings found. */
        clear = button("Forget the endings I found", () => {
          const sure = el("div", undefined, "day-actions"),
            /** Keeps the endings. */
            no = button("Keep them", () => {
              sure.replaceWith(clear);
              clear.focus();
            });
          sure.append(
            /** Forgets the endings, so the stories are new again. */
            button("Yes, forget them", () => {
              storyEndings.forget(now.ended.map(story => story.id));
              announce("The endings are forgotten. The stories are new again.");
              showShelf(true);
            }),
            no
          );
          clear.replaceWith(sure);
          no.focus();
        });
      section(
        "Endings I found",
        "You played " +
          now.ended.length +
          (now.ended.length === 1 ? " story" : " stories") +
          " and found " +
          endings +
          (endings === 1 ? " ending." : " endings.") +
          " There is no right number.",
        clear
      );
    }
    if (!parts.length) parts.push(el("p", "Nothing is here now. You can put a story on your list when you open it."));
    journal(section);
    page.replaceChildren(
      heading,
      ...parts,
      button("Back to scenarios", () => list())
    );
    heading.focus();
    if (!focus) dialog.scrollTop = 0;
  }
  /** Buttons with the same words on every line say which story they are for. */
  function named(label, story, fn) {
    const b = button(label, fn);
    b.setAttribute("aria-label", label + ": " + story.title);
    return b;
  }
  /** On or off the list, from inside the story. */
  function listButton(story) {
    const label = () => (myStories.has(storyShelf.load(), story.id) ? "Take off my list" : "Put on my list"),
      /** Puts this story on my list, or takes it off. A full list says so. */
      b = button(label(), () => {
        const now = storyShelf.load(),
          on = myStories.has(now, story.id);
        if (!on && myStories.isFull(now)) {
          announce("Your list is full. Take one off first.");
          return;
        }
        const kept = storyShelf.keep(on ? myStories.take(now, story.id) : myStories.add(now, story.id));
        b.textContent = label();
        announce(!kept ? "This device can’t keep a list." : on ? "It’s off your list." : "It’s on your list. Look in My stories.");
      });
    return b;
  }
  /** Job tracks: pick a kind of job, then practice its routine in My day and its stories here. */
  function showTracks(items) {
    const heading = el("h3", "Job tracks");
    heading.tabIndex = -1;
    items.replaceChildren(heading, el("p", "Pick a kind of job. Each track has a work routine and three stories."));
    // A button for each job track, with its place and people.
    for (const [id, title, , , setting, cast] of tracks) {
      const entry = button(
        title,
        /** Shows the stories of this track. */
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
  /** One job track: its goal, its routine on My day and its stories in order. */
  function showTrack(items, id) {
    const [, title, goal, routine] = tracks.find(track => track[0] === id);
    const activity = globalThis.dayKit.find(routine);
    const heading = el("h3", title);
    heading.tabIndex = -1;
    const routineBox = el("div", undefined, "track-routine");
    routineBox.append(
      el("p", "Work routine: " + activity.label + " (" + activity.steps.length + " steps)"),
      /** Closes this, adds the routine to My day, and shows its steps. */
      button("Add to My day and see the steps", () => {
        dialog.close();
        dayWorkspace.addToDay(routine, true);
      })
    );
    if (handsOnTask[id]) routineBox.append(button("Try a task with my hands", () => openJobTasks(handsOnTask[id])));
    items.replaceChildren(heading, el("p", goal), routineBox);
    entries(items, id);
    items.append(
      button(
        "All job tracks",
        /** Back to all job tracks. */
        () => {
          group = "tracks";
          showTracks(items);
          items.querySelector("h3").focus();
        },
        "track-back"
      )
    );
  }
  /** Fills the list for one group of stories, a track, or the list of tracks. */
  function fill(items, key) {
    if (key === "tracks") return showTracks(items);
    if (isTrack(key)) return showTrack(items, key);
    const [, title, goal, note] = data.groups.find(([id]) => id === key);
    const heading = el("h3", title);
    heading.tabIndex = -1;
    items.replaceChildren(heading, el("p", goal), ...(note ? [el("p", note, "place-note")] : []));
    entries(items, key);
    if (handsOn[key]) items.append(button(handsOn[key][1], () => openKits(handsOn[key][0]), "track-back"));
    if (key === "loss") items.append(button("Make a memory page", () => openMemoryPage(), "track-back"));
  }

  let shown = false;
  /** The stories page: the groups (job tracks, parts of life, practice groups, other topics) and the stories in the chosen one. */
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
    /** Choosing a part of life shows its practice groups, and the first group if the one shown isn't in it. */
    const outer = pageChoices("Part of life", data.sections, sectionOf(group)[0], key => {
      const [, , ids] = data.sections.find(s => s[0] === key);
      if (!ids.includes(shownAs(group))) group = ids[0];
      let built = false;
      const bar = pageChoices(
        "Practice group",
        ids.map(id => [id, names.get(id)]),
        shownAs(group),
        /** Shows the stories of this group. */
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
    if (matchMedia("(min-width:56rem)").matches) scene.append(outer, inner);
    else {
      const topics = el("details", undefined, "setting-fold story-topics");
      topics.append(el("summary", "Other topics"), outer, inner);
      topics.open = topicsOpen;
      /** Remembers whether the topics are open. */
      topics.addEventListener("toggle", () => {
        topicsOpen = topics.open;
      });
      scene.append(topics);
    }
    words.append(items);
    const mine = shelfButton();
    if (mine) page.prepend(mine);
    ready = true;
    // The first time, stay on the dialog title so the practice groups are in view.
    const top = !shown && dialog.querySelector("h2");
    shown = true;
    ((previous && items.querySelector('[data-story="' + previous.id + '"]')) || top || items.querySelector("h3")).focus();
  }

  /** Plays a story once its words are here. If they can't come, the list is there to go on from. */
  function play({ id }) {
    return storyPacks.start(
      id,
      story => page.isConnected && begin(story),
      () => page.isConnected && (page.childElementCount || list())
    );
  }
  /** Plays a story with authored voices and photos. At the end it offers the next story on my list. */
  function begin(story) {
    storyPlayer(page, story, {
      authored: true,
      photo: true,
      back: { label: "Back to scenarios", fn: () => list(story) },
      onStart: nav => nav.prepend(listButton(story)),
      onEnd: (state, nav, where) => {
        // Someone who made a list can go straight on to the next one.
        const next = byId(myStories.after(storyShelf.load(), story.id));
        if (next) nav.prepend(button("Next on my list: " + next.title, () => play(next), "vs-primary"));
        if (myStories.has(storyShelf.load(), story.id)) nav.append(listButton(story));
        globalThis.practiceEvents?.emit("story-ended", { id: story.id, group: story.group });
        // Volunteering counts as experience: offer to put it on the resume.
        const role = globalThis.resumeKit?.volunteerRoles?.[story.id];
        if (role)
          where.append(
            button(
              "Add this volunteering to my resume",
              /** Puts this volunteering on the resume. */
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

  if (wanted) return play(wanted);
  list();
}
