/** ui-staff-notes.js — The Staff practice page: made-up notes to record and a short quiz. Opened from Staff. */
/** The quiz tries of this visit. They are gone after a reload. */
const staffNotesTry = { count: 0, last: null };
/** Fictional documentation and training practice. Schedules are changed on the My day page. */
function openStaffNotes() {
  const dialog = dayWorkspace.open("Staff practice", { tools: false });
  dialog.append(
    el(
      "p",
      "Fictional examples only. Anyone using this tab can open this practice area. Quiz results clear on reload. Notes clear when you close it. To change a person's schedule, open My day and choose Change my day."
    )
  );
  const module = staffNotes.sampleModule;
  const result = el("p");
  result.setAttribute("role", "status");
  const quiz = el("form");
  quiz.append(el("h3", module.title), el("p", module.instructions));
  /** One quiz question as a set of answer choices. */
  module.questions.forEach((q, i) => {
    const field = el("fieldset");
    field.append(el("legend", q.prompt));
    /** A round button for each answer. */
    q.options.forEach((option, j) => {
      const label = el("label"),
        input = el("input");
      input.type = "radio";
      input.name = "q" + i;
      input.value = String(j);
      input.required = true;
      label.append(input, document.createTextNode(option));
      field.append(label);
    });
    quiz.append(field);
  });
  const submit = el("button", "Check answers", "primary");
  submit.type = "submit";
  quiz.append(submit, result);
  /** Shows the last attempt's score. Passing is practice only, with no certification. */
  function report() {
    const last = staffNotesTry.last;
    if (last)
      result.textContent =
        "Attempt " +
        staffNotesTry.count +
        " · " +
        last.correct +
        " of " +
        last.total +
        " correct. " +
        (last.passed ? "Practice passed. No certification." : "Review the lesson and try again.");
  }
  report();
  /** Grades the answers and shows the result. */
  quiz.onsubmit = event => {
    event.preventDefault();
    const values = new FormData(quiz);
    staffNotesTry.last = staffNotes.grade(module.questions.map((_, i) => Number(values.get("q" + i))));
    staffNotesTry.count++;
    report();
  };
  const notes = el("section"),
    history = el("ol");
  history.setAttribute("aria-live", "polite");
  history.setAttribute("aria-label", "Practice notes");
  notes.append(el("h3", "Practice documentation"), el("p", "Choose the source and the fictional event you want to record."));
  const source = el("select"),
    events = el("fieldset", undefined, "practice-events");
  /** A form field with its name. */
  function field(name, control) {
    const label = el("label", name, "note-field");
    label.append(control);
    return label;
  }
  // Each information source, as a choice in the menu.
  for (const name of staffNotes.sources) source.append(el("option", name));
  /** Fills the practice event choices with the examples for the chosen source. */
  function loadExamples() {
    events.replaceChildren(el("legend", "Practice event"));
    /** A round button for each example from this source, the first one chosen. */
    staffNotes.examples[source.selectedIndex].forEach((name, index) => {
      const row = el("label"),
        radio = el("input");
      radio.type = "radio";
      radio.name = "practice-event";
      radio.value = String(index);
      radio.checked = index === 0;
      row.append(radio, el("span", name));
      events.append(row);
    });
  }
  source.onchange = loadExamples;
  loadExamples();
  notes.append(
    field("Information source", source),
    events,
    /** Records a practice note from the choices, newest first. */
    button("Record practice note", () => {
      const note = staffNotes.record(source.selectedIndex, Number(events.querySelector(":checked").value), new Date());
      history.prepend(el("li", note.source + " · " + note.text + " Recorded " + new Date(note.recordedAt).toLocaleTimeString()));
    }),
    history,
    button("Clear practice notes", () => history.replaceChildren())
  );
  const pages = { notes, quiz };
  const bar = pageChoices(
    "Staff tools",
    [
      ["notes", "Documentation"],
      ["quiz", "Training"]
    ],
    "notes",
    /** Shows Documentation or Training. */
    key => {
      // Only the page chosen shows.
      for (const [id, node] of Object.entries(pages)) node.hidden = id !== key;
    }
  );
  dialog.append(bar, notes, quiz);
}
