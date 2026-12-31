/**
 * ui-kit-kinds.js — The seven kinds of hands-on activity. The window around them is ui-kits.js and the rules are in kit.js.
 * Each function here takes the parts of the window it needs from openKits() and returns the function that starts an activity.
 */
"use strict";

/** Sort things, or put things where you want them. Both are played on the sorting board of ui-sort-board.js. */
function kitSorting({ K, load, keep, actions, screen, live, finish, decide }) {
  /** Sort: put each thing in its place. A place kit remembers where things went on this device. */
  function sort(kit) {
    const own = kit.kind === "place",
      saved = own && load()[kit.id];
    if (saved && !sort.fresh) return placed(kit, saved);
    sort.fresh = false;
    const { h, words } = screen(kit, kit.title),
      host = el("div", undefined, "kit-board"),
      said = live();
    words.append(el("p", kit.about), host, said);
    sortBoard(host, K.board(kit), {
      /** Says something below the sorting board. */
      tell: text => {
        said.textContent = text;
      },
      done: kit.done,
      /** Everything has a place: say so and offer what's next. */
      onDone: state => {
        const where = state.placed;
        said.after(
          actions(
            button(
              "Go on",
              () => (own ? placed(kit, where) : kit.then ? decide(kit, kit.then, () => finish(kit, kit.done)) : finish(kit, kit.done)),
              "vs-primary"
            )
          )
        );
        words.querySelector(".day-actions button").focus();
      }
    });
    h.focus();
  }
  /** Where each thing is, with a way to move one. */
  function placed(kit, where, focus) {
    const { h, words } = screen(kit, kit.title),
      list = el("ul", undefined, "kit-rows"),
      kept = JSON.stringify(load()[kit.id]) === JSON.stringify(K.clean({ [kit.id]: where }, [kit])[kit.id]);
    // A row for each thing placed: where it is, and a button to move it.
    for (const [id, label, pic] of kit.items) {
      const bin = K.find(kit.bins, where[id]);
      if (!bin) continue;
      const row = el("li"),
        move = button("Move", () => pickPlace(id, label));
      move.setAttribute("aria-label", "Move: " + label);
      move.dataset.move = id;
      row.append(pictured(el("span"), pic, label), el("strong", bin[1]), move);
      list.append(row);
    }
    /** Asks where one thing should go, with the places as picture buttons. */
    function pickPlace(id, label) {
      const next = screen(kit, "Where should this go? " + label);
      next.words.append(
        pickRow(
          "Places",
          kit.bins,
          () => [where[id]],
          /** Moves the thing to this place, saving it if the list is kept, and shows the list again. */
          bin => {
            const now = { ...where, [id]: bin };
            if (load()[kit.id]) keep(kit.id, now);
            placed(kit, now, id);
            announce(label + ": " + K.find(kit.bins, bin)[1] + ".");
          }
        )
      );
      next.h.focus();
    }
    words.append(
      el("p", "Here’s where everything is."),
      list,
      actions(
        kept
          ? button("Forget this list", () => {
              // Stops keeping the list.
              keep(kit.id, null);
              placed(kit, where);
              announce("The list is no longer kept.");
            })
          : button("Keep it on this device", () => {
              // Keeps the list on this device.
              if (keep(kit.id, where)) announce("Kept on this device.");
              placed(kit, where);
            }),
        kit.then && button("What if I can’t find something?", () => decide(kit, kit.then, () => placed(kit, where)), "vs-primary"),
        /** Prints where each thing goes. */
        button("Print", () => {
          const ul = el("ul");
          // Each thing placed, and where.
          for (const [id, label] of kit.items) if (where[id]) ul.append(el("li", label + ": " + K.find(kit.bins, where[id])[1]));
          printSheet(kit.title, [ul]);
        }),
        /** Starts the sorting again. */
        button("Start over", () => {
          sort.fresh = true;
          sort(kit);
        })
      )
    );
    ((focus && list.querySelector('[data-move="' + focus + '"]')) || h).focus();
  }
  return { sort };
}

/** Read a paper, such as a letter or a label, and find the lines that answer a question. */
function kitReading({ K, actions, screen, note, live, finish, decide }) {
  /** Read: find the parts of a paper (a letter, a label, a receipt, a sheet) by answering questions about it. */
  function read(kit) {
    const { h, words, scene } = screen(kit, kit.title),
      said = live(),
      ask = el("p", "", "kit-ask"),
      paper = el("div", undefined, "kit-paper is-" + kit.paper.look),
      nav = actions();
    let at = 0,
      done = false;
    paper.setAttribute("role", "group");
    paper.setAttribute("aria-label", kit.paper.title);
    paper.append(el("strong", kit.paper.title, "kit-paper-title"));
    // A button for each line of the paper, to tap when it answers the question.
    for (const [id, left, right] of kit.paper.lines) {
      const line = button(
        "",
        /** Checks the line tapped. A right one moves on to the next question; the last one ends it. */
        () => {
          if (done) return;
          const r = K.tap(kit, at, id);
          said.textContent = r.say;
          if (!r.ok) return;
          line.classList.add("is-found");
          at++;
          if (at < kit.tasks.length) show();
          else end();
        },
        "kit-line"
      );
      line.dataset.line = id;
      line.append(el("span", left), ...(right ? [el("span", right)] : []));
      paper.append(line);
    }
    /** Shows which question this is, and what it asks. */
    const show = () => {
      ask.textContent = at + 1 + " of " + kit.tasks.length + ": " + kit.tasks[at].ask;
    };
    /** Everything is found: a button goes on to a decision or the ending. */
    function end() {
      done = true;
      ask.textContent = "You found everything.";
      nav.replaceChildren(
        button(
          "Go on",
          () => (kit.then ? decide(kit, kit.then, choice => finish(kit, choice.say)) : finish(kit, kit.done || "You found everything.")),
          "vs-primary"
        )
      );
      nav.firstChild.focus();
    }
    nav.append(
      /** Points to the line that answers the question, and says it. */
      button("Show me", () => {
        const line = paper.querySelector('[data-line="' + kit.tasks[at].ok[0] + '"]');
        line.focus();
        said.textContent = "It’s this one: " + line.textContent + ".";
      }),
      authoredLineButton("Read it aloud", () => kit.paper.title + ". " + kit.paper.lines.map(l => l.slice(1).join(": ")).join(". ") + ".")
    );
    scene.append(el("p", kit.about), ...(kit.note ? [note(kit.note)] : []));
    // The same paper by ear, one row at a time (877). Reading it never answers.
    const reader = rowReader(
      kit.paper.columns || ["The line", "It says"],
      kit.paper.lines.map(l => l.slice(1, 3)),
      i => paper.querySelectorAll(".kit-line")[i]
    );
    words.append(ask, paper, said, nav, reader);
    show();
    h.focus();
  }
  return { read };
}

/** Make something of your own, one part at a time, and get it as a card to keep, print or read aloud. */
function kitMaking({ K, load, keep, actions, screen, note, live, sources, decide }) {
  /** Opens a card kept before, or starts making a new one. */
  function make(kit) {
    const saved = kit.keep && load()[kit.id];
    if (saved && !make.fresh) return card(kit, saved);
    make.fresh = false;
    part(kit, K.start(kit), 0);
  }
  /** Make: one part of a card at a time, then the finished card. */
  function part(kit, picks, at) {
    const p = kit.parts[at],
      { h, words } = screen(kit, at + 1 + " of " + kit.parts.length + ": " + p.name),
      last = at === kit.parts.length - 1,
      next = button("", () => (last ? card(kit, picks) : part(kit, picks, at + 1)), "vs-primary");
    /** Next says See my card on the last part, and Skip when nothing is picked. */
    const label = () => {
      next.textContent = last ? "See my card" : picks[p.id].length ? "Next" : "Skip this part";
    };
    label();
    words.append(
      ...(at ? [] : [el("p", kit.about), ...(kit.note ? [note(kit.note)] : [])]),
      el("p", p.ask, "kit-ask"),
      pickRow(
        p.name,
        p.options,
        () => picks[p.id],
        /** Picks this, or takes it back. A full part says so. */
        id => {
          const before = picks;
          picks = K.pick(kit, picks, p.id, id);
          if (picks === before) announce("That’s " + p.max + ". Take one off to pick another.");
          label();
        },
        true
      ),
      actions(at && button("Back", () => part(kit, picks, at - 1)), next)
    );
    h.focus();
  }
  /** The card, what was said, and any for-now notes beside it, such as tonight only. Notes are never kept or printed. */
  function card(kit, picks, said, notes = []) {
    const { h, words } = screen(kit, kit.card || kit.title),
      box = el("section", undefined, "kit-card"),
      rows = K.lines(kit, picks),
      twist = K.change(kit, picks),
      kept = JSON.stringify(load()[kit.id]) === JSON.stringify(K.clean({ [kit.id]: picks }, [kit])[kit.id]);
    // A part of the card for each row, with what was picked.
    for (const row of rows) {
      const part = el("section"),
        ul = el("ul", undefined, "kit-rows");
      part.append(el("h4", row.name), ul);
      // Each thing picked, with a button to take it off.
      for (const item of row.items) {
        const li = el("li"),
          /** Takes this off the card. */
          off = button("Take off", () => {
            card(kit, { ...picks, [row.id]: picks[row.id].filter(id => id !== item.id) });
            announce(item.text + " is off.");
          });
        off.setAttribute("aria-label", "Take off: " + item.text);
        li.append(el("span", item.text), off);
        ul.append(li);
      }
      box.append(part);
    }
    if (!rows.length) box.append(el("p", "Your card is empty. That’s okay. You can add something or stop."));
    // For now: a one-night change or a proposal stays beside the agreement, which stays as it is (541, 544, 545).
    const beside = notes.length ? el("section", undefined, "kit-notes") : null;
    if (beside) {
      const ul = el("ul");
      // Each note for now.
      for (const n of notes) ul.append(el("li", n));
      beside.append(el("h4", "For now"), ul);
    }
    const open = rows.length ? K.asks(kit, picks) : [],
      asking = open.length ? el("section", undefined, "kit-asks") : null;
    if (asking) {
      asking.append(el("h4", "Something comes up"));
      // A button for each thing that comes up, which asks a question and changes the card.
      for (const ask of open)
        asking.append(
          /** Asks about it, and changes the card with the answer. */
          button(ask.label, () =>
            decide(kit, ask, choice => card(kit, K.settle(kit, picks, choice), choice.say, choice.note ? [...notes, choice.note] : notes))
          )
        );
    }
    const text = () => rows.map(r => r.name + ": " + r.items.map(i => i.text).join(", ") + ".").join(" ");
    words.append(
      ...(said ? [live(said)] : []),
      box,
      ...(beside ? [beside] : []),
      el("p", kit.done),
      ...(asking ? [asking] : []),
      actions(
        twist &&
          rows.length &&
          button("Then something changes", () => decide(kit, twist, choice => card(kit, K.settle(kit, picks, choice))), "vs-primary"),
        button("Change my card", () => part(kit, picks, 0)),
        rows.length && authoredLineButton("Read aloud", text),
        rows.length &&
          /** Prints the card. */
          button("Print", () => {
            printSheet(
              kit.card || kit.title,
              /** One row of the card, for printing. */
              rows.map(r => {
                const s = el("section"),
                  ul = el("ul");
                // Each thing in the row.
                for (const i of r.items) ul.append(el("li", i.text));
                s.append(el("h2", r.name), ul);
                return s;
              })
            );
          }),
        kit.keep &&
          rows.length &&
          (kept
            ? button("Forget this card", () => {
                // Stops keeping the card.
                keep(kit.id, null);
                card(kit, picks);
                announce("The card is no longer kept.");
              })
            : button("Keep it on this device", () => {
                // Keeps the card on this device.
                if (keep(kit.id, picks)) announce("Kept on this device.");
                card(kit, picks);
              })),
        /** Makes a new card from the beginning. */
        button("Start over", () => {
          make.fresh = true;
          make(kit);
        })
      ),
      ...(kit.sources ? [sources(kit)] : [])
    );
    globalThis.practiceEvents?.emit("game-tried", { id: "kit-" + kit.id });
    h.focus();
  }
  return { make };
}

/** Compare a few choices: say what matters, visit each one, then see them side by side. No answer is wrong. */
function kitComparing({ K, page, head, actions, menu, screen, finish }) {
  /** Compare: pick what matters, visit each option, then see them side by side. */
  function compare(kit) {
    let matters = [];
    const { h, words } = screen(kit, kit.title);
    words.append(
      el("p", kit.about, "kit-ask"),
      pickRow(
        "What matters to me",
        kit.matters,
        () => matters,
        /** Picks this, or takes it back. */
        id => {
          matters = matters.includes(id) ? matters.filter(x => x !== id) : [...matters, id];
        },
        true
      ),
      el("p", "Pick as many as you like, or none."),
      actions(button("Go and look", () => visit(kit, matters, 0), "vs-primary"))
    );
    h.focus();
  }
  /** The facts of one option for the things that matter, with a twist applied when something changed. */
  function factList(kit, matters, option, twist) {
    const dl = el("dl", undefined, "shop-facts"),
      facts = K.facts(option, twist);
    // Each thing that matters, with the answer for this option and why.
    for (const [id, name, pic] of K.rows(kit, matters)) {
      const [answer, why] = facts[id];
      dl.append(el("dt", pic + " " + name), el("dd", K.WORDS[answer] + ". " + why));
    }
    return dl;
  }
  /** A visit to one option, then on to the next or to side by side. */
  function visit(kit, matters, at) {
    const option = kit.options[at],
      last = at === kit.options.length - 1,
      { h, words } = screen(kit, option.name, option.setting, option.cast || kit.cast);
    words.append(
      el("p", option.about, "kit-ask"),
      authoredLineButton("Read aloud", () => option.name + ". " + option.about),
      factList(kit, matters, option),
      actions(
        at && button("Back", () => visit(kit, matters, at - 1)),
        button(
          last ? "See them side by side" : "Look at the next one",
          () => (last ? side(kit, matters) : visit(kit, matters, at + 1)),
          "vs-primary"
        )
      )
    );
    h.focus();
  }
  /** Side by side: every option's facts in columns, a choice, and something that changes. */
  function side(kit, matters, twist, about) {
    stopSpeech();
    const h = head(about ? "Something changed" : "Side by side"),
      grid = el("div", undefined, "kit-compare"),
      picks = actions();
    // A column for each option, with its facts and a button to pick it.
    for (const option of kit.options) {
      const box = el("section", undefined, "kit-option");
      box.append(
        el("h4", option.name),
        el("p", option.about),
        factList(kit, matters, option, twist && twist.id === option.id ? twist : null)
      );
      grid.append(box);
      picks.append(button("I pick " + option.name, () => picked(option)));
    }
    /** Picking an option may bring a change to think about; otherwise it ends. */
    function picked(option) {
      const change = !twist && kit.twists?.[option.id];
      if (change) side(kit, matters, { ...change, id: option.id }, change.text);
      else finish(kit, "You picked " + option.name + ". You know the good parts and the hard parts.");
    }
    picks.append(
      button("None of these", () => finish(kit, kit.neither)),
      button("I need more time", () => finish(kit, "Take the time you need. You can ask to look again."))
    );
    page.replaceChildren(
      h,
      ...(about ? [el("p", about, "kit-ask")] : []),
      grid,
      ...(kit.questions && !about
        ? [
            el("h4", "Good things to ask"),
            /** The questions to ask. */
            (() => {
              const ul = el("ul", undefined, "kit-questions");
              // Each question.
              for (const q of kit.questions) ul.append(el("li", q));
              return ul;
            })()
          ]
        : []),
      el("h4", about ? "What now?" : "What do you think?"),
      picks,
      actions(button("Stop and pick something else", () => menu(kit.id), "kit-stop"))
    );
    h.focus();
  }
  return { compare };
}

/** One thing at a time, such as a shopping trip, with a list and pretend money. */
function kitRounds({ K, actions, screen, live, finish }) {
  /** Starts the rounds from the first. */
  function rounds(kit) {
    step(kit, K.begin(kit));
  }
  /** What is in the basket so far, with prices when the kit uses money. */
  function basket(kit, state) {
    const ul = el("ul", undefined, "kit-rows is-basket");
    // Each thing in the basket, with its price when there is money.
    for (const item of state.got) {
      const li = el("li");
      li.append(el("span", item.text), ...(kit.money ? [el("span", K.money(item.cost))] : []));
      ul.append(li);
    }
    return ul;
  }
  const left = (kit, state) => "You have " + K.money(kit.money) + ". So far it comes to " + K.money(state.spent) + ".";
  /** Gather: one round of choices. When every round is done, the total. */
  function step(kit, state) {
    if (K.finished(kit, state)) return total(kit, state);
    const round = kit.rounds[state.at],
      { h, words } = screen(kit, kit.title, round.setting, round.cast),
      box = el("div", undefined, "kit-choices");
    round.choices.forEach((choice, i) => box.append(button(choice.label, () => step(kit, K.choose(kit, state, i)))));
    words.append(
      ...(state.said ? [live(state.said)] : [el("p", kit.about)]),
      /** The round's question, with its picture. */
      (() => {
        const p = el("p", undefined, "kit-ask"),
          pic = el("span", round.pic, "pick-pic");
        pic.setAttribute("aria-hidden", "true");
        p.append(pic, " " + round.text);
        return p;
      })(),
      authoredLineButton("Read aloud", () => (state.said ? state.said + " " : "") + round.text),
      box,
      ...(kit.money ? [el("p", left(kit, state), "vs-note")] : []),
      ...(state.got.length ? [basket(kit, state)] : [])
    );
    h.focus();
  }
  /** The total: everything gathered, with give back when it costs more than there is. */
  function total(kit, state) {
    const over = kit.money && state.spent > kit.money,
      { h, words } = screen(kit, kit.title),
      list = el("ul", undefined, "kit-rows");
    /** One gathered thing, with Give back when money is involved. */
    state.got.forEach((item, i) => {
      const li = el("li");
      li.append(el("span", item.text), ...(kit.money ? [el("span", K.money(item.cost))] : []));
      if (kit.money) {
        /** Puts this thing back on the shelf. */
        const back = button("Give back", () => {
          total(kit, { ...K.giveBack(state, i), said: "" });
          announce(item.text + " is back on the shelf.");
        });
        back.setAttribute("aria-label", "Give back: " + item.text);
        li.append(back);
      }
      list.append(li);
    });
    words.append(
      ...(state.said ? [live(state.said)] : []),
      ...(state.got.length ? [list] : [el("p", kit.none || "You didn’t get anything today. That’s fine.")]),
      ...(kit.money ? [el("p", left(kit, state), over ? "place-note" : "vs-note")] : []),
      el("p", over ? kit.over : kit.under, "kit-done"),
      actions(
        button(
          "I’m done",
          () => finish(kit, over ? "You stopped here. You can sort out the money later, or ask someone." : kit.under),
          "vs-primary"
        )
      )
    );
    h.focus();
  }
  return { rounds };
}

/** Fix a full day: things with a time, some of them at the same time. */
function kitDay({ K, actions, screen, finish }) {
  /** Starts the day as the kit has it. */
  function day(kit) {
    plan(kit, kit.items);
  }
  /** `now.open` is the thing whose choices show, `now.focus` where the keyboard goes back to, `now.said` what just happened. */
  function plan(kit, items, now = {}) {
    const { h, words } = screen(kit, kit.title),
      list = el("ol", undefined, "kit-day"),
      both = K.clashes(items),
      name = id => K.find(items, id).text;
    // Each thing on the day, in time order, marked when it clashes with another.
    for (const item of K.sorted(items)) {
      const others = both.filter(pair => pair.includes(item.id)).map(pair => name(pair.find(id => id !== item.id))),
        li = el("li", undefined, others.length ? "is-clash" : ""),
        shown = now.open === item.id,
        top = button("", () => plan(kit, items, { open: shown ? null : item.id, focus: item.id }), "kit-time");
      top.dataset.item = item.id;
      top.setAttribute("aria-expanded", String(shown));
      top.append(
        el("span", K.clock(item.at) + " to " + K.clock(item.at + item.len), "kit-when"),
        el("span", item.pic + " " + item.text),
        ...(others.length ? [el("small", "Same time as: " + others.join(", "))] : [])
      );
      li.append(top);
      if (shown) {
        const box = actions();
        // A button for each way to change this thing.
        for (const [action, label, value] of K.moves(item))
          box.append(
            /** Changes it, says what that does, and says when nothing clashes any more. */
            button(label, () => {
              const next = K.adjust(items, item.id, action, value),
                said = (item.notes?.[action] || "Okay.") + (K.clashes(next).length ? "" : " " + kit.done);
              plan(kit, next, { said, focus: item.id });
              announce(said);
            })
          );
        box.append(button("Leave it there", () => plan(kit, items, { focus: item.id })));
        li.append(...(item.fixed ? [el("p", item.fixed)] : []), box);
      }
      list.append(li);
    }
    const free = K.room(items),
      status = both.length + (both.length === 1 ? " time has" : " times have") + " two things in it.";
    words.append(
      el("p", kit.about),
      el("p", now.said || (both.length ? status : kit.done), "kit-said"),
      list,
      actions(
        !items.some(x => x.id === "rest") &&
          free !== null &&
          !both.length &&
          /** Adds half an hour of rest in the free time. */
          button("Add a rest", () =>
            plan(kit, [...items, { id: "rest", text: "Rest", pic: "🛋️", at: free, len: 30, skip: true }], {
              said: "You have half an hour for yourself.",
              focus: "rest"
            })
          ),
        button("This is my day", () => finish(kit, both.length ? kit.leave : kit.done), "vs-primary"),
        button("Put it all back", () => plan(kit, kit.items))
      )
    );
    ((now.focus && list.querySelector('[data-item="' + now.focus + '"]')) || h).focus();
  }
  return { day };
}

/** Try it out: a pretend phone that shows every change at once. */
function kitLab({ K, actions, screen, finish }) {
  /** Lab: try settings on a pretend phone (size, weight, colors) and see the result. */
  function lab(kit) {
    let now = K.settings(kit);
    const { h, words, scene } = screen(kit, kit.title),
      phone = el("div", undefined, "kit-phone"),
      box = el("div"),
      /** Puts the pretend phone back as it was. */
      reset = button("Put it all back", () => {
        now = K.settings(kit);
        draw();
        announce("The pretend phone is back to how it was.");
      });
    /** Shows the current settings on the pretend phone. */
    function show() {
      phone.dataset.size = now.size;
      phone.dataset.weight = now.weight;
      // Set here, not in the style sheets: the pretend phone keeps its own colors in every theme.
      [phone.style.background, phone.style.color] = {
        light: ["#ffffff", "#1b2150"],
        dark: ["#101a2b", "#f1f5fb"],
        strong: ["#000000", "#ffe600"]
      }[now.colors];
      phone.dataset.space = now.space;
      const alert = K.find(K.find(kit.controls, "alert").options, now.alert)[1];
      phone.replaceChildren(
        el("strong", kit.from),
        el("p", kit.sample),
        ...(now.captions === "on" ? [el("p", "[" + kit.caption + "]", "kit-caption")] : []),
        el("small", now.alert === "none" ? "Messages come in quietly." : "A new message: " + alert.toLowerCase() + ".")
      );
      reset.disabled = K.same(kit, now);
    }
    /** Draws one set of choices per control, each updating the pretend phone. */
    function draw() {
      box.replaceChildren(
        ...kit.controls.map(control => {
          // A set of choices for each setting on the pretend phone.
          const part = el("fieldset", undefined, "card-field");
          part.append(
            el("legend", control.name),
            pickRow(
              control.name,
              control.options,
              () => [now[control.id]],
              /** Changes this setting and shows the phone again. */
              value => {
                now = K.setOne(kit, now, control.id, value);
                show();
              }
            )
          );
          return part;
        })
      );
      show();
    }
    phone.setAttribute("role", "group");
    phone.setAttribute("aria-label", "Pretend phone");
    scene.replaceChildren(phone, el("p", kit.about));
    words.append(
      box,
      actions(
        reset,
        button("I’m done", () => finish(kit, kit.done), "vs-primary")
      )
    );
    draw();
    h.focus();
  }
  return { lab };
}
