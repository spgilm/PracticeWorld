/** ui-kits.js — Hands-on activities: one window for each part of life (roadmap items 321–410). The rules are in kit.js, the activities in kits-*.js. */
"use strict";
/**
 * @param {string} [from] An area ("home") or one activity ("mail").
 */
function openKits(from = "home") {
  const K = kitPlay,
    area = kitAreas.areaOf(from) || kitAreas.areas[0],
    dialog = dayWorkspace.open(area.title),
    page = el("div"),
    support = el("div", undefined, "lesson-support");
  dialog.classList.add("lessons", "kits");
  dialog.addEventListener("close", stopSpeech, { once: true });
  support.append(
    button("Use the talk board", () => openTalkBoard()),
    button("Quiet space", openQuietSpace)
  );
  dialog.append(page, support);

  const load = () => {
    try {
      return K.clean(JSON.parse(localStorage.getItem(K.KEY) || "null"), kitAreas.kits);
    } catch {
      return {};
    }
  };
  /** Keeps one card or list, or lets go of it when `value` is null. */
  function keep(id, value) {
    const all = load();
    if (value) all[id] = value;
    else delete all[id];
    try {
      localStorage.setItem(K.KEY, JSON.stringify(K.clean(all, kitAreas.kits)));
      return true;
    } catch {
      announce("This browser is not saving right now.");
      return false;
    }
  }
  const head = text => {
    const h = el("h3", text);
    h.tabIndex = -1;
    return h;
  };
  const actions = (...items) => {
    const box = el("div", undefined, "day-actions");
    box.append(...items.filter(Boolean));
    return box;
  };
  /** One screen of an activity: its picture on one side, what to do on the other, and always a way out. */
  function screen(kit, title, setting, cast) {
    stopSpeech();
    const h = head(title),
      { scene, words } = storySpread(page, h);
    scene.append(sceneWithPeople(setting || kit.setting, "role-scene", cast || kit.cast, practiceSky.at()));
    page.append(actions(button("Stop and pick something else", () => menu(kit.id), "kit-stop")));
    return { h, scene, words };
  }
  const note = text => el("p", text, "place-note");
  /** A line that is read out by a screen reader when it changes. */
  function live(text = "") {
    const p = el("p", text, "kit-said");
    p.setAttribute("role", "status");
    return p;
  }

  const START = { sort, place: sort, read, make, compare, rounds, day, lab };
  const open = kit => START[kit.kind](kit);
  const KIND = {
    sort: "Sort things",
    place: "Put things where you want them",
    read: "Read and find",
    make: "Make your own",
    compare: "Compare and choose",
    rounds: "One thing at a time",
    day: "Fix a full day",
    lab: "Try it out"
  };

  function menu(back) {
    stopSpeech();
    const { scene, words } = storySpread(page),
      saved = load(),
      grid = el("div", undefined, "lesson-choices kit-list");
    for (const kit of area.kits) {
      const entry = button("", () => open(kit), "lesson-entry"),
        text = el("span", undefined, "entry-words"),
        pic = el("span", kit.pic, "kit-pic"),
        about = el("small", KIND[kit.kind] + (saved[kit.id] ? " · Kept on this device" : ""));
      pic.setAttribute("aria-hidden", "true");
      about.id = "kit-" + kit.id;
      about.setAttribute("aria-hidden", "true");
      entry.setAttribute("aria-describedby", about.id);
      entry.dataset.kit = kit.id;
      text.append(el("span", kit.title), about);
      entry.append(pic, text);
      grid.append(entry);
    }
    scene.append(sceneWithPeople(area.setting, "role-scene", area.cast, practiceSky.at()), el("p", area.about));
    if (area.group) scene.append(actions(button("Stories about this", () => openSkillsPractice(area.group))));
    words.append(grid);
    scene.parentElement.classList.add("is-menu");
    ((back && grid.querySelector('[data-kit="' + back + '"]')) || dialog.querySelector("h2")).focus();
  }

  /** The last part of every activity. */
  function finish(kit, text, ...more) {
    globalThis.practiceEvents?.emit("game-tried", { id: "kit-" + kit.id });
    const { h, words } = screen(kit, kit.title);
    words.append(
      el("p", text, "kit-done"),
      authoredLineButton("Read aloud", () => text),
      ...more.filter(Boolean),
      ...(kit.sources ? [sources(kit)] : []),
      actions(button("Do it again", () => open(kit)))
    );
    h.focus();
  }
  function sources(kit) {
    const box = el("p", "Where this comes from: ", "kit-sources");
    kit.sources.forEach(([name, url], i) => {
      const a = el("a", name);
      a.href = url;
      a.target = "_blank";
      a.rel = "noopener";
      box.append(...(i ? [", "] : []), a);
    });
    return box;
  }
  /** Something happens and the person decides. Every answer goes on, and another one can be tried. */
  function decide(kit, step, after) {
    const { h, words } = screen(kit, kit.title),
      box = el("div", undefined, "kit-choices"),
      text = step.ask || step.text;
    for (const choice of step.choices)
      box.append(
        button(choice.label, () => {
          const next = screen(kit, kit.title);
          next.words.append(
            el("p", "You chose: " + choice.label, "kit-chose"),
            el("p", choice.say, "kit-done"),
            authoredLineButton("Read aloud", () => choice.say),
            actions(
              button("Go on", () => after(choice), "vs-primary"),
              button("Try another answer", () => decide(kit, step, after))
            )
          );
          next.h.focus();
        })
      );
    words.append(
      el("p", text, "kit-ask"),
      authoredLineButton("Read aloud", () => text + " " + step.choices.map(c => c.label).join(". ") + "."),
      box
    );
    h.focus();
  }

  // Sort, and put things where they go.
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
      tell: text => {
        said.textContent = text;
      },
      done: kit.done,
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
    for (const [id, label, pic] of kit.items) {
      const bin = K.find(kit.bins, where[id]);
      if (!bin) continue;
      const row = el("li"),
        move = button("Move", () => pickPlace(id, label));
      move.setAttribute("aria-label", "Move: " + label);
      move.dataset.move = id;
      row.append(el("span", pic + " " + label), el("strong", bin[1]), move);
      list.append(row);
    }
    function pickPlace(id, label) {
      const next = screen(kit, "Where should this go? " + label);
      next.words.append(
        pickRow(
          "Places",
          kit.bins,
          () => [where[id]],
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
              keep(kit.id, null);
              placed(kit, where);
              announce("The list is no longer kept.");
            })
          : button("Keep it on this device", () => {
              if (keep(kit.id, where)) announce("Kept on this device.");
              placed(kit, where);
            }),
        kit.then && button("What if I can’t find something?", () => decide(kit, kit.then, () => placed(kit, where)), "vs-primary"),
        button("Print", () => {
          const ul = el("ul");
          for (const [id, label] of kit.items) if (where[id]) ul.append(el("li", label + ": " + K.find(kit.bins, where[id])[1]));
          printSheet(kit.title, [ul]);
        }),
        button("Start over", () => {
          sort.fresh = true;
          sort(kit);
        })
      )
    );
    ((focus && list.querySelector('[data-move="' + focus + '"]')) || h).focus();
  }

  // Read: a paper with lines to find.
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
    for (const [id, left, right] of kit.paper.lines) {
      const line = button(
        "",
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
    const show = () => {
      ask.textContent = at + 1 + " of " + kit.tasks.length + ": " + kit.tasks[at].ask;
    };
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
      button("Show me", () => {
        const line = paper.querySelector('[data-line="' + kit.tasks[at].ok[0] + '"]');
        line.focus();
        said.textContent = "It’s this one: " + line.textContent + ".";
      }),
      authoredLineButton("Read it aloud", () => kit.paper.title + ". " + kit.paper.lines.map(l => l.slice(1).join(": ")).join(". ") + ".")
    );
    scene.append(el("p", kit.about), ...(kit.note ? [note(kit.note)] : []));
    words.append(ask, paper, said, nav);
    show();
    h.focus();
  }

  // Make: one part at a time, then the card.
  function make(kit) {
    const saved = kit.keep && load()[kit.id];
    if (saved && !make.fresh) return card(kit, saved);
    make.fresh = false;
    part(kit, K.start(kit), 0);
  }
  function part(kit, picks, at) {
    const p = kit.parts[at],
      { h, words } = screen(kit, at + 1 + " of " + kit.parts.length + ": " + p.name),
      last = at === kit.parts.length - 1,
      next = button("", () => (last ? card(kit, picks) : part(kit, picks, at + 1)), "vs-primary");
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
  function card(kit, picks, said) {
    const { h, words } = screen(kit, kit.card || kit.title),
      box = el("section", undefined, "kit-card"),
      rows = K.lines(kit, picks),
      twist = K.change(kit, picks),
      kept = JSON.stringify(load()[kit.id]) === JSON.stringify(K.clean({ [kit.id]: picks }, [kit])[kit.id]);
    for (const row of rows) {
      const part = el("section"),
        ul = el("ul", undefined, "kit-rows");
      part.append(el("h4", row.name), ul);
      for (const item of row.items) {
        const li = el("li"),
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
    const text = () => rows.map(r => r.name + ": " + r.items.map(i => i.text).join(", ") + ".").join(" ");
    words.append(
      ...(said ? [live(said)] : []),
      box,
      el("p", kit.done),
      actions(
        twist &&
          rows.length &&
          button("Then something changes", () => decide(kit, twist, choice => card(kit, K.settle(kit, picks, choice))), "vs-primary"),
        button("Change my card", () => part(kit, picks, 0)),
        rows.length && authoredLineButton("Read aloud", text),
        rows.length &&
          button("Print", () => {
            printSheet(
              kit.card || kit.title,
              rows.map(r => {
                const s = el("section"),
                  ul = el("ul");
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
                keep(kit.id, null);
                card(kit, picks);
                announce("The card is no longer kept.");
              })
            : button("Keep it on this device", () => {
                if (keep(kit.id, picks)) announce("Kept on this device.");
                card(kit, picks);
              })),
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

  // Compare: what matters, a visit to each one, side by side, and a change of heart.
  function compare(kit) {
    let matters = [];
    const { h, words } = screen(kit, kit.title);
    words.append(
      el("p", kit.about, "kit-ask"),
      pickRow(
        "What matters to me",
        kit.matters,
        () => matters,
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
  function factList(kit, matters, option, twist) {
    const dl = el("dl", undefined, "shop-facts"),
      facts = K.facts(option, twist);
    for (const [id, name, pic] of K.rows(kit, matters)) {
      const [answer, why] = facts[id];
      dl.append(el("dt", pic + " " + name), el("dd", K.WORDS[answer] + ". " + why));
    }
    return dl;
  }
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
  function side(kit, matters, twist, about) {
    stopSpeech();
    const h = head(about ? "Something changed" : "Side by side"),
      grid = el("div", undefined, "kit-compare"),
      picks = actions();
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
            (() => {
              const ul = el("ul", undefined, "kit-questions");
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

  // Rounds: one thing at a time, with a list and pretend money.
  function rounds(kit) {
    step(kit, K.begin(kit));
  }
  function basket(kit, state) {
    const ul = el("ul", undefined, "kit-rows is-basket");
    for (const item of state.got) {
      const li = el("li");
      li.append(el("span", item.text), ...(kit.money ? [el("span", K.money(item.cost))] : []));
      ul.append(li);
    }
    return ul;
  }
  const left = (kit, state) => "You have " + K.money(kit.money) + ". So far it comes to " + K.money(state.spent) + ".";
  function step(kit, state) {
    if (K.finished(kit, state)) return total(kit, state);
    const round = kit.rounds[state.at],
      { h, words } = screen(kit, kit.title, round.setting, round.cast),
      box = el("div", undefined, "kit-choices");
    round.choices.forEach((choice, i) => box.append(button(choice.label, () => step(kit, K.choose(kit, state, i)))));
    words.append(
      ...(state.said ? [live(state.said)] : [el("p", kit.about)]),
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
  function total(kit, state) {
    const over = kit.money && state.spent > kit.money,
      { h, words } = screen(kit, kit.title),
      list = el("ul", undefined, "kit-rows");
    state.got.forEach((item, i) => {
      const li = el("li");
      li.append(el("span", item.text), ...(kit.money ? [el("span", K.money(item.cost))] : []));
      if (kit.money) {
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

  // Day: things with a time, some on at the same time.
  function day(kit) {
    plan(kit, kit.items);
  }
  /** `now.open` is the thing whose choices show, `now.focus` where the keyboard goes back to, `now.said` what just happened. */
  function plan(kit, items, now = {}) {
    const { h, words } = screen(kit, kit.title),
      list = el("ol", undefined, "kit-day"),
      both = K.clashes(items),
      name = id => K.find(items, id).text;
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
        for (const [action, label, value] of K.moves(item))
          box.append(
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

  // Lab: a pretend phone that shows each change at once.
  function lab(kit) {
    let now = K.settings(kit);
    const { h, words, scene } = screen(kit, kit.title),
      phone = el("div", undefined, "kit-phone"),
      box = el("div"),
      reset = button("Put it all back", () => {
        now = K.settings(kit);
        draw();
        announce("The pretend phone is back to how it was.");
      });
    function show() {
      phone.dataset.size = now.size;
      phone.dataset.weight = now.weight;
      // Set here, not in the style sheets: the pretend phone keeps its own colors in every theme.
      [phone.style.background, phone.style.color] = {
        light: ["#ffffff", "#142b50"],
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
    function draw() {
      box.replaceChildren(
        ...kit.controls.map(control => {
          const part = el("fieldset", undefined, "card-field");
          part.append(
            el("legend", control.name),
            pickRow(
              control.name,
              control.options,
              () => [now[control.id]],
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

  const direct = area.kits.find(kit => kit.id === from);
  if (direct) open(direct);
  else menu();
}
