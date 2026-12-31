/**
 * ui-story-player.js — Plays one story inside a window: work and community stories, chapters, town events and places.
 * It draws the scene and the choices, keeps the way back, and at the end shows the path and other ways to try.
 */
const storyHelp = practiceSettings.choice(
  storyLevels.KEY,
  "own",
  storyLevels.levels.map(l => l[0])
);
/**
 * Stories with a follow-up written just for them (the pilots in scenario-depth.js). The other follow-ups share their middle
 * steps, and these stories now go on by themselves, so they don't offer one.
 */
const ownFollowups = new Set(
  ["find", "application", "interview", "customer", "bank", "checkout", "bus-late", "ask-out", "new-friend", "library-card"].map(
    id => "skill-" + id
  )
);
/** Endings found on this device, by story. Kept small: the newest 200 stories. */
const storyEndings = {
  KEY: "practiceworld.story-endings.v1",
  /** Which endings were seen, by story. */
  load() {
    try {
      const v = JSON.parse(localStorage.getItem(this.KEY) || "{}");
      return v && typeof v === "object" && !Array.isArray(v) ? v : {};
    } catch {
      return {};
    }
  },
  /** The endings seen in one story, as a list of their ids. */
  of(id) {
    const v = this.load()[id];
    return Array.isArray(v) ? v.filter(x => typeof x === "string") : [];
  },
  /** Remembers an ending. The story played last goes to the end of the list. */
  add(id, end) {
    const all = this.load(),
      now = [...new Set([...this.of(id), end])];
    delete all[id];
    all[id] = now;
    try {
      localStorage.setItem(this.KEY, JSON.stringify(Object.fromEntries(Object.entries(all).slice(-200))));
    } catch {}
    return now;
  },
  /** Forget which endings were found in these stories. */
  forget(ids) {
    try {
      localStorage.setItem(this.KEY, JSON.stringify(Object.fromEntries(Object.entries(this.load()).filter(([id]) => !ids.includes(id)))));
    } catch {}
  }
};
/** Places saved in stories, on this device only (story-places.js). */
const savedPlaces = {
  /** Every saved place, by story. */
  load() {
    try {
      return JSON.parse(localStorage.getItem(storyPlaces.KEY) || "{}") || {};
    } catch {
      return {};
    }
  },
  /** Keeps the places in unfinished stories. */
  keep(all) {
    try {
      localStorage.setItem(storyPlaces.KEY, JSON.stringify(all));
      return true;
    } catch {
      return false;
    }
  },
  /** Forgets the place in one story. */
  drop(id) {
    const all = this.load();
    if (Object.hasOwn(all, id)) this.keep(storyPlaces.drop(all, id));
  }
};
/** The list and the notes someone keeps for themselves, on this device only (my-stories.js). */
const storyShelf = {
  /** My list and notes, made safe. */
  load() {
    try {
      return myStories.clean(JSON.parse(localStorage.getItem(myStories.KEY) || "{}"));
    } catch {
      return myStories.clean({});
    }
  },
  /** Keeps the person's own list of stories. */
  keep(data) {
    try {
      localStorage.setItem(myStories.KEY, JSON.stringify(data));
      return true;
    } catch {
      return false;
    }
  }
};
/** A journal of endings, only when someone turned it on (story-extras.js). */
const storyJournal = {
  /** The journal, made safe. */
  load() {
    try {
      return storyExtras.clean(JSON.parse(localStorage.getItem(storyExtras.KEY) || "{}"));
    } catch {
      return storyExtras.clean({});
    }
  },
  /** Keeps the journal on this device. */
  keep(data) {
    try {
      localStorage.setItem(storyExtras.KEY, JSON.stringify(data));
      return true;
    } catch {
      return false;
    }
  },
  /** Writes an ending in the journal, if the journal is on. */
  write(id, end) {
    const now = this.load();
    if (now.on) this.keep(storyExtras.write(now, id, end, activityLog.dayKey(new Date())));
  }
};
/** Story places that have a door on Main Street: [door, its name in a sentence]. */
const townDoors = Object.freeze({
  cafe: ["cafe", "café"],
  library: ["library", "library"],
  store: ["store", "grocery store"],
  thrift: ["thrift", "thrift store"],
  pharmacy: ["pharmacy", "pharmacy"],
  postoffice: ["postoffice", "post office"],
  restaurant: ["restaurant", "restaurant"],
  bank: ["bankbranch", "bank"],
  salon: ["salon", "hair salon"],
  gym: ["gym", "gym"],
  theater: ["theater", "movie theater"],
  urgentcare: ["urgentcare", "urgent care"],
  station: ["station", "train station"],
  centerhall: ["communitycenter", "community center"],
  idoffice: ["idoffice", "ID office"]
});
/**
 * @param {HTMLElement} page Where to draw. Its contents are replaced at each step.
 * @param {object} story A story for engine.js with `title`, `setting`, `cast` and an optional `card`.
 * @param {{facts?:string[],recall?:Function,onStart?:Function,onEnd?:Function,back?:{label:string,fn:Function},voice?:boolean,photo?:boolean,authored?:boolean}} [opts]
 */
function storyPlayer(page, story, opts = {}) {
  const E = practiceEngine,
    turn = storyEndings.of(story.id).length,
    // Which way each choice went in this sitting, so the same choice can go another way the next time.
    went = new Map(),
    // Each way that was finished in this sitting, to look at two of them side by side.
    finished = [];
  /** The start, with what an earlier chapter left behind. */
  const begin = () => E.begin(story, opts.facts);
  /** Where we are now, who is there, and the hour and season its words speak of. */
  function placeOf(path) {
    const walked = path.map(step => step.node),
      { setting, cast, season } = acting.where(story, walked);
    return { setting, cast, sky: { phase: acting.hour(story, walked), season: season || practiceSky.now().season } };
  }
  /** Faces and hands follow the words. A mood written in the story wins over what the words suggest. */
  function people(state, shown, cast) {
    const seen = acting.read([state.history.at(-1)?.feedback, shown].filter(Boolean).join(" "), cast);
    /** Each person, with the feeling and doing from the story or its words. */
    return cast.map(name => {
      const feeling = state.mood?.[name] || seen[name]?.feeling,
        doing = seen[name]?.doing;
      return feeling || doing ? { name, ...(feeling ? { feeling } : {}), ...(doing ? { doing } : {}) } : name;
    });
  }
  /** Plays the current step of a story: the picture, what is said, the choices and the help level. */
  function play(path, { surprised, another } = {}) {
    stopSpeech();
    const state = path.at(-1),
      view = E.look(story, state),
      last = state.history.at(-1),
      level = storyHelp.get();
    const heading = el("h3", story.title + (view.end ? " · Outcome" : " · Choice " + path.length));
    heading.tabIndex = -1;
    // The picture and what to remember on one side, the words and choices on the other.
    const { scene, words } = storySpread(page, heading);
    const now = placeOf(path);
    scene.append(sceneWithPeople(now.setting, "role-scene", people(state, view.text, now.cast), now.sky));
    if (opts.photo && path.length === 1) {
      const photo = photoPack.figure(story.setting);
      if (photo) scene.append(photo);
    }
    if (story.card) scene.append(el("p", story.card, "practice-card"));
    const remembered = opts.recall?.(story.nodes[state.node], path);
    if (remembered) words.append(el("p", remembered, "chapter-recall"));
    if (another) words.append(el("p", "Same choice, another day. This time it goes differently.", "story-another"));
    if (last) words.append(el("p", last.feedback, "lesson-feedback"));
    // Like real life: one surprise, after the first choice.
    if (level === "real" && path.length === 2 && !view.end && !surprised) {
      interrupt(path, heading, words);
      return;
    }
    if (surprised) words.append(el("p", surprised, "lesson-feedback"));
    const shown = readingLevel.nodeText(view, readingLevel.current()),
      time = story.nodes[state.node].time;
    if (time) words.append(el("p", time, "story-time"));
    const said = el("p", undefined, view.end ? "lesson-outcome" : "lesson-prompt"),
      lines = readingLevel.lines(shown, readingLevel.current());
    if (lines.length > 1) lines.forEach((line, i) => said.append(...(i ? [" "] : []), el("span", line, "one-line")));
    else said.textContent = shown;
    words.append(
      said,
      audioRow(
        [remembered, last?.feedback, surprised, time && time + ".", shown],
        last && !surprised && !remembered ? [last.feedback, shown] : [shown],
        shown
      )
    );
    const pick = index => take(path, index);
    if (!view.end) words.append(choicesFor(view, state, level, pick), ...takesBox(state.node), sayItMyWay(view, pick));
    const nav = el("div", undefined, "day-actions");
    if (path.length > 1) nav.append(button("Go back one step", () => play(path.slice(0, -1))));
    if (path.length > 1 && !view.end && opts.authored === true) nav.append(saveButton(path));
    if (path.length === 1 && !view.end && opts.authored === true) {
      const middle = storyExtras.later(story, E, opts.facts);
      if (middle) nav.append(button("Start later in this story", () => startLater(middle)));
    }
    if (view.end) {
      savedPlaces.drop(story.id);
      if (!finished.includes(path)) finished.push(path);
      if (opts.authored === true) storyJournal.write(story.id, state.node);
      // On a laptop the map goes under the picture and the buttons under the words. On a phone they follow the words.
      words.parentElement.classList.add("is-end");
      words.after(pathBox(path, storyEndings.add(story.id, state.node)));
      nav.append(button("Try it again", () => play([begin()])));
      if (opts.authored === true && ownFollowups.has(story.id)) nav.append(scenarioFollowupButton(story.id, view.text, false, now));
      // The place itself, on Main Street (item 240).
      const door = opts.authored === true && townDoors[now.setting];
      if (door) nav.append(button("Go to the " + door[1] + " on Main Street", () => openStreet(door[0])));
      // The same thing in real life, as picture steps for My day.
      const routine = dayKit.library.find(a => a.practice === story.id.replace("skill-", "skill:"));
      if (routine)
        nav.append(
          /** Adds the routine this story goes with to My day. */
          button("Add “" + routine.label + "” to My day", () => {
            dayWorkspace.addToDay(routine.id);
            announce(routine.label + " is on your day.");
          })
        );
    }
    if (opts.back) nav.append(button(opts.back.label, opts.back.fn));
    if (view.end) words.parentElement.append(nav);
    else words.append(nav, ...(path.length > 2 ? [choicesSoFar(path, "My choices so far")] : []), helpBox(path));
    if (path.length === 1 && !view.end) opts.onStart?.(nav);
    if (view.end) opts.onEnd?.(state, nav, words);
    heading.focus();
  }
  /** What each choice takes, for the steps where we wrote it down. It is there to open, and no choice is marked as better (item 218). */
  function takesBox(node) {
    const rows = opts.authored === true ? storyExtras.takes(story, node) : [];
    if (!rows.length) return [];
    const box = el("details", undefined, "story-takes"),
      list = el("ul");
    // Each kind of help, and what it takes.
    for (const r of rows) {
      const li = el("li");
      li.append(el("strong", r.label + ": "), document.createTextNode(r.takes));
      list.append(li);
    }
    box.append(el("summary", "What does each one take?"), list);
    return [box];
  }
  /** A shorter practice: what happened first, in words, and then the last big choice (item 237). */
  function startLater(path) {
    stopSpeech();
    const now = placeOf(path),
      heading = el("h3", story.title + " · What happened first"),
      list = el("ol", undefined, "story-before"),
      nav = el("div", undefined, "day-actions"),
      { scene, words } = storySpread(page, heading);
    heading.tabIndex = -1;
    scene.append(sceneWithPeople(now.setting, "role-scene", now.cast, now.sky));
    /** Each step taken: what happened, what was chosen, and what it led to. */
    path.at(-1).history.forEach((h, i) => {
      const li = el("li");
      li.append(el("p", E.look(story, path[i]).text), el("p", "You chose: " + h.label), el("p", h.feedback));
      list.append(li);
    });
    nav.append(
      button("Start here", () => play(path), "vs-primary"),
      button("Start at the beginning", () => play([begin()]))
    );
    if (opts.back) nav.append(button(opts.back.label, opts.back.fn));
    words.append(el("p", "This is one way it could have started. You can go back and change it."), list, nav);
    heading.focus();
  }
  /** Close the story now and go on from here another day. Only the choices are kept. */
  function saveButton(path) {
    /** Saves where the story is now, for a few days. */
    const save = button("Save my place", () => {
      const kept = savedPlaces.keep(storyPlaces.save(savedPlaces.load(), story, path, Date.now()));
      save.textContent = kept ? "Place saved" : "This device can’t save it";
      announce(kept ? "Place saved. You can close this story and go on later." : "This device can’t save your place.");
    });
    return save;
  }
  /** Opened again after a saved place: see where it was, then go on or start over. */
  function welcomeBack(path) {
    stopSpeech();
    const state = path.at(-1),
      now = placeOf(path),
      heading = el("h3", story.title + " · Your saved place"),
      nav = el("div", undefined, "day-actions"),
      { scene, words } = storySpread(page, heading);
    heading.tabIndex = -1;
    scene.append(sceneWithPeople(now.setting, "role-scene", now.cast, now.sky));
    nav.append(
      button("Go on from here", () => play(path), "vs-primary"),
      /** Forgets the saved place and starts the story from the beginning. */
      button("Start over", () => {
        savedPlaces.drop(story.id);
        play([begin()]);
      })
    );
    if (opts.back) nav.append(button(opts.back.label, opts.back.fn));
    words.append(
      el("p", "You made " + (path.length - 1) + (path.length === 2 ? " choice." : " choices.") + " This is where you stopped:"),
      el("p", E.look(story, state).text, "lesson-prompt"),
      nav
    );
    heading.focus();
  }
  /** Pick a choice. Other people don’t always answer the same way, so the same choice can go another way later. */
  function take(path, index) {
    const state = path.at(-1),
      key = state.node + "|" + index,
      before = went.get(key) || [],
      ways = E.responses(story.nodes[state.node].choices[index]).length,
      way =
        storyHelp.get() === "real" && !before.length
          ? storyLevels.seedOf(story.id + key + turn) % ways
          : E.wayFor(story, state, index, storyEndings.of(story.id), before);
    went.set(key, [...before, way]);
    play([...path, E.select(story, state, index, way)], { another: before.length > 0 && before.at(-1) !== way });
  }
  let awayTold = false;
  /** Read aloud (with words highlighted) and a recorded line when there is one. */
  function audioRow(words, recorded, shown) {
    const row = el("div", undefined, "day-actions"),
      prompt = () => page.querySelector(".lesson-prompt,.lesson-outcome");
    /** Reads the words aloud, lighting each word as it is said. */
    const read = button("Read aloud", () =>
      /** A ready-made story uses its recorded voice when there is one. A story someone made is read by the device's voice only. */
      readWithHighlight(prompt(), shown, async from => {
        // From the middle, only what is left of these words. From the start, what came before them, too.
        const text = from ? prompt().textContent.slice(from) : words.filter(Boolean).join(" ");
        // Only curated stories may use the recorded or system voice routes. Custom stories stay private.
        if (opts.authored !== true) return practiceAudio.readText(text);
        const got = await storyVoice.read(story.id, from ? [shown] : recorded, from);
        if (got === "cut" && prompt()?.isConnected)
          // The recording broke off. The words are still here, and the person says what comes next (853).
          readingNote(prompt(), "The recording stopped partway. The words are still here.", [
            ["Play it again", () => read.click()],
            ["Use my device’s voice", () => readWithHighlight(prompt(), shown, () => practiceAudio.readAuthored(text))]
          ]);
        else if (!got || got === "away") {
          practiceAudio.readAuthored(text);
          // Said once. The story goes on in words, with the device's voice when it has one.
          if (got && !awayTold && prompt()?.isConnected) {
            awayTold = true;
            readingNote(prompt(), "The recording isn’t here right now. The words are, and your device’s voice can read them.", []);
          }
        }
      })
    );
    read.dataset.explicitAudio = "true";
    if (opts.authored === true) read.dataset.authoredAudio = "true";
    row.append(read, button("Stop reading", stopSpeech));
    return row;
  }
  /** The choices for this step. With full help Gus points out a good one; otherwise their order is mixed. */
  function choicesFor(view, state, level, pick) {
    const list = level === "help" ? view.choices : storyLevels.mix(view.choices, story.id + state.node + turn);
    const box = readingLevel.choiceButtons({ choices: list }, at => pick(list[at].index));
    if (level === "help") {
      const first = box.querySelector(".lesson-answer"),
        tip = el("span", "Gus says: this is a good one to try.", "gus-pick");
      tip.id = "gus-pick";
      first.classList.add("is-suggested");
      first.setAttribute("aria-describedby", tip.id);
      first.after(tip);
    }
    return box;
  }
  /** Something unexpected happens in the story. Each choice says how it went, then the story goes on. */
  function interrupt(path, heading, words) {
    const s = storyLevels.surprise(story, turn),
      box = el("div", undefined, "lesson-choices");
    words.append(el("p", s.text, "lesson-prompt story-surprise"), audioRow([s.text], [s.text], s.text));
    // A button for each way to handle the surprise.
    for (const c of s.choices) box.append(button(c.label, () => play(path, { surprised: c.feedback }), "lesson-answer"));
    words.append(box);
    heading.textContent = story.title + " · Something happens";
    heading.focus();
  }
  /** Each choice with what followed, and a way back to it. During a story the list is only made when someone opens it. */
  function choicesSoFar(path, title, now = false) {
    const more = el("details", undefined, "story-steps"),
      steps = el("ol");
    more.append(el("summary", title), steps);
    /** The choices so far, with what was said and what came of each. */
    const fill = () =>
      path.at(-1).history.forEach((item, i) => {
        const line = el("li");
        line.append(
          el("p", E.look(story, path[i]).text, "path-line"),
          el("strong", item.label),
          el("p", item.feedback, "path-line"),
          button("Go back to choice " + (i + 1), () => play(path.slice(0, i + 1)))
        );
        steps.append(line);
      });
    if (now) fill();
    else more.addEventListener("toggle", fill, { once: true });
    return more;
  }
  /** Two ways through the story, one beside the other. The ending stays as it was, so the way back is quick. */
  function sideBySide(first, second, opener) {
    stopSpeech();
    const kept = [...page.childNodes],
      found = myStories.compare(first, second),
      heading = el("h3", story.title + " · Two ways"),
      both = el("div", undefined, "two-ways"),
      /** One way through the story, as a list. */
      steps = list => {
        const ol = el("ol");
        // Each step of this way.
        for (const item of list) {
          const line = el("li");
          line.append(el("strong", item.label), el("p", item.feedback, "path-line"));
          ol.append(line);
        }
        return ol;
      };
    heading.tabIndex = -1;
    // Side by side: the way before, and the way just taken.
    for (const [title, path, list] of [
      ["The way before", first, found.one],
      ["The way you just went", second, found.two]
    ]) {
      const way = el("section"),
        h = el("h4", title);
      h.id = "way-" + both.childElementCount;
      way.setAttribute("aria-labelledby", h.id);
      way.append(h, steps(list), el("p", E.look(story, path.at(-1)).text, "way-end"));
      both.append(way);
    }
    const start = el("div", undefined, "ways-start");
    if (found.same.length) start.append(el("p", "Both ways start like this:"), steps(found.same));
    start.append(
      el(
        "p",
        found.sameChoice
          ? "Then you chose the same thing both times, and it went differently. That happens. It isn’t up to you alone."
          : "Then you chose something else.",
        "ways-note"
      )
    );
    page.replaceChildren(
      heading,
      start,
      both,
      button(
        "Back to the ending",
        /** Back to the ending, with the focus where it was. */
        () => {
          page.replaceChildren(...kept);
          opener.focus();
        },
        "vs-primary"
      )
    );
    heading.focus();
  }
  /** Something to remember, in their own words. It stays on this device, and nobody checks it. */
  function noteBox() {
    const box = el("details", undefined, "story-note"),
      label = el("label", "What do you want to remember?", "vs-field"),
      field = el("textarea"),
      status = el("p", undefined, "vs-note"),
      row = el("div", undefined, "day-actions"),
      /** Saves my note on this story, or deletes it when empty, and says so. */
      put = (text, said) => {
        const kept = storyShelf.keep(myStories.note(storyShelf.load(), story.id, text));
        status.textContent = kept ? said : "This device can’t save your note.";
      };
    field.rows = 3;
    field.maxLength = myStories.LONG;
    field.value = storyShelf.load().notes[story.id] || "";
    label.append(field);
    status.setAttribute("role", "status");
    row.append(
      /** Saves the note, if something is typed. */
      button("Save my note", () => {
        if (field.value.trim()) put(field.value, "Saved on this device. You can find it in My stories.");
        else status.textContent = "Type something first.";
      }),
      /** Deletes the note. */
      button("Delete my note", () => {
        field.value = "";
        put("", "Your note is gone.");
        field.focus();
      })
    );
    box.append(el("summary", "A note for myself"), el("p", "Only you see this. You don’t have to write anything."), label, row, status);
    return box;
  }
  /** What was chosen, step by step, and another way to try. */
  function pathBox(path, seen) {
    const box = el("section", undefined, "story-path"),
      all = E.endings(story, begin()),
      found = seen.filter(x => all.includes(x)).length,
      other = E.otherWay(story, path, seen),
      h = el("h4", "The way you went");
    h.id = "story-path-title";
    box.setAttribute("aria-labelledby", h.id);
    box.append(h);
    if (all.length > 1)
      box.append(
        el(
          "p",
          found === all.length
            ? "You have found all " + all.length + " ways this can end."
            : "This story can end in " + all.length + " ways. You have found " + found + "."
        )
      );
    // Some choices in a later chapter are only there because of an earlier one.
    if (Object.values(story.nodes).filter(node => node.end).length > all.length)
      box.append(el("p", "It can end in other ways, too, if you choose something else in an earlier chapter."));
    const row = el("div", undefined, "day-actions"),
      day = anotherDay(path);
    if (other >= 0) row.append(button("Try a different way", () => play(path.slice(0, other + 1)), "vs-primary"));
    if (day) row.append(button("Same choice, another day", day));
    const before = [...finished].reverse().find(old => old !== path && myStories.compare(old, path));
    if (before) {
      const two = button("See two ways side by side", () => sideBySide(before, path, two));
      row.append(two);
    }
    if (row.childElementCount) box.append(row);
    // Who helped, in the person's own story. Doing it alone and getting help are both fine (items 223 and 228).
    const help = storyExtras.helped(path.at(-1).history.map(h => h.label));
    if (opts.authored === true && help.length) {
      const list = el("ul", undefined, "story-helped");
      // Each kind of help used this time.
      for (const h of help) list.append(el("li", h.name));
      box.append(el("p", "This time:"), list);
    }
    box.append(choicesSoFar(path, "See my choices", true));
    // How it ended and what to do next come first. The map is there for anyone who wants it (item 308).
    if (all.length > 1) {
      const map = el("details", undefined, "story-map-box");
      map.append(el("summary", "See the map of this story"), mapOf(path, seen, found, all.length));
      box.append(map);
    }
    if (found > 1) {
      const list = el("ul"),
        kept = el("details");
      // Each ending found, in the order they come in the story.
      for (const id of all.filter(x => seen.includes(x))) list.append(el("li", story.nodes[id].text));
      kept.append(el("summary", "Endings I found"), list);
      box.append(kept);
    }
    if (opts.authored === true) box.append(noteBox());
    return box;
  }
  /** The latest choice that could have gone another way, ready to go that way. */
  function anotherDay(path) {
    // From the last choice back to the first: the first one that has another way to go.
    for (let i = path.length - 2; i >= 0; i--) {
      const taken = path[i + 1].history.at(-1),
        index = story.nodes[path[i].node].choices.findIndex(c => c.label === taken.label);
      if (index < 0 || E.responses(story.nodes[path[i].node].choices[index]).length < 2) continue;
      const back = path.slice(0, i + 1),
        key = path[i].node + "|" + index;
      return () => {
        // What just happened counts as the last time, even if the page was left and opened again.
        went.set(key, [...(went.get(key) || []), taken.way || 0]);
        take(back, index);
      };
    }
    return null;
  }
  /** The branches as a picture. The same facts are in words beside it, so it is one image to a screen reader. */
  function mapOf(path, seen, found, total) {
    const NS = "http://www.w3.org/2000/svg",
      map = storyMap.layout(story, path, seen),
      step = 44,
      across = 54,
      svg = document.createElementNS(NS, "svg"),
      at = Object.fromEntries(map.dots.map(d => [d.id, [d.x * across + across / 2, d.row * step + step / 2]]));
    /** One shape or word on the map. */
    const add = (name, attrs, text) => {
      const node = document.createElementNS(NS, name);
      // Each attribute of the shape.
      for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
      if (text) node.textContent = text;
      svg.append(node);
    };
    svg.setAttribute("viewBox", "0 0 " + map.width * across + " " + map.rows * step);
    svg.style.setProperty("--map-width", map.width * across + "px");
    svg.setAttribute("class", "story-map");
    svg.setAttribute("role", "img");
    svg.setAttribute(
      "aria-label",
      "Map of this story. You made " + (path.length - 1) + " choices and found " + found + " of " + total + " endings."
    );
    // Each line between steps, the ones taken last so they are drawn on top.
    for (const line of [...map.lines].sort((a, b) => a.taken - b.taken)) {
      const [x1, y1] = at[line.from],
        [x2, y2] = at[line.to],
        mid = (y1 + y2) / 2;
      add("path", { d: `M${x1} ${y1}C${x1} ${mid} ${x2} ${mid} ${x2} ${y2}`, class: line.taken ? "map-line is-taken" : "map-line" });
    }
    // Each step: a dot, or a square for an ending.
    for (const dot of map.dots) {
      const [x, y] = at[dot.id];
      if (!dot.end) add("circle", { cx: x, cy: y, r: 7, class: "map-dot is-" + dot.state });
      else {
        add("rect", { x: x - 14, y: y - 14, width: 28, height: 28, rx: 9, class: "map-end is-" + dot.state });
        add(
          "text",
          { x, y: y + 6, "text-anchor": "middle", class: "map-mark is-" + dot.state },
          { here: "★", found: "✓", open: "?" }[dot.state] || "✓"
        );
      }
    }
    return svg;
  }
  /** How much help: choosing a level redraws this step with it. */
  function helpBox(path) {
    const box = el("details", undefined, "story-help"),
      now = storyLevels.levels.find(l => l[0] === storyHelp.get());
    box.append(el("summary", "How much help · " + now[1]));
    const row = el("div", undefined, "story-levels");
    row.setAttribute("role", "group");
    row.setAttribute("aria-label", "How much help");
    // A button for each level of help.
    for (const [id, name, about] of storyLevels.levels) {
      const b = button(
        "",
        /** Uses this much help from now on, and keeps the menu open on it. */
        () => {
          storyHelp.set(id);
          play(path);
          const again = page.querySelector(".story-help");
          again.open = true;
          again.querySelector('[data-level="' + id + '"]').focus();
          announce(name + ". " + about);
        },
        "story-level"
      );
      b.dataset.level = id;
      b.setAttribute("aria-pressed", String(id === now[0]));
      b.append(el("strong", name), el("span", about));
      row.append(b);
    }
    box.append(row);
    return box;
  }
  // While a line is read aloud, whoever is quoted moves their mouth.
  const talk = event => {
    if (!page.isConnected) {
      removeEventListener("practice-speech-word", talk);
      removeEventListener("practice-speech-end", hush);
      return;
    }
    const who = acting.speaker(event.detail.text, event.detail.index, storyCast());
    // The person speaking is marked; the others aren't.
    for (const person of page.querySelectorAll(".role-scene .scene-person"))
      person.toggleAttribute("data-speaking", person.dataset.character === who);
  };
  const storyCast = () => [...new Set([...(story.cast || []), ...Object.values(story.nodes).flatMap(node => node.with || [])])];
  /** Nobody is speaking. */
  const hush = () => {
    // Each person marked as speaking.
    for (const person of page.querySelectorAll(".role-scene [data-speaking]")) person.removeAttribute("data-speaking");
  };
  addEventListener("practice-speech-word", talk);
  addEventListener("practice-speech-end", hush);
  const place = opts.authored === true ? storyPlaces.open(savedPlaces.load(), story, Date.now()) : null;
  if (place) welcomeBack(place);
  else play([begin()]);
}
