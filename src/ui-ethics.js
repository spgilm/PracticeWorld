/** ui-ethics.js — The ethics code screen in the Staff academy: nine parts, one situation each, and the courses that practice it. */
function renderEthics(page, back, openCourse) {
  const X = ethicsCode,
    /** Stops any reading aloud and shows new things on the page. */
    frame = (...nodes) => {
      stopSpeech();
      page.replaceChildren(...nodes);
    };
  /** The ethics code: its parts as a list to open. */
  function list(from) {
    const heading = el("h3", staffT("Ethics code"));
    heading.tabIndex = -1;
    const link = el("a", staffT("Read the full code"));
    link.href = X.source[1];
    link.target = "_blank";
    link.rel = "noopener";
    const more = el("p");
    more.append(link);
    const parts = el("ol", undefined, "ethics-parts");
    // A button for each part of the code of ethics.
    for (const p of X.parts) {
      const b = button("", () => one(p), "ethics-part");
      b.dataset.part = p.id;
      b.append(el("strong", staffT(p.name)), el("span", staffT(p.about)));
      const item = el("li");
      item.append(b);
      parts.append(item);
    }
    frame(
      heading,
      el(
        "p",
        staffT(
          "Direct support professionals have a national ethics code. It was revised in June 2026. Here are its nine parts in our own words."
        )
      ),
      more,
      parts,
      button(staffT("Back to courses"), back)
    );
    ((from && parts.querySelector('[data-part="' + from + '"]')) || heading).focus();
  }
  /** One part of the ethics code: what it is about, a What would you do? question, the courses that practice it, and previous and next. */
  function one(p) {
    const at = X.parts.indexOf(p),
      heading = el("h3", staffT(p.name));
    heading.tabIndex = -1;
    const answer = el("p", undefined, "lesson-feedback");
    answer.setAttribute("role", "status");
    answer.hidden = true;
    const choices = el("div", undefined, "lesson-choices");
    // The order changes from part to part, so the better choice isn't always first.
    for (const c of at % 2 ? [...p.choices].reverse() : p.choices)
      choices.append(
        button(
          staffT(c.label),
          /** Marks this answer as picked and shows whether it fits. */
          event => {
            // Only the answer just picked is pressed.
            for (const b of choices.children) b.setAttribute("aria-pressed", String(b === event.currentTarget));
            answer.hidden = false;
            answer.dataset.result = c.fits ? "correct" : "retry";
            answer.textContent = staffT(c.why);
          },
          "lesson-answer"
        )
      );
    const courses = el("div", undefined, "ethics-courses");
    // A button for each course that teaches this part. Coming back shows the part again.
    for (const id of X.coursesFor(p.id)) {
      const c = staffAcademy.courses.find(x => x.id === id);
      const b = button(staffT(c.title), () => openCourse(c, () => one(p)), "ethics-course");
      b.dataset.course = id;
      courses.append(b);
    }
    const nav = el("div", undefined, "day-actions");
    if (at > 0) nav.append(button(staffT("Previous part"), () => one(X.parts[at - 1])));
    if (at < X.parts.length - 1) nav.append(button(staffT("Next part"), () => one(X.parts[at + 1]), "vs-primary"));
    nav.append(
      button(staffT("Read aloud"), () => practiceLanguage.read([p.name, p.about, p.text])),
      button(staffT("All nine parts"), () => list(p.id))
    );
    frame(
      heading,
      el("p", staffT("Part {n} of {total}", { n: at + 1, total: X.parts.length }), "vs-note"),
      el("p", staffT(p.about), "lesson-prompt"),
      el("h4", staffT("What would you do?")),
      el("p", staffT(p.text)),
      choices,
      answer,
      el("h4", staffT("Courses that practice this")),
      courses,
      nav
    );
    heading.focus();
  }
  list();
}
