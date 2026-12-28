/** ui-supporter-corner.js — "For supporters": ten minutes together, tips for each kind of activity, and plans that fill My day and goals (roadmap item 188). */
function openSupporterCorner(id) {
  const S = supporterTips,
    dialog = dayWorkspace.open("For supporters", { tools: false }),
    page = el("div");
  dialog.classList.add("lessons", "supporter-corner");
  /** A heading that can take the focus. */
  const title = t => {
    const h = el("h3", t);
    h.tabIndex = -1;
    return h;
  };
  /** Ten minutes together: what to do at each time, as a list. */
  function ten() {
    const ol = el("ol", undefined, "ten-list");
    // Each step of the first ten minutes, with its time.
    for (const [time, text] of S.ten) {
      const li = el("li");
      li.append(el("strong", time), el("span", text));
      ol.append(li);
    }
    page.replaceChildren(
      title("Ten minutes together"),
      el("p", "For families, friends and staff. The person chooses, and can stop any time.", "lesson-prompt"),
      ol,
      button("See what was practiced", () => openSupporterView()),
      button("Print this page", () => printSheet("Ten minutes together", [ol.cloneNode(true)]))
    );
  }
  /** Tips for supporters, each one opening to say more. */
  function tips() {
    const box = el("div", undefined, "tip-list");
    // A card that opens for each activity's tips.
    for (const t of S.tips) {
      const d = el("details", undefined, "tip-card"),
        s = el("summary"),
        pic = el("span", t.pic, "tip-pic"),
        dl = el("dl");
      pic.setAttribute("aria-hidden", "true");
      s.append(pic, el("span", t.name));
      // What to do before, during and after.
      for (const [k, v] of [
        ["Before", t.before],
        ["During", t.during],
        ["After", t.after]
      ])
        dl.append(el("dt", k), el("dd", v));
      d.append(s, dl);
      box.append(d);
    }
    page.replaceChildren(
      title("Tips for each activity"),
      box,
      /** Prints the tips for every activity. */
      button("Print all the tips", () =>
        printSheet(
          "Tips for each activity",
          /** One activity's tips, for printing. */
          S.tips.map(t => {
            const x = el("section");
            x.append(el("h3", t.name), el("p", "Before: " + t.before), el("p", "During: " + t.during), el("p", "After: " + t.after));
            return x;
          })
        )
      )
    );
  }
  /** The plans as cards, each one opening its details. */
  function plans(focus) {
    const grid = el("div", undefined, "academy-grid has-stories");
    // A card for each ready-made plan, with its picture.
    for (const p of S.plans) {
      const b = button("", () => one(p), "plan-card");
      b.dataset.plan = p.id;
      const f = sceneWithPeople(p.scene, "practice-thumbnail", []);
      b.append(f, el("strong", p.title), el("span", p.about));
      grid.append(b);
    }
    page.replaceChildren(
      title("Ready-made plans"),
      el("p", "Pick one together. It adds things to My day and to goals, and you can undo it.", "lesson-prompt"),
      grid
    );
    if (focus) page.querySelector('[data-plan="' + focus + '"]')?.focus();
  }
  /** One plan: its routines, goals and stories, with ways to put them on My day. */
  function one(p) {
    const h = title(p.title),
      routines = p.routines.map(r => dayKit.find(r)),
      goals = p.goals.map(goalLibrary.find),
      stories = p.stories.map(s => jobCommunity.stories.find(x => x.id === s)),
      /** A section with a heading and a list. */
      list = (name, items) => {
        const s = el("section"),
          ul = el("ul");
        s.append(el("h4", name), ul);
        items.forEach(t => ul.append(el("li", t)));
        return s;
      };
    const say = el("p", undefined, "lesson-feedback");
    say.setAttribute("role", "status");
    const act = el("div", undefined, "day-actions"),
      use = button(
        "Use this plan",
        /** Adds the plan's routines and goals that aren't there yet, says how many, and offers Undo. */
        () => {
          const add = S.diff(p, dayWorkspace.hasToday, goalLibrary.load());
          add.routines.forEach(r => dayWorkspace.addToDay(r));
          if (add.goals.length) goalLibrary.save([...goalLibrary.load(), ...add.goals]);
          const n = add.routines.length,
            g = add.goals.length;
          say.textContent =
            n || g
              ? "Added " + n + " " + (n === 1 ? "thing" : "things") + " to My day and " + g + " " + (g === 1 ? "goal" : "goals") + "."
              : "Everything in this plan is already there.";
          if (n || g) {
            /** Takes back what the plan added. */
            const undo = button("Undo", () => {
              dayWorkspace.removeFromDay(add.routines);
              goalLibrary.save(goalLibrary.load().filter(x => !add.goals.includes(x)));
              undo.remove();
              use.disabled = false;
              say.textContent = "Undone. My day and goals are as they were.";
              use.focus();
            });
            use.disabled = true;
            use.after(undo);
            undo.focus();
          }
        },
        "vs-primary"
      );
    act.append(
      use,
      /** Closes this and opens My day. */
      button("Open My day", () => {
        dialog.close();
        dayWorkspace.openMyDay();
      }),
      /** Prints the plan with its routines, goals and stories. */
      button("Print this plan", () =>
        printSheet(p.title, [
          el("p", p.about),
          list(
            "On My day",
            routines.map(r => r.label)
          ),
          list(
            "Goals",
            goals.map(g => g.title)
          ),
          list(
            "Stories to practice",
            stories.map(s => s.title)
          ),
          el("p", "Ask: " + p.talk)
        ])
      )
    );
    const practice = el("div", undefined, "lesson-choices");
    // A button for each story in the plan.
    for (const s of stories)
      practice.append(
        button(
          s.title,
          /** Closes this and opens the story. */
          () => {
            dialog.close();
            openSkillsPractice(s.id);
          },
          "lesson-entry"
        )
      );
    page.replaceChildren(
      h,
      sceneWithPeople(p.scene, "role-scene", ["Alex", "Rosa"]),
      el("p", p.about, "lesson-prompt"),
      el("p", "Ask first: “" + p.talk + "”", "supporter-ask"),
      list(
        "This adds to My day",
        routines.map(r => r.label)
      ),
      list(
        "And to goals",
        goals.map(g => g.title)
      ),
      act,
      say,
      el("h4", "Stories to practice together"),
      practice,
      button("Back to the plans", () => plans(p.id))
    );
    h.focus();
  }
  dialog.append(
    pageChoices(
      "For supporters",
      [
        ["ten", "Ten minutes"],
        ["tips", "Tips"],
        ["plans", "Plans"]
      ],
      S.find(id) ? "plans" : "ten",
      key => ({ ten, tips, plans })[key]()
    ),
    page
  );
  if (S.find(id)) one(S.find(id));
}
