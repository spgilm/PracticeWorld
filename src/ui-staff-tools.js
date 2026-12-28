/** Staff academy tools: Note coach, Practice shift and My practice record.
 * Notes and answers stay on screen only. Saved: course completion dates and a shift score summary. */
"use strict";
const academyDatesStore = "practiceworld.academy-dates.v1";
const academyShiftStore = "practiceworld.academy-shift.v1";

/** The day each course was finished. */
function academyDates() {
  try {
    const value = JSON.parse(localStorage.getItem(academyDatesStore) || "{}");
    return value && typeof value === "object" && !Array.isArray(value) ? value : {};
  } catch {
    return {};
  }
}
/** Remembers today for a course, unless it already has a date. */
function academyRememberDate(id) {
  const dates = academyDates();
  if (!dates[id]) dates[id] = practiceRecord.today();
  try {
    localStorage.setItem(academyDatesStore, JSON.stringify(dates));
  } catch {}
}
// Preserve the original evening score without copying or migrating personal data.
const shiftKey = id => (id === "evening" ? academyShiftStore : academyShiftStore + "." + id);
/** The best run and number of runs of a shift game, saved on this device, or null. */
function academyShift(id = "evening") {
  try {
    const value = JSON.parse(localStorage.getItem(shiftKey(id)) || "null");
    return value && Number.isInteger(value.runs) && Number.isInteger(value.best) ? value : null;
  } catch {
    return null;
  }
}
/** Keeps how often a shift was practiced and its best and last result. */
function academySaveShift(result, id) {
  const old = academyShift(id) || { runs: 0, best: 0 };
  const next = { runs: old.runs + 1, best: Math.max(old.best, result.right), total: result.total, last: practiceRecord.today() };
  const earlier = Array.isArray(old.history) ? old.history : [];
  next.history = [...earlier, { date: next.last, right: result.right, total: result.total }].slice(-teamDashboard.historyLimit);
  try {
    localStorage.setItem(shiftKey(id), JSON.stringify(next));
  } catch {}
  return next;
}

/** Note text with flagged words wrapped in <mark>. Built from text nodes only. */
function coachPreview(text, flags) {
  const box = el("p", undefined, "coach-preview");
  let at = 0;
  // The words up to each flagged word stay plain; the flagged word is marked.
  for (const flag of flags) {
    if (flag.index > at) box.append(document.createTextNode(text.slice(at, flag.index)));
    box.append(el("mark", text.slice(flag.index, flag.index + flag.word.length)));
    at = flag.index + flag.word.length;
  }
  box.append(document.createTextNode(text.slice(at)));
  return box;
}

/**
 * A note box with a "Check my note" button. Reused by the Note coach and the Practice shift.
 * @param {string} labelText Label for the text box.
 * @param {(review:object)=>void} [onCheck] Called after each check.
 * @returns {HTMLElement}
 */
function coachBox(labelText, onCheck) {
  const wrap = el("div", undefined, "coach-box");
  const label = el("label", labelText, "vs-field");
  const area = el("textarea");
  area.rows = 5;
  area.maxLength = 4000;
  area.spellcheck = true;
  label.append(area);
  const result = el("div", undefined, "coach-result");
  result.setAttribute("role", "status");
  /** Looks over the note and lists what to change, with the reason. */
  const run = () => {
    const text = area.value,
      review = practiceDocCoach.review(text, practiceLanguage.current());
    const parts = [];
    if (review.ok) parts.push(el("p", staffT("Looks objective: facts, a time and enough detail. Nice work."), "coach-ok"));
    if (review.flags.length) {
      parts.push(
        el("p", review.flags.length === 1 ? staffT("1 word to change:") : staffT("{n} words to change:", { n: review.flags.length })),
        coachPreview(text.trim(), review.flags)
      );
      const list = el("ul", undefined, "coach-flags");
      // Each flagged word, with why and what to write instead.
      for (const flag of review.flags) {
        const item = el("li");
        item.append(
          el("strong", "“" + flag.word + "”"),
          document.createTextNode(" " + staffT(flag.why) + " "),
          el("span", staffT("Try: {tip}", { tip: staffT(flag.tip) }), "coach-tip")
        );
        list.append(item);
      }
      parts.push(list);
    }
    if (review.tips.length) {
      const tips = el("ul", undefined, "coach-tips");
      // Each tip to make the note stronger.
      for (const tip of review.tips) tips.append(el("li", staffT(tip)));
      parts.push(el("p", staffT("To make it stronger:")), tips);
    }
    result.replaceChildren(...parts);
    onCheck?.(review);
  };
  wrap.append(label, button(staffT("Check my note"), run, "vs-primary"), result);
  wrap.textArea = area;
  return wrap;
}

/**
 * Note coach page inside the Staff academy.
 * @param {HTMLElement} page Academy page container.
 * @param {()=>void} back Return to the course list.
 */
function renderNoteCoach(page, back) {
  const heading = el("h3", staffT("Note coach"));
  heading.tabIndex = -1;
  const box = coachBox(staffT("My practice note"));
  let sample = 0;
  /** Puts the next example note in the box. */
  const example = button(staffT("Try an example note"), () => {
    box.textArea.value = staffT(practiceDocCoach.samples[sample % practiceDocCoach.samples.length]);
    sample++;
    box.textArea.focus();
  });
  page.replaceChildren(
    heading,
    el(
      "p",
      staffT(
        "Write a practice note. The coach looks for judgment words, like “lazy” or “agitated”, and for missing details, like the time. Your note stays on this screen and is never saved."
      )
    ),
    el(
      "p",
      staffT("Good notes say what you saw and heard, when it happened and what you did. Quote the person’s own words when they matter."),
      "vs-note"
    ),
    box,
    example,
    button(staffT("Back to courses"), back)
  );
  heading.focus();
}

/**
 * Practice shift page inside the Staff academy.
 * @param {HTMLElement} page Academy page container.
 * @param {()=>void} back Return to the course list.
 */
function renderShiftSim(page, back) {
  stopSpeech();
  const heading = el("h3", staffT("Choose a practice shift"));
  heading.tabIndex = -1;
  const options = el("div", undefined, "lesson-choices");
  // A button for each practice shift.
  for (const sim of shiftSim.shifts) {
    const entry = button(staffT(sim.title), () => runPracticeShift(page, back, sim), "lesson-answer");
    entry.dataset.shift = sim.id;
    options.append(entry);
  }
  page.replaceChildren(heading, options, button(staffT("Back to courses"), back));
  heading.focus();
}

/** One practice shift: decisions, then a note, then how it went. */
function runPracticeShift(page, back, sim) {
  const answers = [];
  const picker = () => renderShiftSim(page, back);
  const total = sim.steps.length + 1;
  /** Decision `index` of the shift. */
  function show(index) {
    stopSpeech();
    if (index >= sim.steps.length) return writeNote();
    const step = sim.steps[index];
    const heading = el("h3", staffT(sim.title));
    heading.tabIndex = -1;
    const progress = el(
      "p",
      staffT("Step {n} of {total}", { n: index + 1, total }) + " · " + step.time + " · " + staffT(step.title),
      "shift-progress"
    );
    const feedback = el("p", undefined, "lesson-feedback");
    feedback.setAttribute("role", "status");
    const choices = el("div", undefined, "lesson-choices");
    const next = button(index + 1 < sim.steps.length ? staffT("Next") : staffT("Write my note"), () => show(index + 1), "vs-primary");
    next.hidden = true;
    // Show choices in a different order each step; scoring uses the original index.
    const order = step.choices.map((_, j) => j);
    // Turn the order a step further for each step of the shift.
    for (let r = 0; r < index % order.length; r++) order.push(order.shift());
    // A button for each choice, in the turned order.
    for (const j of order) {
      const choice = step.choices[j];
      choices.append(
        button(
          staffT(choice.label),
          /** Records the answer, locks the choices and gives feedback. */
          () => {
            answers[index] = j;
            // Once answered, no other choice can be pressed.
            for (const b of choices.querySelectorAll("button")) b.disabled = true;
            feedback.textContent = (choice.good ? staffT("Good choice.") : staffT("Think again.")) + " " + staffT(choice.feedback);
            feedback.dataset.result = choice.good ? "correct" : "retry";
            next.hidden = false;
            next.focus();
          },
          "lesson-answer"
        )
      );
    }
    const { scene, words } = storySpread(page, heading),
      actions = el("div", undefined, "day-actions");
    scene.append(sceneWithPeople(step.setting, "role-scene", step.cast, practiceSky.at(step.time)), progress);
    // What an earlier choice led to (item 447).
    const before = shiftSim.carried(sim.id, index, answers);
    if (before) words.append(el("p", staffT("From before: {text}", { text: staffT(before) }), "shift-before"));
    words.append(el("p", staffT(step.text), "lesson-prompt"), choices, feedback, actions);
    actions.append(
      next,
      /** Reads the step, its choices, and the feedback for the one picked. */
      button(staffT("Read aloud"), () =>
        practiceLanguage.read([step.text, ...order.map(j => step.choices[j].label), step.choices[answers[index]]?.feedback])
      ),
      button(staffT("Back to courses"), back)
    );
    heading.focus();
  }
  /** After the decisions: the facts of the shift, and a note to write from them. */
  function writeNote() {
    const heading = el("h3", staffT(sim.title));
    heading.tabIndex = -1;
    const facts = el("ul", undefined, "shift-facts");
    // Each fact the note should have.
    for (const fact of sim.note.facts) facts.append(el("li", staffT(fact)));
    const box = coachBox(sim.id === "evening" ? staffT("My note about Rosa’s fall") : staffT("My practice note"));
    const finish = button(
      staffT("Finish my shift"),
      () => summary(practiceDocCoach.review(box.textArea.value, practiceLanguage.current())),
      "vs-primary"
    );
    page.replaceChildren(
      heading,
      el(
        "p",
        staffT("Step {n} of {total}", { n: total, total }) + " · " + sim.endTime + " · " + staffT("End-of-shift note"),
        "shift-progress"
      ),
      el("p", staffT(sim.note.prompt), "lesson-prompt"),
      el("h4", staffT("What happened")),
      facts,
      box,
      el("div", undefined, "day-actions")
    );
    page.lastChild.append(
      finish,
      button(staffT("Read aloud"), () => practiceLanguage.read([sim.note.prompt, ...sim.note.facts])),
      button(staffT("Back to courses"), back)
    );
    heading.focus();
  }
  /** What someone would tell the next person after this shift (item 448). It is never saved. */
  function handoff(back) {
    stopSpeech();
    const heading = el("h3", staffT("Handoff from this shift")),
      rows = shiftSim.handoff(sim.id, answers),
      list = el("ul", undefined, "desk-sheet"),
      open = el("ul", undefined, "desk-sheet"),
      sheet = el("div");
    heading.tabIndex = -1;
    // Each thing done on the shift, with its time.
    for (const r of rows) list.append(el("li", r.time + " · " + staffT(r.title) + ": " + staffT(r.did)));
    // Each thing left open for the next shift.
    for (const r of rows.filter(r => r.open)) open.append(el("li", staffT(r.title)));
    sheet.append(
      el("h4", staffT("What you did")),
      list,
      el("h4", staffT("Open for the next person")),
      open.children.length ? open : el("p", staffT("Nothing is open."))
    );
    const actions = el("div", undefined, "day-actions");
    actions.append(
      /** Prints the handoff, marked as practice. */
      button(staffT("Print"), () =>
        printSheet(staffT("Handoff from this shift"), [el("p", staffT("Practice only. The people are made up.")), sheet.cloneNode(true)])
      ),
      button(staffT("Back to the result"), back)
    );
    page.replaceChildren(heading, sheet, actions);
    heading.focus();
  }
  let saved = null;
  /** How the shift went. Coming back from the handover doesn't count as another shift. */
  function summary(review, first = true) {
    stopSpeech();
    const result = shiftSim.score(answers, sim.id);
    // Coming back from the handoff doesn't count as another shift.
    if (first) saved = academySaveShift(result, sim.id);
    const heading = el("h3", staffT("Shift complete"));
    heading.tabIndex = -1;
    const parts = [
      heading,
      el("p", staffT(sim.title)),
      el("p", staffT("You made {right} of {total} good choices.", { right: result.right, total: result.total }), "academy-result")
    ];
    if (result.missed.length) {
      const list = el("ul");
      // Each part to practice again.
      for (const title of result.missed) list.append(el("li", staffT(title)));
      parts.push(el("p", staffT("Practice these again:")), list);
    }
    parts.push(
      el(
        "p",
        review.ok
          ? staffT("Your note was objective, with a time and clear details.")
          : staffT("Your note could be stronger. Use the Note coach to practice: facts, times and the person’s own words.")
      )
    );
    parts.push(
      el(
        "p",
        staffT("Practice shifts so far: {runs}. Best: {best} of {total}.", { runs: saved.runs, best: saved.best, total: saved.total }) +
          " " +
          staffT("Training practice only, not a certification."),
        "vs-note"
      )
    );
    const actions = el("div", undefined, "day-actions");
    actions.append(
      button(
        staffT("Practice again"),
        /** Starts the shift again from the first step. */
        () => {
          answers.length = 0;
          show(0);
        },
        "vs-primary"
      ),
      button(staffT("Read the handoff"), () => handoff(() => summary(review, false))),
      button(staffT("Choose a practice shift"), picker),
      button(staffT("Back to courses"), back)
    );
    parts.push(actions);
    page.replaceChildren(...parts);
    heading.focus();
  }
  show(0);
}

/**
 * My practice record page inside the Staff academy.
 * @param {HTMLElement} page Academy page container.
 * @param {()=>void} back Return to the course list.
 * @param {string} stateKey Chosen state rules.
 */
function renderPracticeRecord(page, back, stateKey) {
  const completed = academyCompleted();
  const record = practiceRecord.build(
    {
      courses: staffAcademy.courses,
      completed,
      dates: academyDates(),
      shift: academyShift(),
      stateName: (staffAcademy.states[stateKey] || stateRules.list.find(s => s.code === stateKey))?.name
    },
    { t: staffT, locale: practiceLanguage.locale() }
  );
  const heading = el("h3", staffT("My practice record"));
  heading.tabIndex = -1;
  const table = el("table", undefined, "record-table");
  const caption = el("caption", record.summary);
  const head = el("thead"),
    row = el("tr");
  row.append(el("th", staffT("Course")), el("th", staffT("Practiced")));
  // Each heading heads its column.
  for (const th of row.children) th.scope = "col";
  head.append(row);
  const body = el("tbody");
  // A row for each course: done or not, and when.
  for (const r of record.rows) {
    const tr = el("tr");
    tr.append(el("td", r.title), el("td", r.done ? (r.date ? staffT("Yes") + " · " + r.date : staffT("Yes")) : staffT("Not yet")));
    body.append(tr);
  }
  table.append(caption, head, body);
  const nameLabel = el("label", staffT("Name to print (not saved)"), "vs-field");
  const name = el("input");
  name.type = "text";
  name.maxLength = 80;
  name.autocomplete = "name";
  nameLabel.append(name);
  const notice = el("p", record.notice, "record-notice");
  const shift = el("section", undefined, "record-shifts");
  shift.append(el("h4", staffT("Practice shift")));
  // How each practice shift went.
  for (const sim of shiftSim.shifts) {
    const line = el("p");
    const stats = practiceRecord.shiftSummary(academyShift(sim.id), staffT, practiceLanguage.locale());
    line.append(el("strong", staffT(sim.title)), document.createTextNode(" · " + stats));
    shift.append(line);
  }
  const print = button(
    staffT("Print my practice record"),
    /** Prints the practice record, with the name if one is typed. */
    () => {
      const parts = [];
      if (name.value.trim()) parts.push(el("p", staffT("Name: {name}", { name: name.value.trim() })));
      parts.push(notice.cloneNode(true), table.cloneNode(true), shift.cloneNode(true));
      printSheet(record.title, parts);
    },
    "vs-primary"
  );
  const practice = el("section", undefined, "record-practice");
  const finished = record.rows.filter(r => r.done);
  if (finished.length) {
    /** Asks one question from a course already finished. */
    const refresh = button(staffT("5-minute refresher"), () => {
      const pool = staffAcademy.courses.filter(c => completed.has(c.id));
      renderRefresher(page, refresher.pick(pool), () => renderPracticeRecord(page, back, stateKey));
    });
    practice.append(
      refresh,
      el("p", staffT("Up to 10 questions from completed courses. No timer. Only the finish date is saved."), "vs-note")
    );
    let last = "";
    try {
      last = localStorage.getItem(refresherDateKey);
    } catch {}
    if (/^\d{4}-\d{2}-\d{2}$/.test(last || "")) practice.append(el("p", staffT("Last refresher · {date}", { date: last })));
    const label = el("label", staffT("Completed course"), "vs-field");
    const select = el("select");
    select.setAttribute("aria-label", staffT("Completed course"));
    // Each finished course, as a choice in the menu.
    for (const row of finished) {
      const option = el("option", row.title);
      option.value = row.id;
      select.append(option);
    }
    label.append(select);
    /** Prints a certificate of practice for a finished course. It is not a certification. */
    const certificate = button(staffT("Print certificate of practice"), () => {
      const row = finished.find(r => r.id === select.value);
      if (!row) return;
      const parts = [el("h2", row.title)];
      if (name.value.trim()) parts.push(el("p", staffT("Name: {name}", { name: name.value.trim() })));
      parts.push(
        el("p", row.date ? staffT("Practice date · {date}", { date: row.date }) : staffT("Practice date unavailable.")),
        el("p", staffT("Printed · {date}", { date: practiceRecord.today() })),
        el("strong", staffT("Practice only. Not a certification."))
      );
      const certificateBody = el("section", undefined, "practice-certificate");
      certificateBody.append(...parts);
      printSheet(staffT("Certificate of practice"), [certificateBody]);
    });
    practice.append(label, certificate);
  } else practice.append(el("p", staffT("Finish a course to unlock refreshers and printable practice certificates.")));
  page.replaceChildren(
    heading,
    notice,
    nameLabel,
    practice,
    print,
    exportPracticeRecord(stateKey),
    table,
    shift,
    button(staffT("Back to courses"), back)
  );
  heading.focus();
}

/** Supervisor workflow. Selection lives only in this dialog. No names or scores enter the URL. */
function renderAssignmentBuilder(page, initialState, back) {
  stopSpeech();
  const courses = staffAcademy.courses;
  const selected = new Set();
  const perPage = 6;
  let state = initialState,
    offset = 0;
  const heading = el("h3", staffT("Create a practice link"));
  heading.tabIndex = -1;
  const rules = el("label", staffT("Rules for"), "vs-field");
  const select = el("select");
  select.setAttribute("aria-label", staffT("Rules for"));
  // Each state, as a choice in the menu.
  for (const region of stateRules.list) {
    const option = el("option", staffT(region.name));
    option.value = region.code;
    select.append(option);
  }
  select.value = state;
  /** Remembers the state chosen. */
  select.onchange = () => {
    state = select.value;
  };
  rules.append(select);
  const count = el("p");
  count.setAttribute("role", "status");
  const review = button(staffT("Review selection"), preview, "vs-primary");
  /** Shows how many courses are chosen; Review works once there is one. */
  function update() {
    count.textContent = staffT("Courses selected · {n}", { n: selected.size });
    review.disabled = !selected.size;
  }
  const group = el("fieldset", undefined, "assignment-options");
  const nav = el("div", undefined, "day-actions");
  /** Shows one page of courses to pick for an assignment, with page buttons. */
  function fill(start, focus) {
    offset = start;
    const end = Math.min(start + perPage, courses.length);
    const legend = el("legend", staffT("Courses {start}–{end} of {total}", { start: start + 1, end, total: courses.length }));
    legend.tabIndex = -1;
    group.replaceChildren(legend);
    // A checkbox for each course on this page.
    for (const course of courses.slice(start, end)) {
      const label = el("label"),
        box = el("input");
      box.type = "checkbox";
      box.checked = selected.has(course.id);
      /** Chooses this course, or takes it off. */
      box.onchange = () => {
        if (box.checked) selected.add(course.id);
        else selected.delete(course.id);
        update();
      };
      label.append(box, el("span", staffT(course.title)));
      group.append(label);
    }
    const prev = button(staffT("Previous courses"), () => fill(start - perPage, true));
    const next = button(staffT("Next courses"), () => fill(end, true));
    prev.disabled = start === 0;
    next.disabled = end === courses.length;
    nav.replaceChildren(prev, next);
    if (focus) legend.focus();
  }
  /** Shows the choices again, on the same page of courses. */
  function edit() {
    page.replaceChildren(heading, rules, count, group, nav, review, button(staffT("Back to courses"), back));
    fill(offset, false);
    update();
    heading.focus();
  }
  /** The assignment as a link to share, with copy and print. The link holds the choices; nothing is sent. */
  function preview() {
    const hash = academyLink.encode([...selected], state, academyLink.catalog());
    if (!hash) return;
    const url = location.origin + location.pathname + hash;
    const title = el("h3", staffT("Team practice checklist"));
    title.tabIndex = -1;
    const region = el("p", staffT("State rules: {state}.", { state: staffT(stateRules.list.find(s => s.code === state).name) }));
    const list = el("ol", undefined, "assignment-review");
    // Each course chosen.
    for (const id of selected) list.append(el("li", staffT(courses.find(c => c.id === id).title)));
    const label = el("label", staffT("Practice link"), "vs-field");
    const field = el("input");
    field.type = "text";
    field.setAttribute("aria-label", staffT("Practice link"));
    field.readOnly = true;
    field.value = url;
    field.onfocus = () => field.select();
    label.append(field);
    const status = el("p");
    status.setAttribute("role", "status");
    const copy = button(
      staffT("Copy practice link"),
      /** Copies the practice link. */
      async () => {
        try {
          await navigator.clipboard.writeText(url);
          status.textContent = staffT("Practice link copied.");
        } catch {
          field.focus();
          field.select();
          status.textContent = staffT("Copy the selected link using your device.");
        }
      },
      "vs-primary"
    );
    /** Prints a checklist of the assignment for the team. Practice only, not a certification. */
    const print = button(staffT("Print team checklist"), () => {
      const parts = [region.cloneNode(true), el("p", staffT("Training practice only, not a certification."))];
      // A part for each course, with three lines to sign.
      for (const item of list.children) {
        const section = el("section", undefined, "assignment-print");
        section.append(el("h3", item.textContent));
        // Three lines for a name and a date.
        for (let i = 0; i < 3; i++) section.append(el("p", staffT("Name ________________   Date __________")));
        parts.push(section);
      }
      printSheet(title.textContent, parts);
    });
    const actions = el("div", undefined, "day-actions");
    actions.append(copy, print, button(staffT("Edit selection"), edit), button(staffT("Back to courses"), back));
    page.replaceChildren(
      title,
      region,
      list,
      label,
      el("p", staffT("The link shares only courses and state. Scores stay on each device."), "vs-note"),
      actions,
      status
    );
    title.focus();
  }
  edit();
}

const refresherDateKey = "practiceworld.academy-refresher.v1";

/** Present one untimed question at a time. Leaving early never records a completion. */
function renderRefresher(page, items, back) {
  /** Stops reading aloud and goes back. */
  const exit = () => {
    stopSpeech();
    back();
  };
  /** One refresher question: the prompt, the choices and why the right one is right. */
  function show(index) {
    stopSpeech();
    const {
      title,
      check: [prompt, options, correct, why]
    } = items[index];
    const heading = el("h3", staffT("Step {n} of {total}", { n: index + 1, total: items.length }) + " · " + staffT(title));
    heading.tabIndex = -1;
    const choices = el("div", undefined, "lesson-choices refresher-options");
    const feedback = el("p", undefined, "academy-why");
    feedback.setAttribute("role", "status");
    const last = index === items.length - 1;
    const next = button(last ? staffT("Finish refresher") : staffT("Next"), () => (last ? finish() : show(index + 1)), "vs-primary");
    next.hidden = true;
    /** One answer to a refresher question. */
    options.forEach((option, i) =>
      choices.append(
        button(
          staffT(option),
          /** Locks the choices and says whether the answer was right and why. */
          () => {
            stopSpeech();
            // Once answered, no other answer can be pressed.
            for (const b of choices.children) b.disabled = true;
            const ok = i === correct;
            feedback.textContent = academyExplanation(ok, options[correct], why);
            feedback.dataset.result = ok ? "correct" : "retry";
            next.hidden = false;
            next.focus();
          },
          "lesson-answer"
        )
      )
    );
    /** Reads the question and answers, or the right answer and why once answered. */
    const read = button(staffT("Read aloud"), () =>
      practiceLanguage.read(feedback.textContent ? [options[correct], why] : [prompt, ...options])
    );
    const actions = el("div", undefined, "day-actions");
    actions.append(next, read, button(staffT("Back to my record"), exit));
    page.replaceChildren(heading, el("p", staffT(prompt), "lesson-prompt"), choices, feedback, actions);
    heading.focus();
  }
  /** Refresher complete: remembers today as the refresher date on this device, with a way back. */
  function finish() {
    stopSpeech();
    const heading = el("h3", staffT("Refresher complete"));
    heading.tabIndex = -1;
    page.replaceChildren(heading);
    try {
      localStorage.setItem(refresherDateKey, practiceRecord.today());
    } catch {
      page.append(el("p", staffT("This device could not save the date.")));
    }
    page.append(button(staffT("Back to my record"), exit));
    heading.focus();
  }
  if (items.length) show(0);
  else exit();
}
