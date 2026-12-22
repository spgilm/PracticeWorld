/**
 * ui-story-player.js — Plays one story inside a window: work and community stories, chapters, town events and places.
 * It draws the scene and the choices, keeps the way back, and at the end shows the path and other ways to try.
 */
const storyHelp = practiceSettings.choice(
  storyLevels.KEY,
  "own",
  storyLevels.levels.map(l => l[0])
);
/** Endings found on this device, by story. Kept small: the newest 200 stories. */
const storyEndings = {
  KEY: "practiceworld.story-endings.v1",
  load() {
    try {
      const v = JSON.parse(localStorage.getItem(this.KEY) || "{}");
      return v && typeof v === "object" && !Array.isArray(v) ? v : {};
    } catch {
      return {};
    }
  },
  of(id) {
    const v = this.load()[id];
    return Array.isArray(v) ? v.filter(x => typeof x === "string") : [];
  },
  add(id, end) {
    const all = this.load(),
      now = [...new Set([...this.of(id), end])];
    delete all[id];
    all[id] = now;
    try {
      localStorage.setItem(this.KEY, JSON.stringify(Object.fromEntries(Object.entries(all).slice(-200))));
    } catch {}
    return now;
  }
};
/**
 * @param {HTMLElement} page Where to draw. Its contents are replaced at each step.
 * @param {object} story A story for engine.js with `title`, `setting`, `cast` and an optional `card`.
 * @param {{recall?:Function,onEnd?:Function,back?:{label:string,fn:Function},voice?:boolean,photo?:boolean,authored?:boolean}} [opts]
 */
function storyPlayer(page, story, opts = {}) {
  const E = practiceEngine,
    turn = storyEndings.of(story.id).length;
  /** Faces and hands follow the words. A mood written in the story wins over what the words suggest. */
  function people(state, shown) {
    const seen = acting.read([state.history.at(-1)?.feedback, shown].filter(Boolean).join(" "), story.cast || []);
    return (story.cast || []).map(name => {
      const feeling = state.mood?.[name] || seen[name]?.feeling,
        doing = seen[name]?.doing;
      return feeling || doing ? { name, ...(feeling ? { feeling } : {}), ...(doing ? { doing } : {}) } : name;
    });
  }
  function play(path, { surprised } = {}) {
    stopSpeech();
    const state = path.at(-1),
      view = E.look(story, state),
      last = state.history.at(-1),
      level = storyHelp.get();
    const heading = el("h3", story.title + (view.end ? " · Outcome" : " · Choice " + path.length));
    heading.tabIndex = -1;
    // The picture and what to remember on one side, the words and choices on the other.
    const { scene, words } = storySpread(page, heading);
    scene.append(sceneWithPeople(story.setting, "role-scene", people(state, view.text)));
    if (opts.photo && path.length === 1) {
      const photo = photoPack.figure(story.setting);
      if (photo) scene.append(photo);
    }
    if (story.card) scene.append(el("p", story.card, "practice-card"));
    const remembered = opts.recall?.(story.nodes[state.node], path);
    if (remembered) words.append(el("p", remembered, "chapter-recall"));
    if (last) words.append(el("p", last.feedback, "lesson-feedback"));
    // Like real life: one surprise, after the first choice.
    if (level === "real" && path.length === 2 && !view.end && !surprised) {
      interrupt(path, heading, words);
      return;
    }
    if (surprised) words.append(el("p", surprised, "lesson-feedback"));
    const shown = readingLevel.nodeText(view, readingLevel.current());
    words.append(
      el("p", shown, view.end ? "lesson-outcome" : "lesson-prompt"),
      audioRow([remembered, last?.feedback, surprised, shown], last && !surprised && !remembered ? [last.feedback, shown] : [shown], shown)
    );
    const pick = index => play([...path, E.select(story, state, index)]);
    if (!view.end) words.append(choicesFor(view, state, level, pick), sayItMyWay(view, pick));
    const nav = el("div", undefined, "day-actions");
    if (path.length > 1) nav.append(button("Go back one step", () => play(path.slice(0, -1))));
    if (view.end) {
      words.append(pathBox(path, storyEndings.add(story.id, state.node)));
      nav.append(button("Try it again", () => play([E.begin(story)])));
      if (opts.authored === true) nav.append(scenarioFollowupButton(story.id, view.text));
      // The same thing in real life, as picture steps for My day.
      const routine = dayKit.library.find(a => a.practice === story.id.replace("skill-", "skill:"));
      if (routine)
        nav.append(
          button("Add “" + routine.label + "” to My day", () => {
            dayWorkspace.addToDay(routine.id);
            announce(routine.label + " is on your day.");
          })
        );
    }
    if (opts.back) nav.append(button(opts.back.label, opts.back.fn));
    words.append(nav);
    if (!view.end) words.append(helpBox(path));
    if (view.end) opts.onEnd?.(state, nav, words);
    heading.focus();
  }
  function audioRow(words, recorded, shown) {
    const row = el("div", undefined, "day-actions");
    const read = button("Read aloud", () =>
      readWithHighlight(page.querySelector(".lesson-prompt,.lesson-outcome"), shown, async () => {
        const text = words.filter(Boolean).join(" ");
        // Only curated stories may use the recorded or system voice routes. Custom stories stay private.
        if (opts.authored === true) {
          if (!(await storyVoice.read(story.id, recorded))) practiceAudio.readAuthored(text);
        } else practiceAudio.readText(text);
      })
    );
    read.dataset.explicitAudio = "true";
    if (opts.authored === true) read.dataset.authoredAudio = "true";
    row.append(read, button("Stop reading", stopSpeech));
    return row;
  }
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
  function interrupt(path, heading, words) {
    const s = storyLevels.surprise(story, turn),
      box = el("div", undefined, "lesson-choices");
    words.append(el("p", s.text, "lesson-prompt story-surprise"), audioRow([s.text], [s.text], s.text));
    for (const c of s.choices) box.append(button(c.label, () => play(path, { surprised: c.feedback }), "lesson-answer"));
    words.append(box);
    heading.textContent = story.title + " · Something happens";
    heading.focus();
  }
  /** Answer in your own words. The words stay on this screen. */
  function sayItMyWay(view, pick) {
    const box = el("details", undefined, "say-it"),
      input = el("input"),
      label = el("label", "What would you say or do?", "vs-field"),
      note = el("p", undefined, "vs-note");
    box.append(el("summary", "Say it my way"));
    input.maxLength = 160;
    input.autocomplete = "off";
    label.append(input);
    note.setAttribute("role", "status");
    const send = () => {
      if (!input.value.trim()) {
        note.textContent = "Type something first, or pick an answer above.";
        return;
      }
      const found = sayIt.match(view.choices, input.value);
      if (found) pick(view.choices[found.at].index);
      else note.textContent = "I’m not sure what you mean. Try a few other words, or pick an answer above.";
    };
    input.addEventListener("keydown", e => {
      if (e.key === "Enter") {
        e.preventDefault();
        send();
      }
    });
    const row = el("div", undefined, "day-actions");
    row.append(button("Say it", send, "vs-primary"));
    row.append(
      button("Use my talk board message", () => {
        const text = aacBoards.sentence(sharedDraft);
        if (text) {
          input.value = text;
          input.focus();
        } else openTalkBoard();
      })
    );
    const Listen = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (Listen) row.append(button("Speak", () => speak(Listen, input, note, send, box)));
    box.append(label, row, note);
    return box;
  }
  /** Some browsers send speech to a company to turn it into words, so ask once before the first time. */
  function speak(Listen, input, note, send, box) {
    const allowed = practiceSettings.flag("practiceworld.speech-input.v1", false);
    if (!allowed.get()) {
      const ask = el("div", undefined, "speech-ask");
      ask.append(
        el("p", "Your browser may send your voice to its maker to turn it into words. PracticeWorld doesn’t keep it."),
        button(
          "Okay, use my voice",
          () => {
            allowed.set(true);
            ask.remove();
            speak(Listen, input, note, send, box);
          },
          "vs-primary"
        ),
        button("No, I’ll type", () => {
          ask.remove();
          input.focus();
        })
      );
      if (!box.querySelector(".speech-ask")) box.append(ask);
      ask.querySelector("button").focus();
      return;
    }
    stopSpeech();
    const ear = new Listen();
    ear.lang = "en-US";
    ear.interimResults = false;
    ear.maxAlternatives = 1;
    note.textContent = "Listening…";
    ear.onresult = e => {
      input.value = e.results[0][0].transcript;
      note.textContent = "";
      send();
    };
    ear.onerror = () => {
      note.textContent = "I didn’t hear that. Try again, or type it.";
    };
    ear.onend = () => {
      if (note.textContent === "Listening…") note.textContent = "I didn’t hear anything. Try again, or type it.";
    };
    try {
      ear.start();
    } catch {
      note.textContent = "The microphone isn’t ready. You can type it.";
    }
  }
  /** What was chosen, step by step, and another way to try. */
  function pathBox(path, seen) {
    const box = el("section", undefined, "story-path"),
      all = E.endings(story),
      found = seen.filter(x => all.includes(x)).length,
      other = E.otherWay(story, path, seen),
      h = el("h4", "The way you went");
    h.id = "story-path-title";
    box.setAttribute("aria-labelledby", h.id);
    const steps = el("ol");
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
    const more = el("details");
    more.append(el("summary", "See my choices"), steps);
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
    if (other >= 0) box.append(button("Try a different way", () => play(path.slice(0, other + 1)), "vs-primary"));
    box.append(more);
    return box;
  }
  function helpBox(path) {
    const box = el("details", undefined, "story-help"),
      now = storyLevels.levels.find(l => l[0] === storyHelp.get());
    box.append(el("summary", "How much help · " + now[1]));
    const row = el("div", undefined, "story-levels");
    row.setAttribute("role", "group");
    row.setAttribute("aria-label", "How much help");
    for (const [id, name, about] of storyLevels.levels) {
      const b = button(
        "",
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
    const who = acting.speaker(event.detail.text, event.detail.index, story.cast || []);
    for (const person of page.querySelectorAll(".role-scene .scene-person"))
      person.toggleAttribute("data-speaking", person.dataset.character === who);
  };
  const hush = () => {
    for (const person of page.querySelectorAll(".role-scene [data-speaking]")) person.removeAttribute("data-speaking");
  };
  addEventListener("practice-speech-word", talk);
  addEventListener("practice-speech-end", hush);
  play([E.begin(story)]);
}
