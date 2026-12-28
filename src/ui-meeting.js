"use strict";
/** My meeting: six short parts, saved in this browser, then a one-page summary to print or read aloud. */
function openMyMeeting() {
  const K = meetingKit,
    KEY = "practiceworld.meeting.v1";
  const dialog = dayWorkspace.open("My meeting");
  dialog.classList.add("lessons", "my-meeting");
  const body = el("div");
  dialog.append(body);
  let plan = K.clean(null);
  try {
    plan = K.clean(JSON.parse(localStorage.getItem(KEY) || "null"));
  } catch {
    /* fresh plan */
  }
  /** Saves the meeting plan on this device. Returns false when the browser won't store it. */
  const save = () => {
    try {
      localStorage.setItem(KEY, JSON.stringify(plan));
      return true;
    } catch {
      return false;
    }
  };

  /** Checkboxes for ideas that fit, with the chosen ones already ticked. */
  function checks(name, ideas, chosen) {
    const set = el("fieldset", undefined, "interview-strengths");
    set.append(el("legend", "Pick what fits"));
    // A checkbox for each idea, ticked if it was picked before.
    for (const idea of ideas) {
      const label = el("label", undefined, "interview-check"),
        box = el("input");
      box.type = "checkbox";
      box.name = name;
      box.value = idea;
      box.checked = chosen.includes(idea);
      label.append(box, document.createTextNode(" " + idea));
      set.append(label);
    }
    return set;
  }

  /** One part of planning my meeting: the question, ideas to pick or my own words, then the next part. */
  function part(index) {
    if (index >= K.parts.length) return summary();
    const [id, title, prompt, starters] = K.parts[index];
    const heading = el("h3", title + " · Part " + (index + 1) + " of " + K.parts.length);
    heading.tabIndex = -1;
    const form = el("form", undefined, "meeting-part");
    if (id === "goals" || id === "people") {
      const ideas = id === "goals" ? K.goalIdeas : K.peopleIdeas,
        other = id === "goals" ? "otherGoal" : "otherPeople";
      const field = el("label", id === "goals" ? "Another goal" : "Someone else", "vs-field"),
        input = el("input");
      input.name = other;
      input.value = plan[other];
      input.maxLength = id === "goals" ? 80 : 120;
      field.append(input);
      form.append(checks(id, ideas, plan[id]), field);
    } else {
      const field = el("label", prompt, "vs-field"),
        area = el("textarea");
      area.name = id;
      area.rows = 4;
      area.maxLength = 400;
      area.value = plan[id];
      const starterBox = el("div", undefined, "interview-starters");
      // A button for each way to start a sentence.
      for (const s of starters)
        starterBox.append(
          /** Adds the start of the sentence and goes on typing. */
          button(s.trim(), () => {
            area.value = (area.value ? area.value.trimEnd() + " " : "") + s;
            area.focus();
          })
        );
      field.append(area);
      form.append(starterBox, field);
    }
    /** Keeps what was entered in this part of the plan. */
    const keep = () => {
      const data = new FormData(form);
      if (id === "goals" || id === "people") {
        plan[id] = data.getAll(id);
        plan[id === "goals" ? "otherGoal" : "otherPeople"] = data.get(id === "goals" ? "otherGoal" : "otherPeople") || "";
      } else plan[id] = data.get(id) || "";
      plan = K.clean(plan);
      save();
    };
    /** Keeps this part's answers and goes to the next part. */
    form.addEventListener("submit", e => {
      e.preventDefault();
      keep();
      part(index + 1);
    });
    const next = el("button", index + 1 < K.parts.length ? "Next part" : "See my summary", "vs-primary");
    next.type = "submit";
    const nav = el("div", undefined, "vs-actions");
    /** Keeps this part's answers and goes back one. */
    const back = button("Back", () => {
      keep();
      part(index - 1);
    });
    back.disabled = index === 0;
    nav.append(back, next);
    form.append(nav);
    body.replaceChildren(heading, id === "goals" || id === "people" ? el("p", prompt, "vs-note") : el("span"), form);
    heading.focus();
  }

  /** My meeting summary: the plan in a few lines, to practice saying, hand over or print. */
  function summary() {
    const heading = el("h3", "My meeting summary");
    heading.tabIndex = -1;
    const lines = K.summary(plan),
      list = el("dl", undefined, "print-about meeting-summary");
    // Each part filled in, as a heading and what was written.
    for (const [title, value] of lines) list.append(el("dt", title), el("dd", value));
    body.replaceChildren(
      heading,
      lines.length ? list : el("p", "Nothing filled in yet."),
      el("p", "At your meeting, you can read this out loud or hand it to the person leading the meeting.", "vs-note"),
      button("Practice saying it", () => practiceAudio.readText(lines.map(([t, v]) => t + ". " + v + ".").join(" "))),
      button(
        "Print my meeting summary",
        /** Prints the plan. */
        () => {
          const copy = list.cloneNode(true);
          printSheet("My meeting", [copy]);
        },
        "vs-primary"
      ),
      ...(lines.length ? [button("Present my meeting", () => present(0))] : []),
      button("Who will do what", promises),
      button("Change my answers", () => part(0)),
      /** Starts the meeting plan over. */
      button("Start over", () => {
        plan = K.clean(null);
        save();
        part(0);
      })
    );
    heading.focus();
  }

  /** Big pages with one idea each. The person moves them on, or hands over to someone. */
  function present(at) {
    const pages = K.slides(plan),
      [title, text] = pages[at],
      heading = el("h3", title),
      slide = el("div", undefined, "meeting-slide"),
      nav = el("div", undefined, "day-actions");
    heading.tabIndex = -1;
    dialog.classList.add("is-presenting");
    slide.append(heading, el("p", text), el("p", "Page " + (at + 1) + " of " + pages.length, "slide-count"));
    /** Leaves showing the slides and goes back to the plan. */
    const leave = () => {
      dialog.classList.remove("is-presenting");
      summary();
    };
    if (at) nav.append(button("Back", () => present(at - 1)));
    nav.append(
      at + 1 < pages.length
        ? button("Next page", () => present(at + 1), "vs-primary")
        : button(
            "Write down who will do what",
            /** Leaves the slides and goes to Who will do what. */
            () => {
              dialog.classList.remove("is-presenting");
              promises();
            },
            "vs-primary"
          ),
      button("Read aloud", () => practiceAudio.readText(title + ". " + text)),
      button("Someone else’s turn to talk", () => announce("Okay. Press Next page when you are ready to go on.")),
      button("Stop presenting", leave)
    );
    body.replaceChildren(slide, nav);
    heading.focus();
  }
  /** After the meeting: promises with a name and a day. */
  function promises() {
    /** Who will do what: the promises made at the meeting, each with a person and a date, and a box to tick when done. */
    const heading = el("h3", "Who will do what"),
      list = el("ul", undefined, "promise-list"),
      form = el("form", undefined, "meeting-part"),
      field = (label, name, type) => {
        const l = el("label", label, "vs-field"),
          i = el("input");
        i.name = name;
        i.type = type || "text";
        i.maxLength = name === "what" ? 120 : 40;
        l.append(i);
        return l;
      };
    heading.tabIndex = -1;
    const when = by => (by ? " by " + new Date(by + "T12:00").toLocaleDateString("en-US", { month: "long", day: "numeric" }) : "");
    /** One promise with a checkbox for done and a way to remove it. */
    plan.promises.forEach((p, i) => {
      const li = el("li"),
        label = el("label"),
        box = el("input");
      box.type = "checkbox";
      box.checked = p.done;
      /** Ticks this promise done, or not, and saves it. */
      box.onchange = () => {
        p.done = box.checked;
        save();
      };
      label.append(box, document.createTextNode(" " + (p.who || "Someone") + ": " + p.what + when(p.by)));
      li.append(
        label,
        /** Removes this promise, with Undo. */
        button("Remove", () => {
          const [gone] = plan.promises.splice(i, 1);
          save();
          promises();
          /** Puts the promise back where it was. */
          undoNote("That promise was removed.", () => {
            plan.promises.splice(i, 0, gone);
            save();
            promises();
          });
        })
      );
      li.querySelector("button").setAttribute("aria-label", "Remove: " + p.what);
      list.append(li);
    });
    form.append(field("Who?", "who"), field("What will they do?", "what"), field("By when? (optional)", "by", "date"));
    const add = el("button", "Add it to the list", "vs-primary");
    add.type = "submit";
    form.append(add);
    /** Adds a promise, if it says what will be done. */
    form.addEventListener("submit", e => {
      e.preventDefault();
      const data = new FormData(form);
      if (!String(data.get("what")).trim()) {
        form.elements.what.focus();
        return;
      }
      plan.promises.push({ who: data.get("who"), what: data.get("what"), by: data.get("by"), done: false });
      plan = K.clean(plan);
      save();
      promises();
      announce("Added.");
    });
    body.replaceChildren(
      heading,
      plan.promises.length ? list : el("p", "Nothing here yet. Add what people said they would do."),
      form,
      ...(plan.promises.length
        ? [
            /** Prints the list of promises, ticked or not. */
            button("Print the list", () => {
              const ul = el("ul");
              // One line for each promise: done or not, who, what and by when.
              for (const p of plan.promises)
                ul.append(el("li", (p.done ? "☑ " : "☐ ") + (p.who || "Someone") + ": " + p.what + when(p.by)));
              printSheet("Who will do what", [ul]);
            })
          ]
        : []),
      button("Back to my summary", summary)
    );
    heading.focus();
  }

  const heading = el("h3", "Lead your own meeting");
  heading.tabIndex = -1;
  body.append(
    heading,
    el(
      "p",
      "A planning meeting (sometimes called an ISP or IEP meeting) is about you. Fill in six short parts. Your answers are saved only in this browser.",
      "vs-note"
    ),
    button("Start", () => part(0), "vs-primary"),
    K.summary(plan).length ? button("See my summary", summary) : el("span")
  );
}
