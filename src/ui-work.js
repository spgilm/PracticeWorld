/** ui-work.js — Work and careers: career explorer, resume builder, job application, a full workday,
 * benefits basics, job coach mode and video modeling on My day steps. */

/** The job tracks, such as grocery or office: each has a name and a routine of steps. */
const workTracks = () => jobCommunity.tracks;
/** A row for one kind of job, with a picture of where the work is and who is there. */
const trackEntry = ([, title, , , setting, cast], open) => pictureEntry(sceneWithPeople(setting, "practice-thumbnail", cast), title, open);
/** Career explorer: what a job is like, the skills it uses and what to try next. */
function openCareers(id, task) {
  const dialog = dayWorkspace.open("Career explorer");
  dialog.classList.add("lessons", "careers");
  const page = el("div");
  dialog.append(page);
  const D = jobShadow;
  let chosen = [],
    expanded = false,
    filter = Object.hasOwn(D.tasks, task) ? task : "";
  /** Interests narrow the list. The optional task from a shadow can be removed in one press. */
  function list(focus) {
    const interests = interestTags.list.filter(x => careerCards.cards.some(c => c.tags.includes(x.id))),
      /** Show four interests before the jobs. More options stay open while their choices change. */
      row = (title, items) =>
        pickRow(
          title,
          items.map(i => [i.id, i.label, i.pic]),
          () => chosen,
          v => {
            expanded = more.open;
            chosen = chosen.includes(v) ? chosen.filter(x => x !== v) : [...chosen, v];
            list(v);
          },
          true
        ),
      chips = row("Filter by interest", interests.slice(0, 4)),
      more = el("details", undefined, "setting-fold"),
      extra = interests.slice(4),
      active = extra.filter(i => chosen.includes(i.id)),
      grid = el("div", undefined, "main-street-grid"),
      likes = D.load(localStorage),
      matches = D.sort(D.matching(careerCards.filter(chosen), filter), likes),
      note = el(
        "p",
        matches.length
          ? matches.length + (matches.length === 1 ? " job." : " jobs.") + " Pick interests to narrow the list."
          : "No jobs match both. Change an interest or remove the task.",
        "vs-note"
      );
    note.tabIndex = -1;
    more.open = expanded;
    more.append(
      el("summary", "See more interests" + (active.length ? " (" + active.length + " picked)" : "")),
      row("More interests", extra)
    );
    more.ontoggle = () => {
      if (more.isConnected) expanded = more.open;
    };
    // Every matching job keeps its own saved preference, including a condition.
    for (const c of matches) {
      const b = button("", () => card(c), "main-street-place");
      b.dataset.career = c.id;
      b.append(sceneWithPeople(c.setting, "practice-thumbnail", []), el("span", c.title));
      if (likes[c.id]) b.append(el("span", D.describe(likes[c.id]), "career-feel"));
      grid.append(b);
    }
    page.replaceChildren(note);
    if (filter) {
      const line = el("p", undefined, "helper-line");
      line.append(
        el("span", "Task: " + D.tasks[filter][0]),
        button("Show all jobs", () => {
          filter = "";
          chosen = [];
          expanded = false;
          list(true);
        })
      );
      page.append(line);
    }
    page.append(chips);
    if (extra.length) page.append(more);
    page.append(grid);
    if (focus) {
      (page.querySelector('[data-value="' + focus + '"]') || note).focus();
      announce(note.textContent);
    }
  }
  /** One job. The buttons at the end lead to practice for it. */
  function card(c) {
    const tries = el("div", undefined, "lesson-choices");
    if (jobShadow.find(c.id)) tries.append(button("Follow a day in this job", () => openJobShadow(c.id), "lesson-entry"));
    // Ways to try this job, starting with its hands-on tasks.
    for (const id of c.links.task || []) tries.append(button("Try it with your hands", () => openJobTasks(id), "lesson-entry"));
    // Its job tracks, with the steps of a real day.
    for (const t of c.links.track || []) {
      const track = workTracks().find(x => x[0] === t);
      if (track)
        tries.append(
          button(
            "Try it: " + track[1] + " job track",
            () => {
              dialog.close();
              openSkillsPractice();
              setTimeout(() => {
                const d = document.querySelector("dialog.skills-practice");
                d?.querySelector('button[data-page="tracks"]')?.click();
                d?.querySelector('[data-track="' + t + '"]')?.click();
              }, 0);
            },
            "lesson-entry"
          )
        );
    }
    // The stories that take place in this job.
    for (const id of c.links.story || []) {
      const s = jobCommunity.stories.find(x => x.id === id);
      if (s)
        tries.append(
          button(
            "Try it: " + s.title,
            () => {
              dialog.close();
              openSkillsPractice(id);
            },
            "lesson-entry"
          )
        );
    }
    const games = { memory: openMemoryGame, find: openFindGame, route: openRouteGame, sort: openSortGame, lemonade: openLemonadeStand };
    // Games that use the same skill, if the game exists.
    for (const id of c.links.game || [])
      if (games[id])
        tries.append(
          button(
            "Try it: " + playCorner.tiles.find(t => t.id === id)?.label,
            () => {
              dialog.close();
              games[id]();
            },
            "lesson-entry"
          )
        );
      else if (dayKit.practiceTargets.includes(id))
        tries.append(
          button(
            "Try it: " + id,
            () => {
              dialog.close();
              launchPractice(id);
            },
            "lesson-entry"
          )
        );
    // Places in town where this job happens.
    for (const id of c.links.place || [])
      tries.append(
        button(
          "Try it: visit",
          () => {
            dialog.close();
            launchPractice(id);
          },
          "lesson-entry"
        )
      );
    const skills = el("ul");
    c.skills.forEach(s => skills.append(el("li", s)));
    const h = el("h3", c.title);
    h.tabIndex = -1;
    page.replaceChildren(
      h,
      sceneWithPeople(c.setting, "role-scene", []),
      photoPack.figure(c.setting),
      el("p", "A day looks like: " + c.day),
      el("h4", "Skills you use"),
      skills,
      el("h4", "Try it"),
      tries,
      el("h4", "What do you think?"),
      jobPreference(c.id),
      button(filter ? "Back to matching jobs" : "Back to all jobs", () => list(true))
    );
    h.focus();
  }
  const wanted = careerCards.find(id);
  if (wanted) card(wanted);
  else list();
}

/** One answer per job across the shadow and explorer. A failed save leaves the last answer selected. */
function jobPreference(id) {
  const D = jobShadow,
    box = el("div"),
    note = el("p", undefined, "vs-note"),
    fold = el("details", undefined, "setting-fold");
  let likes = D.load(localStorage);
  note.setAttribute("role", "status");
  const selected = () => [likes[id]];
  /** Either group replaces the other. Choosing the same answer takes it back. */
  function choose(value) {
    const before = D.load(localStorage),
      next = D.say(before, id, before[id] === value ? "" : value);
    if (!D.save(localStorage, next)) {
      likes = before;
      note.textContent = "This browser couldn’t save that. Try again.";
    } else {
      likes = next;
      note.textContent = D.describe(next[id]) || "Taken back.";
    }
    // Refresh both rows even when a saved condition was replaced by an ordinary like.
    for (const b of box.querySelectorAll("[data-value]")) b.setAttribute("aria-pressed", String(b.dataset.value === likes[id]));
  }
  fold.append(
    el("summary", "Only if I have help"),
    el("p", "You could ask about this. Nobody has agreed yet."),
    pickRow("Help I would need", D.supports, selected, choose)
  );
  fold.open = !!D.condition(likes[id]);
  note.textContent = D.describe(likes[id]);
  box.append(pickRow("What do you think?", D.answers, selected, choose), fold, note);
  return box;
}

/** Make a resume step by step. It stays on this device. The person can print it. */
function openResume() {
  const R = resumeKit;
  const dialog = dayWorkspace.open("My resume");
  dialog.classList.add("lessons", "resume");
  const body = el("div");
  dialog.append(el("p", "Nothing is required. Your resume stays on this device.", "vs-note"), body);
  let r = R.load(),
    step = 0;
  /** Keeps the resume on this device. Every change saves by itself. */
  const save = () => R.save(r);
  const steps = [
    [
      "Your name (optional)",
      /** The name and contact step. Every box is optional. */
      () => {
        const box = el("div");
        const name = el("input");
        name.id = "resume-name";
        name.value = r.name;
        name.maxLength = R.LIMITS.name;
        name.oninput = () => {
          r.name = name.value;
          save();
        };
        const contact = el("input");
        contact.id = "resume-contact";
        contact.value = r.contact;
        contact.maxLength = R.LIMITS.ref;
        contact.oninput = () => {
          r.contact = contact.value;
          save();
        };
        const l1 = el("label", "Name", "vs-field");
        l1.append(name);
        const l2 = el("label", "Phone or email (optional)", "vs-field");
        l2.append(contact);
        box.append(l1, l2);
        return box;
      }
    ],
    [
      "Skills",
      () => {
        const box = el("div", undefined, "goal-grid");
        // A button for each skill. Pressing it adds the skill to the resume, or takes it off.
        for (const s of R.skillChips) {
          const on = r.skills.includes(s);
          const b = button(
            s,
            () => {
              r.skills = on ? r.skills.filter(x => x !== s) : [...r.skills, s];
              r = R.clean(r);
              save();
              draw();
            },
            "goal-tile" + (on ? " is-on" : "")
          );
          b.setAttribute("aria-pressed", String(on));
          box.append(b);
        }
        return box;
      }
    ],
    [
      "Experience",
      /** The work and volunteering step: what is listed so far, each with Remove, and a form to add one. */
      () => {
        const box = el("div");
        // What was added so far, each with a button to remove it.
        for (const [i, e] of r.experience.entries())
          box.append(
            el("p", [e.role, e.place, e.when].filter(Boolean).join(", "), "resume-line"),
            button("Remove", () => {
              const [gone] = r.experience.splice(i, 1);
              save();
              draw();
              undoNote("That experience was removed.", () => {
                r.experience.splice(i, 0, gone);
                save();
                draw();
              });
            })
          );
        const kind = el("select");
        kind.id = "exp-kind";
        // The kinds of experience, such as a job or volunteering, as choices in the list.
        for (const [k, l] of R.kinds) {
          const o = el("option", l);
          o.value = k;
          kind.append(o);
        }
        const inputs = { place: "Where", role: "What I did (job title)", when: "When", what: "Tasks" };
        const form = el("div");
        const fields = {};
        const kl = el("label", "Kind", "vs-field");
        kl.append(kind);
        form.append(kl);
        // A box for the place, the job, the dates and the tasks.
        for (const [k, label] of Object.entries(inputs)) {
          const i = el("input");
          i.id = "exp-" + k;
          fields[k] = i;
          const l = el("label", label, "vs-field");
          l.append(i);
          form.append(l);
        }
        form.append(
          button(
            "Add",
            () => {
              r.experience.push({ kind: kind.value, ...Object.fromEntries(Object.entries(fields).map(([k, i]) => [k, i.value])) });
              r = R.clean(r);
              save();
              draw();
            },
            "vs-primary"
          )
        );
        box.append(form);
        return box;
      }
    ],
    [
      "References (optional)",
      () => {
        const box = el("div");
        const t = el("textarea");
        t.id = "resume-refs";
        t.rows = 3;
        t.value = r.references.join("\n");
        t.oninput = () => {
          r.references = t.value.split("\n");
          save();
        };
        const l = el("label", "One person per line, with how to reach them. Ask them first.", "vs-field");
        l.append(t);
        box.append(l);
        return box;
      }
    ],
    [
      "Print",
      () => {
        const box = el("div", undefined, "resume-preview");
        // Each part of the finished resume: its heading, then its lines.
        for (const sec of R.toPrintable(r)) {
          box.append(el("h4", sec.heading));
          for (const line of sec.lines) box.append(el("p", line));
        }
        return box;
      }
    ]
  ];
  /** The step the person is on. */
  function draw() {
    r = R.clean(r);
    const [title, render] = steps[step];
    const h = el("h3", "Step " + (step + 1) + " of " + steps.length + ": " + title);
    h.tabIndex = -1;
    const nav = el("div", undefined, "vs-actions");
    const back = button("Back", () => {
      step--;
      draw();
    });
    back.disabled = step === 0;
    nav.append(
      back,
      step < steps.length - 1
        ? button(
            "Next",
            () => {
              step++;
              draw();
            },
            "vs-primary"
          )
        : button(
            "Print my resume",
            () => {
              const sheet = el("div", undefined, "resume-print");
              // The same parts again on the page to print.
              for (const sec of R.toPrintable(r)) {
                sheet.append(el("h3", sec.heading));
                for (const line of sec.lines) sheet.append(el("p", line));
              }
              printSheet("Resume", [sheet]);
            },
            "vs-primary"
          )
    );
    body.replaceChildren(h, render(), nav);
  }
  draw();
}

/** The two application forms share this picker. Read a saved resume only on request. */
function resumeChoices(online, copy) {
  const J = jobApplication,
    box = el("div"),
    choices = el("div"),
    note = el("p", "", "vs-note"),
    own = button("Fill from my resume", () => show(resumeKit.load(), own)),
    sample = button("Try a sample resume", () => show(J.sample, sample));
  note.setAttribute("role", "status");
  box.append(own, sample, choices, note);
  /** Each time starts empty. The sample stays separate from the player's resume. */
  function show(raw, opener) {
    const rows = J.pieces(raw, online),
      selected = new Set(),
      h = el("h4", opener === sample ? "Avery’s made-up resume" : "My resume");
    h.tabIndex = -1;
    choices.replaceChildren();
    note.textContent = "";
    if (!rows.length) {
      note.textContent = "Your resume is empty. Make it first, or type here.";
      return;
    }
    const next = button(
      "Copy my choices",
      () => {
        if (!copy(J.picked(rows, [...selected]))) {
          note.textContent = "Couldn’t save. Your answers are unchanged. Try again.";
          return;
        }
        choices.replaceChildren();
      },
      "vs-primary"
    );
    next.disabled = true;
    const picks = pickRow(
      "What do you want to copy?",
      rows.map(([id, name, v]) => [id, name + " — " + v]),
      () => [...selected],
      v => {
        if (selected.has(v)) selected.delete(v);
        else selected.add(v);
        next.disabled = !selected.size;
      },
      true
    );
    choices.append(
      h,
      el("p", "Pick what to copy. This replaces what you wrote in those boxes. You can pick each reference separately."),
      picks,
      next,
      button("Copy nothing", () => {
        choices.replaceChildren();
        opener.focus();
        note.textContent = "Nothing copied.";
      })
    );
    h.focus();
  }
  return box;
}

/** A final review shared by both forms. Move one original control into view, then return to its own row. */
function reviewApplication(page, rows, send, opener) {
  const original = [...page.childNodes],
    h = el("h3", "Review my answers"),
    list = el("div", undefined, "job-list");
  h.tabIndex = -1;
  /** Bring back the form with the same controls and the same validation behavior. */
  function back() {
    page.replaceChildren(...original);
    opener.focus();
  }
  // Keep even unanswered questions in place. Nobody has to read a private answer aloud.
  for (const [label, control, read] of rows) {
    const line = el("section", undefined, "form-part"),
      answer = el("p", read() || "Left blank"),
      edit = button("Change", () => {
        const marker = document.createComment("question"),
          title = el("h3", "Change one answer");
        control.before(marker);
        page.replaceChildren(
          title,
          control,
          button(
            "Back to my review",
            () => {
              marker.replaceWith(control);
              answer.textContent = read() || "Left blank";
              review();
              edit.focus();
            },
            "vs-primary"
          )
        );
        const target = control.querySelector('input,textarea,[aria-pressed="true"]') || control.querySelector("button");
        if (target?.getClientRects().length) target.focus();
        else control.querySelector("[data-slot]")?.focus();
      });
    edit.setAttribute("aria-label", "Change " + label[0].toLowerCase() + label.slice(1));
    line.append(el("h4", label), answer, edit);
    list.append(line);
  }
  /** Use the regular Send button so a blank can never bypass the form's checks. */
  function review() {
    page.replaceChildren(
      h,
      list,
      button("Back to the form", back),
      button(
        send.textContent.trim(),
        () => {
          back();
          send.click();
        },
        "vs-primary"
      )
    );
  }
  review();
  h.focus();
}

/** A pretend application form. Nothing is sent. */
function openJobApplication() {
  const J = jobApplication;
  const dialog = dayWorkspace.open("Job application (pretend)");
  dialog.classList.add("lessons", "job-application");
  const KEY = "practiceworld.application.v1";
  /** The application as it was left last time, or an empty one. */
  let form = (() => {
    try {
      return JSON.parse(localStorage.getItem(KEY) || "null") || {};
    } catch {
      return {};
    }
  })();
  form.availability ||= {};
  let shownDay = 0;
  /** Keeps the application on this device. When the device has no room, the page still works. */
  const save = () => {
    try {
      localStorage.setItem(KEY, JSON.stringify(form));
      return true;
    } catch {
      announce("This browser couldn’t save your application.");
      return false;
    }
  };
  const body = el("div");
  dialog.append(el("p", "Practice only: nothing is sent. Greenway Market (pretend) · Stocker.", "vs-note"), body);
  /** The whole form, filled in with what is saved. */
  function draw() {
    const wrap = el("div"),
      rows = [];
    const copy = resumeChoices(false, parts => {
      const before = form;
      form = { ...form, ...parts };
      if (!save()) {
        form = before;
        return false;
      }
      draw();
      body.querySelector("input").focus();
      announce("Copied your choices.");
      return true;
    });
    wrap.append(copy);
    // One box for each question. A longer box for work history and references.
    for (const f of J.fields) {
      const input = f.id === "history" || f.id === "references" ? el("textarea") : el("input");
      input.id = "app-" + f.id;
      input.value = form[f.id] || "";
      input.oninput = () => {
        form[f.id] = input.value;
        save();
      };
      const l = el("label", f.label, "vs-field");
      l.append(input);
      const tip = el("details", undefined, "app-tip");
      tip.append(el("summary", "What if I don't know?"), el("p", f.tip));
      wrap.append(l, tip);
      rows.push([f.label, l, () => input.value]);
    }
    const grid = el("table", undefined, "chore-table");
    grid.append(el("caption", "When can you work?"));
    const head = el("tr");
    head.append(el("th", "Time of day"), ...J.days.map(d => el("th", d)));
    grid.append(head);
    // A row for the morning, the afternoon and the evening.
    for (const p of J.parts) {
      const tr = el("tr");
      tr.append(el("th", p));
      // In each row, a box for each day of the week.
      for (const d of J.days) {
        let on = (form.availability[d] || []).includes(p);
        const b = button(
          on ? "✓" : "",
          () => {
            const list = form.availability[d] || [];
            form.availability[d] = on ? list.filter(x => x !== p) : [...list, p];
            save();
            on = !on;
            b.textContent = on ? "✓" : "";
            b.classList.toggle("is-on", on);
            b.setAttribute("aria-pressed", String(on));
          },
          "chore-cell" + (on ? " is-on" : "")
        );
        b.dataset.slot = d + p;
        b.setAttribute("aria-label", d + " " + p);
        b.setAttribute("aria-pressed", String(on));
        const td = el("td");
        td.append(b);
        tr.append(td);
      }
      grid.append(tr);
    }
    const notes = el("ul", undefined, "app-notes");
    notes.setAttribute("aria-live", "polite");
    const submit = button(
      "Send it (pretend)",
      () => {
        const c = J.check(form);
        notes.replaceChildren(...c.notes.map(n => el("li", n)));
        if (c.ready) {
          body.replaceChildren(
            el("h3", "Application sent (pretend)!"),
            el("p", "In real life, you'd get an email or call. Write down where you applied and the date.", "vs-note"),
            button("Start a new application", () => {
              form = { availability: {} };
              save();
              draw();
            })
          );
        }
      },
      "vs-primary"
    );
    const times = el("div"),
      review = button("Review my answers", () => reviewApplication(body, rows, submit, review));
    times.append(
      weekDays(tableScopes(grid), J.days, shownDay, day => {
        shownDay = day;
      }),
      grid
    );
    rows.push([
      "When can you work?",
      times,
      () => J.days.flatMap(day => (form.availability[day] || []).map(part => day + " " + part)).join(", ")
    ]);
    wrap.append(
      times,
      notes,
      review,
      submit,
      button("Print a paper version", () => {
        const sheet = el("div");
        // The printed form has an empty line to write on for each question.
        for (const f of J.fields) {
          sheet.append(el("p", f.label + ": ______________________________"));
        }
        printSheet("Job application", [sheet]);
      })
    );
    body.replaceChildren(wrap);
  }
  draw();
}

/** A full shift in one job, from arriving to going home. */
function openWorkday() {
  const dialog = dayWorkspace.open("A full workday");
  dialog.classList.add("lessons", "workday");
  const page = el("div");
  dialog.append(page);
  /** Choose the job. */
  function pick() {
    const grid = el("div", undefined, "lesson-choices");
    // A button for each job. Pressing it starts that workday.
    for (const t of workTracks()) grid.append(trackEntry(t, () => play(t)));
    page.replaceChildren(
      el(
        "p",
        "Pick a job. You'll get there, clock in, do four tasks, take a break, handle a change, ask for help and clock out.",
        "vs-note"
      ),
      grid
    );
  }
  /** One shift. `picks` remembers the choice at each step. */
  function play(track) {
    const day = workdaySim.build(track, dayKit.find(track[3]), Date.now() % 3),
      picks = [];
    /** Step `i`, or the summary once the steps are done. */
    const show = i => {
      if (i >= day.steps.length) {
        const s = workdaySim.summary(day, picks);
        const list = el("ol");
        day.steps.forEach((st, k) =>
          list.append(
            el("li", st.prompt + " " + (st.choices[picks[k]].good ? "✓" : "Try this next time: " + st.choices.find(c => c.good).label))
          )
        );
        page.replaceChildren(el("h3", "End of the day"), el("p", s.message), list, button("Another day", pick));
        globalThis.practiceEvents?.emit("game-tried", { id: "workday" });
        return;
      }
      const st = day.steps[i],
        h = el("h3", "Step " + (i + 1) + " of " + day.steps.length);
      h.tabIndex = -1;
      const fb = el("p", undefined, "lesson-feedback");
      fb.setAttribute("role", "status");
      const choices = el("div", undefined, "lesson-choices");
      /** One choice in a step of the work day. Choosing it shows what happens. */
      st.choices.forEach((c, k) =>
        choices.append(
          button(
            c.label,
            () => {
              picks[i] = k;
              fb.textContent = (c.good ? "Good choice. " : "Hmm. ") + st.why;
              choices.querySelectorAll("button").forEach(b => (b.disabled = true));
              next.hidden = false;
              next.focus();
            },
            "lesson-answer"
          )
        )
      );
      const next = button(i === day.steps.length - 1 ? "Finish the day" : "Next", () => show(i + 1), "vs-primary");
      next.hidden = true;
      const { scene, words } = storySpread(page, h);
      scene.append(sceneWithPeople(track[4], "role-scene", track[5]));
      words.append(el("p", st.prompt, "lesson-prompt"), choices, fb, next);
      h.focus();
    };
    show(0);
  }
  pick();
}

/** How work can change benefits, in plain words, with links to the official pages. */
function openBenefits() {
  const B = benefitsInfo;
  const dialog = dayWorkspace.open("Work and benefits basics");
  dialog.classList.add("lessons", "benefits");
  dialog.addEventListener("close", stopSpeech, { once: true });
  const counsel = el("aside", undefined, "benefits-counselor");
  const [ct, cu] = B.sources[B.counselor.source];
  const cl = el("a", ct);
  cl.href = cu;
  cl.target = "_blank";
  cl.rel = "noopener";
  counsel.append(el("strong", B.counselor.title), el("p", B.counselor.text), cl);
  dialog.append(
    counsel,
    el("p", "General information, checked " + B.checked + ". Rules change every year. This is not advice.", "vs-note")
  );
  // One card for each topic, with its facts.
  for (const e of B.explainers) {
    const box = el("section", undefined, "benefits-card");
    const list = el("ul");
    // Each fact has a link to where it comes from.
    for (const f of e.facts) {
      const li = el("li");
      const [t, u] = B.sources[f.source];
      const a = el("a", "Source: " + t);
      a.href = u;
      a.target = "_blank";
      a.rel = "noopener";
      li.append(el("p", f.text), a);
      list.append(li);
    }
    box.append(
      el("h3", e.title),
      list,
      authoredLineButton("Read aloud", () => e.facts.map(f => f.text).join(" "))
    );
    dialog.append(box);
  }
}

/** Job coach mode is for a helper, so it opens only after holding the button for three seconds. */
function openJobCoach() {
  holdToOpen("Open job coach mode", showJobCoach);
}
/** For a job coach: pick a job and its tasks, practice the steps, and print a checklist for the real job. */
function showJobCoach() {
  const dialog = dayWorkspace.open("Job coach mode");
  dialog.classList.add("lessons", "job-coach");
  const body = el("div");
  dialog.append(
    el(
      "p",
      "Pick a job track and the tasks to practice. Then print a checklist for the real job. Add the person's own photos to My day steps to put them on the checklist.",
      "vs-note"
    ),
    body
  );
  /** The first page: which job to practice. */
  function pickTrack() {
    const grid = el("div", undefined, "lesson-choices");
    // A button for each job.
    for (const t of workTracks()) grid.append(trackEntry(t, () => pickTasks(t)));
    body.replaceChildren(grid);
  }
  /** Which steps of the routine to work on. */
  function pickTasks(track) {
    const routine = dayKit.find(track[3]);
    const boxes = el("fieldset");
    boxes.append(el("legend", "Tasks to practice"));
    // A box to tick for each step of the job. All of them start ticked.
    for (const s of routine.steps) {
      const l = el("label", undefined, "interview-check"),
        c = el("input");
      c.type = "checkbox";
      c.value = s.label;
      c.checked = true;
      l.append(c, document.createTextNode(" " + s.emoji + " " + s.label));
      boxes.append(l);
    }
    const make = button(
      "Make the practice set",
      () => {
        const set = jobCoach.buildSet(
          track,
          routine,
          [...boxes.querySelectorAll("input:checked")].map(i => i.value)
        );
        show(set);
      },
      "vs-primary"
    );
    body.replaceChildren(el("h3", track[1]), boxes, make, button("Pick another track", pickTrack));
  }
  /** The checklist, with photos if there are any. */
  function show(set) {
    const lines = jobCoach.checklist(set, photoStore.loadMap());
    const list = el("ol", undefined, "coach-list");
    // The steps in order, with a note when a step has a photo.
    for (const l of lines) list.append(el("li", l.emoji + " " + l.text + (l.photo ? " (has a photo)" : "")));
    /** The checklist as a page to print. */
    const sheet = async () => {
      const s = el("div", undefined, "coach-sheet");
      s.append(el("h2", set.title + " checklist"));
      // On paper each step gets an empty box to tick, and its photo if there is one.
      for (const l of lines) {
        const row = el("div", undefined, "recipe-card");
        row.append(el("span", "☐"));
        if (l.photo) {
          const src = await photoStore.url(l.photo).catch(() => null);
          if (src) {
            const img = el("img", undefined, "coach-photo");
            img.src = src;
            img.alt = "";
            row.append(img);
          }
        }
        row.append(el("strong", l.emoji + " " + l.text));
        s.append(row);
      }
      printSheet(set.title + " checklist", [s]);
    };
    body.replaceChildren(
      el("h3", set.title + ": practice set"),
      list,
      button(
        "Practice these steps",
        () => {
          dialog.close();
          dayWorkspace.addToDay(set.routine);
          dayWorkspace.openSteps(set.routine);
        },
        "vs-primary"
      ),
      button("Print the checklist", sheet),
      button("Start over", pickTrack)
    );
  }
  pickTrack();
}
