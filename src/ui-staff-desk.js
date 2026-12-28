/** ui-staff-desk.js — "Facts, notes and roles" (staff-desk.js) and "Sources and reviews" (roadmap items 427–455).
 * They draw into the academy page. Answers stay on the screen; the one thing saved is that the tool was used. */
"use strict";
/** Draws the staff desk tasks into the academy page. `back` returns to the academy. */
function renderStaffDesk(page, back) {
  const P = staffPracticeParts,
    D = staffDesk;
  /** The desk tasks (facts, notes and roles) as story cards. */
  function list(focus) {
    P.show(
      page,
      P.heading(staffT("Facts, notes and roles")),
      el("p", staffT("Seven short tasks from a normal week. No score. You can stop at any time.")),
      P.cards(
        D.tasks.map(t => ({ ...t, beats: [{ people: [{ name: t.person }] }], person: undefined })),
        t => open(t.id)
      ),
      P.back(back)
    );
    if (focus) page.querySelector('[data-item="' + focus + '"]')?.focus();
  }
  /** Opens a desk task: a sorting task, or one in steps. */
  const open = id => {
    const task = D.find(id);
    academyUsedTool("desk");
    return task.kind === "sort" ? sort(task, 0) : steps(task, 0, []);
  };
  /** The task's place, with its person looking `feeling`. */
  const scene = (task, feeling) =>
    sceneWithPeople(task.setting, "role-scene", [{ name: task.person, feeling: feeling || "calm" }], practiceSky.at());
  const stop = task => button(staffT("Choose another task"), () => list(task.id));
  /** One question with a few answers. A poor answer says why and stays open; the good one brings "Next". */
  function ask(task, { count, prompt, before, ways, next, last }) {
    const h = P.heading(staffT(task.title)),
      say = P.status("lesson-feedback"),
      choices = el("div", undefined, "lesson-choices"),
      go = button(last ? staffT("See the result") : staffT("Next"), next, "vs-primary"),
      actions = el("div", undefined, "day-actions");
    go.hidden = true;
    // A button for each answer.
    for (const w of ways) {
      const b = button(
        staffT(w.label),
        /** Says whether the choice was right and why. A wrong choice can be tried again. */
        () => {
          say.textContent = (w.good ? "" : staffT("Think again.") + " ") + staffT(w.why);
          say.dataset.result = w.good ? "correct" : "retry";
          if (!w.good) {
            b.disabled = true;
            choices.querySelector("button:not(:disabled)")?.focus();
            return;
          }
          // Once the good answer is found, no other can be pressed.
          for (const x of choices.children) x.disabled = true;
          go.hidden = false;
          go.focus();
        },
        "lesson-answer"
      );
      choices.append(b);
    }
    actions.append(
      go,
      button(staffT("Read aloud"), () => practiceLanguage.read([prompt, ...ways.map(w => w.label)])),
      stop(task)
    );
    P.show(
      page,
      h,
      scene(task),
      el("p", staffT("{n} of {total}", count), "shift-progress"),
      ...(before || []),
      el("p", staffT(prompt), "lesson-prompt"),
      choices,
      say,
      actions
    );
  }
  /** Sorts one line at a time into its group, then shows the groups. */
  function sort(task, i) {
    if (i >= task.lines.length) return result(task, grouped(task));
    const [text, group, why] = task.lines[i];
    ask(task, {
      count: { n: i + 1, total: task.lines.length },
      prompt: text,
      before: i ? [] : [el("p", staffT(task.about))],
      /** Each group is an answer; only the line's own group is good. */
      ways: task.groups.map((label, g) => ({
        label,
        why: g === group ? why : "It could look that way. Read it once more.",
        good: g === group
      })),
      next: () => sort(task, i + 1),
      last: i === task.lines.length - 1
    });
  }
  /** The sorted lines in their groups, as sections. */
  const grouped = task =>
    D.grouped(task).map(({ name, lines }) => {
      const box = el("section", undefined, "desk-group"),
        ul = el("ul");
      // Each line in this group.
      for (const l of lines) ul.append(el("li", staffT(l)));
      box.append(el("h4", staffT(name)), ul);
      return box;
    });
  /** Lines that were added so far: a corrected note, or every version of a plan. */
  function sheet(task, lines) {
    const ol = el("ol", undefined, "desk-sheet");
    const all = task.first ? [task.first, ...lines] : lines;
    /** Each version or line, with the newest marked. */
    all.forEach((l, i) => {
      const li = el("li");
      if (task.first) li.append(el("strong", staffT("Version {n}", { n: i + 1 }) + ": "));
      li.append(document.createTextNode(staffT(l)));
      if (task.first && i === all.length - 1) li.classList.add("is-now");
      ol.append(li);
    });
    return ol;
  }
  /** Answers one step at a time, then shows the finished sheet. */
  function steps(task, i, lines) {
    if (i >= task.steps.length) return result(task, [sheet(task, lines)]);
    const s = task.steps[i];
    ask(task, {
      count: { n: i + 1, total: task.steps.length },
      prompt: s.ask,
      before: [...(i ? [] : [el("p", staffT(task.about))]), ...(task.first || lines.length ? [sheet(task, lines)] : [])],
      ways: s.ways,
      next: () => steps(task, i + 1, [...lines, s.line]),
      last: i === task.steps.length - 1
    });
  }
  /** The end of a task: what was made, with ways to read it, print it or try again. */
  function result(task, parts) {
    const h = P.heading(task.sheet ? staffT("My handoff") : staffT(task.title)),
      actions = el("div", undefined, "day-actions");
    actions.append(
      /** Prints the task's result, marked as practice. */
      button(staffT("Print"), () =>
        printSheet(staffT(task.title), [el("p", staffT("Practice only. The people are made up.")), ...parts.map(p => p.cloneNode(true))])
      ),
      /** Reads the result aloud, group by group for a sorting task. */
      button(staffT("Read aloud"), () =>
        practiceLanguage.read(task.kind === "sort" ? [...D.grouped(task).flatMap(g => [g.name, ...g.lines]), task.done] : [task.done])
      ),
      button(staffT("Do it again"), () => open(task.id)),
      stop(task)
    );
    P.show(page, h, scene(task, "happy"), ...parts, el("p", staffT(task.done), "lesson-outcome"), actions, P.back(back));
  }
  list();
}

/** Where the facts come from, what is still open, and how the translations are checked (items 439, 441, 442 and 453). */
function renderSources(page, back) {
  const P = staffPracticeParts,
    body = el("div"),
    data = staffAcademy;
  /** A list of source links that open in a new tab. */
  const linkList = links => {
    const ul = el("ul", undefined, "academy-sources");
    // Each source as a link.
    for (const [title, href] of links) {
      const li = el("li"),
        a = el("a", title);
      a.href = href;
      a.target = "_blank";
      a.rel = "noopener";
      li.append(a);
      ul.append(li);
    }
    return ul;
  };
  /** The courses and where their facts come from. */
  function courses() {
    const box = el("div");
    box.append(
      el(
        "p",
        staffT(
          "The course facts were checked in December 2026. A supervisor or training lead should read the sources again before using a course for real training."
        )
      )
    );
    // For each course: its sources, or a note that it uses the state's rules.
    for (const c of data.courses) {
      const d = el("details");
      d.append(el("summary", staffT(c.title)));
      d.append(
        c.refs.length
          ? linkList(c.refs.map(k => data.sources[k]).filter(Boolean))
          : el("p", staffT("This course uses the rules of the state you chose."))
      );
      box.append(d);
    }
    return box;
  }
  /** The state rules we could not confirm yet, state by state, with the date checked and the sources. */
  function states() {
    const box = el("div"),
      out = el("div"),
      note = P.status("vs-note");
    note.textContent = staffT("Loading the rules…");
    box.append(
      el(
        "p",
        staffT("Some states don’t say everything on an official page. These lines are open on purpose: we don’t guess. Ask your agency.")
      ),
      note,
      out
    );
    Promise.all(stateRules.list.map(s => stateRules.load(s.code).then(r => [s, r])))
      /** Lists, for each state, the rules that start with “We could not confirm”, and counts the states. */
      .then(all => {
        let n = 0;
        // For each state, the rules that start with We could not confirm.
        for (const [s, r] of all) {
          /** This state's open rules, with the topic of each. */
          const open = Object.entries(r.rules).flatMap(([topic, lines]) =>
            lines.filter(l => /^We could not confirm/.test(l)).map(l => [topic, l])
          );
          if (!open.length) continue;
          n++;
          const part = el("section", undefined, "desk-group"),
            ul = el("ul");
          // Each open rule.
          for (const [, l] of open) ul.append(el("li", staffT(l)));
          part.append(
            el("h4", staffT(s.name)),
            ul,
            el("p", staffT("Checked on {date}.", { date: r.checked }), "vs-note"),
            linkList([...new Set(open.flatMap(([topic]) => r.sources[topic] || []))].map(k => stateRules.refs[k]).filter(Boolean))
          );
          out.append(part);
        }
        note.textContent = staffT("States with an open question: {n}", { n });
      })
      .catch(() => {
        // Without internet, the rules can't load.
        note.textContent = staffT("The rules for this state could not load. Check your connection and try again.");
      });
    return box;
  }
  /** The staff languages: how much is translated and a sheet a reviewer can fill in. */
  function languages() {
    const box = el("div");
    box.append(
      el("p", staffT("No native speaker has checked these translations yet. If you speak one of these languages well, you can help.")),
      el("p", staffT("Save a sheet, write what sounds wrong, and send it to the person who runs this site. Nothing changes by itself."))
    );
    // For each language besides English: count its lines, and save a sheet for checking.
    for (const [code, name] of practiceLanguage.LANGS.filter(([c]) => c !== "en")) {
      const part = el("section", undefined, "desk-group"),
        say = P.status("vs-note"),
        h = el("h4", name);
      h.lang = code;
      part.append(
        h,
        /** Counts the lines in one language: all, missing and checked by a native speaker. */
        button(staffT("Count the lines"), async () => {
          const c = await sourcesRegister.coverage(code);
          say.textContent = staffT("Lines: {n}. Missing: {missing}. Checked by a native speaker: {done}.", {
            n: c.total,
            missing: c.missing,
            done: c.reviewed
          });
        }),
        /** Saves a review sheet for one language as a CSV file. */
        button(staffT("Save a review sheet"), async () => {
          const url = URL.createObjectURL(new Blob([await sourcesRegister.sheet(code)], { type: "text/csv" })),
            a = el("a");
          a.href = url;
          a.download = "practiceworld-" + code + "-review.csv";
          a.click();
          setTimeout(() => URL.revokeObjectURL(url), 4000);
          say.textContent = staffT("The sheet is on this device. It opens in any spreadsheet.");
        }),
        say
      );
      box.append(part);
    }
    return box;
  }
  const parts = { courses, states, languages },
    tabs = pageChoices(
      staffT("Sources and reviews"),
      [
        ["courses", staffT("Courses")],
        ["states", staffT("Open questions")],
        ["languages", staffT("Languages")]
      ],
      "courses",
      key => body.replaceChildren(parts[key]())
    );
  P.show(page, P.heading(staffT("Sources and reviews")), tabs, body, P.back(back));
}
