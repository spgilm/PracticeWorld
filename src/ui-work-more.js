/** ui-work-more.js — A whole work week, pay from the first form to payday, applying online, and following someone through a day (roadmap items 161, 165, 168 and 170). */
/** Shared by these screens: a heading that takes focus, and buttons that each answer once. */
const workScreens = {
  /** A heading that can take the focus. */
  title(text) {
    const h = el("h3", text);
    h.tabIndex = -1;
    return h;
  },
  /** @param {[string, Function, (string|Node)?][]} list The words, what they do, and a picture when there is one. */
  choices(list) {
    const box = el("div", undefined, "lesson-choices");
    // A button for each choice.
    for (const [words, run, pic] of list) box.append(pic ? pictureEntry(pic, words, run) : button(words, run, "lesson-entry"));
    return box;
  },
  /** A small table of names and amounts, with the total set apart. */
  table(caption, rows, total) {
    const t = el("table", undefined, "pay-table"),
      body = el("tbody");
    t.append(el("caption", caption), body);
    // A row for each name and amount.
    for (const [name, value, cls] of rows) {
      const tr = el("tr", undefined, cls),
        th = el("th", name);
      th.scope = "row";
      tr.append(th, el("td", value));
      body.append(tr);
    }
    if (total) {
      const tr = el("tr", undefined, "pay-total"),
        th = el("th", total[0]);
      th.scope = "row";
      tr.append(th, el("td", total[1]));
      body.append(tr);
    }
    return t;
  },
  /** A link to an official page. It opens in a new tab. */
  link([title, url]) {
    const a = el("a", title);
    a.href = url;
    a.target = "_blank";
    a.rel = "noopener";
    const p = el("p");
    p.append(a);
    return p;
  }
};

/** Five short days in one job. The choices change the hours, and on Friday the pay. */
function openWorkWeek() {
  const W = workWeek,
    dialog = dayWorkspace.open("A whole work week"),
    page = el("div");
  dialog.classList.add("lessons", "work-week");
  dialog.append(page);
  const S = workScreens,
    fmt = moneyKit.fmt;
  let state = W.load(localStorage);
  const track = () => workTracks().find(t => t[0] === state.job) || workTracks()[0];
  /** Saves the week, or says the browser isn't saving. */
  const keep = () => {
    if (!W.save(localStorage, state)) announce("This browser is not saving right now.");
  };
  /** The five days in a row: done, now and to come. */
  const strip = () => {
    const ol = el("ol", undefined, "week-strip"),
      now = W.now(state)?.day ?? 5;
    /** Each day of the week: done with its hours, now, or still to come. */
    W.days.forEach((d, i) => {
      const li = el("li", undefined, i < now ? "is-done" : i === now ? "is-now" : ""),
        m = W.minutes(state, i);
      li.append(
        el("strong", d.name.slice(0, 3)),
        el("span", i < now ? (m.sick && !m.worked ? "Sick day" : W.hours(m.worked)) : i === now ? "Now" : "")
      );
      if (i === now) li.setAttribute("aria-current", "step");
      ol.append(li);
    });
    ol.setAttribute("aria-label", "My week");
    return ol;
  };
  /** Choose the job for the week. */
  function pick() {
    page.replaceChildren(
      el("p", "Five short days in one job. What you choose changes your hours and your pay. You can stop on any day and come back later."),
      el("h3", "Pick a job"),
      S.choices(
        /** One work track: starting it begins its story. */
        workTracks().map(t => [
          t[1],
          /** Starts the week in this job. */
          () => {
            state = W.start(t[0]);
            keep();
            intro();
          },
          sceneWithPeople(t[4], "practice-thumbnail", t[5])
        ])
      )
    );
  }
  /** The start of a day: what it is about. */
  function intro() {
    const at = W.now(state);
    if (!at) return friday();
    const d = W.days[at.day],
      t = track(),
      h = S.title(d.name + ": " + d.title);
    page.replaceChildren(
      strip(),
      h,
      sceneWithPeople(
        at.day === 3 ? "home" : t[4],
        "role-scene",
        at.day === 3 ? ["Player"] : ["Player", ...(d.people.length ? d.people : t[5])]
      ),
      ask(at)
    );
    h.focus();
  }
  /** One choice of the day, and what comes of it. */
  function ask(at) {
    const box = el("div"),
      say = el("p", undefined, "lesson-feedback");
    say.setAttribute("role", "status");
    const list = S.choices(
      /** One choice in the work story. Choosing saves the step and shows what happens. */
      at.choices.map((c, i) => [
        c.label,
        /** Saves the choice, says what happens, and offers what comes next. */
        () => {
          state = W.choose(state, i);
          keep();
          // Once a choice is made, no other can be pressed.
          for (const b of list.children) b.disabled = true;
          say.textContent = c.happens;
          const next = W.now(state),
            nav = el("div", undefined, "day-actions");
          if (!next) nav.append(button("See my pay", friday, "vs-primary"));
          else if (next.day === at.day)
            nav.append(
              button(
                "Next",
                /** The next choice on the same day. */
                () => {
                  const more = ask(next);
                  box.replaceWith(more);
                  more.querySelector("button").focus();
                },
                "vs-primary"
              )
            );
          else
            nav.append(
              button("Go on to " + W.days[next.day].name, intro, "vs-primary"),
              /** Stops for today. The week is saved. */
              button("Stop here for today", () => {
                dialog.close();
                announce("Your week is saved. It starts again on " + W.days[next.day].name + ".");
              })
            );
          box.append(nav);
          nav.firstChild.focus();
        }
      ])
    );
    box.append(el("p", at.ask, "lesson-prompt"), list, say);
    return box;
  }
  /** Payday: the hours, the pay and what went well. */
  function friday() {
    const p = W.pay(state),
      t = W.talk(state),
      h = S.title("Payday"),
      good = el("ul");
    // Each thing that went well this week.
    for (const g of t.good) good.append(el("li", g));
    globalThis.practiceEvents?.emit("game-tried", { id: "work-week" });
    page.replaceChildren(
      strip(),
      h,
      ...payTable(
        "My pay stub",
        [
          ["Hours I worked", W.hours(p.worked)],
          ...(p.sick ? [["Sick time I was paid for", W.hours(p.sick)]] : []),
          ["Pay for one hour", fmt(W.RATE)],
          ["All my pay", fmt(p.gross)],
          ...p.taken.map(([n, v]) => [n, "− " + fmt(v), "is-less"])
        ],
        ["What I take home", fmt(p.net)]
      ),
      payBreakdown([
        ["Hours I worked", p.week.map(d => d.worked), p.regular],
        ["Paid sick time", p.week.map(d => d.sick), p.sickPay]
      ]),
      sampleTimeCard(),
      extraShiftPreview(p),
      el("h3", "A short talk with my supervisor"),
      el("p", "“Here’s what went well this week:”"),
      good,
      el("p", "“One thing for next week: " + t.next + " " + t.last + "”"),
      S.choices([
        ["“Thank you. Can I tell you what would help me?”", () => openWorkSupports()],
        ["Why is my pay smaller than I thought?", () => openPayBasics("week")]
      ]),
      button(
        "Start a new week",
        /** Forgets the week and picks a job again. */
        () => {
          state = null;
          W.save(localStorage, null);
          pick();
        },
        "vs-primary"
      )
    );
    h.focus();
  }
  if (state) intro();
  else pick();
}

/** A table of pay, and under it a part that says one line at a time. The total is a line like the others. */
function payTable(caption, rows, total) {
  const table = workScreens.table(caption, rows, total),
    lines = [...rows, total].map(([name, amount]) => [name, amount]);
  return [table, rowReader(["The line", "The amount"], lines, i => table.querySelectorAll("tr")[i])];
}

/** Follow one pay line back to just the shifts it includes. The table stays available above it. */
function payBreakdown(lines) {
  const group = el("div", undefined, "pay-breakdown"),
    names = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
  for (const [name, minutes, amount] of lines) {
    if (!minutes.some(Boolean)) continue;
    const fold = el("details", undefined, "setting-fold"),
      list = el("ul");
    minutes.forEach((n, i) => {
      if (n) list.append(el("li", names[i] + " · " + workWeek.hours(n) + " (" + n + " min)"));
    });
    fold.append(
      el("summary", name + " · " + moneyKit.fmt(amount)),
      list,
      el("p", minutes.reduce((s, n) => s + n, 0) + " minutes in this line.")
    );
    group.append(fold);
  }
  return group;
}

/** Practice with a separate five-day card. A preview never writes to a saved week or starts a payroll request. */
function sampleTimeCard() {
  const W = workWeek,
    S = workScreens,
    root = el("details", undefined, "setting-fold"),
    panel = el("div"),
    link = el("summary", "Check a sample time card"),
    stamped = 12 * 60 + 43,
    actual = 13 * 60,
    original = W.timeCard(stamped),
    revised = W.timeCard(actual),
    money = c => moneyKit.fmt(c / 100),
    total = card => W.hours(card.total) + " · " + money(card.cents);
  let stage = "missing";
  root.classList.add("time-card");
  root.append(link, panel);
  /** The heading is the current state, so someone can return to the question without advancing it. */
  function draw(focus = true) {
    const unknown = stage === "missing" || stage === "waiting",
      fixed = stage === "corrected";
    const [title, note, options] = {
      missing: [
        "Wednesday has no clock-out",
        "In at 9 AM. Out at what time? Wednesday’s hours and the week’s pay are unknown.",
        [
          ["ask", "Ask payroll to check"],
          ["check", "Look at the backup clock"]
        ]
      ],
      waiting: [
        "Waiting for a time",
        "You asked payroll. Wednesday’s hours are still unknown. You can leave this open.",
        [["reply", "See what payroll found"]]
      ],
      original: [
        "Check Wednesday",
        "The backup clock shows 12:43 PM. Your note says you worked until 1 PM.",
        [["edit", "Edit Wednesday’s clock-out"]]
      ],
      edit: [
        "Which time did you work until?",
        "Your note says 1 PM. The original time is 12:43 PM.",
        [
          ["correct", "Use 1 PM"],
          ["keep", "Keep 12:43 PM"]
        ]
      ],
      preview: [
        "Compare both weeks",
        "Your change is a preview. Nothing has been sent.",
        [
          ["ask", "Request a review"],
          ["edit", "Change the time again"]
        ]
      ],
      requested: ["Review requested", "No reply yet. Your payslip still shows 12:43 PM.", [["reply", "Read the reply"]]],
      received: [
        "Payroll got your question",
        "“We got your note. We’ll check the time.” Your payslip hasn’t changed.",
        [["reply", "See the next payslip"]]
      ],
      corrected: ["Corrected payslip", "Payroll checked your note and changed Wednesday to 1 PM.", []]
    }[stage];
    const h = S.title(title);
    panel.replaceChildren(
      h,
      el("p", "Practice schedule. Five days from 9 AM to 1 PM at " + moneyKit.fmt(W.RATE) + " an hour. Pay before deductions."),
      el("p", note)
    );
    if (unknown) panel.append(el("p", "Wednesday · 9 AM to ? · Hours unknown"));
    if (!unknown) panel.append(el("p", "Current slip · " + total(fixed ? revised : original)));
    if (["preview", "requested", "received", "corrected"].includes(stage)) {
      panel.append(
        fixed ? el("p", "Original · " + total(original)) : el("p", "With 1 PM · " + total(revised)),
        el("strong", revised.total - original.total + " more minutes · " + money(revised.cents - original.cents) + " more")
      );
    }
    for (const [action, name] of options)
      panel.append(
        button(name, () => {
          stage = W.review(stage, action);
          draw();
        })
      );
    if (stage !== "missing")
      panel.append(
        button("Start the sample again", () => {
          stage = "missing";
          draw();
        })
      );
    if (focus) h.focus();
  }
  draw(false);
  return root;
}

/** Compare a proposed Saturday shift with a personal plan. Closing the preview keeps the original week. */
function extraShiftPreview(pay) {
  const root = el("div"),
    { now: old, extra: more } = workWeek.saturday(pay);
  const summary = card => workWeek.hours(card.total) + " · " + moneyKit.fmt(card.cents / 100);
  const open = button("Compare a Saturday shift", () => {
    const h = workScreens.title("Saturday morning");
    root.replaceChildren(
      h,
      el("p", "You’re meeting a friend at 10 AM. The extra shift is 9 to 11 AM. They overlap."),
      el("p", "Paid time before deductions · " + summary(old)),
      el("p", "With Saturday · " + summary(more)),
      el("p", "No shift accepted. Your plan stays the same."),
      button("Cancel preview", () => {
        root.replaceChildren(open);
        open.focus();
      })
    );
    h.focus();
  });
  root.append(open);
  return root;
}

/** @param {"papers"|"clock"|"week"} [part] */
function openPayBasics(part = "papers") {
  const P = payBasics,
    S = workScreens,
    fmt = moneyKit.fmt,
    dialog = dayWorkspace.open("My pay, step by step"),
    page = el("div");
  dialog.classList.add("lessons", "pay-basics");
  dialog.append(
    pageChoices(
      "Parts",
      [
        ["papers", "First-day papers"],
        ["clock", "The time clock"],
        ["week", "My hours and pay"]
      ],
      part,
      key => ({ papers, clock, week })[key]()
    ),
    page,
    el("p", "Practice only. The papers and the numbers are made up. The real forms change every year, so use the official page.", "vs-note")
  );
  /** The papers that come on a first day, each a button. */
  function papers() {
    page.replaceChildren(
      S.title("First-day papers"),
      el("p", "Your first day comes with papers. You can take your time, ask questions and bring someone to help."),
      S.choices(P.papers.map(p => [p.name, () => paper(p), p.pic]))
    );
  }
  /** A work paper with each box filled in and what it means. */
  function paper(p) {
    const h = S.title(p.name),
      dl = el("dl", undefined, "paper-boxes");
    // Each box on the paper: its name, what is in it, and what it means.
    for (const [name, answer, means] of p.boxes) {
      const row = el("div");
      row.append(el("dt", name), el("dd", answer, "paper-answer"), el("dd", means));
      dl.append(row);
    }
    page.replaceChildren(
      h,
      el("p", p.why),
      dl,
      authoredLineButton("Read aloud", () => p.why + " " + p.boxes.map(b => b[0] + ". " + b[2]).join(" ")),
      ...(p.source ? [S.link(P.sources[p.source])] : []),
      button("All papers", papers)
    );
    h.focus();
  }
  /** At the time clock: put the steps of clocking in in order, one at a time. */
  function clock(at = 0) {
    const [what, choices] = P.clock[at],
      h = S.title("At the time clock · " + (at + 1) + " of " + P.clock.length),
      say = el("p", undefined, "lesson-feedback"),
      nav = el("div", undefined, "day-actions");
    say.setAttribute("role", "status");
    const order = at % 2 ? [...choices].reverse() : choices;
    page.replaceChildren(
      h,
      el("p", what, "lesson-prompt"),
      S.choices(
        /** One step to choose, with why it is or isn't next. */
        order.map(([words, right, why]) => [
          words,
          /** Says whether this is the next step, and why. The right one shows Next. */
          () => {
            say.textContent = (right ? "Yes. " : "Try the other one. ") + why;
            if (right && !nav.children.length) {
              nav.append(
                at < P.clock.length - 1
                  ? button(
                      "Next",
                      /** On to the next step. */
                      () => {
                        clock(at + 1);
                        page.querySelector("h3").focus();
                      },
                      "vs-primary"
                    )
                  : button("See my hours and pay", () => dialog.querySelector('button[data-page="week"]')?.click() ?? week(), "vs-primary")
              );
            }
          }
        ])
      ),
      say,
      nav
    );
  }
  /** A week of shifts: the hours each day as bars, and the hours and pay for the week. */
  function week(id = "part") {
    const row = P.weeks.find(w => w[0] === id),
      w = P.week(row[2]),
      lines = P.byLine(row[2]),
      days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
      chart = el("div", undefined, "hours-chart"),
      h = S.title("My hours and pay");
    chart.setAttribute("role", "img");
    chart.setAttribute("aria-label", row[2].map((n, i) => days[i] + ": " + n + " hours").join(", "));
    /** Scale each bar by hours worked. On narrow screens the bars run across the page. */
    row[2].forEach((n, i) => {
      const c = el("div");
      const bar = el("span", undefined, "hours-bar");
      bar.style.setProperty("--shift-hours", String(n));
      c.append(el("span", String(n)), bar, el("strong", days[i]));
      chart.append(c);
    });
    page.replaceChildren(
      h,
      pickRow(
        "Week",
        P.weeks.map(x => [x[0], x[1]]),
        () => [id],
        /** Shows another week. */
        v => {
          week(v);
          page.querySelector('[data-value="' + v + '"]').focus();
        }
      ),
      chart,
      ...payTable(
        "Where the money goes",
        [
          [w.regular + " hours at " + fmt(P.RATE), fmt(w.base)],
          ...(w.extra ? [[w.extra + " hours of overtime at " + fmt(P.RATE * 1.5), fmt(w.over)]] : []),
          ["All my pay", fmt(w.gross), "is-sum"],
          ...w.taken.map(([n, v]) => [n, "− " + fmt(v), "is-less"])
        ],
        ["What I take home", fmt(w.net)]
      ),
      payBreakdown([
        ["Regular pay", lines.regular, w.base],
        ["Overtime pay", lines.extra, w.over]
      ]),
      ...(id === "part"
        ? [sampleTimeCard(), extraShiftPreview({ worked: w.total * 60, regular: w.base, sick: 0, sickPay: 0, gross: w.gross })]
        : []),
      el("h4", "Why is it smaller?"),
      /** Each thing taken out of the pay, and why. */
      (() => {
        const ul = el("ul");
        // Each thing taken out, and why.
        for (const [n, , why] of w.taken) ul.append(el("li", n.replace(" (pretend)", "") + ": " + why));
        return ul;
      })(),
      el(
        "p",
        "Overtime: at most jobs, hours past " + P.FULL + " in one week pay one and a half times as much. Some states have more rules."
      ),
      S.link(P.sources.overtime),
      button("Practice reading a pay stub", () => openMoneyPractice())
    );
  }
}

/** A pretend job website: search, read a posting, fill in the form and get an answer. */
function openJobSite(id) {
  const J = jobSite,
    S = workScreens,
    dialog = dayWorkspace.open("Apply for a job online"),
    page = el("div");
  dialog.classList.add("lessons", "job-site");
  dialog.append(el("p", "A pretend job site. The businesses are made up and nothing is sent.", "vs-note"), page);
  const look = { words: "", miles: 0, when: "", type: "" };
  const fits = () => J.search(look),
    shifts = new Map(),
    contacted = new Set();
  /** Keep only the fictional role, for this player. Leave the button ready to retry after a failed save. */
  function bookmark(x) {
    const box = el("div"),
      note = el("p", undefined, "vs-note"),
      saved = () => J.saved(localStorage).includes(x.id),
      label = () => (saved() ? "Take off my saved list" : "Save for later"),
      b = button(label(), () => {
        const was = saved(),
          list = J.saved(localStorage);
        if (!J.save(localStorage, was ? list.filter(id => id !== x.id) : [...list, x.id])) {
          note.textContent = "Your list couldn’t be changed. Try again.";
          return;
        }
        b.textContent = label();
        note.textContent = was ? "Taken off your saved list." : "Saved on this device. Only the job is saved.";
      });
    note.setAttribute("role", "status");
    box.append(b, note);
    return box;
  }
  /** Keep the same picture for a role in search, the preview and the saved list. */
  function listing(x) {
    const b = pictureEntry(J.pictures[x.id], x.title, () => job(x));
    b.classList.add("job-card");
    b.querySelector(".entry-words").replaceChildren(
      el("strong", x.title),
      el("small", x.place + " · " + x.miles + (x.miles === 1 ? " mile" : " miles")),
      el("small", x.type + " · $" + x.pay + " an hour"),
      el("small", x.when.join(", "))
    );
    return b;
  }
  /** The search box, the filters and the jobs that fit. `focus` puts the keyboard back where it was. */
  function list(focus) {
    const box = el("input"),
      label = el("label", "What kind of job?", "vs-field"),
      out = el("div", undefined, "job-list"),
      count = el("p", undefined, "vs-note"),
      h = S.title("Find a job");
    count.setAttribute("role", "status");
    box.type = "search";
    box.value = look.words;
    /** Searches as words are typed. */
    box.oninput = () => {
      look.words = box.value;
      draw();
    };
    label.append(box);
    /** One filter with its choices. */
    const one = (name, key, options) => {
      const f = el("div", undefined, "job-filter");
      f.append(
        el("h4", name),
        pickRow(
          name,
          options,
          () => [String(look[key])],
          /** Changes this filter and shows the jobs again. */
          v => {
            look[key] = key === "miles" ? Number(v) : v;
            draw();
          }
        )
      );
      return f;
    };
    const filters = el("details", undefined, "job-filters");
    filters.append(
      el("summary", "How far, when and how much"),
      one("How far away?", "miles", [
        ["0", "Any"],
        ["2", "2 miles"],
        ["5", "5 miles"]
      ]),
      one("When can I work?", "when", [["", "Any time"], ...J.whens.map(w => [w, w])]),
      one("How much?", "type", [["", "Any"], ...J.types.map(t => [t, t])])
    );
    /** The jobs that fit, the nearest first. */
    function draw() {
      const found = fits();
      count.textContent = found.length
        ? found.length + (found.length === 1 ? " job" : " jobs") + ", the nearest first."
        : "No jobs match. Try fewer words, or look farther away.";
      out.replaceChildren(...found.map(listing));
      if (found.length) return;
      const row = el("div", undefined, "day-actions"),
        preview = el("div", undefined, "job-list");
      out.append(el("h4", "Try one change"), row, preview);
      // Previews never write back to the search, even if someone opens a job.
      for (const [key, words] of [
        ["words", "Any words"],
        ["miles", "Any distance"],
        ["when", "Any shift"],
        ["type", "Any job type"]
      ]) {
        if (!look[key]) continue;
        const b = button(words, () => {
          const matches = J.relax(look, key),
            title = el("h4", words + " · " + matches.length + (matches.length === 1 ? " job" : " jobs"));
          title.tabIndex = -1;
          preview.replaceChildren(
            title,
            el("p", "Your search is still the same."),
            button("Close preview", () => {
              preview.replaceChildren();
              b.focus();
            }),
            ...matches.map(listing)
          );
          title.focus();
        });
        row.append(b);
      }
    }
    draw();
    const saved = el("details", undefined, "job-filters"),
      ids = J.saved(localStorage);
    saved.append(el("summary", "Saved for later"), ...ids.map(id => listing(J.find(id))));
    page.replaceChildren(h, ...(ids.length ? [saved] : []), label, filters, count, out);
    if (focus) h.focus();
  }
  /** One posting: the pay, the hours and what it asks for. */
  function job(x) {
    const h = S.title(x.title + " at " + x.place),
      needs = el("ul");
    // Each thing the job asks for.
    for (const n of x.needs) needs.append(el("li", n));
    page.replaceChildren(
      h,
      el("p", x.about),
      el(
        "p",
        x.type +
          ", " +
          x.when.join(", ").toLowerCase() +
          ". $" +
          x.pay +
          " an hour. " +
          x.miles +
          (x.miles === 1 ? " mile" : " miles") +
          " away."
      ),
      el("h4", "What the job asks for"),
      needs,
      el("p", "You don’t have to do every part alone. You can ask for a change that helps you do the job.", "vs-note"),
      ...(shifts.has(x.id) ? [el("p", "My availability: " + shifts.get(x.id))] : []),
      button("Check an invitation", () => hours(x)),
      button("Apply for this job", () => apply(x), "vs-primary"),
      bookmark(x),
      authoredLineButton("Read aloud", () => x.about + " " + x.needs.join(". ")),
      button("Back to the list", () => list(true))
    );
    h.focus();
  }
  /** See the mismatch before offering a time. Asking never commits the applicant to a shift. */
  function hours(x) {
    const h = S.title("Which hours are right?"),
      difference = J.invitation(x),
      listed = x.when.join(", "),
      answer = el("div"),
      ask = button("Ask which hours are right", () => {
        const reply = el("h4", "The office says, “We made a mistake. The hours are " + listed.toLowerCase() + ". Which work for you?”");
        reply.tabIndex = -1;
        ask.hidden = true;
        answer.replaceChildren(
          reply,
          pickRow(
            "When could I work?",
            [...x.when, "None of these", "Decide later"].map(w => [w, w]),
            () => [shifts.get(x.id)],
            v => {
              shifts.set(x.id, v);
              note.textContent = "My availability: " + v + ". Nothing sent.";
            }
          )
        );
        reply.focus();
      }),
      note = el("p", shifts.has(x.id) ? "My availability: " + shifts.get(x.id) : "No time chosen."),
      both = S.table("The hours are different", [
        ["Job listing", listed],
        ["Invitation", difference]
      ]);
    // These cells hold words and not amounts, so they may go on to a second line.
    both.classList.add("has-words");
    note.setAttribute("role", "status");
    page.replaceChildren(
      h,
      el("p", x.title + " at " + x.place),
      both,
      authoredLineButton("Read aloud", () => "Job listing. " + listed + ". Invitation. " + difference + ". Which hours are right?"),
      ask,
      answer,
      note,
      button("Back to the job", () => job(x))
    );
    h.focus();
  }
  /** The application starts blank. It says what is missing beside each part. */
  function apply(x) {
    const form = J.prefill(null),
      rows = [],
      h = S.title("Apply: " + x.title),
      fields = el("div"),
      errors = {},
      sum = el("p", undefined, "form-summary");
    sum.setAttribute("role", "alert");
    /** One part of the form, with room for its own message. */
    const part = (key, name, node) => {
      const f = el("div", undefined, "form-part"),
        err = el("p", undefined, "form-error");
      err.id = "err-" + key;
      errors[key] = [err, node];
      f.append(...(name ? [el("h4", name)] : []), node, err);
      fields.append(f);
      rows.push([
        name || node.firstChild.textContent,
        f,
        () => node.querySelector("input,textarea")?.value ?? node.querySelector('[aria-pressed="true"]')?.textContent
      ]);
    };
    /** Short answers and optional longer boxes for copied history and references. */
    const text = (key, name, auto, long = false) => {
      const i = el(long ? "textarea" : "input"),
        l = el("label", name, "vs-field");
      i.value = form[key] || "";
      i.maxLength = long ? 800 : 60;
      i.autocomplete = auto;
      /** Keeps the answer as it is typed, and clears its note once there is one. */
      i.oninput = () => {
        form[key] = i.value;
        if (i.value.trim()) fix(key);
      };
      l.append(i);
      part(key, "", l);
    };
    /** Clears the note on this box. */
    const fix = key => {
      const [err, node] = errors[key],
        control = node.querySelector("input,textarea") || node;
      err.textContent = "";
      control.removeAttribute("aria-invalid");
      control.removeAttribute("aria-describedby");
    };
    /** An answer picked from a few. */
    const pickOne = (key, name, options) =>
      part(
        key,
        name,
        pickRow(
          name,
          options,
          () => [form[key]],
          v => {
            form[key] = v;
            fix(key);
          }
        )
      );
    text("name", "Your name", "off");
    text("contact", "Phone or email", "off");
    text("history", "Work history (optional)", "off", true);
    text("references", "References (optional)", "off", true);
    const copy = resumeChoices(true, parts => {
      // Only explicitly chosen boxes change. Each goes through the normal input handler.
      for (const [key, v] of Object.entries(parts)) {
        const input = errors[key][1].querySelector("input,textarea");
        input.value = v;
        input.dispatchEvent(new Event("input"));
      }
      errors.resume[1].querySelector('[data-value="mine"]').click();
      errors[Object.keys(parts)[0]][1].querySelector("input,textarea").focus();
      announce("Copied your choices.");
      return true;
    });
    pickOne("resume", "Your resume", [
      ["mine", "Use my resume"],
      ["short", "Write a short note"],
      ["none", "I don’t have one yet"]
    ]);
    fields.lastChild.append(button("Make my resume", () => openResume()));
    if (shifts.has(x.id)) {
      const options = [...x.when, "None of these", "Decide later"];
      form.hours = shifts.get(x.id);
      pickOne(
        "hours",
        "My availability",
        options.map(w => [w, w])
      );
    }
    /** Each question the job asks, with Yes, No, or I'd like to talk about it. */
    x.asks.forEach((q, i) =>
      pickOne("ask" + i, q, [
        ["yes", "Yes"],
        ["no", "No"],
        ["ask", "I’d like to talk about it"]
      ])
    );
    pickOne("disability", "Do you have a disability? You don’t have to answer.", [
      ["yes", "Yes"],
      ["no", "No"],
      ["skip", "I don’t want to answer"]
    ]);
    fields.lastChild.append(
      el(
        "p",
        "Some companies ask this to count, not to choose. It’s up to you. You can also ask for help with the interview without saying why here.",
        "vs-note"
      )
    );
    const send = button(
      "Send my application",
      /** Checks the application. Each box missing an answer gets a note, read by a screen reader. */
      () => {
        const m = J.missing(form, x),
          keys = Object.keys(m);
        // Each box: its note, and whether it is marked as missing.
        for (const [key, [err, node]] of Object.entries(errors)) {
          err.textContent = m[key] || "";
          const target = node.querySelector("input,textarea") || node;
          if (m[key]) {
            target.setAttribute("aria-describedby", err.id);
            if (target.tagName === "INPUT") target.setAttribute("aria-invalid", "true");
          } else target.removeAttribute("aria-describedby");
        }
        sum.textContent = keys.length
          ? (keys.length === 1 ? "One box needs" : keys.length + " boxes need") + " an answer. There is a note under each one."
          : "";
        if (keys.length) {
          const node = errors[keys[0]][1];
          (node.querySelector("input,button") || node).focus();
          return;
        }
        if (form.hours) shifts.set(x.id, form.hours);
        sent(x);
      },
      "vs-primary"
    );
    const review = button("Review my answers", () => reviewApplication(page, rows, send, review));
    page.replaceChildren(
      h,
      el("p", "Use made-up answers. You can choose parts of a resume or type here."),
      copy,
      fields,
      sum,
      review,
      send,
      button("Back to the job", () => job(x))
    );
    h.focus();
  }
  /** After sending: write down where and when. */
  function sent(x) {
    const h = S.title("Sent! (pretend)");
    page.replaceChildren(
      h,
      el("p", "Write down where you applied and the date. Many places take a week or more to answer."),
      S.table("My list", [[x.place, x.title + ", today"]]),
      button("See what happens after a week", () => reply(x), "vs-primary"),
      ...(x.reply === "silence" ? [] : [button("What if nobody replies?", () => reply(x, "silence"))])
    );
    h.focus();
    globalThis.practiceEvents?.emit("game-tried", { id: "job-site" });
  }
  /** The answer that comes back: an interview, a no, or nothing at all. */
  function reply(x, kind = x.reply) {
    const r = J.replies[kind],
      h = S.title(r.title),
      say = el("p", undefined, "lesson-feedback");
    say.setAttribute("role", "status");
    const silent = kind === "silence",
      choices = el("div", undefined, "lesson-choices");
    /** Writing or calling uses one follow-up for this role during this visit. A reply is never promised. */
    function refresh() {
      if (!silent) return;
      for (const b of choices.querySelectorAll("[data-follow]")) b.disabled = contacted.has(x.id);
    }
    r.choices.forEach(([words, then], i) => {
      const follow = silent && i !== 1,
        b = button(
          words,
          () => {
            if (follow) {
              if (contacted.has(x.id)) return;
              contacted.add(x.id);
              refresh();
              say.textContent =
                i === 0 ? "One pretend message sent. " + then + " Still no reply." : then + " You wait. No call comes back.";
              say.focus();
            } else say.textContent = then;
          },
          "lesson-entry"
        );
      if (follow) b.dataset.follow = "one";
      choices.append(b);
    });
    refresh();
    say.tabIndex = -1;
    if (silent && contacted.has(x.id)) say.textContent = "You already followed up on this job. Still no reply.";
    page.replaceChildren(
      h,
      sceneWithPeople("home", "role-scene", [{ name: "Player", doing: "phone" }]),
      el("p", r.text, "lesson-prompt"),
      el("h4", "What do you do?"),
      choices,
      say,
      ...(silent ? [bookmark(x), button("Move on", () => dialog.close())] : []),
      ...(kind === "interview" ? [button("Practice the interview", () => openInterviewStudio())] : []),
      button("Find another job", () => list(true), "vs-primary")
    );
    h.focus();
  }
  const wanted = J.find(id);
  if (wanted) job(wanted);
  else list();
}

/** Follow someone through a day at work, card by card. */
function openJobShadow(id) {
  const D = jobShadow,
    S = workScreens,
    dialog = dayWorkspace.open("Follow a day at work"),
    page = el("div");
  dialog.classList.add("lessons", "job-shadow");
  dialog.append(page);
  const card = d => careerCards.find(d.id);
  /** Whose day to follow. */
  function list() {
    const grid = el("div", undefined, "main-street-grid");
    // A button for each person whose day to follow.
    for (const d of D.days) {
      const c = card(d),
        b = button("", () => show(d, 0), "main-street-place");
      b.append(
        sceneWithPeople(c.setting, "practice-thumbnail", [{ name: d.person, doing: d.doing }]),
        el("span", d.person + ", " + c.title.toLowerCase())
      );
      grid.append(b);
    }
    page.replaceChildren(el("p", "See a whole day before you try a job. Every job has a good part and a hard part."), grid);
  }
  /** Pick a second person. Both return buttons open the busy card, even when the times differ. */
  function compare(d, other) {
    const h = S.title(other ? "Two busy moments" : "Whose busy time do you want to see?"),
      box = el("div", undefined, other ? "travel-compare" : "lesson-choices");
    if (other) {
      // One example from each person at the same point in their working day.
      for (const worker of [d, other]) {
        const k = worker.cards[D.busy(worker)],
          panel = el("section");
        panel.append(
          el("h4", worker.person + " · " + k.time),
          sceneWithPeople(card(worker).setting, "role-scene", [{ name: worker.person, doing: worker.doing }]),
          el("p", k.text),
          button("Follow " + worker.person, () => show(worker, D.busy(worker)))
        );
        box.append(panel);
      }
      page.replaceChildren(
        h,
        box,
        authoredLineButton("Read aloud", () => [d, other].map(w => w.person + ". " + w.cards[D.busy(w)].text).join(" ")),
        button("Choose someone else", () => compare(d))
      );
    } else {
      // Every other worker can be compared, even a job previously marked Not for me.
      for (const worker of D.days)
        if (worker !== d)
          box.append(pictureEntry("@" + worker.person, worker.person + " · " + card(worker).title, () => compare(d, worker)));
      page.replaceChildren(
        h,
        box,
        button("Back to " + d.person, () => show(d, D.busy(d)))
      );
    }
    h.focus();
  }
  /** A single piece of this worker's task. Support is always available, and trying never changes a like. */
  function preview(d, i) {
    const [, title, , question, match, other, hint] = D.examples[d.id],
      h = S.title(title),
      say = el("p", undefined, "lesson-feedback");
    say.setAttribute("role", "status");
    const choices = D.days.indexOf(d) % 2 ? [other, match] : [match, other];
    const { scene, words } = storySpread(page, h);
    scene.append(sceneWithPeople(card(d).setting, "role-scene", [{ name: d.person, doing: d.doing }]), el("p", question, "lesson-prompt"));
    words.append(
      button("Show me a clue", () => {
        say.textContent = hint;
      }),
      say,
      S.choices(
        choices.map(choice => [
          choice,
          () => {
            say.textContent = choice === match ? "That matches. " + hint : hint + " Try again if you like.";
          }
        ])
      ),
      button("Back to the hard part", () => show(d, i)),
      el("p", "Just a try. Your job choice stays the same.", "vs-note")
    );
    h.focus();
  }
  /** Turn a task on a work card into a worker's own example or a temporary career filter. */
  function more(d, k, i) {
    const box = el("div", undefined, "day-actions");
    if (k.kind === "busy") box.append(button("Compare busy times", () => compare(d)));
    if (k.kind === "hard") box.append(button("Try one step with help", () => preview(d, i)));
    if (k.kind === "work" || k.kind === "busy") {
      const [task, title, answer] = k.kind === "work" ? D.examples[d.id] : D.busyTasks[d.id],
        ask = "How do you do it?",
        reply = d.person + " says, “" + answer + "”",
        details = el("details", undefined, "setting-fold");
      details.append(
        el("summary", "Ask " + d.person + " about " + title.toLowerCase()),
        el("p", ask),
        el("p", reply),
        el("p", "This is one person’s example. Other workplaces can be different.", "vs-note"),
        authoredLineButton("Hear the example", () => title + ". " + ask + " " + reply)
      );
      box.append(
        details,
        button("I liked this task", () => openCareers(undefined, task))
      );
    }
    return box;
  }
  /** Card `i` of the day: the time, the picture and what happens. */
  function show(d, i) {
    const c = card(d),
      k = d.cards[i],
      h = S.title(d.person + "’s day · " + k.time),
      nav = el("div", undefined, "day-actions"),
      names = { hard: "The hard part", good: "The good part", busy: "The busy part" };
    const back = button("Back", () => show(d, i - 1));
    back.disabled = !i;
    nav.append(
      back,
      i < d.cards.length - 1 ? button("Next", () => show(d, i + 1), "vs-primary") : button("What do I think?", () => think(d), "vs-primary")
    );
    page.replaceChildren(
      h,
      sceneWithPeople(c.setting, "role-scene", [
        {
          name: d.person,
          ...(i < 5 ? { doing: d.doing } : { doing: "wave" }),
          ...(k.kind === "hard" ? { feeling: "tired" } : k.kind === "good" ? { feeling: "happy" } : {})
        }
      ]),
      ...(names[k.kind] ? [el("p", names[k.kind], "shadow-kind is-" + k.kind)] : []),
      el("p", k.text, "lesson-prompt"),
      nav,
      more(d, k, i),
      authoredLineButton("Read aloud", () => k.text)
    );
    h.focus();
  }
  /** At the end: the hard part, the good part, and "Would I like this job?" */
  function think(d) {
    const c = card(d),
      h = S.title("Would I like this job?"),
      hard = d.cards.find(k => k.kind === "hard"),
      good = d.cards.find(k => k.kind === "good");
    page.replaceChildren(
      h,
      el("p", "The good part: " + good.text),
      el("p", "The hard part: " + hard.text),
      jobPreference(d.id),
      button(
        "See this job in the Career explorer",
        /** Closes this and opens the job in the Career explorer. */
        () => {
          dialog.close();
          openCareers(c.id);
        },
        "vs-primary"
      ),
      button("Follow someone else", list)
    );
    h.focus();
  }
  const wanted = D.find(id);
  if (wanted) show(wanted, 0);
  else list();
}
