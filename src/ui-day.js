/** My day: AccessFlow's visual schedule — Now/Next, First/Then and one-step-at-a-time picture steps.
 * Owns the per-profile day, its browser storage and the schedule on the page. The shared `open` dialog helper is used by
 * almost every window. This file is part of the first download. What only My day needs comes with the page itself, in the
 * group "dayPlan": the editing tools (ui-day-edit.js), Just for today (ui-day-changes.js) and the help with a step
 * (ui-day-steps.js). They draw into the places this file leaves for them, and reach the day through `desk`. */
const dayWorkspace = (() => {
  "use strict";
  const kit = globalThis.dayKit;
  const symbols = globalThis.symbolKit;
  const profiles = ["Sun", "Moon", "Star"];
  const days = new Map();
  let active = profiles[0],
    editing = false,
    stepping = null,
    storageNote = "";
  const NO_STORAGE = "Browser storage is unavailable here. Changes last until you close this page.";
  const storageKey = () => "practiceworld.myday.v2." + active;

  /** Load the active profile once per page visit; unreadable data falls back to the starter day. */
  function currentDay() {
    if (!days.has(active)) {
      let day = kit.newDay();
      try {
        const raw = localStorage.getItem(storageKey());
        if (raw !== null) day = kit.restorePlan(raw, new Date());
      } catch {
        storageNote = NO_STORAGE;
      }
      days.set(active, day);
    }
    return days.get(active);
  }
  /** Save after every change. savePlan says what is stored. */
  function persist() {
    try {
      localStorage.setItem(storageKey(), kit.savePlan(currentDay(), new Date()));
      storageNote = "";
    } catch {
      storageNote = NO_STORAGE;
    }
  }
  /** Changes parts of the day, such as its rows, and saves it. */
  function update(parts) {
    Object.assign(currentDay(), parts);
    persist();
  }
  /** Adds an activity to every day or takes it off: from today, and from the usual day when today is different. */
  function include(id, on) {
    const day = currentDay();
    update({
      ...kit.includeActivity(day.rows, day.removed, id, on, day.custom),
      ...(day.usual ? { usual: kit.includeActivity(day.usual, [], id, on, day.custom).rows } : {}),
      aside: day.aside.filter(a => a.row.id !== id)
    });
  }
  /**
   * Runs `draw` with the rest of My day (window.dayPlan), now or as soon as its files are here. `spot` is where it draws.
   * When the page was drawn again in the meantime, the old spot is gone and nothing happens. Without the files, the day,
   * its steps, Done and Later still work.
   */
  function withPlan(spot, draw) {
    if (globalThis.dayPlan) return draw(dayPlan);
    practiceLoader
      .loadGroup("dayPlan")
      .then(() => spot.isConnected && draw(dayPlan))
      .catch(() => {});
  }
  const nextUp = () => kit.getFirstThenActivities(currentDay().rows, { nextIncomplete: true }).first;
  const say = text => globalThis.practiceAudio?.readText(text);
  const cardFor = id => [...document.querySelectorAll(".vs-card")].find(card => card.dataset.activity === id);

  /** Pictures are decorative: every control also carries its words. A bundled AAC symbol is shown
   * when one exists; if it cannot load, the emoji takes its place. */
  function picture(emoji, cls = "", src = null) {
    const span = el("span", undefined, ("vs-pic " + cls).trim());
    span.setAttribute("aria-hidden", "true");
    if (src) {
      const img = el("img");
      img.alt = "";
      img.decoding = "async";
      img.addEventListener(
        "error",
        /** A symbol that won't load is swapped for its emoji. */
        () => {
          span.classList.remove("has-symbol");
          span.textContent = emoji;
        },
        { once: true }
      );
      img.src = src;
      span.classList.add("has-symbol");
      span.append(img);
    } else span.textContent = emoji;
    return span;
  }
  const activityPicture = (item, cls = "") => picture(item.emoji, cls, symbols.forActivity(item));
  const stepPicture = (step, cls = "") => picture(step.emoji, cls, symbols.forStep(step));
  /** A button with a picture and words. */
  function pictureButton(label, emoji, fn, cls, symbol) {
    const b = button(label, fn, cls);
    b.replaceChildren(picture(emoji, "", symbol ? symbols.url(symbol) : null), el("span", label));
    return b;
  }

  /** Help, Talk and Calm are always one press away from Now and from every step. */
  function supportButtons() {
    const row = el("div", undefined, "vs-support");
    row.setAttribute("role", "group");
    row.setAttribute("aria-label", "Get support");
    row.append(
      pictureButton("Help", "🛟", showHelp, "vs-support-button tone-sun", symbols.support.help),
      pictureButton(
        "Talk",
        "💬",
        () => document.getElementById("shared-aac-toggle")?.click(),
        "vs-support-button tone-sky",
        symbols.support.talk
      ),
      pictureButton("Calm", "🌿", () => openQuietSpace(), "vs-support-button tone-mint", symbols.support.calm)
    );
    return row;
  }

  /** Home screen summary: the first unfinished activity, what comes next, and support. */
  function nowCard() {
    const { first, then, allDone } = kit.getFirstThenActivities(currentDay().rows, { nextIncomplete: true });
    const card = el("section", undefined, "vs-now");
    card.setAttribute("aria-label", "Now and next");
    card.append(el("p", "Now", "vs-badge"));
    if (first) {
      const main = button("Show steps for " + first.label, () => openSteps(first.id), "vs-now-main"),
        hint = first.kind ? "Pick one" : "Show steps";
      const text = el("span", undefined, "vs-now-text");
      text.append(el("strong", first.label), el("span", hint, "vs-hint"));
      main.replaceChildren(activityPicture(first, "vs-pic-xl"), text);
      main.setAttribute("aria-label", first.label + ": " + hint);
      card.append(main);
    } else {
      card.append(el("p", allDone ? "All done for today." : "Nothing planned yet.", "vs-empty"));
    }
    card.append(supportButtons());
    if (first) {
      const next = el("p", undefined, "vs-next");
      next.append(el("span", "Next", "vs-badge vs-badge-small"));
      if (then) next.append(activityPicture(then), el("span", then.label, "vs-next-label"));
      else next.append(el("span", "Nothing else after this.", "vs-next-label"));
      card.append(next);
    }
    const more = el("div", undefined, "vs-more");
    more.append(
      button("See my whole day", openMyDay, "vs-open"),
      button("My tools", () => openMyTools(), "vs-open")
    );
    card.append(more);
    // Spoken scanning reaches Now first, then the main play choices, then support and the full day.
    for (const control of card.querySelectorAll("button:not(.vs-now-main)")) control.dataset.secondaryScan = "true";
    return card;
  }

  /** Now and Next in one button, for the top of Home. It opens the picture steps. My day has the rest. */
  function nowStrip() {
    const { first, then, allDone } = kit.getFirstThenActivities(currentDay().rows, { nextIncomplete: true }),
      card = el("section", undefined, "now-strip");
    card.setAttribute("aria-label", "Now and next");
    if (!first) {
      const plan = button(allDone ? "All done for today" : "Plan my day", openMyDay, "now-strip-main");
      card.append(plan);
      return card;
    }
    // In open time, Home doesn't tell anyone what to do. What comes after it is there to see.
    const open = kit.openNow(currentDay().rows);
    if (open) return nowStripOf(card, open, first, "", openMyDay, "Open My day.");
    // Until someone makes the day their own, it says so. Nobody should wonder why the app tells them to get dressed.
    const example = kit.isExample(currentDay());
    return nowStripOf(card, first, then, example ? "Example" : "", () => openSteps(first.id), first.kind ? "Pick one." : "Show steps.");
  }
  /** Fills the strip: what is now, what comes next, and what a press does. */
  function nowStripOf(card, now, then, example, run, does) {
    const main = button(now.label, run, "now-strip-main"),
      words = el("span", undefined, "now-strip-text");
    words.append(el("span", "Now", "vs-badge vs-badge-small"), el("strong", now.label));
    if (then) words.append(el("span", (example && example + ". ") + "Next: " + then.label, "now-strip-next"));
    main.replaceChildren(activityPicture(now, "now-strip-pic"), words);
    main.setAttribute(
      "aria-label",
      (example && example + " day. ") + "Now: " + now.label + ". " + does + (then ? " Next: " + then.label + "." : "")
    );
    card.append(main);
    return card;
  }

  /** Opens My day at the list of activities. */
  function openMyDay() {
    stepping = null;
    editing = false;
    mode = "my-day";
    render();
    focusTitle();
  }
  /** Opens the steps of one activity, from the first step. A choice between two has no steps: that one waits on My day. */
  function openSteps(id) {
    const { rows } = currentDay(),
      at = rows.findIndex(row => row.id === id);
    if (rows[at]?.kind) return openMyDay();
    // Open time before this activity is over once it begins.
    if (rows.slice(0, at).some(row => row.kind === "gap" && !row.over))
      update({ rows: rows.map((row, i) => (i < at && row.kind === "gap" ? { ...row, over: true } : row)) });
    stepping = { id, index: 0, finished: false, all: false };
    mode = "my-day";
    render();
    focusTitle();
  }

  /** Full My day page: views, activity cards and, while changing the day, the editing tools. */
  function renderMyDay() {
    if (stepping) return renderSteps();
    const day = currentDay();
    const p = panel("My day");
    p.classList.add("vs-page");
    const note = day.warning || storageNote;
    if (note) p.append(el("p", note, "vs-warning"));
    if (kit.isExample(day)) p.append(el("p", "This is an example. “Change my day” makes it yours.", "vs-note day-example"));
    const top = el("div", undefined, "day-top"),
      edit = el("div", undefined, "day-edit");
    const list = el("div", undefined, "vs-list");
    const views = pageChoices(
      "Schedule view",
      [
        ["full", "Schedule"],
        ["pair", "First, then"],
        ["focus", "One at a time"]
      ],
      day.view,
      /** Shows the day another way (schedule, first-then, or one at a time) and remembers it. */
      key => {
        if (day.view !== key) {
          day.view = key;
          persist();
        }
        drawList(list);
      }
    );
    views.classList.add("vs-views");
    const change = button(
      "Change my day",
      /** Starts or stops changing the day. */
      () => {
        editing = !editing;
        renderMyDay();
        document.querySelector(".vs-edit-toggle").focus();
        announce(editing ? "Changing my day, for every day. Add, remove or move activities." : "Finished changing my day.");
      },
      "vs-edit-toggle"
    );
    change.setAttribute("aria-pressed", String(editing));
    change.dataset.setup = "true";
    p.append(
      top,
      views,
      list,
      button("Just for today", () => openDayChanges(), "vs-open day-today"),
      change,
      button("My tools", () => openMyTools(), "vs-open vs-tools-link"),
      button("Print my day", printDay, "vs-open vs-print")
    );
    if (editing) p.append(edit);
    withPlan(top, plan => {
      plan.page(top, editing && edit);
      plan.list(list, editing);
    });
  }

  /** Draws today's activities in order, or a note that nothing is planned yet. */
  function drawList(list) {
    fillList(list);
    // The first time, the page isn't complete yet. renderMyDay adds the rest when it is.
    if (list.isConnected) withPlan(list, plan => plan.list(list, editing));
  }
  /** The cards of the view that is chosen. */
  function fillList(list) {
    const { rows, view } = currentDay();
    list.replaceChildren();
    if (!rows.length) {
      list.append(el("p", "Nothing planned yet. Choose Change my day to add activities.", "vs-empty"));
      return;
    }
    const focus = view === "focus";
    const { first, then, allDone } = kit.getFirstThenActivities(rows, { nextIncomplete: focus });
    if (view !== "full" && !editing) {
      if (allDone) {
        list.append(el("p", "All done for today. Choose Schedule to undo anything.", "vs-empty"));
        return;
      }
      // In open time, that is what is now, and the next activity can wait.
      const open = kit.openNow(rows),
        [one, two] = open ? [open, first] : [first, then];
      list.append(activityCard(one, focus ? "Now" : "First"));
      if (two) list.append(activityCard(two, focus ? "Next" : "Then"));
      return;
    }
    // A card for each activity.
    for (const row of rows) list.append(activityCard(row, ""));
  }

  /** One activity on My day: its time, picture, steps, done, and move up, move down or remove. */
  function activityCard(row, prefix) {
    const day = currentDay();
    const card = el(
      "article",
      undefined,
      "vs-card" + (row.completed ? " is-done" : "") + (prefix === "Next" || prefix === "Then" ? " is-next" : "")
    );
    card.dataset.activity = row.id;
    const titleId = "vs-title-" + row.id;
    const heading = el("h3");
    heading.id = titleId;
    if (prefix) heading.append(el("span", prefix, "vs-badge vs-badge-small"), document.createTextNode(" "));
    heading.append(document.createTextNode(row.label));
    const text = el("div", undefined, "vs-card-text");
    const about = { gap: "Nothing is planned here.", choice: "Pick one. The other one can wait." }[row.kind];
    text.append(heading, el("p", about || (row.completed ? "Done" : row.steps.length + " steps"), "vs-meta"));
    const head = el("div", undefined, "vs-card-head");
    head.append(activityPicture(row, "vs-pic-lg"), text);
    // Open time and a choice have no steps and no Done. dayPlan.list adds their own buttons.
    if (row.kind) {
      card.dataset.kind = row.kind;
      card.classList.remove("is-done");
      card.append(head);
      return card;
    }
    const actions = el("div", undefined, "vs-actions");
    /** Ties a button to the activity's name, so a screen reader says which activity it is for. */
    const describe = b => {
      b.setAttribute("aria-describedby", titleId);
      return b;
    };
    actions.append(
      describe(button("Show steps", () => openSteps(row.id), "vs-primary")),
      describe(button(row.completed ? "Undo" : "Done", () => act(row, "toggle"), "vs-done"))
    );
    const extra = [];
    if (!row.completed && row !== day.rows.at(-1) && !day.keep.includes(row.id))
      extra.push(describe(button("Later", () => act(row, "later"))));
    if (row.practice) extra.push(describe(button("Practice this", () => launchPractice(row.practice))));
    card.append(head, actions);
    // The activity for now shows everything it can do. The others keep two buttons, and the rest waits under See more.
    if (prefix || row === day.rows.find(r => !r.completed)) actions.append(...extra);
    else if (extra.length) {
      const more = el("details", undefined, "vs-card-more"),
        inside = el("div", undefined, "vs-actions"),
        label = el("summary", "See more");
      label.setAttribute("aria-label", "See more for " + row.label);
      inside.append(...extra);
      more.append(label, inside);
      card.append(more);
    }
    if (editing) {
      const tools = el("div", undefined, "vs-actions vs-edit-actions");
      const index = day.rows.indexOf(row);
      // Buttons to move the activity up or down.
      for (const [step, label] of [
        [-1, "Move up"],
        [1, "Move down"]
      ]) {
        const b = button(label, () => move(row, step));
        b.setAttribute("aria-label", label + " " + row.label);
        b.dataset.step = String(step);
        b.disabled = index + step < 0 || index + step >= day.rows.length;
        tools.append(b);
      }
      const remove = button("Remove", () => removeActivity(row));
      remove.setAttribute("aria-label", "Remove " + row.label);
      tools.append(remove);
      card.append(tools);
    }
    return card;
  }

  /** Done/Undo and Later. Completion only ever changes here or at the end of the steps. */
  function act(row, command) {
    const day = currentDay();
    // Later is for today. Tomorrow the activity is back in its usual place.
    update({ rows: kit.change(day.rows, row.id, command), ...(command === "later" ? { usual: day.usual || day.rows } : {}) });
    const updated = day.rows.find(item => item.id === row.id);
    renderMyDay();
    const card = cardFor(row.id);
    const target = (command === "toggle" && card?.querySelector(".vs-done")) || document.querySelector(".vs-list button");
    (target || document.getElementById("screen-title")).focus();
    announce(
      row.label + (command === "later" ? " moved to later today." : updated.completed ? " done." + nowWords() : " is not done yet.")
    );
  }
  /** What is now, to say after something is done: the next activity, open time before it, or nothing more. */
  function nowWords() {
    const next = nextUp(),
      open = kit.openNow(currentDay().rows);
    if (!next) return " All done for today.";
    return open ? " Now there’s open time. After that: " + next.label + "." : " Now: " + next.label + ".";
  }
  /** Moves an activity up or down the day and keeps focus on it. */
  function move(row, step) {
    const day = currentDay(),
      rows = kit.moveActivity(day.rows, row.id, step);
    // For every day: the usual day follows when today has another order.
    update({ rows, ...(day.usual ? { usual: kit.placeLike(day.usual, rows, row.id) } : {}) });
    renderMyDay();
    const card = cardFor(row.id);
    (card?.querySelector('[data-step="' + step + '"]:enabled') || card?.querySelector(".vs-edit-actions button:enabled"))?.focus();
    announce(
      kit.placeWords(
        day.rows.map(item => item.label),
        day.rows.findIndex(item => item.id === row.id)
      )
    );
  }
  /** Takes an activity off today. It stays in the library to add back. */
  function removeActivity(row) {
    include(row.id, false);
    renderMyDay();
    document.querySelector(".vs-edit-toggle").focus();
    announce(row.label + " removed from My day. You can add it again below.");
  }
  /** One step at a time with a large picture. Finishing the steps offers, but never forces, Done. */
  /** Paper copies: the day as a checklist with pictures, and one card per step. */
  function printDay() {
    const list = el("ol", undefined, "print-list");
    // Each activity, with its picture and a box to tick on paper.
    for (const row of currentDay().rows) {
      const li = el("li");
      li.append(activityPicture(row), el("span", row.label));
      // Open time has nothing to tick.
      if (row.kind !== "gap") li.append(el("span", undefined, "print-box"));
      list.append(li);
    }
    printSheet("My day", [list]);
  }
  /** The steps of an activity as large cards for printing. */
  function printSteps(row) {
    const cards = el("ol", undefined, "print-steps");
    /** Each step of the activity, as a card to print. */
    row.steps.forEach((step, i) => {
      const li = el("li");
      li.append(stepPicture(step), el("p", i + 1 + ". " + step.label));
      cards.append(li);
    });
    printSheet(row.label, [cards]);
  }

  /** Steps one at a time for an activity: the picture, the step, next and back, and done at the end. */
  function renderSteps() {
    const day = currentDay();
    const row = day.rows.find(item => item.id === stepping.id && !item.kind);
    if (!row) {
      stepping = null;
      return renderMyDay();
    }
    const at = kit.stepAt(row, stepping.index);
    stepping.index = at.index;
    // Two steps can go in either order (712): `order` says which step is shown where. Photos and words stay with their step.
    const real = stepping.order?.[at.index] ?? at.index,
      step = row.steps[real],
      slot = "step:" + row.id + ":" + real,
      words = (!stepping.full && day.cues[row.id + ":" + real]) || step.label,
      again = stepping.repeat;
    const p = panel(row.label);
    p.classList.add("vs-page", "vs-steps");
    const dots = el("div", undefined, "vs-dots");
    dots.setAttribute("aria-hidden", "true");
    row.steps.forEach((_, i) => dots.append(el("span", undefined, i < at.index ? "is-past" : i === at.index ? "is-current" : "")));
    const stage = el("div", undefined, "vs-step-card");
    // Each step has a color of its own behind its picture, so a new step looks new.
    stage.style.setProperty("--tint", "var(--tint-" + ["sky", "gold", "coral", "teal", "lilac", "green"][real % 6] + ")");
    stage.append(stepPicture(step, "vs-pic-xxl"), el("p", words, "vs-step-label"));
    // A real photo of the place on a routine's first step, when that setting is on (item 85). `plain` hides all photos (718).
    if (real === 0 && !stepping.plain && globalThis.photoPack) stage.append(photoPack.figure(row.id));
    // My own photos (item 30): a real photo of this step, kept on this device.
    if (!stepping.plain && globalThis.photoStore) {
      showOwnPhoto(slot, stage, "My photo: " + step.label);
      if (!document.body.classList.contains("setup-locked")) stage.append(photoPicker(slot, () => renderSteps()));
    }
    // Video modeling (item 70): a short how-to video for this step, with captions.
    if (!stepping.plain) {
      const spot = el("div", undefined, "step-video-spot");
      stage.append(spot);
      practiceLoader
        .loadGroup("stepVideo")
        .then(() => {
          // The step's video, and, unless setup is locked, a way to add one.
          showStepVideo(slot, spot, step.label);
          if (!document.body.classList.contains("setup-locked")) spot.append(videoPicker(slot, () => renderSteps()));
        })
        .catch(() => {
          /* The step works without a video. */
        });
    }
    const nav = el("div", undefined, "vs-actions vs-step-nav");
    const back = button("Back", () => go(-1));
    back.disabled = at.first || at.index === again?.from;
    nav.append(back);
    if (!at.last || again) nav.append(button("Next step", () => go(1), "vs-primary"));
    else if (!stepping.finished)
      nav.append(
        button(
          "I finished the steps",
          /** Marks the activity done and offers Done. */
          () => {
            stepping.finished = true;
            routineDone(stepping.id);
            renderSteps();
            document.querySelector(".vs-finish button").focus();
          },
          "vs-primary"
        )
      );
    p.append(el("p", "Step " + (at.index + 1) + " of " + at.total, "vs-progress"), dots, stage, nav);
    if (at.last && !again && stepping.finished) {
      const finish = el("div", undefined, "vs-finish");
      finish.setAttribute("role", "group");
      finish.setAttribute("aria-label", "Finish " + row.label);
      if (row.completed)
        finish.append(el("p", row.label + " is already done.", "vs-finish-question"), button("Back to My day", openMyDay, "vs-primary"));
      else
        finish.append(
          el("p", "Mark " + row.label + " done?", "vs-finish-question"),
          button("Yes, mark it done", () => markDone(row), "vs-primary"),
          button("Not yet", openMyDay)
        );
      p.append(finish);
    }
    /** Shows every step, or one at a time. */
    const all = button("See all steps", () => {
      stepping.all = !stepping.all;
      renderSteps();
      [...document.querySelectorAll(".vs-step-tools button")].find(b => b.textContent.includes("See all steps"))?.focus();
    });
    all.setAttribute("aria-pressed", String(stepping.all));
    const tools = el("div", undefined, "vs-actions vs-step-tools");
    const authored = kit.find(row.id)?.steps[real]?.label === words;
    /** Reads the step aloud, lighting each word. */
    const read = button("Read aloud", () =>
      /** A ready-made step uses its recorded voice when there is one; my own step is read by the device. */
      practiceDoors.bring("readAlong", () =>
        readWithHighlight(stage.querySelector(".vs-step-label"), words, from =>
          authored ? practiceAudio.readAuthored(words.slice(from)) : practiceAudio.readText(words.slice(from))
        )
      )
    );
    read.dataset.explicitAudio = "true";
    if (authored) read.dataset.authoredAudio = "true";
    tools.append(
      read,
      all,
      button("Print these steps", () => printSteps(row)),
      button("Stop for now", openMyDay)
    );
    const help = el("div", undefined, "step-help");
    p.append(tools, help, supportButtons());
    if (stepping.all) {
      const list = el("ol", undefined, "vs-checklist");
      list.setAttribute("aria-label", "All steps");
      /** Each step, the current one marked. */
      (stepping.order ? stepping.order.map(i => row.steps[i]) : row.steps).forEach((step, i) => {
        const item = el("li", undefined, i === at.index ? "is-current" : "");
        item.append(stepPicture(step), el("span", step.label));
        if (i === at.index) item.setAttribute("aria-current", "step");
        list.append(item);
      });
      p.append(list);
    }
    withPlan(help, plan => plan.steps({ row, at, real, stage, nav, help, page: p, now: stepping }));
  }
  /** Moves `delta` steps forward or back. When a part is done again (711), its last step leads back to its first. */
  function go(delta) {
    const part = stepping.repeat;
    stepping.index += delta;
    if (part && stepping.index > part.to) stepping.index = part.from;
    stepping.finished = false;
    renderSteps();
    (document.querySelector(".vs-step-nav .vs-primary") || document.querySelector(".vs-step-nav button:enabled"))?.focus();
    announce(document.querySelector(".vs-progress").textContent + ": " + document.querySelector(".vs-step-label").textContent);
  }
  /** Tells stickers and the album that an activity was finished. */
  function routineDone(id) {
    const item = kit.find(id, currentDay().custom || []);
    if (item) globalThis.practiceEvents?.emit("routine-done", { id, group: item.group || "mine" });
  }
  /** Marks an activity done from its steps and goes back to My day. */
  function markDone(row) {
    const day = currentDay();
    routineDone(row.id);
    if (!row.completed) update({ rows: kit.change(day.rows, row.id, "toggle") });
    stepping = null;
    renderMyDay();
    focusTitle();
    announce(row.label + " done." + nowWords());
  }

  /** A large, shareable help request. Nothing is saved or sent. */
  function showHelp() {
    const dialog = open("I need help");
    const message = el("p", "What help do I want?", "vs-help-message");
    message.setAttribute("role", "status");
    const options = el("div", undefined, "vs-help-options");
    // A button for each kind of help to ask for.
    for (const [emoji, symbol, label, sentence] of [
      ["👀", "show", "Show me how", "Please show me how."],
      ["☝️", "step", "Help with one step", "Please help me with one step."],
      ["🤝", "together", "Do it with me", "Please do it with me."],
      ["❓", "confused", "I don't understand", "I don't understand. Please explain it another way."],
      ["⏸️", "pause", "I need a break", "I need a break."],
      ["⚠️", "wrong", "Something is wrong", "Something is wrong. Please come and help."]
    ]) {
      options.append(
        pictureButton(
          label,
          emoji,
          /** Shows the sentence and reads it aloud. */
          () => {
            message.textContent = sentence;
            say(sentence);
          },
          "vs-help-choice",
          symbols.support[symbol]
        )
      );
    }
    dialog.append(
      el("p", "Choose one. Show this to someone you trust or let it read aloud.", "vs-note"),
      options,
      message,
      button("Read aloud", () => say(message.textContent))
    );
  }

  /** The two helpers in the top of a window. Someone can say something or take a break without leaving what they do. */
  function windowTools() {
    const box = el("div", undefined, "window-tools"),
      /** A button with an icon and a word, named for a screen reader. */
      tool = (word, icon, name, run) => {
        const b = button("", run, "window-tool");
        b.append(toolIcon(icon), el("span", word));
        b.setAttribute("aria-label", name);
        return b;
      };
    box.append(
      tool("Talk", "talk", "Talk board", () => openTalkBoard()),
      tool("Quiet", "quiet", "Quiet space", () => openQuietSpace())
    );
    return box;
  }
  /**
   * Mount one native dialog per visit and release its contents on close.
   * @param {string} title What the window is called.
   * @param {{tools?: boolean, poster?: string}} [options] `tools: false` for windows that aren't an activity, such as settings and
   * staff pages. `poster` is the picture for the top (src/posters.js), when the title isn't the name of a tile.
   */
  function open(title, { tools = true, poster } = {}) {
    const dialog = el("dialog", undefined, "pw-workspace");
    const heading = el("h2", title);
    heading.tabIndex = -1;
    dialog.setAttribute("aria-label", title);
    const header = el("div", undefined, "audio-tools-header");
    header.append(heading, ...(tools ? [windowTools()] : []), dialogExit(dialog, "Close " + title));
    pictureTiles.crown(header, title, poster);
    dialog.append(header);
    if (practiceSettings.flag("practiceworld.one-hand.v1", false).get()) {
      const foot = el("div", undefined, "one-hand-foot");
      foot.append(
        ...(tools ? [windowTools()] : []),
        button("Close", () => dialog.close(), "vs-primary")
      );
      dialog.classList.add("has-foot");
      dialog.append(foot);
    }
    document.body.append(dialog);
    dialog.addEventListener("close", () => dialog.remove(), { once: true });
    dialog.showModal();
    arriveFrom.play(dialog);
    heading.focus();
    return dialog;
  }

  /** Add a library activity to the end of today (once) and optionally open its steps. Used by job tracks. */
  /** Adds a person-made activity (for example a recipe) to the end of My day. Pictures must come from the My day set. */
  function addCustom(label, emoji, steps) {
    const day = currentDay(),
      ok = e => kit.pictures.some(p => p[0] === e);
    const item = kit.makeCustom(
      label,
      ok(emoji) ? emoji : "⭐",
      steps.map(s => ({ label: s.label, emoji: ok(s.emoji) ? s.emoji : "✅" })).slice(0, 12),
      day.custom
    );
    day.custom = [...day.custom, item];
    include(item.id, true);
    return item;
  }
  /** Puts an activity on today if it isn't there yet, and opens its steps when asked. */
  function addToDay(id, open = false) {
    const day = currentDay();
    if (!day.rows.some(row => row.id === id)) include(id, true);
    if (open) openSteps(id);
    return kit.find(id, day.custom);
  }
  /** Takes library activities off today, for undo. */
  function removeFromDay(ids) {
    // Each activity taken off today.
    for (const id of ids) include(id, false);
  }
  const hasToday = id => currentDay().rows.some(row => row.id === id);
  /** What the files of the group "dayPlan" need from here. */
  const desk = {
    day: currentDay,
    update,
    include,
    draw: renderMyDay,
    drawSteps: renderSteps,
    openSteps,
    cardFor,
    activityPicture,
    stepPicture,
    /** The profile whose day this is, and a way to change to another one. */
    profiles,
    pickProfile(name) {
      switchPracticeBoard(active, name);
      active = name;
    },
    /** Starts over with the day the app comes with. */
    startFresh() {
      days.set(active, kit.newDay());
      editing = false;
      persist();
    },
    stepping: () => stepping
  };
  return {
    open,
    desk,
    showStaff: () => openStaffNotes(),
    showHelp,
    nowCard,
    nowStrip,
    openMyDay,
    openSteps,
    addToDay,
    removeFromDay,
    hasToday,
    addCustom,
    render: renderMyDay,
    profile: () => active,
    now: nextUp
  };
})();

/** Shell dispatch target for mode "my-day". */
function renderMyDay() {
  dayWorkspace.render();
}
