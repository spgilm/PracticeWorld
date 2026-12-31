/**
 * ui-day-changes.js — My day when plans change (roadmap items 701–710 and 720): the window "Just for today", what it leaves on
 * My day (what is different today, open time, a choice of two, a break that stays), a look at what came before, and the next
 * two activities on paper. The rules are in day-changes.js. Loads with My day (group "dayPlan"). This file is the last one of
 * the group, so `dayPlan` is there only when everything it uses is.
 */
globalThis.dayPlan = (() => {
  "use strict";
  const kit = globalThis.dayKit,
    C = dayChanges,
    { desk } = dayWorkspace,
    { title, tile } = daySteps;
  const labelOf = id => kit.find(id, desk.day().custom)?.label || desk.day().rows.find(row => row.id === id)?.label || "";
  /** Saves a change. When today is a usual day after all, it says nothing about today any more. */
  function apply(parts) {
    desk.update(parts);
    if (C.isUsual(desk.day())) desk.update({ usual: null, planned: false });
  }
  /** Saves a change made on the page itself, draws the page and says what happened. */
  function change(parts, words, focus) {
    apply(parts);
    desk.draw();
    (document.querySelector(focus) || document.getElementById("screen-title"))?.focus();
    announce(words);
  }

  /* ---- What is on the page ---- */
  /** Puts an activity back on today, and says where it went. */
  function putBack(id) {
    const { where, near, ...parts } = C.putBack(desk.day(), id),
      place = {
        between: "It’s back where it was.",
        before: "It’s before " + labelOf(near) + " now.",
        after: "It’s after " + labelOf(near) + " now."
      };
    const words = labelOf(id) + " is back on today. " + (place[where] || "It’s at the end now.");
    change(parts, words, '.vs-card[data-activity="' + id + '"] button');
    return words;
  }
  /** What is different today, one line each, with a way back. Nothing when today is a usual day. */
  function todayLines() {
    const day = desk.day(),
      lines = [];
    if (day.planned) lines.push([null, "This is the order you planned for today."]);
    // Something else in the place of a usual activity.
    for (const row of day.rows.filter(r => r.instead && !r.kind))
      lines.push([
        row,
        row.label + " instead of " + labelOf(row.instead),
        "Undo",
        () => change(C.unswap(day, row.id), labelOf(row.instead) + " is back.", '.vs-card[data-activity="' + row.instead + '"] button')
      ]);
    // Not happening today.
    for (const { row } of day.aside) lines.push([row, "Not today: " + row.label, "Put it back", () => putBack(row.id)]);
    return lines;
  }
  /** Places kept in the steps of an activity (714), with a way back to each. */
  const placeLines = () =>
    daySteps.kept().map(([row, index]) => [row, row.label + ", step " + (index + 1), "Go on", () => daySteps.resume(row.id, index)]);
  /** A quiet box at the top of My day: a name, and lines with a picture, words and maybe a button. */
  function box(name, lines) {
    const section = el("section", undefined, "day-now"),
      list = el("ul");
    section.setAttribute("aria-label", name);
    // Each line with its picture, and the button that belongs to it.
    for (const [row, words, does, run] of lines) {
      const li = el("li");
      if (row) li.append(desk.activityPicture(row));
      li.append(el("span", words));
      if (does) {
        const b = button(does, run);
        b.setAttribute("aria-label", does + ": " + row.label);
        li.append(b);
      }
      list.append(li);
    }
    section.append(el("h3", name), list);
    return section;
  }
  /** The top of My day, and the editing tools when someone is changing the day. */
  function page(top, edit) {
    const lines = todayLines(),
      places = placeLines();
    top.replaceChildren();
    if (places.length) top.append(box("Where I was", places));
    if (lines.length) {
      const today = box("Different today", lines);
      if (desk.day().usual)
        today.append(button("Use my usual day", () => change(C.usualAgain(desk.day()), "Today is a usual day again.", ".day-today")));
      top.append(today);
    }
    if (edit) edit.replaceChildren(dayEdit.tools());
  }
  /** What the cards need besides steps and Done, and what goes with the two smaller views. */
  function list(box, editing) {
    const day = desk.day(),
      small = day.view !== "full" && !editing;
    // Open time and a choice have their own buttons.
    for (const card of box.querySelectorAll(".vs-card[data-kind]")) {
      const row = day.rows.find(r => r.id === card.dataset.activity),
        actions = el("div", undefined, row.kind === "choice" ? "goal-grid" : "vs-actions");
      if (row.kind === "gap")
        actions.append(button("Take open time away", () => change(C.closeOpen(day, row.id), "The open time is gone.", ".vs-card button")));
      // The two activities to pick from.
      for (const id of row.options || []) {
        const item = kit.find(id, day.custom);
        actions.append(
          tile(desk.activityPicture(item, "vs-pic-lg"), item.label, () =>
            change(C.pick(day, row.id, id), item.label + " is on your day.", '.vs-card[data-activity="' + id + '"] button')
          )
        );
      }
      card.append(actions);
    }
    // A break that stays where it is says so. While changing the day, that can be changed for every break.
    for (const id of C.breaks) {
      const card = [...box.children].find(c => c.dataset.activity === id),
        on = C.isKept(day, id);
      if (!card) continue;
      if (on) card.querySelector(".vs-meta").textContent += " · Stays here";
      if (editing) {
        const keep = button(
          "Keep it here",
          () =>
            change(
              C.keepBreak(day, id, !on),
              labelOf(id) + (on ? " can move again." : " stays where it is."),
              '.vs-card[data-activity="' + id + '"] .day-keep'
            ),
          "day-keep"
        );
        keep.setAttribute("aria-pressed", String(on));
        card.querySelector(".vs-edit-actions")?.append(keep);
      }
    }
    // The smaller views show two activities, so they print two, and the one before is a press away.
    const print = document.querySelector(".vs-print");
    document.querySelector(".day-print-two")?.remove();
    if (print) {
      print.hidden = small;
      if (small && box.querySelector(".vs-card")) print.after(button("Print these two", () => printTwo(box), "vs-open day-print-two"));
    }
    if (day.view === "focus" && !editing) before(box);
  }
  /** 708. What came before the first activity on the page. It only looks. */
  function before(box) {
    const { rows } = desk.day(),
      first = box.querySelector(".vs-card")?.dataset.activity,
      row = rows[rows.findIndex(r => r.id === first) - 1];
    if (!row) return;
    const spot = el("div", undefined, "day-before"),
      /** Back to one button. */
      shut = focus => {
        const show = button("What came before this?", look);
        spot.replaceChildren(show);
        if (focus) show.focus();
      };
    /** Shows the one before, small, until someone closes it. */
    function look() {
      const words = "Before this: " + row.label + (row.kind ? "." : row.completed ? ". It’s done." : ". It isn’t done."),
        close = button("Close", () => shut(true));
      spot.replaceChildren(desk.activityPicture(row, "vs-pic-lg"), el("p", words), close);
      close.focus();
      announce(words);
    }
    shut(false);
    box.append(spot);
  }
  /** 709. The two activities on the page as two large pictures on paper. Nothing else about the day is on it. */
  function printTwo(box) {
    const cards = el("ol", undefined, "print-steps print-two");
    // The two cards, with the word that goes with each: Now and Next, or First and Then.
    for (const card of [...box.querySelectorAll(".vs-card")].slice(0, 2)) {
      const row = desk.day().rows.find(r => r.id === card.dataset.activity),
        li = el("li");
      li.append(el("p", card.querySelector(".vs-badge")?.textContent || ""), desk.activityPicture(row), el("p", row.label));
      cards.append(li);
    }
    printSheet("My next two", [cards]);
  }

  /* ---- Just for today ---- */
  /** The window with everything that can change for one day. */
  function openChanges() {
    const dialog = dayWorkspace.open("Just for today"),
      page = el("div", undefined, "day-changes");
    dialog.append(page);
    dialog.addEventListener("close", () => document.querySelector(".day-today")?.focus());
    /** Shows a page of the window: a heading, what goes under it, and the way back. */
    const show = (heading, parts, back = home) => {
      const h = title(heading);
      page.replaceChildren(h, ...parts, ...(back ? [button("Back", () => back(true), "day-back")] : []));
      h.focus();
      dialog.scrollTop = 0;
    };
    /** Saves a change, draws My day behind the window, and says what happened. */
    const done = (parts, words, undo) => {
      const old = { ...desk.day() };
      apply(parts);
      desk.draw();
      show(
        "Changed for today",
        [
          el("p", words, "day-said"),
          button("Done", () => dialog.close(), "vs-primary"),
          ...(undo === false
            ? []
            : [
                button("Undo", () => {
                  desk.update({ rows: old.rows, usual: old.usual, aside: old.aside, keep: old.keep, planned: old.planned });
                  desk.draw();
                  home(true);
                  announce("It’s back to how it was.");
                })
              ]),
          button("Change something else", () => home(true))
        ],
        null
      );
      announce(words);
    };
    const note = text => el("p", text, "vs-note");
    /** Activities as cards. */
    const cards = (rows, then) => {
      const grid = el("div", undefined, "goal-grid");
      // A card for each activity.
      for (const row of rows) grid.append(tile(desk.activityPicture(row, "vs-pic-lg"), row.label, () => then(row)));
      return grid;
    };
    /**
     * Picks an activity that isn't on the day yet: four that go well in its place first, then all of them by group. `said`
     * are the words in front of the activity it is about.
     */
    const other = (heading, row, then, said) => {
      const day = desk.day(),
        all = C.others(day),
        group = kit.find(row.id, day.custom)?.group,
        // Two like the one it is about, and two that many people like. My own activities come first.
        near = [...all.filter(i => i.group === "mine"), ...all.filter(i => i.group === group)].slice(0, 2),
        liked = ["walk", "call-friend", "reading", "exercise", "break", "free-time"].map(id => all.find(i => i.id === id)),
        first = [...new Set([...near, ...liked.filter(Boolean), ...all])].slice(0, 4),
        about = el("p", undefined, "day-about"),
        more = el("details", undefined, "vs-group");
      about.append(desk.activityPicture(row), el("span", (said || "Instead of: ") + row.label));
      more.append(el("summary", "See more"));
      // The rest, group by group.
      for (const [id, name] of [...kit.groups, ["mine", "My own activities"]]) {
        const items = all.filter(i => i.group === id);
        if (items.length) more.append(el("h4", name), cards(items, then));
      }
      show(heading, [about, cards(first, then), more]);
    };
    /** What there is to do when nothing on the day can change any more. */
    const nothing = heading => show(heading, [el("p", "Everything on your day is done, or it stays where it is.")]);

    /** A change for today leaves a separate plan for tomorrow alone. */
    const tomorrowNote = () =>
      C.tomorrow(desk.day(), new Date()).planned ? "Your plan for tomorrow stays the same." : "Tomorrow is as usual.";
    /** 701. */
    function instead() {
      const rows = C.open(desk.day());
      if (!rows.length) return nothing("Do something else");
      show("Which one do you want to change?", [
        cards(rows, row =>
          other("What do you want to do instead?", row, item =>
            done(C.swap(desk.day(), row.id, item.id), item.label + " is on today instead of " + row.label + ". " + tomorrowNote())
          )
        )
      ]);
    }
    /** 702 and 703. */
    function notToday() {
      const rows = C.open(desk.day());
      if (!rows.length) return nothing("Skip one activity");
      show("What isn’t happening today?", [
        cards(rows, row =>
          done(C.setAside(desk.day(), row.id), row.label + " is off today. It isn’t marked done. You can put it back from My day.")
        )
      ]);
    }
    /** 704. */
    function oneOfTwo() {
      const rows = C.open(desk.day());
      if (!rows.length) return nothing("Pick one of two");
      if (desk.day().rows.filter(row => row.kind === "choice").length >= 9)
        return show("Pick one of two", [note("There are nine choices waiting. Pick one on My day first.")]);
      show("Which activity needs a second choice?", [
        cards(rows, row =>
          other(
            "What else could you do then?",
            row,
            item =>
              done(C.offer(desk.day(), row.id, item.id), "My day asks: " + row.label + " or " + item.label + "? Pick when you’re ready."),
            "One of them: "
          )
        )
      ]);
    }
    /** The activities that something can come after: what isn't done yet, and the last one that is. */
    const spots = () => {
      const rows = desk.day().rows.filter(r => !r.kind),
        next = rows.findIndex(r => !r.completed);
      return next < 0 ? rows.slice(-1) : rows.slice(Math.max(0, next - 1));
    };
    /** 710. */
    function openTime() {
      const day = desk.day();
      if (day.rows.filter(r => r.kind === "gap").length >= C.MAX_GAPS)
        return show("Add open time", [el("p", "There is open time three times today already.")]);
      if (!spots().length) return show("Add open time", [note("Choose an activity on My day first. Open time goes after it.")]);
      show("After which one?", [
        note("Nothing is planned in open time. You never have to mark it done."),
        cards(spots(), row => done(C.leaveOpen(desk.day(), row.id), "There’s open time after " + row.label + "."))
      ]);
    }
    /** 705. */
    function stayingBreak() {
      const day = desk.day(),
        here = C.breaks.filter(id => day.rows.some(r => r.id === id && !r.completed));
      // A break can be waiting in a choice, set aside or finished already.
      if (!C.freeBreak(day) && !here.length)
        return show("Add a break that stays", [note("Both breaks are in use. Check your choices and skipped activities on My day.")]);
      if (!C.freeBreak(day))
        return show("Which break stays where it is?", [
          cards(
            day.rows.filter(r => here.includes(r.id)),
            row => done(C.keepBreak(desk.day(), row.id, true), row.label + " stays where it is.")
          )
        ]);
      if (!spots().length) return show("Add a break that stays", [note("Choose an activity on My day first. A break goes after it.")]);
      show("A break after which one?", [
        note("The break stays there. When something before it goes to Later, the break doesn’t move."),
        cards(spots(), row => done(C.addBreak(desk.day(), row.id), "There’s a break after " + row.label + ", and it stays there."))
      ]);
    }

    /** One line of an order: its place, picture and name, and buttons to move it. `extra` adds a button of its own. */
    function orderList(ids, look, moved, extra) {
      const list = el("ol", undefined, "day-order");
      ids.forEach((id, i) => {
        const row = look(id),
          li = el("li");
        li.dataset.id = id;
        li.append(desk.activityPicture(row), el("span", row.label));
        // Earlier and later, by one place.
        for (const [step, sign, name] of [
          [-1, "↑", "earlier"],
          [1, "↓", "later"]
        ]) {
          const b = button(sign, () => moved(i, step));
          b.setAttribute("aria-label", row.label + " " + name);
          b.dataset.step = step;
          b.disabled = i + step < 0 || i + step >= ids.length;
          li.append(b);
        }
        if (extra) li.append(extra(id));
        list.append(li);
      });
      return list;
    }
    /** Two ids of an order change places. */
    const switched = (ids, i, step) => {
      const out = ids.slice();
      [out[i], out[i + step]] = [out[i + step], out[i]];
      return out;
    };
    /** After a move, the same button of the same activity has the focus, and its new place is said. */
    const follow = (id, step, ids) => {
      const line = page.querySelector('.day-order [data-id="' + id + '"]');
      (line?.querySelector('[data-step="' + step + '"]:enabled') || line?.querySelector("button:enabled"))?.focus();
      announce(labelOf(id) + " is number " + (ids.indexOf(id) + 1) + " of " + ids.length + ".");
    };
    /** 706. A new order to try. Nothing changes on My day until someone says so. */
    function order(draft) {
      const now = C.movable(desk.day()),
        ids = Array.isArray(draft) ? draft : now,
        look = id => desk.day().rows.find(r => r.id === id);
      if (now.length < 2) return nothing("Change the order");
      const see = button("See what changes", () => compare(ids, ids), "vs-primary");
      see.disabled = !C.moves(now, ids).length;
      show("Try another order", [
        note("My day stays as it is while you try."),
        orderList(ids, look, (i, step) => {
          const next = switched(ids, i, step);
          order(next);
          follow(ids[i], step, next);
        }),
        see
      ]);
    }
    /** The order now and the new one side by side, with a word on what moves. `all` is everything someone tried. */
    function compare(ids, all) {
      const now = C.movable(desk.day()),
        moves = C.moves(now, ids),
        both = el("div", undefined, "day-both");
      // Two lists: now, and new.
      for (const [name, list] of [
        ["Now", now],
        ["New", ids]
      ]) {
        const part = el("section"),
          ol = el("ol");
        part.setAttribute("aria-label", name);
        // Each activity, and in the new list a word on where it goes.
        for (const id of list) {
          const row = desk.day().rows.find(r => r.id === id),
            m = name === "New" && moves.find(x => x.id === id),
            li = el("li", undefined, m ? "is-moved" : "");
          li.append(desk.activityPicture(row), el("span", row.label));
          if (m) li.append(el("strong", m.to < m.from ? "↑ Earlier" : "↓ Later"));
          ol.append(li);
        }
        part.append(el("h4", name), ol);
        both.append(part);
      }
      const use = every => {
        const words = every ? "Today and your usual day have the new order." : "Today has the new order. " + tomorrowNote();
        done(C.applyOrder(desk.day(), ids, every), words);
      };
      show(
        moves.length ? (moves.length === 1 ? "One change" : moves.length + " changes") : "Nothing changes",
        [
          both,
          ...(moves.length ? [button("Use it today", () => use(false), "vs-primary"), button("Use it every day", () => use(true))] : []),
          ...(C.moves(now, all).length > 1 ? [button("Look at one at a time", () => oneByOne(all, 0, []))] : []),
          button("Don’t change anything", () => home(true))
        ],
        () => order(ids)
      );
    }
    /** 707. Each change by itself, with yes or no. The last answer leads to the two lists again. */
    function oneByOne(all, i, yes) {
      const now = C.movable(desk.day()),
        moves = C.moves(now, all),
        m = moves[i];
      if (!m) return compare(C.withMoves(now, all, yes), all);
      const row = desk.day().rows.find(r => r.id === m.id);
      show(
        row.label,
        [
          el("p", "Change " + (i + 1) + " of " + moves.length, "vs-progress"),
          desk.activityPicture(row, "vs-pic-xxl"),
          el(
            "p",
            "Now it’s number " +
              m.from +
              ". The change makes it number " +
              m.to +
              (m.after ? ", after " + labelOf(m.after) : ", first") +
              ".",
            "day-said"
          ),
          button("Yes, move it", () => oneByOne(all, i + 1, [...yes, m.id]), "vs-primary"),
          button("No, leave it there", () => oneByOne(all, i + 1, yes))
        ],
        () =>
          i
            ? oneByOne(
                all,
                i - 1,
                yes.filter(id => id !== moves[i - 1].id)
              )
            : compare(all, all)
      );
    }

    /** 720. Another order for tomorrow. Today and the usual day don't change. */
    function tomorrow(draft) {
      const date = C.dayAfter(new Date()),
        name = date.toLocaleDateString("en-US", { weekday: "long" }),
        plan = C.tomorrow(desk.day(), new Date()),
        look = id => kit.find(id, desk.day().custom),
        state = draft?.ids
          ? draft
          : {
              ids: [...plan.ids, ...plan.usual.filter(id => !plan.ids.includes(id))],
              out: plan.usual.filter(id => !plan.ids.includes(id))
            };
      /** Leaves an activity out of tomorrow, or puts it in again. */
      const inOrOut = id => {
        const out = state.out.includes(id),
          b = button(
            out ? "Put in" : "Leave out",
            () => {
              tomorrow({ ids: state.ids, out: out ? state.out.filter(x => x !== id) : [...state.out, id] });
              page.querySelector('.day-order [data-id="' + id + '"] .day-out')?.focus();
              announce(look(id).label + (out ? " is on tomorrow." : " is not on tomorrow."));
            },
            "day-out"
          );
        b.setAttribute("aria-label", (out ? "Put in " : "Leave out ") + look(id).label);
        return b;
      };
      const lines = orderList(
          state.ids,
          look,
          (i, step) => {
            const next = switched(state.ids, i, step);
            tomorrow({ ids: next, out: state.out });
            follow(state.ids[i], step, next);
          },
          inOrOut
        ),
        ids = state.ids.filter(id => !state.out.includes(id)),
        /** Saves or throws away the plan, and says so. */
        end = (keep, words) => {
          desk.update(C.planTomorrow(desk.day(), keep, new Date()));
          show(
            "Tomorrow",
            [
              el("p", words, "day-said"),
              button("Done", () => dialog.close(), "vs-primary"),
              button("Change something else", () => home(true))
            ],
            null
          );
          announce(words);
        };
      // What is left out is still there to put in, in gray and with a line through it.
      for (const li of lines.children) li.classList.toggle("is-out", state.out.includes(li.dataset.id));
      const save = button(
        "Use this on " + name,
        () => end(ids, name + " has its own order. Today and your usual day stay the same."),
        "vs-primary"
      );
      save.disabled = !ids.length || (!plan.planned && ids.join() === plan.usual.join());
      show("Tomorrow, " + name, [
        note("This is only for tomorrow. Today and your usual day stay the same."),
        lines,
        save,
        ...(plan.planned ? [button("Throw this plan away", () => end([], "Tomorrow is a usual day."))] : [])
      ]);
    }

    /** What can change: four choices, and the rest under See more. */
    function home(focus) {
      const h = title("What is different today?"),
        /** Choices as picture cards. */
        grid = choices => {
          const g = el("div", undefined, "goal-grid day-pick");
          // A card for each choice.
          for (const [emoji, words, run] of choices) g.append(pictureTile(emoji, words, () => run()));
          return g;
        },
        more = el("details", undefined, "vs-group");
      more.append(
        el("summary", "See more"),
        grid([
          ["⏸️", "Add a break that stays", stayingBreak],
          ["🔄", "Change the order", order],
          ["📅", "Plan tomorrow", tomorrow],
          ...(desk.day().usual
            ? [["↩️", "Use my usual day", () => done(C.usualAgain(desk.day()), "Today is a usual day again. What is done stays done.")]]
            : [])
        ])
      );
      page.replaceChildren(
        h,
        note("These four choices are for today. " + tomorrowNote()),
        grid([
          ["🔁", "Do something else", instead],
          ["🚫", "Skip one activity", notToday],
          ["🔀", "Pick one of two", oneOfTwo],
          ["🌤️", "Add open time", openTime]
        ]),
        more
      );
      dialog.scrollTop = 0;
      if (focus) h.focus();
    }
    home(false);
  }
  return { page, list, steps: daySteps.draw, openChanges };
})();
/** Opens Just for today. Its files come with My day, so this is quick. */
function openDayChanges() {
  dayPlan.openChanges();
}
