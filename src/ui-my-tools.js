/** My tools page: picture-first self-advocacy tools merged from AccessFlow. Messages are shown large and
 * read aloud on request; nothing is sent. About me, goals and wheel choices are saved in this browser only. */
"use strict";
/** The My tools page, built once: its saved things, its tools and how each is drawn. */
const myToolsPage = (() => {
  const kit = globalThis.myToolsKit;
  const KEY = "practiceworld.mytools.v1";
  const NO_STORAGE = "Browser storage is unavailable here. Changes last until you close this page.";
  let saved = null,
    storageNote = "",
    tool = null,
    picks = {},
    timer = null,
    ticking = null,
    spinning = null,
    wheelResult = null,
    editingWheel = false;
  const say = text => text && globalThis.practiceAudio?.readText(text);
  const symbolUrl = name => (name ? globalThis.symbolKit.url(name) : null);

  /** The saved tools (about me, goals, choice wheel), read from this device once. Falls back to empty when storage fails. */
  function data() {
    if (!saved) {
      try {
        saved = kit.restoreTools(localStorage.getItem(KEY));
      } catch {
        saved = kit.restoreTools(null);
        storageNote = NO_STORAGE;
      }
    }
    return saved;
  }
  /** Saves the tools on this device. Returns false, with a note on the page, when the browser won't store them. */
  function persist() {
    try {
      localStorage.setItem(KEY, kit.saveTools(saved.about, saved.goals, saved.wheel));
      storageNote = "";
      return true;
    } catch {
      storageNote = NO_STORAGE;
      return false;
    }
  }

  /** Picture plus words. The picture is decorative; the emoji appears if the symbol cannot load. */
  function pic(emoji, symbol) {
    const span = el("span", undefined, "vs-pic");
    span.setAttribute("aria-hidden", "true");
    if (symbol) {
      const img = el("img");
      img.alt = "";
      img.decoding = "async";
      img.addEventListener(
        "error",
        /** A symbol that won't load is swapped for its emoji. */
        () => {
          span.classList.remove("has-symbol");
          span.textContent = emoji || "";
        },
        { once: true }
      );
      img.src = symbolUrl(symbol);
      span.classList.add("has-symbol");
      span.append(img);
    } else if (emoji) span.textContent = emoji;
    return span;
  }
  /** A labelled group of single-choice buttons. Pressing the selected one again clears it. */
  function choices(title, list, key, after, withPictures = false) {
    const box = el("div", undefined, "mt-group");
    const heading = el("h4", title);
    const grid = el("div", undefined, "mt-choices" + (withPictures ? " has-pictures" : ""));
    grid.setAttribute("role", "group");
    grid.setAttribute("aria-label", title);
    // A button for each choice, with its picture when asked for.
    for (const [id, label, emoji, symbol] of list) {
      const b = button(
        label,
        /** Picks this choice, or unpicks it if pressed again, and keeps the focus on it. */
        () => {
          picks[key] = picks[key] === id ? null : id;
          after();
          focusChoice(key, id);
        },
        "mt-choice"
      );
      if (withPictures) b.replaceChildren(pic(emoji, symbol), el("span", label));
      b.dataset.choice = key + ":" + id;
      b.setAttribute("aria-pressed", String(picks[key] === id));
      grid.append(b);
    }
    box.append(heading, grid);
    return box;
  }
  const focusChoice = (key, id) => document.querySelector('[data-choice="' + key + ":" + id + '"]')?.focus();
  /** The large message a person can show to someone or have read aloud. */
  function message(text, placeholder) {
    const box = el("div", undefined, "mt-message-box");
    const line = el("p", text || placeholder, "vs-help-message mt-message" + (text ? "" : " is-empty"));
    line.setAttribute("role", "status");
    box.append(line);
    if (text) box.append(button("Read aloud", () => say(text)));
    return box;
  }

  /** Opens one tool, or the list of tools when `id` is empty. Picks and any running break timer start fresh. */
  function open(id) {
    stopTimer();
    tool = id || null;
    picks = {};
    timer = null;
    wheelResult = null;
    editingWheel = false;
    mode = "my-tools";
    render();
    if (tool) document.querySelector(".mt-panel h3")?.focus();
    else focusTitle();
  }
  /** Stops the break countdown and the wheel's spin. */
  function stopTimer() {
    if (ticking) clearInterval(ticking);
    ticking = null;
    if (spinning) clearInterval(spinning);
    spinning = null;
  }

  /** Draws the My tools page: the tool buttons, and the open tool below them. */
  function renderPage() {
    data();
    const p = panel("My tools");
    p.classList.add("vs-page", "mt-page");
    if (storageNote) p.append(el("p", storageNote, "vs-warning"));
    const grid = el("div", undefined, "mt-tools");
    grid.setAttribute("role", "group");
    grid.setAttribute("aria-label", "Choose a tool");
    // A button for each tool.
    for (const [id, label, emoji, symbol] of kit.tools) {
      const b = button(
        label,
        /** Opens this tool. */
        () => {
          open(id);
        },
        "mt-tool"
      );
      b.replaceChildren(pic(emoji, symbol), el("span", label));
      b.dataset.tool = id;
      b.setAttribute("aria-pressed", String(tool === id));
      grid.append(b);
    }
    p.append(el("p", "Choose a tool. Messages show here in big letters and can be read aloud. Nothing is sent.", "vs-note"), grid);
    if (tool) p.append(toolPanel());
    p.append(
      button("Back to My day", () => dayWorkspace.openMyDay(), "vs-open"),
      button("Back up or move my data", () => openBackup(), "vs-open mt-backup")
    );
    p.querySelector(".mt-backup").dataset.setup = "true";
  }

  /** The open tool's section: its heading, its controls and a way back to the list. */
  function toolPanel() {
    const [id, label] = kit.tools.find(([key]) => key === tool);
    const section = el("section", undefined, "mt-panel");
    section.dataset.panel = id;
    const heading = el("h3", label);
    heading.tabIndex = -1;
    section.append(heading, ...{ yesno, hurt, feel, stuck, change, break: breakPlan, wheel, checkin, about, goals }[id]());
    return section;
  }
  /** Redraw only the open tool so focus and scroll stay put. */
  function redraw() {
    const old = document.querySelector(".mt-panel");
    if (old) old.replaceWith(toolPanel());
  }

  /** Yes or no: pick an answer and get a sentence to show or read aloud. */
  function yesno() {
    const answer = () => kit.answers.find(([id]) => id === picks.answer);
    const text = answer() ? answer()[1] + "." : "";
    return [
      choices(
        "My answer",
        kit.answers,
        "answer",
        /** Shows the sentence and reads it aloud. */
        () => {
          redraw();
          if (answer()) say(answer()[1] + ".");
        },
        true
      ),
      message(text, "Choose an answer.")
    ];
  }
  /** Something hurts: where, how it feels and how much. A very high level says to get help now. */
  function hurt() {
    const { text, emergency } = kit.painMessage(picks.part, picks.sensation, picks.level);
    const nodes = [
      choices("Where?", kit.body, "part", redraw, true),
      choices("How does it feel?", kit.sensations, "sensation", redraw),
      choices("How much?", kit.painLevels, "level", redraw),
      message(text, "Choose where it hurts.")
    ];
    if (emergency) {
      const urgent = el("div", undefined, "mt-emergency");
      urgent.setAttribute("role", "alert");
      urgent.append(el("strong", "Show this to someone now."), el("p", "If no one can help, call 911."));
      nodes.push(urgent);
    }
    nodes.push(el("p", "This tells someone how you feel. It is not a diagnosis.", "vs-note"));
    return nodes;
  }
  /** How I feel: the feeling and how strong it is, with a calming idea when it is strong. */
  function feel() {
    const { text, calm } = kit.feelingMessage(picks.feeling, picks.strength);
    const nodes = [
      choices("Feeling", kit.feelings, "feeling", redraw, true),
      choices("How strong?", kit.intensity, "strength", redraw),
      message(text, "Choose a feeling.")
    ];
    if (calm) {
      const next = el("div", undefined, "vs-actions");
      next.append(
        button("Calm", () => openQuietSpace()),
        button("Break plan", () => open("break"))
      );
      nodes.push(next);
    }
    return nodes;
  }
  /** I'm stuck: why, and what would help, with shortcuts to a break plan and other tools. */
  function stuck() {
    const text = picks.reason || picks.help ? kit.stuckMessage(picks.reason, picks.help) : "";
    const after = el("div", undefined, "vs-actions");
    after.append(
      button("Break plan", () => open("break")),
      button("I need help", () => dayWorkspace.showHelp())
    );
    return [
      choices("I'm stuck because", kit.stuckReasons, "reason", redraw),
      choices("What might help", kit.stuckHelps, "help", redraw),
      message(text, "Choose what is hard."),
      after
    ];
  }
  /** Something changed: what is planned now, and a sentence about the change to show someone. */
  function change() {
    const now = dayWorkspace.now();
    const text = picks.change ? kit.changeMessage(picks.change, now?.label) : "";
    return [
      el("p", now ? "Now: " + now.label : "Nothing is planned right now.", "mt-now"),
      choices("I would like to", kit.changes, "change", redraw),
      message(text, "Choose what you would like to change."),
      el("p", "This asks your support person. Your schedule only changes when you and your team change it.", "vs-note"),
      button("Open My day", () => dayWorkspace.openMyDay())
    ];
  }

  /** Plan a break: how long and what to do, then start the timer. */
  function breakPlan() {
    if (timer) return breakRunning();
    const minutes = picks.minutes;
    const start = button(
      "Start my break",
      /** Starts the break: the countdown runs once a second. */
      () => {
        timer = { plan: picks.activity, ...kit.startBreak(Number(picks.minutes), Date.now()) };
        redraw();
        document.querySelector(".mt-timer")?.focus();
        tick();
        ticking = setInterval(tick, 1000);
      },
      "vs-primary"
    );
    start.disabled = !minutes;
    return [
      choices("What helps me", kit.breakChoices, "activity", redraw, true),
      choices(
        "How long?",
        kit.breakMinutes.map(n => [String(n), n + " minutes"]),
        "minutes",
        redraw
      ),
      start,
      el("p", "The timer is a guide. You can add time or end your break whenever you want.", "vs-note")
    ];
  }
  /** A break in progress: the time left, what I'm doing and a way to end early. */
  function breakRunning() {
    const left = kit.remaining(timer, Date.now());
    const activity = kit.breakChoices.find(([id]) => id === timer.plan);
    const clock = el("p", kit.clock(left), "mt-timer");
    clock.tabIndex = -1;
    clock.setAttribute("aria-label", "Break time left " + kit.clock(left));
    const nodes = [el("p", activity ? "Break: " + activity[1] : "Break", "mt-now"), clock];
    const actions = el("div", undefined, "vs-actions");
    if (left > 0)
      actions.append(
        /** Gives the break 2 more minutes. */
        button("Add 2 minutes", () => {
          timer = { ...timer, ...kit.extend(timer, 2, Date.now()) };
          tick();
        }),
        button("End my break", endBreak),
        button("I need help", () => dayWorkspace.showHelp())
      );
    else {
      nodes.push(el("p", "Break time is up. Are you ready to go back?", "lesson-prompt"));
      actions.append(
        button("I'm ready", endBreak, "vs-primary"),
        /** Two more minutes of break, starting the countdown again. */
        button("Not yet, 2 more minutes", () => {
          timer = { ...timer, ...kit.extend(timer, 2, Date.now()) };
          redraw();
          ticking = ticking || setInterval(tick, 1000);
          document.querySelector(".mt-timer")?.focus();
        }),
        button("I need help", () => dayWorkspace.showHelp())
      );
    }
    nodes.push(actions);
    return nodes;
  }
  /** Counts the break down once a second, and stops when the person leaves My tools or time is up. */
  function tick() {
    if (mode !== "my-tools" || !timer) {
      stopTimer();
      return;
    }
    const left = kit.remaining(timer, Date.now());
    const clock = document.querySelector(".mt-timer");
    if (clock && left > 0) {
      clock.textContent = kit.clock(left);
      clock.setAttribute("aria-label", "Break time left " + kit.clock(left));
    }
    if (left === 0) {
      stopTimer();
      redraw();
      document.querySelector(".mt-panel .vs-primary")?.focus();
      announce("Break time is up. Are you ready to go back?");
    }
  }
  /** Ends the break and goes back to the break plan. */
  function endBreak() {
    stopTimer();
    timer = null;
    picks = {};
    redraw();
    document.querySelector(".mt-panel h3")?.focus();
    announce("Break ended.");
  }

  /** The choice wheel: its choices, Spin, and Edit choices. */
  function wheel() {
    const list = data().wheel;
    if (editingWheel) return wheelEditor(list);
    const items = el("ol", undefined, "mt-wheel");
    items.setAttribute("aria-label", "Wheel choices");
    /** Each choice on the wheel, marked if it was picked. */
    list.forEach((name, i) => {
      const li = el("li", name);
      if (wheelResult === i) li.classList.add("is-picked");
      items.append(li);
    });
    const result = el(
      "p",
      wheelResult === null
        ? "Spin for an idea."
        : "Your choice: " + list[wheelResult] + ". You can use this idea or choose something else.",
      "mt-message"
    );
    result.setAttribute("role", "status");
    const actions = el("div", undefined, "vs-actions");
    /** Opens the wheel's choices to change them. */
    const change = button("Change the choices", () => {
      editingWheel = true;
      redraw();
      document.querySelector(".mt-wheel-edit input")?.focus();
    });
    change.dataset.setup = "true";
    actions.append(button("Spin the wheel", spinWheel, "vs-primary"), change);
    return [items, result, actions];
  }
  /** Spins the wheel to a random choice. With reduced motion or simple play it lands at once. */
  function spinWheel() {
    const list = data().wheel,
      final = kit.spin(list, Math.random());
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches || document.body.classList.contains("simple-play");
    if (spinning) return;
    if (reduce) {
      wheelResult = final;
      redraw();
      say("Your choice: " + list[final]);
      return;
    }
    let step = 0;
    const rounds = list.length * 2 + final;
    /** One step of the spin: highlights the next choice until the rounds are done, then shows where it landed. */
    spinning = setInterval(() => {
      const items = document.querySelectorAll(".mt-wheel li");
      items.forEach((li, i) => li.classList.toggle("is-spinning", i === step % list.length));
      if (++step > rounds) {
        clearInterval(spinning);
        spinning = null;
        wheelResult = final;
        redraw();
        document.querySelector(".mt-panel .vs-primary")?.focus();
        say("Your choice: " + list[final]);
      }
    }, 90);
  }
  /** Edit the wheel: up to eight choices, each in its own box, with add, remove and save. */
  function wheelEditor(list) {
    const form = el("form", undefined, "mt-wheel-edit");
    form.setAttribute("aria-label", "Wheel choices");
    const rows = el("ol");
    /** Adds a box for one more choice. Returns null when there are already eight. */
    const addRow = value => {
      if (rows.children.length >= 8) return null;
      const li = el("li"),
        label = el("label", "Choice " + (rows.children.length + 1), "vs-field"),
        input = el("input");
      input.maxLength = 30;
      input.value = value || "";
      input.autocomplete = "off";
      label.append(input);
      li.append(label);
      rows.append(li);
      more.disabled = rows.children.length >= 8;
      less.disabled = rows.children.length <= 2;
      return input;
    };
    const more = button("Add a choice", () => addRow("")?.focus());
    /** Takes the last box away, keeping at least two. */
    const less = button("Remove the last choice", () => {
      if (rows.children.length > 2) rows.lastElementChild.remove();
      more.disabled = false;
      less.disabled = rows.children.length <= 2;
    });
    list.forEach(addRow);
    const save = el("button", "Save choices", "vs-primary");
    save.type = "submit";
    const feedback = el("p", undefined, "vs-note");
    feedback.setAttribute("role", "status");
    form.append(
      rows,
      more,
      less,
      save,
      /** Leaves the choices as they were. */
      button("Cancel", () => {
        editingWheel = false;
        redraw();
      }),
      feedback
    );
    /** Saves the wheel's choices, or says what is wrong with them. */
    form.addEventListener("submit", event => {
      event.preventDefault();
      try {
        saved.wheel = kit.wheelChoices([...rows.querySelectorAll("input")].map(input => input.value));
        persist();
        editingWheel = false;
        wheelResult = null;
        redraw();
        document.querySelector(".mt-panel .vs-primary")?.focus();
        announce("Wheel choices saved.");
      } catch (error) {
        feedback.textContent = error.message;
      }
    });
    return [form];
  }

  /** Check in: how I am, my energy and what I need, as one sentence. */
  function checkin() {
    const text = kit.checkInMessage(picks.mood, picks.energy, picks.need);
    const nodes = [
      choices("How am I?", kit.moods, "mood", redraw),
      choices("My energy", kit.energy, "energy", redraw),
      choices("I need", kit.needs, "need", redraw),
      message(text, "Choose how you are.")
    ];
    const next = el("div", undefined, "vs-actions");
    if (picks.mood === "help" || picks.need === "help") next.append(button("I need help", () => dayWorkspace.showHelp()));
    if (picks.need === "break") next.append(button("Break plan", () => open("break")));
    if (picks.need === "quiet") next.append(button("Calm", () => openQuietSpace()));
    if (next.children.length) nodes.push(next);
    return nodes;
  }

  /** About me: things I like, what helps, what is hard, how I ask for help and more, saved on this device. */
  function about() {
    const info = data().about;
    const form = el("form", undefined, "mt-about");
    form.setAttribute("aria-label", "About me");
    // A box for each part of About me.
    for (const [id, label] of kit.aboutFields) {
      const field = el("label", label, "vs-field"),
        area = el("textarea");
      area.name = id;
      area.maxLength = 200;
      area.rows = 2;
      area.value = info[id] || "";
      field.append(area);
      form.append(field);
    }
    const save = el("button", "Save About me", "vs-primary");
    save.type = "submit";
    const feedback = el("p", undefined, "vs-note");
    feedback.setAttribute("role", "status");
    form.append(save, feedback);
    /** Saves About me. */
    form.addEventListener("submit", event => {
      event.preventDefault();
      saved.about = kit.cleanAbout(Object.fromEntries(new FormData(form)));
      feedback.textContent = persist() ? "Saved in this browser." : NO_STORAGE;
    });
    /** Deletes About me, with Undo. */
    const remove = button("Delete About me", () => {
      const old = saved.about;
      saved.about = {};
      persist();
      redraw();
      /** Puts About me back. */
      undoNote("About me was deleted.", () => {
        saved.about = old;
        persist();
        redraw();
      });
    });
    remove.dataset.setup = "true";
    /** Reads aloud each part of About me that has words. */
    const read = button("Read About me aloud", () =>
      say(
        kit.aboutFields
          .filter(([id]) => saved.about[id])
          .map(([id, label]) => label + ": " + saved.about[id] + ".")
          .join(" ")
      )
    );
    /** Prints the parts of About me that have words. */
    const print = button("Print About me", () => {
      const list = el("dl", undefined, "print-about");
      // Each part with words, as a heading and what was written.
      for (const [id, label] of kit.aboutFields) if (saved.about[id]) list.append(el("dt", label), el("dd", saved.about[id]));
      printSheet("About me", [list.childElementCount ? list : el("p", "Nothing written yet.")]);
    });
    return [
      el(
        "p",
        "Write what you want people to know. It is saved only in this browser, and anyone using this browser can see it. Leave out private health details.",
        "vs-note"
      ),
      form,
      read,
      print,
      remove
    ];
  }

  /** My goals: a checkbox to mark each one done, remove, and a box to add a new goal. */
  function goals() {
    const list = data().goals;
    const items = el("ul", undefined, "mt-goals");
    /** Each goal, with a box to tick it done and a Remove button. */
    list.forEach((goal, i) => {
      const li = el("li", undefined, goal.done ? "is-done" : "");
      const label = el("label"),
        box = el("input");
      box.type = "checkbox";
      box.checked = goal.done;
      /** Ticks this goal done, or not, and saves it. */
      box.addEventListener("change", () => {
        saved.goals = saved.goals.map((g, j) => (j === i ? { ...g, done: box.checked } : g));
        persist();
        li.classList.toggle("is-done", box.checked);
      });
      label.append(box, el("span", goal.text));
      /** Removes this goal, with Undo. */
      const remove = button("Remove", () => {
        const old = saved.goals;
        saved.goals = old.filter((_, j) => j !== i);
        persist();
        redraw();
        document.querySelector(".mt-panel h3")?.focus();
        /** Puts the goals back. */
        undoNote("The goal was removed.", () => {
          saved.goals = old;
          persist();
          redraw();
        });
      });
      remove.setAttribute("aria-label", "Remove " + goal.text);
      li.append(label, remove);
      items.append(li);
    });
    const form = el("form", undefined, "mt-goal-add");
    form.setAttribute("aria-label", "Add a goal");
    const field = el("label", "New goal", "vs-field"),
      input = el("input");
    input.maxLength = 80;
    input.autocomplete = "off";
    field.append(input);
    const add = el("button", "Add goal", "vs-primary");
    add.type = "submit";
    add.disabled = list.length >= kit.MAX_GOALS;
    form.append(field, add);
    /** Adds a goal, up to five, or says why it can't be added. */
    form.addEventListener("submit", event => {
      event.preventDefault();
      const next = kit.cleanGoals([...saved.goals, { text: input.value }]);
      if (next.length === saved.goals.length) {
        announce(saved.goals.length >= kit.MAX_GOALS ? "You can have up to five goals." : "Write a goal first.");
        return;
      }
      saved.goals = next;
      persist();
      redraw();
      document.querySelector(".mt-goal-add input")?.focus();
      announce("Goal added.");
    });
    return [
      el(
        "p",
        list.length
          ? "Check a goal when you reach it. You can change your goals any time."
          : "No goals yet. Choose what matters to you, with support if you want.",
        "vs-note"
      ),
      items,
      form
    ];
  }

  return { open, render: renderPage };
})();

/** Shell dispatch target for mode "my-tools". */
function renderMyTools() {
  myToolsPage.render();
}
/** Opens My tools from anywhere. */
function openMyTools() {
  myToolsPage.open();
}
