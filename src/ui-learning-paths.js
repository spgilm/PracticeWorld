/** ui-learning-paths.js — Learning paths in the academy (roadmap item 182), and the supervisor's plan and huddles (190).
 * A path can be sent as a link: only its id and a state travel. Plans keep team codes, never names. */
"use strict";
const pathDone = () => ({ courses: academyCompleted(), tools: academyTools() });

/** The steps of a path as buttons. `open` is {course(id),tool(id)}. */
function learningPathSteps(path, open) {
  const p = learningPaths.progress(path, pathDone()),
    box = el("section", undefined, "path-steps"),
    name = i => (i.kind === "course" ? staffT(staffAcademy.courses.find(c => c.id === i.id).title) : staffT(learningPaths.tools[i.id]));
  const run = i => (i.kind === "course" ? open.course(i.id) : open.tool(i.id)),
    bar = el("progress");
  bar.max = p.total;
  bar.value = p.done;
  bar.setAttribute("aria-label", staffT("{done} of {total} done", { done: p.done, total: p.total }));
  box.append(el("p", staffT("{done} of {total} done", { done: p.done, total: p.total }), "path-count"), bar);
  if (p.next) {
    // Skipping only moves the suggestion. Nothing is marked, and every step stays open below (item 452).
    const left = path.steps.flatMap(s => s.items).filter(i => !p.isDone(i)),
      n = button("", () => run(left[at]), "vs-primary path-next"),
      skip = button(staffT("Skip this for now"), () => {
        at = (at + 1) % left.length;
        n.textContent = staffT("Next: {name}", { name: name(left[at]) });
        n.focus();
      });
    let at = 0;
    n.textContent = staffT("Next: {name}", { name: name(left[0]) });
    skip.hidden = left.length < 2;
    box.append(n, skip, el("p", staffT("Any order is fine. Skip what you don’t need today."), "vs-note"));
  } else box.append(el("p", staffT("You finished this path. Practice is worth repeating, so come back any time."), "academy-result"));
  // A list for each step of the path.
  for (const s of path.steps) {
    const list = el("ol", undefined, "path-list");
    // A button for each course or shift in this step, marked when complete.
    for (const i of s.items) {
      const b = button("", () => run(i), "path-item" + (p.isDone(i) ? " is-done" : "")),
        li = el("li");
      b.dataset[i.kind] = i.id;
      b.append(
        el("span", name(i)),
        el("span", p.isDone(i) ? staffT("Complete") : i.kind === "course" ? staffT("Course") : staffT("Tool"), "path-mark")
      );
      li.append(b);
      list.append(li);
    }
    box.append(el("h4", staffT(s.title)), list);
  }
  return box;
}
/** A learning path: its courses in order, which are done, the next one, and a practice link to share. */
function renderLearningPath(page, path, state, open, back, focus) {
  stopSpeech();
  const h = el("h3", staffT(path.title));
  h.tabIndex = -1;
  const share = el("details", undefined, "path-share"),
    label = el("label", staffT("Practice link"), "vs-field"),
    field = el("input"),
    say = el("p");
  field.readOnly = true;
  field.value = location.origin + location.pathname + academyLink.encodePath(path.id, state, academyLink.catalog());
  field.onfocus = () => field.select();
  label.append(field);
  say.setAttribute("role", "status");
  share.append(
    el("summary", staffT("Send this path to someone")),
    el("p", staffT("The link shares only the path and state. Scores stay on each device."), "vs-note"),
    label,
    /** Copies the practice link. */
    button(staffT("Copy practice link"), async () => {
      try {
        await navigator.clipboard.writeText(field.value);
        say.textContent = staffT("Practice link copied.");
      } catch {
        field.focus();
        field.select();
        say.textContent = staffT("Copy the selected link using your device.");
      }
    }),
    say
  );
  page.replaceChildren(
    h,
    el("p", staffT(path.about), "lesson-prompt"),
    learningPathSteps(path, open),
    share,
    button(staffT("Back to courses"), back)
  );
  ((focus && page.querySelector(focus)) || h).focus();
}
/** Three path cards for the top of the course list. */
function learningPathCards(open) {
  const box = el("section", undefined, "academy-paths"),
    grid = el("div", undefined, "path-cards"),
    done = pathDone();
  box.append(el("h4", staffT("Learning paths")), grid);
  // A card for each path, with how far along it is.
  for (const path of learningPaths.paths) {
    const p = learningPaths.progress(path, done),
      b = button("", () => open(path), "path-card");
    b.dataset.path = path.id;
    b.append(
      el("strong", staffT(path.title)),
      el("span", staffT(path.about)),
      el("span", staffT("{done} of {total} done", { done: p.done, total: p.total }), "path-count")
    );
    grid.append(b);
  }
  return box;
}

/** Training for the next three months, a sign-in sheet, and 15-minute huddles. */
function renderTeamPlan(page, back, people) {
  const P = staffPracticeParts,
    T = teamPlan,
    catalog = teamCatalog(),
    talks = staffTalks.talks.map(t => t.id),
    title = id => staffT(staffAcademy.courses.find(c => c.id === id).title);
  /** The team's training plan, as saved on this device. */
  const load = () => {
      try {
        return T.clean(JSON.parse(localStorage.getItem(T.KEY) || "null"), catalog, talks, teamDashboard.codeOK);
      } catch {
        return null;
      }
    },
    /** Saves the plan. A browser that won't store it changes nothing. */
    save = () => {
      try {
        localStorage.setItem(T.KEY, JSON.stringify(plan));
      } catch {}
    };
  const team = people || [];
  let plan = people ? null : load();
  if (!plan) {
    plan = T.suggest(team, catalog, talks);
    save();
  }
  academyUsedTool("huddle");
  /** A month written out, such as January 2027, in the language chosen. */
  const name = m => {
    const [y, k] = m.split("-").map(Number),
      s = new Date(y, k - 1, 1).toLocaleDateString(practiceLanguage.locale(), { month: "long", year: "numeric" });
    return s[0].toUpperCase() + s.slice(1);
  };
  /** The training plan by month: the courses in each month, with add, remove and print. */
  function draw(focus) {
    const months = el("div", undefined, "plan-months");
    /** A section for each month of the plan, with its courses, huddle and menus to change them. */
    plan.months.forEach((m, i) => {
      const box = el("section", undefined, "plan-month"),
        ul = el("ul"),
        add = el("select"),
        label = el("label", staffT("Add a course"), "vs-field");
      box.append(el("h4", name(m.month)), ul);
      // Each course this month, with a button to take it off.
      for (const id of m.courses) {
        const li = el("li", title(id) + " "),
          x = button(
            "×",
            /** Takes this course off the month. */
            () => {
              plan = T.toggle(plan, i, id);
              save();
              draw("[data-month='" + i + "'] select");
            },
            "plan-remove"
          );
        x.setAttribute("aria-label", staffT("Take out {name}", { name: title(id) }));
        li.append(x);
        ul.append(li);
      }
      if (!m.courses.length) ul.append(el("li", staffT("No courses yet.")));
      add.append(el("option", staffT("Choose one")));
      // Each course not in this month yet, as a choice in the menu.
      for (const c of staffAcademy.courses)
        if (!m.courses.includes(c.id)) {
          const o = el("option", staffT(c.title));
          o.value = c.id;
          add.append(o);
        }
      add.disabled = m.courses.length >= 6;
      /** Adds the course chosen to this month. */
      add.onchange = () => {
        if (add.value) {
          plan = T.toggle(plan, i, add.value);
          save();
          draw("[data-month='" + i + "'] select");
        }
      };
      label.append(add);
      box.dataset.month = i;
      box.append(
        label,
        button(staffT("Print a sign-in sheet"), () => signIn(m))
      );
      if (m.huddle) box.append(button(staffT("Huddle: {name}", { name: staffT(staffTalks.find(m.huddle).title) }), () => huddle(m.huddle)));
      months.append(box);
    });
    const hard = T.hard(team),
      parts = [];
    if (hard.length) {
      const ul = el("ul");
      // Each hard shift, with how many choices were good.
      for (const h of hard)
        ul.append(el("li", staffT(shiftSim.shifts.find(s => s.id === h.id).title) + ": " + staffT("{n}% good choices", { n: h.share })));
      parts.push(el("h4", staffT("Hardest practice shifts for this team")), ul);
    }
    const actions = el("div", undefined, "day-actions");
    actions.append(
      button(
        staffT("Print the plan"),
        /** Prints the training plan, one section per month. */
        () =>
          printSheet(staffT("Training plan"), [
            ...plan.months.map(m => {
              // One month, for printing.
              const s = el("section"),
                ul = el("ul");
              s.append(el("h3", name(m.month)), ul);
              // Each course this month.
              for (const id of m.courses) ul.append(el("li", title(id)));
              if (m.huddle) ul.append(el("li", staffT("Huddle: {name}", { name: staffT(staffTalks.find(m.huddle).title) })));
              return s;
            }),
            el("p", staffT("Training practice only, not a certification."))
          ]),
        "vs-primary"
      ),
      /** Makes a new plan from the team's results. */
      button(staffT("Suggest a new plan"), () => {
        plan = T.suggest(team, catalog, talks);
        save();
        draw("h3");
      })
    );
    const h = P.heading(staffT("Training plan and huddles"));
    P.show(
      page,
      h,
      el("p", staffT("Three months of training. The plan starts with what the fewest people have finished."), "lesson-prompt"),
      ...(plan.codes.length
        ? [el("p", staffT("Team codes: {codes}", { codes: plan.codes.join(", ") }), "vs-note")]
        : [el("p", staffT("To fit it to your team, open the Team dashboard first and add their practice files."), "vs-note")]),
      months,
      ...parts,
      el("h4", staffT("15-minute huddles")),
      el("p", staffT("One situation, four short parts. Pick any card.")),
      P.cards(staffTalks.talks, t => huddle(t.id)),
      actions,
      P.back(back)
    );
    if (focus) page.querySelector(focus)?.focus();
  }
  /** A sign-in sheet for one month's training, with a row for each person. */
  function signIn(m) {
    const lines = el("div"),
      t = el("table", undefined, "record-table"),
      head = el("tr");
    head.append(el("th", staffT("Name")), el("th", staffT("Signature")), el("th", staffT("Date")));
    t.append(head);
    // Twelve empty rows to sign.
    for (let i = 0; i < 12; i++) {
      const tr = el("tr");
      // Three empty cells: name, signature and date.
      for (let k = 0; k < 3; k++) tr.append(el("td", "\u00a0"));
      t.append(tr);
    }
    lines.append(el("p", m.courses.map(title).join(" · ")), t);
    printSheet(staffT("Sign-in sheet") + " · " + name(m.month), [
      lines,
      el("p", staffT("Names go on paper only. Training practice only, not a certification."))
    ]);
  }
  /** A team huddle for one talk: its parts in order, to run with a team. */
  function huddle(id) {
    const t = staffTalks.find(id),
      ol = el("ol", undefined, "huddle-parts");
    // Each part of the huddle, with how many minutes.
    for (const [n, text] of T.huddle) {
      const li = el("li");
      li.append(el("strong", staffT("{n} minutes", { n })), document.createTextNode(" · " + staffT(text)));
      ol.append(li);
    }
    const situation = el("p", staffT(t.nodes.start.text), "lesson-prompt"),
      actions = el("div", undefined, "day-actions");
    actions.append(
      button(
        staffT("Print this card"),
        () => printSheet(staffT("Huddle: {name}", { name: staffT(t.title) }), [situation.cloneNode(true), ol.cloneNode(true)]),
        "vs-primary"
      ),
      button(staffT("Try the talk"), () => renderStaffTalks(page, () => draw(), id)),
      button(staffT("Back to the plan"), () => draw())
    );
    P.show(
      page,
      P.heading(staffT("Huddle: {name}", { name: staffT(t.title) })),
      sceneWithPeople(t.setting, "role-scene", [t.person, t.other], practiceSky.at()),
      situation,
      ol,
      actions
    );
  }
  draw();
}
