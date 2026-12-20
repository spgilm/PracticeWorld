"use strict";
/** Interview studio: practice questions with starters and feedback, a mock interview, and a printable strengths sheet. */
function openInterviewStudio() {
  const K = interviewKit, KEY = "practiceworld.interview.v1";
  const dialog = dayWorkspace.open("Interview studio");
  dialog.classList.add("lessons", "interview-studio");
  const body = el("div");
  let profile = K.cleanProfile(null);
  try { profile = K.cleanProfile(JSON.parse(localStorage.getItem(KEY) || "null")); } catch { /* not saved */ }
  const status = () => { const s = el("div", undefined, "interview-feedback"); s.setAttribute("role", "status"); return s; };
  const tabs = pageChoices("Interview studio parts", [["practice", "Practice questions"], ["mock", "Mock interview"], ["strengths", "My strengths"]], "practice", key => {
    ({ practice, mock, strengths })[key]();
  });
  dialog.append(tabs, body);

  /** One answer box with starters that add words to the answer. */
  function answerBox(question, value = "") {
    const wrap = el("div", undefined, "interview-answer");
    const label = el("label", "My answer", "vs-field");
    const area = el("textarea");
    area.rows = 4; area.maxLength = 800; area.value = value;
    label.append(area);
    const starters = el("div", undefined, "interview-starters");
    starters.setAttribute("role", "group");
    starters.setAttribute("aria-label", "Answer starters");
    for (const s of question.starters) starters.append(button(s.trim(), () => { area.value = (area.value ? area.value.trimEnd() + " " : "") + s; area.focus(); }));
    wrap.append(el("p", "Tip: " + question.tip, "vs-note"), starters, label);
    return { wrap, area };
  }
  function showNotes(box, id, text) {
    const result = K.review(id, text);
    const list = el("ul");
    for (const n of result.notes) list.append(el("li", n));
    box.replaceChildren(el("strong", result.good ? "Nice work." : "Try this:"), list);
  }

  function practice(selected) {
    const list = el("div", undefined, "interview-questions");
    for (const question of K.questions) list.append(button(question.q, () => practice(question.id), "lesson-entry" + (question.id === selected ? " is-current" : "")));
    body.replaceChildren(el("h3", "Practice questions"), el("p", "Pick a question. Type an answer or tap a starter, then check it.", "vs-note"), list);
    if (!selected) return;
    const question = K.find(selected), box = el("section", undefined, "interview-card"), feedback = status();
    const heading = el("h4", question.q);
    heading.tabIndex = -1;
    const { wrap, area } = answerBox(question);
    box.append(heading, wrap, button("Check my answer", () => showNotes(feedback, question.id, area.value), "vs-primary"),
      button("Read the question aloud", () => practiceAudio.readText(question.q)), feedback);
    body.append(box);
    heading.focus();
  }

  function mock() {
    const answers = [];
    function ask(i) {
      if (i >= K.mock.length) return summary();
      const question = K.find(K.mock[i]);
      const heading = el("h3", "Mock interview · Question " + (i + 1) + " of " + K.mock.length);
      heading.tabIndex = -1;
      const { wrap, area } = answerBox(question);
      body.replaceChildren(heading, sceneWithPeople("office", "role-scene", ["Pat"]), el("p", "Pat asks: “" + question.q + "”", "lesson-prompt"), wrap,
        button(i + 1 < K.mock.length ? "Next question" : "Finish the interview", () => { answers.push([question, area.value]); ask(i + 1); }, "vs-primary"),
        button("Read the question aloud", () => practiceAudio.readText(question.q)));
      heading.focus();
    }
    function summary() {
      const heading = el("h3", "Mock interview · How it went");
      heading.tabIndex = -1;
      const list = el("ol", undefined, "interview-summary");
      for (const [question, answer] of answers) {
        const li = el("li"), notes = el("ul");
        for (const n of K.review(question.id, answer).notes) notes.append(el("li", n));
        li.append(el("strong", question.q), el("p", answer.trim() || "(No answer)"), notes);
        list.append(li);
      }
      body.replaceChildren(heading, el("p", "Pat says: “Thank you for coming in today.” Here are your answers with tips.", "lesson-outcome"), list,
        button("Print my answers", () => {
          const sheet = el("ol", undefined, "print-about");
          for (const [question, answer] of answers) { const li = el("li"); li.append(el("strong", question.q), el("p", answer.trim() || "(No answer)")); sheet.append(li); }
          printSheet("My interview answers", [sheet]);
        }), button("Start again", () => mock(), "vs-primary"));
      heading.focus();
    }
    ask(0);
  }

  function strengths() {
    const form = el("form", undefined, "interview-strengths");
    const picks = el("fieldset");
    picks.append(el("legend", "What I am good at"));
    for (const s of K.strengths) {
      const label = el("label", undefined, "interview-check"), box = el("input");
      box.type = "checkbox"; box.name = "strengths"; box.value = s; box.checked = profile.strengths.includes(s);
      label.append(box, document.createTextNode(" " + s));
      picks.append(label);
    }
    form.append(picks);
    for (const [key, legend, options] of K.prefs) {
      const set = el("fieldset");
      set.append(el("legend", legend));
      for (const option of options) {
        const label = el("label", undefined, "interview-check"), radio = el("input");
        radio.type = "radio"; radio.name = key; radio.value = option; radio.checked = profile.choice[key] === option;
        label.append(radio, document.createTextNode(" " + option));
        set.append(label);
      }
      form.append(set);
    }
    const jobs = el("label", "Jobs I want to try", "vs-field"), area = el("textarea");
    area.name = "jobs"; area.rows = 2; area.maxLength = 200; area.value = profile.jobs;
    jobs.append(area);
    const save = el("button", "Save my strengths", "vs-primary"); save.type = "submit";
    const note = status();
    form.append(jobs, save, note);
    form.addEventListener("submit", event => {
      event.preventDefault();
      const data = new FormData(form);
      profile = K.cleanProfile({ strengths: data.getAll("strengths"), choice: Object.fromEntries(K.prefs.map(([key]) => [key, data.get(key)])), jobs: data.get("jobs") });
      try { localStorage.setItem(KEY, JSON.stringify(profile)); note.textContent = "Saved in this browser."; } catch { note.textContent = "This browser is not saving right now."; }
    });
    const print = button("Print my strengths", () => {
      const list = el("dl", undefined, "print-about");
      list.append(el("dt", "What I am good at"), el("dd", profile.strengths.join(", ") || "Not filled in yet"));
      for (const [key, legend] of K.prefs) if (profile.choice[key]) list.append(el("dt", legend), el("dd", profile.choice[key]));
      if (profile.jobs) list.append(el("dt", "Jobs I want to try"), el("dd", profile.jobs));
      printSheet("My strengths", [list]);
    });
    body.replaceChildren(el("h3", "My strengths"), el("p", "Pick what fits you. Bring the printed sheet to a job interview or a planning meeting.", "vs-note"), form, print);
  }
}
