/** Show the same local voice route used for staff narration. */
function staffVoiceNotice() {
  const note = el("p", undefined, "vs-note staff-voice");
  note.setAttribute("aria-live", "polite");
  /** Says which voice reads staff words in the chosen language. */
  function update() {
    const route = practiceLanguage.voiceRoute();
    const label = practiceLanguage.LANGS.find(row => row[0] === practiceLanguage.current())[1];
    note.textContent = !route
      ? practiceLanguage.systemVoiceAvailable()
        ? staffT("No local voice is available. The device may read authored training text using its system voice.")
        : staffT("No matching voice or English voice is available on this device.")
      : route === practiceLanguage.current()
        ? staffT("Voice on this device · {language}", { language: label })
        : staffT("No {language} voice on this device. Reading in English.", { language: label });
  }
  update();
  return { note, update };
}

/** The staff glossary: search the terms and read what they mean. */
function renderGlossary(page, back, openCourse) {
  stopSpeech();
  const heading = el("h3", staffT("Staff glossary"));
  heading.tabIndex = -1;
  const input = el("input");
  input.type = "search";
  input.setAttribute("aria-label", staffT("Search terms"));
  const label = el("label", staffT("Search terms"), "vs-field");
  label.append(input);
  const results = el("div", undefined, "staff-terms");
  const count = el("p");
  count.setAttribute("role", "status");
  count.tabIndex = -1;
  const nav = el("div", undefined, "day-actions");
  const limit = 5;
  /** Shows the matching terms a page at a time, each with read aloud and a way to its course. */
  function show(start, focus = false) {
    stopSpeech();
    const hits = staffGlossary.search(input.value, staffT);
    const end = Math.min(hits.length, start + limit);
    count.textContent = hits.length
      ? staffT("Terms {start}–{end} of {total}", { start: start + 1, end, total: hits.length })
      : staffT("No terms found. Try a shorter word.");
    results.replaceChildren();
    // One card for each term on this page of results: the term, its meaning, Read aloud, and its course.
    for (const { id, line } of hits.slice(start, end)) {
      const [term, meaning] = staffT(line).split(" — ");
      const card = el("section");
      const course = staffAcademy.courses.find(c => c.id === id);
      const read = button(staffT("Read aloud"), () => practiceLanguage.read(line));
      read.setAttribute("aria-label", staffT("Read {term} aloud", { term }));
      /** Opens the course this term comes from. Coming back shows the glossary again. */
      const go = button(staffT(course.title), () =>
        /** Back from the course: the glossary again, with focus on the same button. */
        openCourse(course, () => {
          mount();
          go.focus();
        })
      );
      card.append(el("h4", term), el("p", meaning), read, go);
      results.append(card);
    }
    nav.replaceChildren();
    if (start) nav.append(button(staffT("Previous terms"), () => show(start - limit, true)));
    if (end < hits.length) nav.append(button(staffT("Next terms"), () => show(end, true)));
    if (focus) count.focus();
  }
  /** Shows the glossary: search box, count, results, page buttons and Back. */
  function mount() {
    page.replaceChildren(heading, label, count, results, nav, button(staffT("Back to courses"), back));
  }
  input.addEventListener("input", () => show(0));
  mount();
  show(0);
  heading.focus();
}
