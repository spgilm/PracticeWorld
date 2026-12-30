/** ui-rights.js — My rights and choices: voting practice, help me decide, choosing a home, letters and supports at work (roadmap items 151, 153, 159, 160 and 166). */
const rightsPage = (title, cls) => {
  const dialog = dayWorkspace.open(title),
    page = el("div");
  dialog.classList.add("lessons", cls);
  dialog.append(page);
  dialog.addEventListener("close", stopSpeech, { once: true });
  return { dialog, page };
};
/** A heading that can take the focus. */
const rightsHead = (text, level = "h3") => {
  const h = el(level, text);
  h.tabIndex = -1;
  return h;
};

/** A practice vote about everyday things. No party, no person and no real ballot. */
function openVoting() {
  const V = votingKit,
    { page } = rightsPage("Voting practice", "voting");
  let state = V.start(),
    big = false;
  /** One step of a polling place visit. */
  function step(at) {
    const s = V.steps[at],
      h = rightsHead(at + 1 + " of " + (V.steps.length + 1) + ": " + s.title),
      nav = el("div", undefined, "day-actions");
    if (at) nav.append(button("Back", () => step(at - 1)));
    nav.append(
      button(at < V.steps.length - 1 ? "Next" : "Go to my ballot", () => (at < V.steps.length - 1 ? step(at + 1) : ballot(0)), "vs-primary")
    );
    const { scene, words } = storySpread(page, h);
    scene.append(
      sceneWithPeople(
        at === 0 ? "home" : at === 1 ? "street" : "townhall",
        "role-scene",
        at < 2 ? ["Player"] : ["Player", { name: "Dana", doing: "clipboard" }]
      )
    );
    words.append(
      el("p", s.pic, "fix-pic"),
      el("p", s.text, "fix-text"),
      el("p", s.tip, "place-tip"),
      authoredLineButton("Read aloud", () => s.text + " " + s.tip),
      nav
    );
    h.focus();
  }
  /** One question of the ballot. An answer can be changed until the vote is cast. */
  function ballot(at) {
    const q = V.ballot[at],
      h = rightsHead("Question " + (at + 1) + " of " + V.ballot.length + ": " + q.ask),
      box = el("div", undefined, "ballot" + (big ? " is-big" : "")),
      nav = el("div", undefined, "day-actions"),
      tools = el("div", undefined, "day-actions");
    /** The answers, with the picked one marked. */
    const draw = () =>
      box.replaceChildren(
        ...q.answers.map(([id, text, pic]) => {
          const b = button(
            "",
            /** Picks this answer, or unpicks it, and keeps the focus on it. */
            () => {
              state = V.pick(state, q.id, id);
              draw();
              box.querySelector('[data-answer="' + id + '"]').focus();
              next.textContent = label();
            },
            "ballot-row"
          );
          b.dataset.answer = id;
          b.setAttribute("aria-pressed", String(state.answers[q.id] === id));
          b.append(el("span", "", "ballot-mark"), el("span", pic, "pick-pic"), el("span", text));
          return b;
        })
      );
    const label = () => (state.answers[q.id] ? "Next" : "Skip this one"),
      last = at === V.ballot.length - 1;
    if (at) nav.append(button("Back", () => ballot(at - 1)));
    const next = button(label(), () => (last ? review() : ballot(at + 1)), "vs-primary");
    nav.append(next);
    tools.append(
      authoredLineButton("Read aloud", () => q.ask + " " + q.answers.map(a => a[1]).join(". ")),
      /** Makes the words on the ballot bigger, or back to normal. */
      button(big ? "Smaller words" : "Bigger words", () => {
        big = !big;
        ballot(at);
      }),
      /** Starts a new ballot, as you can ask for one on paper. */
      button("I made a mistake. New ballot", () => {
        state = V.fresh(state);
        ballot(0);
        announce("Here is a new ballot. You can ask for a new one when you make a mistake on paper.");
      })
    );
    page.replaceChildren(h, el("p", q.about), box, nav, tools);
    draw();
    h.focus();
  }
  /** Every answer, before casting the vote. */
  function review() {
    const h = rightsHead("Look it over"),
      dl = el("dl", undefined, "shop-facts");
    // Each question, with the answer picked or Skipped.
    for (const r of V.review(state)) dl.append(el("dt", r.ask), el("dd", r.answer));
    page.replaceChildren(
      h,
      el("p", "You can still change anything. Your vote is private. You never have to tell anyone."),
      dl,
      button("Go back and change it", () => ballot(0)),
      button("Cast my pretend ballot", done, "vs-primary")
    );
    h.focus();
  }
  /** After voting: a sticker, and where to find real information. */
  function done() {
    state = V.cast(state);
    globalThis.practiceEvents?.emit("game-tried", { id: "voting" });
    const h = rightsHead("You voted!"),
      sticker = el("p", "★ I practiced voting ★", "vote-sticker"),
      links = el("p"),
      a = el("a", "vote.gov"),
      b = el("a", "eac.gov");
    a.href = "https://vote.gov";
    b.href = "https://www.eac.gov/voters/voting-accessibility";
    // Both links open in a new tab.
    for (const x of [a, b]) {
      x.target = "_blank";
      x.rel = "noopener";
    }
    links.append("To sign up for real, go to ", a, ". To read about your rights as a voter with a disability, go to ", b, ".");
    page.replaceChildren(
      h,
      sticker,
      el("p", "This ballot was pretend. Nothing was sent."),
      links,
      el("p", "Each state has its own rules, also about guardians. Your election office can tell you what is true for you.", "place-note"),
      /** Practices voting again from the start. */
      button("Do it again", () => {
        state = V.start();
        step(0);
      }),
      /** Back to the first question, keeping the answers. */
      button("Go back to the first question", () => {
        state = { ...V.start(), answers: state.answers };
        ballot(0);
      })
    );
    h.focus();
  }
  step(0);
}

/** @param {string|object} [from] An example id, or {title, cards:[[picture,text]]} made by another feature. */
function openDecide(from) {
  const D = decideKit,
    { page } = rightsPage("Help me decide", "decide");
  const today = () => activityLog.dayKey(new Date());
  /** The decisions to practice, and what I decided before (kept on this device), with a way to remove each. */
  function list() {
    const grid = el("div", undefined, "goal-grid"),
      mine = D.load(localStorage),
      past = el("div");
    // A button for each example decision.
    for (const e of D.examples) grid.append(pictureTile(e.pic, e.title, () => board(e)));
    if (mine.length) {
      past.append(el("h3", "What I decided"));
      /** One decision I made before: what I chose, when, and Remove. */
      mine.forEach((m, i) => {
        const box = el("section", undefined, "decision");
        box.append(
          el("strong", m.title + ": " + D.choices.find(c => c[0] === m.choice)[1]),
          el("span", new Date(m.date + "T12:00").toLocaleDateString("en-US", { month: "long", day: "numeric" })),
          button("I changed my mind about: " + m.title, () => choose({ title: m.title }, m.good, m.hard, i)),
          /** Deletes this decision, with Undo. */
          button("Delete: " + m.title, () => {
            D.save(
              localStorage,
              mine.filter((_, j) => j !== i)
            );
            list();
            page.querySelector("button").focus();
            /** Puts the decision back. */
            undoNote("“" + m.title + "” was deleted.", () => {
              D.save(localStorage, mine);
              list();
            });
          })
        );
        past.append(box);
      });
    }
    page.replaceChildren(el("p", "Pick something to think about. This page doesn’t tell you what to do. You decide."), grid, past);
  }
  /** Sort the example and personal cards. The optional priority and a second view last only for this visit. */
  function board(e) {
    const h = rightsHead(e.title),
      host = el("div"),
      own = el("input"),
      label = el("label", "Add my own card", "vs-field"),
      cards = [...e.cards];
    own.maxLength = 60;
    label.append(own);
    let mine = {},
      priority = "";
    const preview = el("p", undefined, "vs-note"),
      next = button(
        "Who can I ask?",
        () => {
          const summary = D.summary(cards, mine, priority);
          ask(e, summary);
        },
        "vs-primary"
      );
    preview.setAttribute("role", "status");
    const markLabel = el("details");
    /** One card or none. A second press on the same card clears the choice. */
    function mark(id) {
      priority = priority === id ? "" : id;
      preview.textContent = priority ? "This matters most to me. " + D.summary(cards, mine, priority).priority : "No deal breaker picked.";
    }
    /** Keep all other placements when a new card comes in or one goes back for a second look. */
    const draw = () => {
      markLabel.replaceChildren(
        el("summary", "My deal breaker (optional)"),
        el("p", "Pick one thing you won’t give up. Pick it again to clear it."),
        pickRow("My deal breaker", cards, () => [priority], mark)
      );
      next.hidden = cards.some(([id]) => !mine[id]);
      sortBoard(host, D.board({ ...e, cards }), {
        placed: mine,
        itemsLabel: "Things to think about",
        binsLabel: "What it means to me",
        done: "All placed. You can still move a card.",
        /** Moving or adding a card makes the board incomplete until the last card has a place. */
        onPlace: placed => {
          mine = placed;
          next.hidden = true;
        },
        /** All cards have a place. The person can still move one. */
        onDone: () => {
          next.hidden = false;
          next.focus();
        }
      });
    };
    /** Start with a blank copy of the example cards. Personal cards and the original choices stay off this screen. */
    const invite = button("Invite a second view", () => {
      stopSpeech();
      const heading = rightsHead("A supporter’s view"),
        copy = el("div"),
        /** Put the original board back with its selections and focus. */
        back = button("Close this view", () => {
          stopSpeech();
          page.replaceChildren(...original);
          invite.focus();
        });
      const original = [...page.childNodes];
      page.replaceChildren(
        heading,
        el("p", "Use the example cards. Nothing here is saved. Close this view to return to my choices."),
        back,
        copy
      );
      sortBoard(copy, D.board(e), {
        placed: {},
        done: "These are your thoughts. The person still decides.",
        onDone: () => back.focus()
      });
      heading.focus();
    });
    page.replaceChildren(
      h,
      el("p", "Put each card where it fits for you. There is no right place."),
      host,
      markLabel,
      preview,
      invite,
      next,
      label,
      /** Adds my own card, up to twelve. */
      button("Add the card", () => {
        const t = own.value.replace(/[<>]/g, "").trim();
        if (!t) {
          own.focus();
          return;
        }
        if (cards.length >= 12) {
          announce("Twelve cards is a lot. Decide with these first.");
          return;
        }
        cards.push(["own" + cards.length, t, "✏️"]);
        own.value = "";
        draw();
        host.querySelector("button").focus();
        announce("Your card is on the board.");
      }),
      button("All decisions", list)
    );
    draw();
    h.focus();
  }
  /** Who could help me think: pick people to ask. Asking is fine; I still decide. */
  function ask(e, summary) {
    const original = [...page.childNodes],
      hBoard = page.querySelector("h3"),
      h = rightsHead("Who could help me think?");
    let who = [];
    page.replaceChildren(
      h,
      el("p", "Asking for ideas is fine. You still decide."),
      pickRow(
        "Who to ask",
        D.ask.map(([id, t, pic]) => [id, t, pic]),
        () => who,
        /** Picks who to ask, or takes them back. */
        id => {
          who = who.includes(id) ? who.filter(x => x !== id) : [...who, id];
        },
        true
      ),
      button("I’m ready to decide", () => choose(e, summary.good, summary.hard, undefined, summary), "vs-primary"),
      /** Going back keeps the original arrangement, including the unknowns. */
      button("Back to my board", () => {
        page.replaceChildren(...original);
        hBoard.focus();
      })
    );
    h.focus();
  }
  /** What do I want: the good and hard cards side by side, then a choice, including not today. */
  function choose(e, good, hard, at, summary) {
    const h = rightsHead(e.title + ": what do I want?"),
      two = el("div", undefined, "shop-compare"),
      picks = el("div", undefined, "lesson-choices");
    // What is good for me and what is hard, each as a list.
    for (const [name, items] of [
      ["👍 Good for me", good],
      ["👎 Hard for me", hard]
    ]) {
      const s = el("section"),
        ul = el("ul");
      s.append(el("h4", name));
      // Each card on this side.
      for (const i of items) ul.append(el("li", i));
      s.append(items.length ? ul : el("p", "Nothing here."));
      two.append(s);
    }
    // A button for each way to decide: yes, no, try it for a week, or not yet.
    for (const [id, text, pic] of D.choices)
      picks.append(
        button(
          pic + " " + text,
          /** Keeps the decision, or changes the one I made before. */
          () => {
            const all = D.load(localStorage),
              entry = { title: e.title, choice: id, date: today(), good, hard };
            if (at === undefined) all.unshift(entry);
            else all[at] = entry;
            D.save(localStorage, all);
            list();
            announce("You decided: " + text + ". You can change your mind later.");
            page.querySelector(".decision button")?.focus();
          },
          "lesson-answer"
        )
      );
    const extra = [];
    if (summary?.priority) extra.push(el("h4", "My deal breaker"), el("p", summary.priority));
    if (summary?.unknown.length) extra.push(el("p", "I need more information about " + summary.unknown.join(", ") + "."));
    page.replaceChildren(h, ...extra, two, picks, button("Not today", list));
    h.focus();
  }
  if (from && typeof from === "object")
    board({ id: "mine", title: from.title, cards: from.cards.map(([pic, text], i) => ["c" + i, text, pic]) });
  else D.find(from) ? board(D.find(from)) : list();
}

/** Compare three pretend homes by what matters to this person. */
function openHomeChoice() {
  const H = homeChoice,
    { page } = rightsPage("Choosing where I live", "home-choice");
  let picked = [];
  // What was asked at each viewing changes that home only (557).
  const asked = Object.fromEntries(H.homes.map(x => [x.id, []]));
  /** Pick what matters. It decides which facts come first. */
  function start() {
    const h = rightsHead("What matters to me?");
    page.replaceChildren(
      h,
      el("p", "Pick as many as you like."),
      pickRow(
        "What matters",
        H.matters,
        () => picked,
        /** Picks this, or takes it back. */
        id => {
          picked = picked.includes(id) ? picked.filter(x => x !== id) : [...picked, id];
        },
        true
      ),
      button("Visit three homes", homes, "vs-primary"),
      el("h4", "Stories"),
      /** Story practice that goes with choosing a home. */
      (() => {
        const d = el("div", undefined, "day-actions");
        d.append(
          button("Meet a roommate", () => openSkillsPractice("meet-roommate")),
          button("Look at an apartment", () => openSkillsPractice("home-tour")),
          button("House rules", () => openSkillsPractice("new-rules"))
        );
        return d;
      })()
    );
  }
  /** The three homes. `from` puts the keyboard back on the one just seen. */
  function homes(from) {
    const h = rightsHead("Three homes"),
      grid = el("div", undefined, "main-street-grid");
    // A picture button for each home to visit.
    for (const x of H.homes) {
      const b = button("", () => visit(x), "main-street-place");
      b.dataset.home = x.id;
      b.append(sceneWithPeople(x.setting, "practice-thumbnail", x.cast), el("span", x.name));
      grid.append(b);
    }
    page.replaceChildren(
      h,
      el("p", "None of these is the best one. It depends on you."),
      grid,
      button("Compare all three", compare, "vs-primary"),
      button("Trip to work", trips),
      button("Rent and bills", () => rent()),
      button("Where my things go", room),
      button("Questions to ask", ask),
      button("Change what matters", start)
    );
    ((typeof from === "string" && grid.querySelector('[data-home="' + from + '"]')) || h).focus();
  }
  const rows = () => (picked.length ? H.matters.filter(m => picked.includes(m[0])) : H.matters);
  /** One home: what fits and what doesn't, and why. */
  function visit(x) {
    const h = rightsHead(x.name),
      dl = el("dl", undefined, "shop-facts");
    // Each thing that matters, with whether this home has it and why.
    for (const [id, name, pic] of rows()) {
      const [yes, why] = H.fact(x, id, asked[x.id]),
        dd = el("dd", yes === "unknown" ? why : H.words[yes] + ". " + why);
      // 557: something not known yet can be asked at the viewing. Only this home's answer changes.
      if (yes === "unknown")
        dd.append(
          " ",
          /** Asks about this at the viewing; only this home's answer changes. */
          button("Ask at the viewing", () => {
            asked[x.id] = [...asked[x.id], id];
            visit(x);
          })
        );
      dl.append(el("dt", pic + " " + name), dd);
    }
    page.replaceChildren(
      h,
      sceneWithPeople(x.setting, "role-scene", x.cast),
      el("p", x.about),
      el("p", "Rent: " + x.rent),
      dl,
      button("Think it over on the board", () => openDecide({ title: x.name, cards: H.cards(x, picked, asked[x.id]) }), "vs-primary"),
      button("Visit again in the evening", () => again(x)),
      button("Back to the homes", () => homes(x.id))
    );
    h.focus();
  }
  /** The three homes side by side in a table. */
  function compare() {
    const h = rightsHead("Side by side"),
      wrap = el("div", undefined, "table-wrap"),
      table = el("table", undefined, "home-table"),
      head = el("tr");
    wrap.tabIndex = 0;
    wrap.setAttribute("role", "region");
    wrap.setAttribute("aria-label", "Three homes, side by side");
    head.append(el("th", "What matters"), ...H.homes.map(x => el("th", x.name)));
    // Each heading heads its column.
    for (const th of head.children) th.scope = "col";
    table.append(head);
    // A row for each thing that matters, with a cell for each home.
    for (const [id, name, pic] of rows()) {
      const tr = el("tr"),
        th = el("th", pic + " " + name);
      th.scope = "row";
      tr.append(
        th,
        ...H.homes.map(x => {
          // Whether this home has it.
          const fit = H.fact(x, id, asked[x.id])[0],
            td = el("td", H.words[fit]);
          td.dataset.fit = fit;
          return td;
        })
      );
      table.append(tr);
    }
    wrap.append(table);
    page.replaceChildren(
      h,
      wrap,
      button("Back to the homes", () => homes())
    );
    h.focus();
  }
  /** 560: a second visit in the evening. The first look stays beside it, and choosing none of the homes is fine. */
  function again(x) {
    const h = rightsHead(x.name + ": a second visit"),
      both = el("div", undefined, "home-visits");
    // The first visit, in the day, and the second, in the evening.
    for (const [when, text] of [
      ["First visit, in the day", x.about],
      ["Second visit, in the evening", H.evening[x.id]]
    ]) {
      const part = el("section");
      part.append(el("h4", when), el("p", text));
      both.append(part);
    }
    page.replaceChildren(
      h,
      both,
      el("p", "You don’t have to choose this home, or any of them."),
      button("Back to this home", () => visit(x), "vs-primary"),
      button("Back to the homes", () => homes(x.id))
    );
    h.focus();
  }
  /** 556: the same trip to the job at the Job Center from each home, and where a change of bus comes in. */
  function trips() {
    const h = rightsHead("Trip to work"),
      list = el("div", undefined, "home-trips");
    // For each home, the bus trip from there to work.
    for (const x of H.homes) {
      const trip = H.commute(x, travelKit),
        part = el("section"),
        steps = el("ol");
      // Each step of the trip.
      for (const step of trip.steps) steps.append(el("li", step));
      part.append(
        el("h4", x.name),
        el("p", trip.minutes + " minutes. " + (trip.change ? "Change buses at " + trip.change + "." : "No change of bus.")),
        steps
      );
      list.append(part);
    }
    page.replaceChildren(
      h,
      el("p", "Leaving at 7:30 AM for a job at the Job Center."),
      list,
      button("Back to the homes", () => homes())
    );
    h.focus();
  }
  /** 559: what a month costs, with or without the bills that aren't in the rent. Bills nobody knows yet are listed apart. */
  function rent(counted = false, fromBox = false) {
    const h = rightsHead("Rent and bills"),
      count = el("label", undefined, "pick-check"),
      box = el("input"),
      out = el("div", undefined, "home-rent");
    box.type = "checkbox";
    box.checked = counted;
    box.addEventListener("change", () => rent(box.checked, true));
    count.append(box, " Count the bills that aren’t in the rent");
    const names = { heat: "Heat", power: "Electric", internet: "Internet" };
    // Each home's rent, and, if asked, the bills that come on top.
    for (const x of H.homes) {
      const part = el("section");
      part.append(el("h4", x.name));
      const month = H.monthly(x, counted);
      if (!month) part.append(el("p", "Rent: " + x.rent + "."));
      else {
        const b = H.bills[x.id],
          ul = el("ul");
        ul.append(el("li", "Rent: $" + b.rent));
        // Heat, electric and internet: their cost, in the rent, or not known yet.
        for (const k of ["heat", "power", "internet"])
          ul.append(el("li", names[k] + ": " + (b[k] === null ? "not known yet" : b[k] ? "$" + b[k] : "in the rent")));
        part.append(
          ul,
          el(
            "p",
            "Each month: $" +
              month.total +
              (month.unknown.length ? ", plus " + month.unknown.map(k => names[k].toLowerCase()).join(", ") + ", not known yet." : "."),
            "home-total"
          )
        );
      }
      out.append(part);
    }
    page.replaceChildren(
      h,
      count,
      out,
      button("Back to the homes", () => homes())
    );
    // Ticking the box keeps the keyboard on it.
    (fromBox ? box : h).focus();
  }
  /** 558: a bed and a work table on a sample floor plan, and whether the doorway stays clear. */
  function room() {
    const h = rightsHead("Where my things go"),
      fields = el("div", undefined, "travel-fields"),
      status = el("p", undefined, "home-room-status"),
      plan = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    status.setAttribute("role", "status");
    plan.setAttribute("viewBox", "0 0 480 300");
    plan.setAttribute("class", "home-plan");
    plan.setAttribute("role", "img");
    const choice = { bed: "wall", table: "window" };
    // The door is at the bottom left and the window at the top. The spots are the same in every layout.
    const at = { window: [300, 40], wall: [360, 150], door: [70, 190] };
    /** A box with a word in it, at one of the spots in the room. */
    const thing = (spot, w, hgt, color, word) =>
      `<rect x="${at[spot][0]}" y="${at[spot][1]}" width="${w}" height="${hgt}" rx="8" fill="${color}" stroke="#17344a" stroke-width="4"/>` +
      `<text x="${at[spot][0] + w / 2}" y="${at[spot][1] + hgt / 2 + 8}" font-size="22" font-weight="700" text-anchor="middle" fill="#17344a">${word}</text>`;
    /** Draw the plan again and say whether the doorway is clear. The page and the focus stay where they are. */
    function update() {
      const { bed, table } = choice,
        fit = H.layout(bed, table);
      status.textContent = !fit.fits
        ? "The bed and the table can’t both go there."
        : fit.clear
          ? "The doorway is clear."
          : (bed === "door" ? "The bed" : "The table") + " is next to the door. The doorway is blocked.";
      plan.setAttribute("aria-label", "A bedroom plan. " + status.textContent);
      plan.innerHTML =
        '<rect x="20" y="20" width="440" height="260" fill="#fffaf0" stroke="#17344a" stroke-width="8"/>' +
        '<rect x="160" y="14" width="160" height="12" fill="#9ed3e6"/><text x="240" y="50" font-size="18" text-anchor="middle" fill="#17344a">Window</text>' +
        '<rect x="24" y="272" width="80" height="16" fill="#fffaf0"/><path d="M24 280A80 80 0 0 1 104 200" fill="none" stroke="#17344a" stroke-width="3" stroke-dasharray="6 6"/>' +
        `<path d="M64 276V230" stroke="${fit.clear && fit.fits ? "#1f7a4d" : "#c62f2f"}" stroke-width="10" stroke-linecap="round"/>` +
        thing(table, 110, 56, "#d9b27c", "Table") +
        (bed === table ? "" : thing(bed, 100, 90, "#9fc3e8", "Bed")) +
        '<text x="64" y="300" font-size="18" text-anchor="middle" fill="#17344a">Door</text>';
    }
    // A menu for where the bed goes, and one for the work table.
    for (const [key, label] of [
      ["bed", "The bed"],
      ["table", "The work table"]
    ]) {
      const field = el("label", label, "vs-field"),
        select = el("select");
      // Each spot, as a choice in the menu.
      for (const [id, name] of H.spots) select.append(new Option(name, id));
      select.value = choice[key];
      /** Moves it, and draws the plan again. */
      select.addEventListener("change", () => {
        choice[key] = select.value;
        update();
      });
      field.append(select);
      fields.append(field);
    }
    update();
    page.replaceChildren(
      h,
      el("p", "A sample bedroom. Try different places for the bed and the work table."),
      fields,
      plan,
      status,
      button("Back to the homes", () => homes())
    );
    h.focus();
  }
  /** Questions to ask on a real visit. */
  function ask() {
    const h = rightsHead("Questions to ask"),
      ul = el("ul");
    // Each question to ask.
    for (const q of H.questions) ul.append(el("li", q));
    page.replaceChildren(
      h,
      el("p", "Bring this list when you visit."),
      ul,
      button("Print the list", () => printSheet("Questions about a home", [ul.cloneNode(true)])),
      authoredLineButton("Read aloud", () => H.questions.join(" ")),
      button("Back to the homes", () => homes())
    );
    h.focus();
  }
  start();
}

/** @param {string} [to] Who it's for. */
function openLetterBuilder(to) {
  const L = letterKit,
    { page } = rightsPage("Write a letter", "letter-builder"),
    parts = { who: "", problems: [], wants: [], ownProblem: "", ownWant: "", thanks: "", name: "", hideReason: false };
  let printed;
  /** Only clear this letter’s previous printout. Other activities own their own sheets. */
  function clearPrint() {
    printed?.remove();
    printed = null;
  }
  /** Make the paper from the visible paragraphs. Remember which copy belongs to this draft. */
  function printLetter(lines) {
    printSheet(
      "My letter",
      lines.map(t => el("p", t))
    );
    printed = document.getElementById("print-sheet");
  }
  page.closest("dialog").addEventListener("close", clearPrint, { once: true });
  /** The letter: who it is for. */
  function who() {
    const h = rightsHead("Who is it for?"),
      grid = el("div", undefined, "lesson-choices");
    // A button for each person to write to.
    for (const w of L.who)
      grid.append(
        button(
          w.pic + " " + w.name,
          /** Writes to this person, from the start. */
          () => {
            Object.assign(parts, { who: w.id, problems: [], wants: [], ownProblem: "", ownWant: "", hideReason: false });
            build();
          },
          "lesson-entry"
        )
      );
    page.replaceChildren(h, el("p", "Build a short letter. This page never sends it. You do, when you’re ready."), grid);
  }
  /** Build the letter part by part, see it as it grows, and copy, read aloud or print it. */
  function build() {
    const w = L.who.find(x => x.id === parts.who),
      h = rightsHead("To: " + w.name),
      out = el("div", undefined, "letter-paper"),
      note = el("p", undefined, "vs-note");
    note.setAttribute("role", "status");
    out.setAttribute("aria-label", "My letter");
    out.setAttribute("role", "region");
    /** A changed letter invalidates its older print view. */
    const draw = () => {
      clearPrint();
      note.textContent = "";
      out.replaceChildren(...L.letter(parts).map(p => el("p", p)));
    };
    /** One part of the letter: a few ready lines, or your own words. */
    const row = (title, list, key, own) => {
      const f = el("fieldset", undefined, "card-field"),
        input = el("input"),
        label = el("label", "In my own words", "vs-field");
      f.append(el("legend", title));
      input.maxLength = L.TEXT;
      input.value = parts[own];
      /** Keeps my own words as they are typed, and shows the letter. */
      input.oninput = () => {
        parts[own] = input.value;
        draw();
      };
      label.append(input);
      f.append(
        pickRow(
          title,
          list.map(([pic, t]) => [t, t, pic]),
          () => parts[key],
          /** Picks this, or takes it back, and shows the letter. */
          t => {
            parts[key] = parts[key].includes(t) ? parts[key].filter(x => x !== t) : [...parts[key], t];
            draw();
          },
          true
        ),
        label
      );
      return f;
    };
    const name = el("input"),
      nl = el("label", "My name (optional)", "vs-field");
    name.maxLength = 40;
    name.value = parts.name;
    name.autocomplete = "off";
    /** Keeps my name and shows the letter. */
    name.oninput = () => {
      parts.name = name.value;
      draw();
    };
    nl.append(name);
    const thanks = el("fieldset", undefined, "card-field");
    thanks.append(
      el("legend", "Say thank you"),
      pickRow(
        "Say thank you",
        L.thanks.map(([pic, t]) => [t, t, pic]),
        () => [parts.thanks],
        /** Picks how to say thank you, or takes it back, and shows the letter. */
        t => {
          parts.thanks = parts.thanks === t ? "" : t;
          draw();
        }
      )
    );
    const tools = el("div", undefined, "day-actions"),
      text = () => L.letter(parts).join("\n\n"),
      /** Runs `fn` when the letter has enough in it to make sense. If not, it says what is missing. */
      ready =
        (fn, needsRequest = false) =>
        () => {
          if (!L.requests(parts).length && (needsRequest || L.letter(parts).length < 3)) {
            note.textContent = "Pick or write what you want first.";
            wants.querySelector(".pick-chip").focus();
            return;
          }
          fn();
        };
    const wants = row("What do I want?", w.wants, "wants", "ownWant");
    const privacy = button(
      parts.hideReason ? "Put my reason back" : "Leave my reason out",
      /** Stop speech before removing the editor and every visible copy of the reason. */
      () => {
        stopSpeech();
        parts.hideReason = !parts.hideReason;
        build();
        page.querySelector(".letter-privacy").focus();
      },
      "letter-privacy"
    );
    tools.append(
      button(
        "Read aloud",
        ready(() => practiceAudio.readText(L.letter(parts).join(" "))),
        "vs-primary"
      ),
      button(
        "Copy it",
        /** Copies the letter to paste into an email or message. */
        ready(async () => {
          try {
            await navigator.clipboard.writeText(text());
            note.textContent = "Copied. Paste it into an email or a message.";
          } catch {
            note.textContent = "Copying didn’t work here. You can print it.";
          }
        })
      ),
      button(
        "Print it",
        ready(() => printLetter(L.letter(parts)))
      ),
      button("Try a reply", ready(reply, true)),
      /** Writes to someone else. */
      button("Pick someone else", () => {
        stopSpeech();
        clearPrint();
        who();
        page.querySelector("button").focus();
      })
    );
    page.replaceChildren(
      h,
      privacy,
      ...(parts.hideReason ? [] : [row("What’s wrong?", w.problems, "problems", "ownProblem")]),
      wants,
      thanks,
      nl,
      el("h4", "My letter"),
      out,
      tools,
      note
    );
    draw();
    h.focus();
  }
  /** Compare only the requests with the pretend answer. No message leaves the page. */
  function reply() {
    stopSpeech();
    clearPrint();
    const h = rightsHead("A pretend reply"),
      unanswered = L.unanswered(parts);
    page.replaceChildren(
      h,
      el("h4", "What I asked for"),
      ...L.requests(parts).map(t => el("p", t)),
      el("h4", "Their reply"),
      el("p", "“We got your letter. Thank you.”"),
      el("p", unanswered.length ? "They got it. What would you still like an answer about?" : "They told you they got the letter.")
    );
    // Each outstanding line can start its own follow-up.
    for (const request of unanswered) page.append(button(request, () => follow(request)));
    page.append(
      /** Return without drafting or sending a reply. */
      button("Leave it open", () => {
        build();
        page.querySelector('[role="status"]').textContent = "You left the reply open. Nothing was sent.";
      })
    );
    h.focus();
  }
  /** A second draft contains one request only. Going back leaves the first letter intact. */
  function follow(request) {
    const lines = L.followUp(parts, request),
      h = rightsHead("My follow-up"),
      out = el("div", undefined, "letter-paper");
    out.append(...lines.map(t => el("p", t)));
    page.replaceChildren(
      h,
      out,
      el("p", "Practice only. Nothing was sent."),
      button("Print follow-up", () => printLetter(lines)),
      button("Back to the reply", reply),
      button("Back to my letter", build)
    );
    h.focus();
  }
  if (L.who.some(w => w.id === to)) {
    parts.who = to;
    build();
  } else who();
}

/** Asking for something that helps at work. Telling an employer about a disability stays the person's choice. */
function openWorkSupports() {
  const W = workSupports,
    { page } = rightsPage("What helps me at work", "work-supports");
  let picked = [];
  /** Do I want to tell? When it can help, and that the choice is the person's. */
  function start() {
    const h = rightsHead("Do I want to tell?"),
      when = el("ul");
    // Each time I could tell.
    for (const t of W.tellWhen) when.append(el("li", t));
    page.replaceChildren(
      h,
      el(
        "p",
        "You can tell your job about your disability, or not. Both are fine. You may need to tell them if you want a change because of it. You can use plain words."
      ),
      button("Think it over on the board", () => openDecide("tell"), "vs-primary"),
      el("h4", "When could I tell?"),
      when,
      el("h4", "Who could I tell?"),
      /** The people I could tell. */
      (() => {
        const ul = el("ul");
        // Each person I could tell.
        for (const t of W.tellWho) ul.append(el("li", t));
        return ul;
      })(),
      button("Pick what would help me", pick)
    );
  }
  /** Pick up to three things that would help. */
  function pick() {
    const h = rightsHead("What would help me?"),
      out = el("div"),
      /** Says how many are picked, out of three. */
      refresh = () => {
        count.textContent = picked.length ? "Picked: " + picked.length + " of 3" : "Pick up to three.";
      },
      count = el("p", undefined, "vs-note");
    count.setAttribute("role", "status");
    // For each group, the kinds of help to pick from.
    for (const [id, name] of W.groups)
      out.append(
        el("h4", name),
        pickRow(
          name,
          W.list.filter(x => x.group === id).map(x => [x.id, x.name, x.pic]),
          () => picked,
          /** Picks or unpicks a kind of help. Picking a fourth lets go of the first one picked. */
          v => {
            picked = picked.includes(v) ? picked.filter(x => x !== v) : [...picked, v];
            if (picked.length > 3) {
              const gone = picked.shift();
              page.querySelector('[data-value="' + gone + '"]')?.setAttribute("aria-pressed", "false");
            }
            refresh();
          },
          true
        )
      );
    page.replaceChildren(
      h,
      count,
      out,
      button("Show me what to say", () => (picked.length ? say() : (count.textContent = "Pick one first.")), "vs-primary"),
      button("Back", start)
    );
    refresh();
    h.focus();
  }
  /** What to say or write to ask for them. */
  function say() {
    const lines = W.request(picked),
      h = rightsHead("What I can say"),
      box = el("div", undefined, "big-card"),
      a = el("a", "Ask the Job Accommodation Network (free)"),
      tools = el("div", undefined, "day-actions");
    // Each line of what I can say.
    for (const l of lines) box.append(el("p", l));
    a.href = W.link;
    a.target = "_blank";
    a.rel = "noopener";
    tools.append(
      button("Read aloud", () => practiceAudio.readText(lines.join(" ")), "vs-primary"),
      button("Print it", () => printSheet("What helps me at work", [...box.cloneNode(true).children])),
      button("Write it as a letter", () => openLetterBuilder("boss")),
      button("Pick something else", pick)
    );
    page.replaceChildren(
      h,
      el("p", "Say it to your supervisor when it’s quiet. Practice it first."),
      box,
      tools,
      el("p", "Your job has to talk with you about it. They may offer a different idea that works, too.", "place-note"),
      a
    );
    h.focus();
  }
  start();
}
