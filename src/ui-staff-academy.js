/** Staff academy dialog: course list, then Learn, Practice and Check for each course.
 * Browser records include course ids and dates, the last refresher date, state and shift summaries.
 * No names, answers or notes are stored. */
"use strict";
const academyStore = "practiceworld.academy.v1";
/** What to say after an answer: correct, or the right answer, then why. */
function academyExplanation(ok, answer, why) {
  return (ok ? staffT("Correct.") : staffT("Not quite. The answer is “{answer}”.", { answer: staffT(answer) })) + " " + staffT(why);
}
/** The courses finished on this device. */
function academyCompleted() {
  try {
    const ids = JSON.parse(localStorage.getItem(academyStore) || "[]");
    return new Set(Array.isArray(ids) ? ids.filter(id => typeof id === "string") : []);
  } catch {
    return new Set();
  }
}
/** Marks a course as done, with today's date. */
function academyMarkComplete(id) {
  const done = academyCompleted();
  done.add(id);
  globalThis.practiceEvents?.emit("course-done", { id });
  if (typeof academyRememberDate === "function") academyRememberDate(id);
  try {
    localStorage.setItem(academyStore, JSON.stringify([...done].filter(key => staffAcademy.courses.some(c => c.id === key))));
    return true;
  } catch {
    return false;
  }
}

/** Opens the same page of the academy again. Each page with a language choice says here how. */
let academyAgain = () => openStaffAcademy();
/** What the note says when a translation didn't load. It has to be here, because the translation files are what is missing. Pending native-speaker review. */
const LANGUAGE_AWAY = {
  es: ["La traducción no se pudo cargar. Por ahora, la academia está en inglés.", "Intentar de nuevo en español"],
  pt: ["A tradução não carregou. Por enquanto, a academia está em inglês.", "Tentar de novo em português"],
  ht: ["Tradiksyon an pa t chaje. Pou kounye a, akademi an an anglè.", "Eseye ankò an kreyòl ayisyen"]
};
/**
 * The academy is open in English because the translation didn't come. This note offers the chosen language again, and then the same
 * course and part open in it. The saved choice was never changed.
 */
function offerLanguageAgain(wanted) {
  const [text, again] = LANGUAGE_AWAY[wanted] || LANGUAGE_AWAY.es,
    note = el("aside", undefined, "load-retry language-retry"),
    words = el("p", text);
  words.lang = wanted;
  note.setAttribute("aria-label", "The translation could not load");
  const retry = button(
    again,
    () => {
      note.remove();
      practiceLanguage.set(wanted, false);
      practiceLoader.busy(practiceLanguage.prepare(), "Opening the Staff academy…").then(
        () => {
          document.querySelector("dialog.staff-academy")?.close();
          academyAgain();
        },
        () => {
          practiceLanguage.set("en", false);
          offerLanguageAgain(wanted);
        }
      );
    },
    "vs-primary"
  );
  retry.lang = wanted;
  note.append(
    words,
    el("p", "The translation could not load, so the academy opened in English for now."),
    retry,
    button("Stay in English for now", () => note.remove())
  );
  ([...document.querySelectorAll("dialog[open]")].pop() || document.body).append(note);
  announce(text);
}

/**
 * Open the staff academy.
 * @returns {Promise<void>|undefined} A promise when a translation has to load first, so a caller (the guided visit) can wait for the window. Mounts a native dialog owned by dayWorkspace.open.
 */
function showStaffAcademy(courseId, assignment, part) {
  // Translations load on demand; English needs nothing extra.
  if (!practiceLanguage.ready()) {
    return practiceLoader
      .busy(practiceLanguage.prepare(), "Opening the Staff academy…")
      .then(() => showStaffAcademy(courseId, assignment, part))
      .catch(() => {
        // The language didn't load: open in English for now, and offer the chosen language again (973).
        const wanted = practiceLanguage.current();
        practiceLanguage.set("en", false);
        showStaffAcademy(courseId, assignment, part);
        offerLanguageAgain(wanted);
      });
  }
  const data = staffAcademy,
    E = globalThis.practiceEngine;
  const dialog = dayWorkspace.open(staffT("Staff academy"), { tools: false, poster: "academy" });
  // One width for every page, so the window doesn't jump between them.
  dialog.classList.add("lessons", "staff-academy", "is-wide");
  // Staff text follows the staff language; the player side stays English.
  dialog.lang = practiceLanguage.htmlLang();
  dialog.querySelector(".dialog-exit")?.setAttribute("aria-label", staffT("Close Staff academy"));
  dialog.addEventListener("close", stopSpeech, { once: true });
  const page = el("div");
  const voice = staffVoiceNotice();
  dialog.append(page, voice.note);
  globalThis.speechSynthesis?.addEventListener?.("voiceschanged", voice.update);
  dialog.addEventListener("close", () => globalThis.speechSynthesis?.removeEventListener?.("voiceschanged", voice.update), { once: true });
  const STATE_KEY = "practiceworld.academy-state";
  let stateKey = "MA";
  try {
    const saved = localStorage.getItem(STATE_KEY);
    if (saved && stateRules.known(saved)) stateKey = saved;
  } catch {}
  const preferredState = stateKey;
  if (assignment) stateKey = assignment.state;
  // The chosen state's rules load on demand (src/states/). Start loading now; course pages wait for it.
  const stateReady = () => stateRules.load(stateKey);
  stateReady().catch(() => {});
  /** Links to the official pages a course is based on. */
  const sourceLinks = keys => {
    const list = el("ul", undefined, "academy-sources");
    // Each source, as a link that opens in a new tab.
    for (const key of keys) {
      const [title, href] = data.sources[key] || stateRules.refs[key];
      const item = el("li"),
        link = el("a", title);
      link.href = href;
      link.target = "_blank";
      link.rel = "noopener";
      item.append(link);
      list.append(item);
    }
    return list;
  };

  /** The words at the top of the academy: what it is, that it is practice, and how to start. */
  function academyIntro() {
    const intro = [
      el(
        "p",
        staffT(
          "Short courses for direct support professionals: key points, a practice scene and a quick check. Training practice only. Not a certification or legal advice."
        )
      )
    ];
    if (practiceLanguage.current() !== "en")
      intro.push(
        el(
          "p",
          staffT(
            "This translation has not been checked by a native speaker yet. If anything is unclear, use English or ask your supervisor."
          ),
          "vs-note academy-translation-note"
        )
      );
    return intro;
  }
  /** A course button, marked Complete when it has been finished on this device. */
  function courseButton(c, done) {
    const entry = button(
      staffT(c.title) + (done.has(c.id) ? " · " + staffT("Complete") : ""),
      () => open(c, "learn"),
      "academy-tile" + (done.has(c.id) ? " is-done" : "")
    );
    entry.dataset.course = c.id;
    entry.prepend(pictureTiles.figure([c.setting, ...c.cast]));
    return entry;
  }
  /** A tool: its name, and one line about what it's for. */
  function toolButton(pic, name, about, run, cls) {
    const b = button("", run, "academy-tool" + (cls ? " " + cls : "")),
      picture = el("span", pic, "kit-pic"),
      note = el("span", about);
    picture.setAttribute("aria-hidden", "true");
    note.id = "tool-about-" + ++toolCount;
    b.setAttribute("aria-label", name);
    b.setAttribute("aria-describedby", note.id);
    b.append(picture, el("strong", name), note);
    return b;
  }

  // Every tool, by id. Learning paths open them, too, and come back to the path.
  const tool = {
    ethics: back => renderEthics(page, back, (c, restore) => open(c, "learn", restore, staffT("Back to the ethics code"))),
    note: back => renderNoteCoach(page, back),
    shift: back => renderShiftSim(page, back),
    talks: back => renderStaffTalks(page, back),
    observe: back => renderObserve(page, back),
    plan: back => renderTeachingPlan(page, back),
    team: back => renderTeamDashboard(page, back),
    huddle: back => renderTeamPlan(page, back),
    desk: back => renderStaffDesk(page, back),
    sources: back => renderSources(page, back),
    link: back => renderAssignmentBuilder(page, stateKey, back)
  };
  /** Opens a tool, and counts it as used (three tools count only when finished). */
  const useTool = (id, back) => {
    if (id !== "talks" && id !== "observe" && id !== "plan") academyUsedTool(id);
    tool[id](back);
  };
  /** What a path needs: it opens a course or a tool, then comes back with the focus where it was. */
  const pathOpen = again => ({
    /** Opens a course from the path, coming back to the path after. */
    course: id =>
      open(
        data.courses.find(c => c.id === id),
        "learn",
        () => again('[data-course="' + id + '"]'),
        staffT("Back to the path")
      ),
    tool: id => useTool(id, () => again('[data-tool="' + id + '"]'))
  });
  /** Opens a learning path: its courses in order, with where I am. */
  function openPath(path, focus) {
    renderLearningPath(
      page,
      path,
      stateKey,
      pathOpen(f => openPath(path, f)),
      /** Back to the list, with focus on this path. */
      () => {
        list();
        page.querySelector('[data-path="' + path.id + '"]')?.focus();
      },
      focus
    );
  }

  /** The language choice. `again` opens the same place in the new language (item 446). */
  function languageField(again) {
    academyAgain = again;
    const label = el("label", staffT("Language"), "vs-field academy-language"),
      box = el("select");
    box.id = "staff-language";
    // Each language, as a choice in the menu.
    for (const [code, name] of practiceLanguage.LANGS) {
      const o = el("option", name);
      o.value = code;
      o.lang = code;
      box.append(o);
    }
    box.value = practiceLanguage.current();
    /** Changes the language and opens the academy again in it. */
    box.onchange = () => {
      practiceLanguage.set(box.value);
      dialog.close();
      again();
    };
    label.append(box);
    return label;
  }

  let courseQuery = "",
    shown = false,
    tab = "courses",
    toolCount = 0;
  /** What someone sees who opened a link with courses to do. The link never changes this browser's own state. */
  function assignedCourses(previous, done, language) {
    const path = assignment.path ? learningPaths.find(assignment.path) : null;
    const heading = el("h3", path ? staffT(path.title) : staffT("Your assigned practice"));
    heading.tabIndex = -1;
    const region = stateRules.list.find(s => s.code === stateKey);
    const assigned = el("section", undefined, "assigned-courses");
    assigned.append(heading, el("p", staffT("State rules: {state}.", { state: staffT(region.name) })));
    if (path)
      assigned.append(
        el("p", staffT(path.about)),
        learningPathSteps(
          path,
          /** Back to the list, with focus where it was. */
          pathOpen(f => {
            list();
            page.querySelector(f)?.focus();
          })
        )
      );
    else
      // A button for each course in the practice link.
      for (const id of assignment.courses) {
        const course = data.courses.find(c => c.id === id);
        assigned.append(courseButton(course, done));
      }
    /** Leaves the practice link and shows every course. */
    const all = button(staffT("Show all courses"), () => {
      assignment = null;
      stateKey = preferredState;
      stateReady().catch(() => {});
      list();
    });
    page.replaceChildren(assigned, language, ...academyIntro(), all);
    ((previous && assigned.querySelector('[data-course="' + previous.id + '"]')) || heading).focus();
  }
  /** Which state's rules, and which language. Chosen once, then folded into one line. */
  function statePicker(language) {
    const rules = el("label", staffT("Rules for"), "vs-field academy-state");
    const select = el("select");
    const find = el("input");
    find.type = "search";
    find.id = "academy-state-find";
    find.placeholder = staffT("Find a state");
    find.setAttribute("aria-label", staffT("Find a state"));
    /** The states that match what was typed, by region. */
    const fill = () => {
      select.replaceChildren();
      // The states, grouped by region and narrowed to what is typed.
      for (const [region, states] of stateRules.grouped(find.value)) {
        const group = el("optgroup");
        group.label = staffT(region);
        // Each state in this region.
        for (const info of states) {
          const o = el("option", staffT(info.name));
          o.value = info.code;
          group.append(o);
        }
        select.append(group);
      }
      if (!select.querySelector('option[value="' + stateKey + '"]')) {
        const o = el("option", staffT(stateRules.list.find(s => s.code === stateKey)?.name || stateKey));
        o.value = stateKey;
        select.prepend(o);
      }
      select.value = stateKey;
    };
    /** Narrows the states as a name is typed, and chooses the first one that fits. */
    find.addEventListener("input", () => {
      fill();
      const first = select.querySelector("optgroup option");
      if (find.value && first && first.value !== stateKey) {
        select.value = first.value;
        select.onchange();
      }
    });
    fill();
    /** Remembers the state chosen and loads its rules. */
    select.onchange = () => {
      stateKey = select.value;
      try {
        localStorage.setItem(STATE_KEY, stateKey);
      } catch {}
      stateReady().catch(() => {});
    };
    rules.append(select);
    const findBox = el("div", undefined, "academy-state-find");
    findBox.append(find);
    const setup = el("details", undefined, "academy-setup"),
      chosen = el("summary"),
      now = el("strong");
    /** The state and language in use, in one line. */
    const sayNow = () => {
      now.textContent =
        staffT(stateRules.list.find(s => s.code === stateKey)?.name || stateKey) +
        " · " +
        practiceLanguage.LANGS.find(([code]) => code === practiceLanguage.current())[1];
    };
    chosen.append(now, el("span", staffT("Change")));
    sayNow();
    select.addEventListener("change", sayNow);
    let chose = false;
    try {
      chose = localStorage.getItem(STATE_KEY) !== null;
    } catch {}
    setup.open = !shown && !chose;
    setup.append(
      chosen,
      language,
      rules,
      findBox,
      el(
        "p",
        staffT("Rules for {n} of {total} states. Always follow your agency's policies.", {
          n: stateRules.list.length,
          total: stateRules.TOTAL
        }),
        "vs-note academy-state-count"
      )
    );
    return setup;
  }
  /** A button for each tool, the way to make a practice link, and the optional account. */
  function toolList() {
    const tools = el("div", undefined, "academy-tools");
    const supervisor = toolButton(
      "📤",
      staffT("Create a practice link"),
      staffT("Send someone courses to do"),
      /** Opens the practice link builder, coming back here after. */
      () =>
        renderAssignmentBuilder(page, stateKey, () => {
          list();
          page.querySelector(".assignment-launch").focus();
        }),
      "assignment-launch"
    );
    /** A button for one of the academy's tools. */
    const plain = (id, pic, about) => {
      /** A button for one tool, coming back with focus on it. */
      const b = toolButton(pic, staffT(learningPaths.tools[id]), about, () =>
        useTool(id, () => {
          list();
          page.querySelector('[data-tool="' + id + '"]')?.focus();
        })
      );
      b.dataset.tool = id;
      return b;
    };
    tools.append(
      plain("talks", "💬", staffT("Fifteen hard conversations, and how they feel")),
      plain("observe", "👀", staffT("See a short scene, then write the facts")),
      plain("desk", "📋", staffT("Sort facts, fix a note, hand over a shift")),
      plain("shift", "🕒", staffT("Work through a shift, choice by choice")),
      plain("plan", "🪜", staffT("Teach a skill, then help less each time")),
      plain("note", "✏️", staffT("Write a note and get tips")),
      plain("ethics", "⚖️", staffT("Nine parts, with a situation for each")),
      /** Opens the glossary. A term's course opens from there. */
      toolButton("📖", staffT("Staff glossary"), staffT("Work words and what they mean"), () =>
        renderGlossary(
          page,
          () => list(),
          (c, restore) => open(c, "learn", restore)
        )
      ),
      /** Opens my practice record. */
      toolButton("✅", staffT("My practice record"), staffT("See and print what you finished"), () =>
        renderPracticeRecord(page, () => list(), stateKey)
      ),
      supervisor,
      plain("team", "👥", staffT("Look at results your team shares")),
      plain("huddle", "📅", staffT("Three months of training and 15-minute team talks")),
      plain("sources", "🔎", staffT("Where the facts come from, and what is still open"))
    );
    // Optional account (item 81): the screen itself is in English; staff practice never syncs without asking.
    if (typeof openAccount === "function")
      tools.append(
        toolButton(
          "🔐",
          staffT("Account (optional)"),
          staffT("Save your place on more than one device"),
          () => openAccount(),
          "academy-account"
        )
      );
    return tools;
  }
  /** The learning paths, a search box and every course by subject. */
  function courseList(done) {
    const heading = el("h3", staffT("Courses · {done} of {total} complete", { done: done.size, total: data.courses.length }));
    heading.tabIndex = -1;
    const courses = el("section", undefined, "academy-courses");
    courses.append(heading);
    const search = el("input");
    search.type = "search";
    search.value = courseQuery;
    const label = el("label", staffT("Find a course"), "vs-field academy-course-search");
    label.append(search);
    const count = el("p", undefined, "vs-note");
    count.setAttribute("role", "status");
    courses.append(label, count);
    const normalize = value => value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();
    courses.insertBefore(
      learningPathCards(path => openPath(path)),
      label
    );
    /** The ethics code in groups, each with its own grid of principles. */
    const groups = ethicsCode.groups.map(([name, ids]) => {
      const box = el("section", undefined, "academy-group"),
        grid = el("div", undefined, "academy-grid");
      box.append(el("h4", staffT(name)), grid);
      courses.append(box);
      return {
        box,
        grid,
        /** Each course in the group, with the words to find it by. */
        entries: ids.map(id => {
          const c = data.courses.find(x => x.id === id);
          return { entry: courseButton(c, done), terms: normalize(staffT(c.title) + " " + staffT(c.summary) + " " + staffT(name)) };
        })
      };
    });
    /** Shows only the courses that match the search. */
    function filterCourses() {
      courseQuery = search.value;
      const query = normalize(courseQuery);
      let n = 0;
      // Each group shows only the courses that fit the search, and hides if none do.
      for (const { box, grid, entries } of groups) {
        const fits = entries.filter(e => e.terms.includes(query));
        grid.replaceChildren(...fits.map(e => e.entry));
        box.hidden = !fits.length;
        n += fits.length;
      }
      count.textContent = query ? staffT("Matching courses · {n}", { n }) : "";
    }
    search.addEventListener("input", filterCourses);
    filterCourses();
    return { courses, heading };
  }
  /** The front page of the academy. `previous` is the course just left, so the keyboard goes back to it. */
  function list(previous) {
    stopSpeech();
    const done = academyCompleted(),
      language = languageField(() => openStaffAcademy(undefined, assignment));
    if (assignment) return assignedCourses(previous, done, language);
    const setup = statePicker(language),
      tools = toolList(),
      { courses, heading } = courseList(done);
    const bar = pageChoices(
      staffT("Courses and tools"),
      [
        ["courses", staffT("Courses")],
        ["tools", staffT("Tools")]
      ],
      tab,
      /** Shows the courses or the tools. */
      key => {
        tab = key;
        courses.hidden = key !== "courses";
        tools.hidden = key !== "tools";
      }
    );
    // On a laptop the language and state sit beside the courses, so the courses show right away.
    const { scene, words } = storySpread(page);
    scene.parentElement.classList.add("is-library");
    scene.append(...academyIntro(), setup);
    words.append(bar, courses, tools);
    // The first time, stay on the dialog title at the top, so the state and language choices are in view.
    const top = !shown && dialog.querySelector("h2");
    shown = true;
    (
      (previous && page.querySelector('[data-course="' + previous.id + '"]')) ||
      top ||
      (tab === "tools" ? bar.querySelector('[data-page="tools"]') : heading)
    ).focus();
  }

  /** Opens a course at one part (learn, practice or check), with a way back to where I came from. */
  function open(c, part, restore, backLabel) {
    stopSpeech();
    const heading = el("h3", staffT(c.title));
    heading.tabIndex = -1;
    const body = el("div");
    let at = part;
    const tabs = pageChoices(
      staffT("Course parts"),
      [
        ["learn", staffT("Learn")],
        ["practice", staffT("Practice")],
        ["check", staffT("Check")]
      ],
      part,
      /** Shows Learn, Practice or Check for this course. */
      key => {
        stopSpeech();
        at = key;
        body.replaceChildren(key === "learn" ? learn(c) : key === "practice" ? practice(c, [E.begin(c.scenario)], true) : check(c));
      }
    );
    page.replaceChildren(
      heading,
      tabs,
      body,
      restore
        ? button(backLabel || staffT("Back to glossary"), () => {
            // Back to the glossary, where the course was opened from.
            stopSpeech();
            restore();
          })
        : button(staffT("Back to courses"), () => list(c)),
      // The same course and the same part come back in the new language. Answers aren't kept.
      languageField(() => openStaffAcademy(c.id, assignment, at))
    );
    heading.focus();
  }

  /** Learn: the course’s points, this state’s rules beside them when the course has a rule, and a walk-through when there is one. */
  function learn(c) {
    const box = el("section", undefined, "academy-learn");
    const points = el("ul", undefined, "academy-points");
    // Each point of the course.
    for (const point of c.points) points.append(el("li", staffT(point)));
    const prompt = el("p", staffT(c.summary), "lesson-prompt");
    const walk = walkFirst.for(c.id);
    if (!c.rule) box.append(prompt, points);
    else {
      // The key points on one side, this state's rules on the other.
      const { scene, words } = storySpread(box, prompt);
      scene.append(points);
      const local = el("section", undefined, "academy-state-rules");
      local.append(el("p", staffT("Loading the rules…"), "vs-note"));
      stateReady()
        .then(state => {
          // The state's rules loaded: show them for this course.
          if (!state) throw new Error("missing");
          local.replaceChildren();
          stateSection(c, state, local);
        })
        .catch(() =>
          local.replaceChildren(el("p", staffT("The rules for this state could not load. Check your connection and try again."), "vs-note"))
        );
      words.append(local);
    }
    if (walk) prompt.after(walkOffer(c.id, walk));
    // Which parts of the national ethics code this course practices (item 181).
    const ethics = el("p", undefined, "academy-ethics");
    ethics.append(
      el("strong", staffT("This course practices") + ": "),
      document.createTextNode(ethicsCode.practices[c.id].map(id => staffT(ethicsCode.find(id).name)).join(" · "))
    );
    box.append(ethics);
    if (c.refs.length) box.append(el("h4", staffT("Sources")), sourceLinks(c.refs));
    box.append(button(staffT("Read aloud"), () => practiceLanguage.read([c.summary, ...c.points])));
    return box;
  }
  /** The courses whose activity was opened from here in this visit. The window forgets it when it closes. */
  const walked = new Set();
  /** An activity to walk through before reading on (walk-first.js). It opens on top of the course, and its question waits here. */
  function walkOffer(id, walk) {
    const box = el("section", undefined, "academy-walk"),
      words = el("div", undefined, "academy-walk-words"),
      after = el("div", undefined, "academy-walk-after"),
      question = el("p", undefined, "academy-walk-question");
    question.tabIndex = -1;
    after.append(question);
    /** What to think about, once someone has been there. */
    const back = () => {
      question.textContent = staffT(walk.ask);
      after.replaceChildren(
        question,
        el("p", staffT(walk.about)),
        el("p", staffT("This can’t show you what someone else’s life is like. Ask them, and listen."), "vs-note")
      );
      after.hidden = false;
    };
    after.hidden = true;
    if (walked.has(id)) back();
    // Install the return path inside bring so Try again gets the same behavior after a connection loss.
    const group = Object.keys(practiceDoors.groups).find(key => practiceDoors.groups[key].includes(walk.open));
    /** Starts the walk-through, and brings the person back to the course when its window closes. */
    function begin() {
      if (!dialog.open || !box.isConnected) return;
      const before = new Set(document.querySelectorAll("dialog[open]"));
      globalThis[walk.open](walk.round);
      const opened = [...document.querySelectorAll("dialog.hobby-play[open]")].find(d => !before.has(d));
      if (!opened) return;
      opened.dataset.walkFirst = id;
      opened.dataset.walkTrip = walk.tile;
      // A quick look or a request card by itself does not call for reflection.
      let chose = false;
      opened.addEventListener(
        "click",
        /** Only a tap on something in the picture counts as a choice. */
        event => {
          chose ||= !!event.target.closest("[data-tap],[data-action]");
        },
        { capture: true }
      );
      opened.addEventListener(
        "close",
        /** Once a choice was made in the picture trip, closing it counts the walk as done and comes back. */
        () => {
          if (!chose || !dialog.open) return;
          walked.add(id);
          back();
          if (question.isConnected && [...document.querySelectorAll("dialog[open]")].pop() === dialog) question.focus();
        },
        { once: true }
      );
    }
    /** Opens the picture trip, once it is loaded. */
    const start = button(staffT("Open “{title}”", { title: walk.title }), () => {
      stopSpeech();
      return practiceDoors.bring(group, begin);
    });
    start.dataset.scan = "true";
    words.append(
      el("h4", staffT("Walk it yourself first")),
      el("p", staffT("This time you make every choice. It takes a few minutes, and you can skip it."))
    );
    if (practiceLanguage.current() !== "en") words.append(el("p", staffT("The activity is in English."), "vs-note"));
    words.append(start);
    box.append(pictureTiles.figure(walk.tile), words, after);
    return box;
  }
  /** This state’s rules for the course, with their sources and the date they were checked. */
  function stateSection(c, state, local) {
    {
      const rules = el("ul");
      // Each rule of this state for the course.
      for (const rule of state.rules[c.rule]) rules.append(el("li", staffT(rule)));
      local.append(el("h4", staffT("In {state}", { state: staffT(state.name) })), rules, sourceLinks(state.sources[c.rule]));
      if (state.checked)
        local.append(
          el(
            "p",
            staffT("Rules last checked {date}. Laws change: check the sources.", {
              date: new Date(state.checked + "T12:00:00").toLocaleDateString(practiceLanguage.locale(), {
                month: "long",
                day: "numeric",
                year: "numeric"
              })
            }),
            "vs-note academy-checked"
          )
        );
      if (practiceLanguage.current() !== "en")
        local.append(el("p", staffT("The official rules are in English. The sources below are the final word."), "vs-note"));
    }
  }

  /** The choice made at a step of a path. */
  const picked = (story, path, i) => story.nodes[path[i].node].choices.find(choice => choice.label === path[i + 1].history.at(-1).label);
  /** Which way each choice went in this visit, so the same choice can go another way the next time. */
  const went = new Map();
  /** Practice: the course’s story one choice at a time, with feedback on the last choice. */
  function practice(c, path, intro = false, another = false) {
    const wrap = el("section", undefined, "academy-practice");
    const story = c.scenario,
      state = path.at(-1),
      node = story.nodes[state.node],
      last = state.history.at(-1);
    const title = el("h4", node.end ? staffT("Outcome") : staffT("Choice {n}", { n: path.length }));
    title.tabIndex = -1;
    const { scene, words } = storySpread(wrap);
    scene.append(sceneWithPeople(c.setting, "role-scene", c.cast, practiceSky.at()));
    words.append(title);
    if (another) words.append(el("p", staffT("Same choice, another day. This time it goes differently."), "story-another"));
    if (last) words.append(el("p", staffT(last.feedback), "lesson-feedback"));
    words.append(el("p", staffT(node.text), node.end ? "lesson-outcome" : "lesson-prompt"));
    /** Draws the practice again at this step. */
    const redraw = (next, changed = false) => {
      const fresh = practice(c, next, false, changed);
      wrap.replaceWith(fresh);
      fresh.querySelector("h4").focus();
    };
    /** People don’t always answer the same way. The first time goes as written (engine.js, wayFor). */
    const take = (before, index) => {
      const from = before.at(-1),
        key = story.id + "|" + from.node + "|" + index,
        taken = went.get(key) || [],
        way = E.wayFor(story, from, index, [], taken);
      went.set(key, [...taken, way]);
      redraw([...before, E.select(story, from, index, way)], taken.length > 0 && taken.at(-1) !== way);
    };
    if (!node.end) {
      const choices = el("div", undefined, "lesson-choices");
      node.choices.forEach((option, index) => choices.append(button(staffT(option.label), () => take(path, index), "lesson-answer")));
      words.append(choices);
      if (intro) courseScenes.play(wrap, c.id, choices);
    }
    const nav = el("div", undefined, "day-actions");
    if (path.length > 1) nav.append(button(staffT("Go back one step"), () => redraw(path.slice(0, -1))));
    // The first choice here that can go another way.
    const again = path.findIndex((step, i) => i < path.length - 1 && picked(story, path, i).or);
    if (node.end && again >= 0)
      nav.append(
        /** Goes back to that choice and makes it again, to see another day. */
        button(staffT("Same choice, another day"), () =>
          take(path.slice(0, again + 1), story.nodes[path[again].node].choices.indexOf(picked(story, path, again)))
        )
      );
    if (node.end)
      nav.append(
        button(staffT("Try it again"), () => redraw([E.begin(story)])),
        scenarioFollowupButton(story.id, staffT(node.text), true)
      );
    nav.append(button(staffT("Read aloud"), () => practiceLanguage.read([last?.feedback, node.text])));
    words.append(nav);
    return wrap;
  }

  /** Quick check: a few questions, with the answers and why after checking. */
  function check(c) {
    const form = el("form", undefined, "academy-check");
    form.setAttribute("aria-label", staffT("Quick check"));
    /** A set of round buttons for each question. */
    c.check.forEach(([prompt, options], i) => {
      const field = el("fieldset");
      field.append(el("legend", i + 1 + ". " + staffT(prompt)));
      /** A round button for each answer. */
      options.forEach((option, j) => {
        const label = el("label"),
          input = el("input");
        input.type = "radio";
        input.name = "q" + i;
        input.value = String(j);
        input.required = true;
        label.append(input, document.createTextNode(" " + staffT(option)));
        field.append(label);
      });
      field.append(el("p", undefined, "academy-why"));
      form.append(field);
    });
    const submit = el("button", staffT("Check my answers"), "vs-primary");
    submit.type = "submit";
    const result = el("p", undefined, "academy-result");
    result.setAttribute("role", "status");
    form.append(submit, result);
    /** Checks every answer, explains each one, and marks the course finished when all are right. */
    form.addEventListener("submit", event => {
      event.preventDefault();
      const values = new FormData(form);
      let right = 0;
      /** Each question: right or not, and why. */
      c.check.forEach(([, options, correct, why], i) => {
        const ok = Number(values.get("q" + i)) === correct;
        if (ok) right++;
        const note = form.querySelectorAll(".academy-why")[i];
        note.textContent = academyExplanation(ok, options[correct], why);
        note.dataset.result = ok ? "correct" : "retry";
      });
      const all = right === c.check.length;
      const saved = all && academyMarkComplete(c.id);
      result.textContent =
        staffT("{right} of {total} correct.", { right, total: c.check.length }) +
        " " +
        (all
          ? (saved ? staffT("Course complete in this browser.") : staffT("Course complete.")) +
            " " +
            staffT("Training practice only, not a certification.")
          : staffT("Review the notes and try again."));
    });
    return form;
  }

  // A deep link (#go=course:id) opens one course straight away.
  const wanted = typeof courseId === "string" && data.courses.find(c => c.id === courseId);
  if (wanted) open(wanted, ["learn", "practice", "check"].includes(part) ? part : "learn");
  else list();
}
