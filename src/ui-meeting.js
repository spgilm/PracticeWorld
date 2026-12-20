"use strict";
/** My meeting: six short parts, saved in this browser, then a one-page summary to print or read aloud. */
function openMyMeeting() {
  const K = meetingKit, KEY = "practiceworld.meeting.v1";
  const dialog = dayWorkspace.open("My meeting");
  dialog.classList.add("lessons", "my-meeting");
  const body = el("div");
  dialog.append(body);
  let plan = K.clean(null);
  try { plan = K.clean(JSON.parse(localStorage.getItem(KEY) || "null")); } catch { /* fresh plan */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(plan)); return true; } catch { return false; } };

  function checks(name, ideas, chosen) {
    const set = el("fieldset", undefined, "interview-strengths");
    set.append(el("legend", "Pick what fits"));
    for (const idea of ideas) {
      const label = el("label", undefined, "interview-check"), box = el("input");
      box.type = "checkbox"; box.name = name; box.value = idea; box.checked = chosen.includes(idea);
      label.append(box, document.createTextNode(" " + idea));
      set.append(label);
    }
    return set;
  }

  function part(index) {
    if (index >= K.parts.length) return summary();
    const [id, title, prompt, starters] = K.parts[index];
    const heading = el("h3", title + " · Part " + (index + 1) + " of " + K.parts.length);
    heading.tabIndex = -1;
    const form = el("form", undefined, "meeting-part");
    if (id === "goals" || id === "people") {
      const ideas = id === "goals" ? K.goalIdeas : K.peopleIdeas, other = id === "goals" ? "otherGoal" : "otherPeople";
      const field = el("label", id === "goals" ? "Another goal" : "Someone else", "vs-field"), input = el("input");
      input.name = other; input.value = plan[other]; input.maxLength = id === "goals" ? 80 : 120;
      field.append(input);
      form.append(checks(id, ideas, plan[id]), field);
    } else {
      const field = el("label", prompt, "vs-field"), area = el("textarea");
      area.name = id; area.rows = 4; area.maxLength = 400; area.value = plan[id];
      const starterBox = el("div", undefined, "interview-starters");
      for (const s of starters) starterBox.append(button(s.trim(), () => { area.value = (area.value ? area.value.trimEnd() + " " : "") + s; area.focus(); }));
      field.append(area);
      form.append(starterBox, field);
    }
    const keep = () => {
      const data = new FormData(form);
      if (id === "goals" || id === "people") { plan[id] = data.getAll(id); plan[id === "goals" ? "otherGoal" : "otherPeople"] = data.get(id === "goals" ? "otherGoal" : "otherPeople") || ""; }
      else plan[id] = data.get(id) || "";
      plan = K.clean(plan); save();
    };
    form.addEventListener("submit", e => { e.preventDefault(); keep(); part(index + 1); });
    const next = el("button", index + 1 < K.parts.length ? "Next part" : "See my summary", "vs-primary"); next.type = "submit";
    const nav = el("div", undefined, "vs-actions");
    const back = button("Back", () => { keep(); part(index - 1); }); back.disabled = index === 0;
    nav.append(back, next);
    form.append(nav);
    body.replaceChildren(heading, id === "goals" || id === "people" ? el("p", prompt, "vs-note") : el("span"), form);
    heading.focus();
  }

  function summary() {
    const heading = el("h3", "My meeting summary");
    heading.tabIndex = -1;
    const lines = K.summary(plan), list = el("dl", undefined, "print-about meeting-summary");
    for (const [title, value] of lines) list.append(el("dt", title), el("dd", value));
    body.replaceChildren(heading,
      lines.length ? list : el("p", "Nothing filled in yet."),
      el("p", "At your meeting, you can read this out loud or hand it to the person leading the meeting.", "vs-note"),
      button("Practice saying it", () => practiceAudio.readText(lines.map(([t, v]) => t + ". " + v + ".").join(" "))),
      button("Print my meeting summary", () => { const copy = list.cloneNode(true); printSheet("My meeting", [copy]); }, "vs-primary"),
      button("Change my answers", () => part(0)),
      button("Start over", () => { plan = K.clean(null); save(); part(0); }));
    heading.focus();
  }

  const heading = el("h3", "Lead your own meeting");
  heading.tabIndex = -1;
  body.append(heading, el("p", "A planning meeting (sometimes called an ISP or IEP meeting) is about you. Fill in six short parts. Your answers are saved only in this browser.", "vs-note"),
    button("Start", () => part(0), "vs-primary"), K.summary(plan).length ? button("See my summary", summary) : el("span"));
}
