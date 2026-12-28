/** ui-staff-practice.js — Three staff practice screens: talks (roadmap item 185), watch, then write (186) and teaching plans (187).
 * They draw into the academy page. Notes, plans and choices stay on the screen. The one thing saved is which tools were used. */
"use strict";
const academyToolsStore = "practiceworld.academy-tools.v1";
/** Tools this browser has used, for learning paths. */
function academyTools() {
  try {
    const v = JSON.parse(localStorage.getItem(academyToolsStore) || "[]");
    return new Set(Array.isArray(v) ? v.filter(id => Object.hasOwn(learningPaths.tools, id)) : []);
  } catch {
    return new Set();
  }
}
/** Remembers that a tool was used, so a learning path can tick it off. */
function academyUsedTool(id) {
  const all = academyTools();
  all.add(id);
  try {
    localStorage.setItem(academyToolsStore, JSON.stringify([...all]));
  } catch {}
}

/** Small pieces the three practice screens share: a focusable heading, a status line, showing a page, a back button and story cards. */
const staffPracticeParts = (() => {
  /** A heading that can take the focus. */
  const heading = text => {
    const h = el("h3", text);
    h.tabIndex = -1;
    return h;
  };
  /** A note that a screen reader reads when it changes, with this class. */
  const status = cls => {
    const p = el("p", undefined, cls);
    p.setAttribute("role", "status");
    return p;
  };
  /** Fills the academy page: heading first, then the parts, with the keyboard on the heading. */
  const show = (page, h, ...parts) => {
    stopSpeech();
    // A page that starts with a scene puts it beside the words on wide screens.
    if (parts[0]?.matches(".role-scene")) {
      const { scene, words } = storySpread(page, h);
      scene.append(parts[0]);
      words.append(...parts.slice(1));
    } else page.replaceChildren(h, ...parts);
    h.focus();
  };
  const back = (run, text) => button(staffT(text || "Back to courses"), run);
  /** A list of things to pick from, each with a small scene. */
  const cards = (list, pick, done) => {
    const grid = el("div", undefined, "academy-grid");
    // A picture button for each talk or scene.
    for (const x of list) {
      const b = button(staffT(x.title), () => pick(x), "academy-tile");
      b.dataset.item = x.id;
      b.prepend(pictureTiles.figure([x.setting, ...(x.person ? [x.person, x.other] : x.beats[0].people.map(p => p.name))]));
      if (done?.has(x.id)) b.classList.add("is-done");
      grid.append(b);
    }
    return grid;
  };
  return { heading, status, show, back, cards };
})();

/** Fifteen hard conversations. After each one: how it felt to the person it was about. */
function renderStaffTalks(page, back, start) {
  const P = staffPracticeParts,
    S = staffTalks,
    went = new Map(),
    feelings = { happy: "This felt good to {name}", calm: "This was okay for {name}", sad: "{name} felt left out" };
  /** The list of talks, each marked with how it went last time on this screen. */
  function list(focus) {
    P.show(
      page,
      P.heading(staffT("Staff talks")),
      el("p", staffT("Fifteen hard conversations. The person can always be part of them. See if you can bring them in.")),
      P.cards(S.talks, t => play(t)),
      P.back(back)
    );
    if (focus) page.querySelector('[data-item="' + focus + '"]')?.focus();
  }
  /** Plays one talk, turn by turn, then says how it felt to the person it was about. */
  function play(talk) {
    const picks = [];
    /** One turn of the talk. `mood` is how the person feels after the last answer, and `again` marks a turn played before. */
    (function step(id, mood, again) {
      const node = talk.nodes[id],
        scene = sceneWithPeople(
          talk.setting,
          "role-scene",
          [
            { name: talk.person, feeling: mood || "calm" },
            { name: talk.other, feeling: id === "start" ? "worried" : "calm", doing: id === "start" ? "shrug" : undefined }
          ],
          practiceSky.at()
        );
      if (node.end) {
        const mood = S.feeling(talk, picks),
          h = P.heading(staffT(feelings[mood], { name: talk.person })),
          again = button(staffT("Try it another way"), () => play(talk), mood === "happy" ? undefined : "vs-primary"),
          first = [].concat(picks[0])[0],
          more = button(staffT("Choose another talk"), () => list(talk.id), mood === "happy" ? "vs-primary" : undefined);
        academyUsedTool("talks");
        const said = el("blockquote", staffT(node.said), "talk-said");
        said.append(el("footer", talk.person));
        const actions = el("div", undefined, "day-actions");
        // The same first answer, met with something else.
        const anotherDay = () => {
          picks.length = 0;
          step(talk.start, undefined, first);
        };
        actions.append(
          again,
          ...(talk.nodes[talk.start].choices[first].or ? [button(staffT("Same choice, another day"), anotherDay)] : []),
          more,
          scenarioFollowupButton("talk-" + talk.id, staffT(node.text), true),
          button(staffT("Read aloud"), () => practiceLanguage.read([node.said, node.text]))
        );
        return P.show(
          page,
          h,
          sceneWithPeople(
            talk.setting,
            "role-scene",
            [
              { name: talk.person, feeling: mood },
              { name: talk.other, feeling: "calm" }
            ],
            practiceSky.at()
          ),
          said,
          el("p", staffT(node.text), "lesson-prompt"),
          ...(S.brought(talk, picks) && mood === "sad"
            ? [el("p", staffT("You turned to {name} first. Then the talk went on without {name}.", { name: talk.person }), "vs-note")]
            : S.brought(talk, picks)
              ? [el("p", staffT("You brought {name} into the conversation.", { name: talk.person }), "vs-note")]
              : [el("p", staffT("Nobody asked {name}. Try it again and turn to them first.", { name: talk.person }), "vs-note")]),
          actions,
          P.back(back)
        );
      }
      const h = P.heading(staffT(talk.title)),
        say = P.status("lesson-feedback"),
        choices = el("div", undefined, "lesson-choices"),
        next = button(
          staffT("Next"),
          /** On to the step the choice leads to, with the person looking as they feel. */
          () => {
            const c = S.led(node, picks.at(-1));
            step(c.next, c.felt > 0 ? "happy" : c.felt < 0 ? "sad" : "calm");
          },
          "vs-primary"
        );
      next.hidden = true;
      /** The staff member picked answer `index`. Picked again, it can go another way. */
      const take = index => {
        const key = talk.id + "|" + id + "|" + index,
          times = went.get(key) || 0,
          way = S.wayAfter(node.choices[index], times),
          changed = times > 0 && node.choices[index].or;
        went.set(key, times + 1);
        picks.push(way ? [index, way] : index);
        // Once a choice is made, no other can be pressed.
        for (const b of choices.children) b.disabled = true;
        say.replaceChildren(
          ...(changed ? [el("strong", staffT("Same choice, another day. This time it goes differently.")), " "] : []),
          staffT(S.led(node, picks.at(-1)).feedback)
        );
        next.hidden = false;
        next.focus();
      };
      // The order changes with the step, so the first answer isn't always the better one.
      const order = node.choices.map((_, i) => i);
      if ((talk.id.length + id.length) % 2) order.reverse();
      // A button for each choice, in this order.
      for (const i of order) {
        const c = node.choices[i];
        choices.append(button(staffT(c.label), () => take(i), "lesson-answer"));
      }
      const actions = el("div", undefined, "day-actions");
      actions.append(
        next,
        /** Reads the feedback once a choice is made, or the step and its choices before. */
        button(staffT("Read aloud"), () =>
          practiceLanguage.read(
            say.textContent ? [S.led(node, picks.at(-1)).feedback] : [node.text, ...order.map(i => node.choices[i].label)]
          )
        ),
        button(staffT("Choose another talk"), () => list(talk.id))
      );
      P.show(page, h, scene, el("p", staffT(node.text), "lesson-prompt"), choices, say, actions);
      if (again !== undefined) take(again);
    })("start");
  }
  const wanted = start && S.find(start);
  if (wanted) play(wanted);
  else list();
}

/** Watch four moments, then write a note about them. Every moment is in words, too. */
function renderObserve(page, back) {
  const P = staffPracticeParts,
    O = observeScenes,
    still = () => matchMedia("(prefers-reduced-motion: reduce)").matches || document.body.classList.contains("reduce-motion");
  /** The list of scenes to watch and write about. */
  function list(focus) {
    P.show(
      page,
      P.heading(staffT("Watch, then write")),
      el("p", staffT("Watch a short scene. Then write what happened, like a note at work. You can watch it again, or read it.")),
      P.cards(O.scenes, s => watch(s)),
      P.back(back)
    );
    if (focus) page.querySelector('[data-item="' + focus + '"]')?.focus();
  }
  const line = b => staffT(b.see) + (b.say ? " " + staffT("{name} says: “{words}”", { name: b.who, words: staffT(b.say) }) : "");
  /** Plays a scene one line at a time, with pause, watch again and read it instead. */
  function watch(scene) {
    let at = 0,
      timer = null;
    const h = P.heading(staffT(scene.title)),
      stage = el("div", undefined, "observe-stage"),
      words = P.status("observe-words"),
      count = el("p", undefined, "shift-progress");
    /** Stops playing and shows the next moment. */
    const next = button(staffT("Next moment"), () => {
        stop();
        move(1);
      }),
      /** Plays the scene, or pauses it. */
      play = button("", () => {
        timer ? stop() : go();
      }),
      write = button(
        staffT("Write what happened"),
        /** Stops playing and goes to writing what happened. */
        () => {
          stop();
          note(scene);
        },
        "vs-primary"
      );
    /** The play button says Play, Pause or Watch again. */
    const label = () => {
      play.textContent = timer ? staffT("Pause") : at ? staffT("Watch again") : staffT("Play");
    };
    /** The moment of the scene that shows now. */
    function draw() {
      const b = scene.beats[at];
      stage.replaceChildren(sceneWithPeople(scene.setting, "role-scene", b.people, practiceSky.at()));
      words.textContent = line(b);
      count.textContent = scene.time + " · " + staffT("Moment {n} of {total}", { n: at + 1, total: scene.beats.length });
      next.disabled = at === scene.beats.length - 1;
    }
    /** Goes on by `by` moments. At the last one it is time to write. */
    function move(by) {
      at = Math.min(scene.beats.length - 1, at + by);
      draw();
      if (at === scene.beats.length - 1) {
        stop();
        write.focus();
      }
    }
    /** Stops playing. */
    function stop() {
      clearInterval(timer);
      timer = null;
      label();
    }
    /** Plays the scene from the start. It stops by itself when someone leaves the page. */
    function go() {
      at = 0;
      draw();
      /** A new moment every 7 seconds, until someone leaves the page. */
      timer = setInterval(() => {
        if (!stage.isConnected) return stop();
        move(1);
      }, 7000);
      label();
    }
    const all = el("details", undefined, "observe-text"),
      ol = el("ol");
    all.append(el("summary", staffT("Read the whole scene")), ol);
    // Each moment, written out.
    for (const b of scene.beats) ol.append(el("li", line(b)));
    const actions = el("div", undefined, "day-actions");
    actions.append(play, next, write);
    draw();
    label();
    P.show(
      page,
      h,
      count,
      stage,
      words,
      actions,
      all,
      /** Stops playing and goes back to the scenes. */
      button(staffT("Choose another scene"), () => {
        stop();
        list(scene.id);
      })
    );
    if (!still()) go();
  }
  /** Write a practice note about the scene and get feedback on what it has and what it should leave out. */
  function note(scene) {
    const h = P.heading(staffT(scene.title)),
      result = P.status("observe-result"),
      /** Checks the note against the scene: the facts it has, and anything to leave out. */
      box = coachBox(staffT("My practice note"), coach => {
        const r = O.review(scene, box.textArea.value, practiceLanguage.current(), coach),
          ul = el("ul", undefined, "observe-facts");
        // Each fact, marked if the note has it.
        for (const f of r.facts)
          ul.append(
            el(
              "li",
              (f.found ? "✓ " : "○ ") + staffT(f.name) + " · " + (f.found ? staffT("in your note") : staffT("missing")),
              f.found ? "is-in" : ""
            )
          );
        result.replaceChildren(
          el("h4", staffT("Facts from the scene")),
          ul,
          ...(r.guess
            ? [
                el(
                  "p",
                  staffT("“{word}” tells why. You can’t see why. Write what the person did and said.", { word: r.guess }),
                  "coach-tip"
                )
              ]
            : []),
          ...(r.ok ? [el("p", staffT("Every fact is in, with no guesses. Someone who wasn’t there could picture it."), "coach-ok")] : [])
        );
        academyUsedTool("observe");
      });
    const sample = el("details");
    sample.append(el("summary", staffT("See a sample note")), el("p", staffT(scene.sample), "observe-sample"));
    const actions = el("div", undefined, "day-actions");
    actions.append(
      button(staffT("Watch again"), () => watch(scene)),
      button(staffT("Choose another scene"), () => list(scene.id))
    );
    P.show(
      page,
      h,
      el(
        "p",
        staffT("It is {time}. Write who, what you saw, what you heard and what happened next. Your note is never saved.", {
          time: scene.time
        }),
        "lesson-prompt"
      ),
      box,
      result,
      sample,
      actions,
      P.back(back)
    );
  }
  list();
}

/** Teach a skill to a made-up learner over five tries, and see help fade. The skill's own steps stay in English, as they are in My day. */
function renderTeachingPlan(page, back) {
  const P = staffPracticeParts,
    T = teachingPlan,
    skills = ["brush-teeth", "breakfast", "laundry", "make-bed", "dishes", "get-dressed"]
      .map(id => dayKit.library.find(a => a.id === id))
      .filter(Boolean);
  let skill = null,
    steps = [],
    learner = T.learners[0],
    state = null;
  /** Choose the skill to teach: one from the library, or my own steps typed one per line. */
  function pick() {
    const own = el("details"),
      area = el("textarea"),
      label = el("label", staffT("One step on each line, up to 8"), "vs-field"),
      grid = el("div", undefined, "lesson-choices"),
      select = el("select"),
      more = el("label", staffT("More routines"), "vs-field");
    area.rows = 5;
    area.maxLength = 500;
    label.append(area);
    own.append(
      el("summary", staffT("Write my own steps")),
      el("p", staffT("Practice only. Don’t type a real person’s name or anything about them."), "vs-note"),
      label,
      /** Uses the typed steps, if there are any. */
      button(staffT("Use these steps"), () => {
        const list = T.parse(area.value);
        if (!list.length) {
          area.focus();
          return;
        }
        skill = staffT("My own steps");
        steps = list;
        who();
      })
    );
    // A button for each everyday skill to teach.
    for (const a of skills)
      grid.append(
        button(
          a.emoji + " " + a.label,
          /** Teaches this skill: its steps, up to eight. */
          () => {
            skill = a.label;
            steps = a.steps.map(s => s.label).slice(0, 8);
            who();
          },
          "lesson-answer"
        )
      );
    select.append(el("option", staffT("Choose one")));
    /** Each other activity with more than two steps, as a choice in the menu. */
    dayKit.library.forEach(a => {
      if (!skills.includes(a) && a.steps.length > 2) {
        const o = el("option", a.label);
        o.value = a.id;
        select.append(o);
      }
    });
    more.append(select);
    /** Takes the steps of the chosen library activity, up to eight. */
    select.onchange = () => {
      const a = dayKit.library.find(x => x.id === select.value);
      if (a) {
        skill = a.label;
        steps = a.steps.map(s => s.label).slice(0, 8);
        who();
      }
    };
    P.show(
      page,
      P.heading(staffT("Build a teaching plan")),
      el("p", staffT("Pick a skill, choose how to help, and practice with a made-up learner. Good help gets smaller each time.")),
      el("h4", staffT("Which skill?")),
      grid,
      more,
      own,
      P.back(back)
    );
  }
  /** Choose who to teach. Each learner has their own story. */
  function who() {
    const grid = el("div", undefined, "academy-grid has-stories");
    // A button for each made-up learner.
    for (const l of T.learners) {
      const b = button(
        "",
        /** Starts teaching this learner. */
        () => {
          learner = l;
          state = T.start(steps);
          go();
        },
        "academy-tile"
      );
      b.append(pictureTiles.figure(["home", l.id]), el("strong", l.id), el("span", staffT(l.line)));
      grid.append(b);
    }
    P.show(
      page,
      P.heading(staffT("Who is learning?")),
      el("p", skill + " · " + staffT("{n} steps", { n: steps.length }), "lesson-prompt"),
      grid,
      button(staffT("Choose another skill"), pick)
    );
  }
  /** One step of a teaching try: the suggested help, the levels of help to choose from, and asking first. */
  function go() {
    const i = state.at,
      best = T.suggest(state, i),
      h = P.heading(staffT("Try {n} of {total}", { n: state.tries + 1, total: T.TRIES }) + " · " + skill),
      say = P.status("lesson-feedback"),
      levels = el("div", undefined, "help-levels"),
      scene = el("div");
    /** Shows the learner at home, looking `feeling` and doing `doing`. */
    const face = (feeling, doing) =>
      scene.replaceChildren(sceneWithPeople("home", "role-scene", [{ name: learner.id, feeling, doing }], practiceSky.at()));
    face("calm");
    const step = el("p", staffT("Step {n} of {total}", { n: i + 1, total: steps.length }) + ": " + state.steps[i], "lesson-prompt"),
      tip = el(
        "p",
        state.tries
          ? staffT("Last time this step took: {help}. Try a little less.", { help: staffT(T.levels[state.used.at(-1)[i] ?? 0].name) })
          : staffT("Start with the least help. Wait first."),
        "vs-note"
      );
    /** The step is done: lock the choices and offer what's next. */
    const after = () => {
      // Once help is chosen, no other help can be pressed.
      for (const b of levels.children) b.disabled = true;
      const n = button(
        state.at < state.steps.length ? staffT("Next step") : staffT("See how it went"),
        /** On to the next step, or how it went after the last. */
        () => {
          if (state.at < state.steps.length) go();
          else {
            state = T.finish(state);
            results();
          }
        },
        "vs-primary"
      );
      say.after(n);
      n.focus();
    };
    /** One level of help as a button. Choosing it records the help and moves on. */
    T.levels.forEach((l, k) => {
      const b = button(
        "",
        /** Gives this help: it may work, need a question first, or need more help. */
        () => {
          const r = T.help(state, k);
          state = r.state;
          if (r.result === "ask") return ask(b);
          if (r.result === "stuck") {
            face("confused", "shrug");
            b.disabled = true;
            say.textContent = staffT("{name} isn’t sure yet. Give it time, then try one more step of help.", { name: learner.id });
            (levels.children[T.more(k, state.yes)] || levels.querySelector("button:not([disabled])"))?.focus();
            return;
          }
          face(r.result === "done" ? "happy" : "calm", "up");
          say.textContent =
            r.result === "done"
              ? staffT("{name} did it!", { name: learner.id })
              : staffT("It got done, but that was more help than {name} needed. The step stays as hard as before.", { name: learner.id });
          after();
        },
        "help-level"
      );
      b.append(el("strong", staffT(l.name)), el("span", staffT(l.about)));
      if (k === best) b.classList.add("is-next");
      levels.append(b);
    });
    /** Asks the learner before helping with hands. "No" is respected. */
    function ask(from) {
      /** Asks the learner first. If they say yes, the try goes on; if no, it stops. */
      const box = el("div", undefined, "day-actions"),
        said = yes => {
          box.remove();
          if (yes) {
            state = { ...state, yes: true };
            say.textContent = staffT("“Okay,” {name} says. Go slowly, and stop if that changes.", { name: learner.id });
            from.focus();
          } else {
            face("worried", "out");
            say.textContent = staffT("“No.” Then your hands stay where they are. Show it instead.", { name: learner.id });
            levels.children[T.MOST].disabled = true;
            levels.children[T.MOST - 1].focus();
          }
        };
      say.textContent = staffT("Ask first: “Can I guide your hand?”");
      box.append(
        button(staffT("Ask {name}", { name: learner.id }), () => said(learner.id === "Lena"), "vs-primary"),
        /** Back to choosing help. */
        button(staffT("Choose other help"), () => {
          box.remove();
          say.textContent = "";
          levels.children[T.MOST - 1].focus();
        })
      );
      say.after(box);
      box.querySelector("button").focus();
    }
    const actions = el("div", undefined, "day-actions");
    actions.append(
      button(
        staffT("{name} says no", { name: learner.id }),
        /** The learner says no, so the try stops there, and that is the right thing to do. */
        () => {
          state = T.sayNo(state);
          P.show(
            page,
            P.heading(staffT("{name} said no, so you stopped.", { name: learner.id })),
            sceneWithPeople("home", "role-scene", [{ name: learner.id, feeling: "calm", doing: "out" }], practiceSky.at()),
            el(
              "p",
              staffT("That is how it should go. Ask what would make it better: another time, another way, or not at all."),
              "lesson-prompt"
            ),
            button(
              state.over ? staffT("See how it went") : staffT("Try again another day"),
              () => (state.over ? results() : go()),
              "vs-primary"
            ),
            button(staffT("Choose another skill"), pick)
          );
        },
        "secondary-action"
      )
    );
    P.show(page, h, scene, step, tip, levels, say, actions, button(staffT("Choose another skill"), pick));
  }
  /** A table of how much help was given at each step, try by try. */
  function table() {
    const t = el("table", undefined, "record-table teach-table"),
      head = el("tr"),
      amounts = T.amounts(state);
    t.append(el("caption", staffT("Help at each step")), head);
    head.append(el("th", staffT("Step")));
    state.used.forEach((_, k) => head.append(el("th", staffT("Try {n}", { n: k + 1 }))));
    /** A row for each step, with the help used each time. */
    state.steps.forEach((s, i) => {
      const row = el("tr");
      row.append(el("th", s));
      // Each time: the help used on this step, or a dash.
      for (const used of state.used) row.append(el("td", used[i] === null ? "–" : staffT(T.levels[used[i]].name)));
      t.append(row);
    });
    const total = el("tr");
    total.append(el("th", staffT("How much help")));
    // A bar for each amount of help.
    for (const a of amounts) {
      const c = el("td"),
        bar = el("span", undefined, "help-bar");
      bar.style.setProperty("--amount", a + "%");
      bar.setAttribute("aria-hidden", "true");
      c.append(bar, el("span", a + "%"));
      total.append(c);
    }
    t.append(total);
    return tableScopes(t);
  }
  /** After a try: the table, whether help went down, and sending the steps to My day. */
  function results() {
    academyUsedTool("plan");
    const a = T.amounts(state),
      less = a.length > 1 && a.at(-1) < a[0],
      h = P.heading(state.over ? staffT("Five tries done") : staffT("Try {n} is done", { n: state.tries }));
    const wrap = el("div", undefined, "table-scroll");
    wrap.tabIndex = 0;
    wrap.setAttribute("role", "region");
    wrap.setAttribute("aria-label", staffT("Help at each step"));
    wrap.append(table());
    const actions = el("div", undefined, "day-actions");
    if (!state.over) actions.append(button(staffT("Start try {n}", { n: state.tries + 1 }), go, "vs-primary"));
    actions.append(
      /** Prints the teaching plan: where to start for each step. */
      button(staffT("Print this plan"), () => {
        const plan = el("ol");
        /** Each step and the help to start with. */
        state.steps.forEach((s, i) =>
          plan.append(el("li", s + ": " + staffT("start with “{help}”", { help: staffT(T.levels[T.suggest(state, i)].name) })))
        );
        printSheet(staffT("Teaching plan") + ": " + skill, [el("p", staffT("Practice only. The learner is made up.")), plan, table()]);
      }),
      /** Puts the taught steps on My day as a custom activity. */
      button(staffT("Send the steps to My day"), e => {
        dayWorkspace.addCustom(
          skill,
          "⭐",
          state.steps.map(label => ({ label, emoji: "✅" }))
        );
        announce(staffT("The steps are on My day."));
        const note = el("p", staffT("The steps are on My day."), "vs-note");
        note.setAttribute("role", "status");
        actions.after(note);
        /** Send the steps to My day can't be pressed again. */
        actions.querySelectorAll("button").forEach(b => {
          if (b.textContent === staffT("Send the steps to My day")) b.disabled = true;
        });
      }),
      button(staffT("Choose another skill"), pick)
    );
    P.show(
      page,
      h,
      el(
        "p",
        less
          ? staffT("Help went down from {a}% to {b}%. That is fading.", { a: a[0], b: a.at(-1) })
          : a.length > 1
            ? staffT("Help stayed about the same. Next time, wait a little longer first.")
            : staffT("Now try it again with a little less help."),
        "lesson-prompt"
      ),
      wrap,
      actions,
      P.back(back)
    );
  }
  pick();
}
