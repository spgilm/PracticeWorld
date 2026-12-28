/** My day: AccessFlow's visual schedule — Now/Next, First/Then and one-step-at-a-time picture steps.
 * Owns the per-profile day, its browser storage and all schedule rendering. The shared `open` dialog
 * helper and Staff practice are also used by lessons, shared AAC and Quiet space. */
const dayWorkspace = (() => {
  "use strict";
  const kit = globalThis.dayKit;
  const symbols = globalThis.symbolKit;
  const profiles = ["Sun", "Moon", "Star"];
  const days = new Map();
  const openGroups = new Set();
  let active = profiles[0],
    editing = false,
    stepping = null,
    storageNote = "";
  const NO_STORAGE = "Browser storage is unavailable here. Changes last until you close this page.";
  const storageKey = () => "practiceworld.myday.v2." + active;
  const starter = () => ({ rows: kit.initial(), removed: [], view: "full", custom: [] });

  /** Load the active profile once per page visit; unreadable data falls back to the starter day. */
  function currentDay() {
    if (!days.has(active)) {
      let day = starter();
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
  /** Save after every change. Only ids, done marks, the view and person-made activities are stored. */
  function persist() {
    try {
      localStorage.setItem(storageKey(), kit.savePlan(currentDay(), new Date()));
      storageNote = "";
    } catch {
      storageNote = NO_STORAGE;
    }
  }
  /** Changes today's activities and saves them. */
  function update(rows) {
    currentDay().rows = rows;
    persist();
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
      const main = button("Show steps for " + first.label, () => openSteps(first.id), "vs-now-main");
      const text = el("span", undefined, "vs-now-text");
      text.append(el("strong", first.label), el("span", "Show steps", "vs-hint"));
      main.replaceChildren(activityPicture(first, "vs-pic-xl"), text);
      main.setAttribute("aria-label", first.label + ": Show steps");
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
      card = el("section", undefined, "now-strip"),
      words = el("span", undefined, "now-strip-text");
    card.setAttribute("aria-label", "Now and next");
    if (!first) {
      const plan = button(allDone ? "All done for today" : "Plan my day", openMyDay, "now-strip-main");
      card.append(plan);
      return card;
    }
    const main = button(first.label, () => openSteps(first.id), "now-strip-main");
    // Until someone makes the day their own, it says so. Nobody should wonder why the app tells them to get dressed.
    const example = kit.isExample(currentDay());
    words.append(el("span", "Now", "vs-badge vs-badge-small"), el("strong", first.label));
    if (then) words.append(el("span", (example ? "Example. " : "") + "Next: " + then.label, "now-strip-next"));
    main.replaceChildren(activityPicture(first, "now-strip-pic"), words);
    main.setAttribute(
      "aria-label",
      (example ? "Example day. " : "") + "Now: " + first.label + ". Show steps." + (then ? " Next: " + then.label + "." : "")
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
  /** Opens the steps of one activity, from the first step. */
  function openSteps(id) {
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
    const edit = button(
      "Change my day",
      /** Starts or stops changing the day. */
      () => {
        editing = !editing;
        renderMyDay();
        document.querySelector(".vs-edit-toggle").focus();
        announce(editing ? "Changing my day. Add, remove or move activities." : "Finished changing my day.");
      },
      "vs-edit-toggle"
    );
    edit.setAttribute("aria-pressed", String(editing));
    edit.dataset.setup = "true";
    p.append(
      views,
      list,
      edit,
      button("My tools", () => openMyTools(), "vs-open vs-tools-link"),
      button("Print my day", printDay, "vs-open vs-print")
    );
    if (editing) p.append(editTools());
  }

  /** Draws today's activities in order, or a note that nothing is planned yet. */
  function drawList(list) {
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
      list.append(activityCard(first, focus ? "Now" : "First"));
      if (then) list.append(activityCard(then, focus ? "Next" : "Then"));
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
    text.append(heading, el("p", row.completed ? "Done" : row.steps.length + " steps", "vs-meta"));
    const head = el("div", undefined, "vs-card-head");
    head.append(activityPicture(row, "vs-pic-lg"), text);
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
    if (!row.completed && row !== day.rows.at(-1)) extra.push(describe(button("Later", () => act(row, "later"))));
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
    update(kit.change(day.rows, row.id, command));
    const updated = day.rows.find(item => item.id === row.id);
    renderMyDay();
    const card = cardFor(row.id);
    const target = (command === "toggle" && card?.querySelector(".vs-done")) || document.querySelector(".vs-list button");
    (target || document.getElementById("screen-title")).focus();
    const next = nextUp();
    announce(
      row.label +
        (command === "later"
          ? " moved to later."
          : updated.completed
            ? " done." + (next ? " Now: " + next.label + "." : " All done for today.")
            : " is not done yet.")
    );
  }
  /** Moves an activity up or down the day and keeps focus on it. */
  function move(row, step) {
    const day = currentDay();
    update(kit.moveActivity(day.rows, row.id, step));
    renderMyDay();
    const card = cardFor(row.id);
    (card?.querySelector('[data-step="' + step + '"]:enabled') || card?.querySelector(".vs-edit-actions button:enabled"))?.focus();
    announce(row.label + " is now " + (day.rows.findIndex(item => item.id === row.id) + 1) + " of " + day.rows.length + ".");
  }
  /** Takes an activity off today. It stays in the library to add back. */
  function removeActivity(row) {
    const day = currentDay();
    Object.assign(day, kit.includeActivity(day.rows, day.removed, row.id, false, day.custom));
    persist();
    renderMyDay();
    document.querySelector(".vs-edit-toggle").focus();
    announce(row.label + " removed from My day. You can add it again below.");
  }
  /** Puts a library activity back on today and keeps its group open in the list. */
  function addActivity(id, group) {
    const day = currentDay();
    Object.assign(day, kit.includeActivity(day.rows, day.removed, id, true, day.custom));
    persist();
    openGroups.add(group);
    renderMyDay();
    document.querySelector('.vs-group[data-group="' + group + '"] summary')?.focus();
    announce(kit.find(id, day.custom).label + " added to the end of My day.");
  }
  /** Deletes a custom activity from today, with a way to undo it. */
  function deleteCustom(item) {
    const day = currentDay(),
      old = { rows: day.rows, removed: day.removed, custom: day.custom };
    day.rows = day.rows.filter(row => row.id !== item.id);
    day.removed = day.removed.filter(row => row.id !== item.id);
    day.custom = day.custom.filter(other => other.id !== item.id);
    persist();
    renderMyDay();
    document.querySelector(".vs-edit-toggle").focus();
    /** Puts the activity back. */
    undoNote(item.label + " was deleted.", () => {
      Object.assign(currentDay(), old);
      persist();
      renderMyDay();
    });
  }

  /** A picture menu for a custom activity or step. */
  function pictureSelect(text) {
    const label = el("label", text, "vs-field");
    const select = el("select");
    // Each picture, as a choice in the menu.
    for (const [emoji, name] of kit.pictures) {
      const option = el("option", emoji + " " + name);
      option.value = emoji;
      select.append(option);
    }
    label.append(select);
    return { label, select };
  }

  /** Editing tools: schedule profile, activity library by group, make my own and start fresh. */
  function editTools() {
    const day = currentDay();
    const box = el("section", undefined, "vs-edit");
    box.dataset.setup = "true";
    box.setAttribute("aria-label", "Change my day tools");
    const profile = el("label", "Schedule for", "vs-field");
    const select = el("select");
    // Each person's schedule on this device, as a choice in the menu.
    for (const name of profiles) select.append(el("option", name));
    select.value = active;
    /** Shows another person's schedule. */
    select.onchange = () => {
      switchPracticeBoard(active, select.value);
      active = select.value;
      renderMyDay();
      document.querySelector(".vs-edit select")?.focus();
      announce(active + " schedule selected.");
    };
    profile.append(select);
    box.append(
      el("h3", "Change my day"),
      profile,
      el(
        "p",
        "Each schedule has its own activities and communication board. It is saved in this browser, and anyone using this browser can open it.",
        "vs-note"
      ),
      el("h3", "Add an activity")
    );
    // A part for each group of activities, my own last.
    for (const [group, title] of [...kit.groups, ["mine", "My own activities"]]) {
      const items = group === "mine" ? day.custom : kit.library.filter(item => item.group === group);
      if (!items.length) continue;
      const details = el("details", undefined, "vs-group");
      details.dataset.group = group;
      details.open = openGroups.has(group);
      details.addEventListener("toggle", () => (details.open ? openGroups.add(group) : openGroups.delete(group)));
      details.append(el("summary", title + " · " + items.length));
      const grid = el("div", undefined, "vs-library");
      // Each activity in the group, with Add, or Added if it is already on the day.
      for (const item of items) {
        const line = el("div", undefined, "vs-library-item");
        const added = day.rows.some(row => row.id === item.id);
        const add = button(added ? "Added" : "Add", () => addActivity(item.id, group));
        add.setAttribute("aria-label", (added ? "Added " : "Add ") + item.label);
        add.disabled = added;
        line.append(activityPicture(item), el("span", item.label, "vs-library-label"), add);
        if (group === "mine") {
          const remove = button("Delete", () => deleteCustom(item));
          remove.setAttribute("aria-label", "Delete " + item.label);
          line.append(remove);
        }
        grid.append(line);
      }
      details.append(grid);
      box.append(details);
    }
    box.append(makeForm());
    /** Asks first before starting fresh. */
    const reset = button("Start fresh", () => {
      reset.hidden = true;
      confirm.hidden = false;
      confirm.querySelector("button").focus();
    });
    const confirm = el("div", undefined, "vs-confirm");
    confirm.hidden = true;
    confirm.setAttribute("role", "group");
    confirm.setAttribute("aria-label", "Start fresh");
    confirm.append(
      el("p", "This deletes your own activities and goes back to the starter day.", "vs-note"),
      button(
        "Yes, start fresh",
        /** Goes back to the starter day. */
        () => {
          days.set(active, starter());
          persist();
          editing = false;
          renderMyDay();
          focusTitle();
          announce("Starter day restored.");
        },
        "vs-primary"
      ),
      /** Keeps the day as it is. */
      button("Cancel", () => {
        confirm.hidden = true;
        reset.hidden = false;
        reset.focus();
      })
    );
    box.append(reset, confirm);
    return box;
  }

  /** Make my own: a short name, a picture and up to eight picture steps. */
  function makeForm() {
    const form = el("form", undefined, "vs-make");
    form.setAttribute("aria-label", "Make my own activity");
    const name = el("input");
    name.maxLength = 40;
    name.autocomplete = "off";
    const nameLabel = el("label", "Activity name", "vs-field");
    nameLabel.append(name);
    const art = pictureSelect("Activity picture");
    const steps = el("ol", undefined, "vs-make-steps");
    const more = button("Add another step", () => addStep()?.focus());
    /** Adds a box for one more step. Returns null when there are already eight. */
    function addStep() {
      if (steps.children.length >= 8) return null;
      const n = steps.children.length + 1;
      const item = el("li");
      const input = el("input");
      input.maxLength = 40;
      input.autocomplete = "off";
      const label = el("label", "Step " + n, "vs-field");
      label.append(input);
      item.append(label, pictureSelect("Step " + n + " picture").label);
      steps.append(item);
      more.disabled = steps.children.length >= 8;
      return input;
    }
    // Three empty steps to begin with.
    for (let i = 0; i < 3; i++) addStep();
    const save = el("button", "Save my activity", "vs-primary");
    save.type = "submit";
    const feedback = el("p", undefined, "vs-note");
    feedback.setAttribute("role", "status");
    form.append(el("h3", "Make my own activity"), nameLabel, art.label, steps, more, save, feedback);
    /** Makes my own activity from the name, picture and steps filled in, and adds it to the end of the day. */
    form.addEventListener("submit", event => {
      event.preventDefault();
      const day = currentDay();
      const chosen = [...steps.children]
        .map(item => ({ label: item.querySelector("input").value, emoji: item.querySelector("select").value }))
        .filter(step => step.label.trim());
      try {
        const item = kit.makeCustom(name.value, art.select.value, chosen, day.custom);
        day.custom = [...day.custom, item];
        Object.assign(day, kit.includeActivity(day.rows, day.removed, item.id, true, day.custom));
        persist();
        openGroups.add("mine");
        renderMyDay();
        cardFor(item.id)?.querySelector("button")?.focus();
        announce(item.label + " added to the end of My day.");
      } catch (error) {
        feedback.textContent = error.message;
      }
    });
    return form;
  }

  /** One step at a time with a large picture. Finishing the steps offers, but never forces, Done. */
  /** Paper copies: the day as a checklist with pictures, and one card per step. */
  function printDay() {
    const list = el("ol", undefined, "print-list");
    // Each activity, with its picture and a box to tick on paper.
    for (const row of currentDay().rows) {
      const li = el("li");
      li.append(activityPicture(row), el("span", row.label), el("span", undefined, "print-box"));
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
    const row = day.rows.find(item => item.id === stepping.id);
    if (!row) {
      stepping = null;
      return renderMyDay();
    }
    const at = kit.stepAt(row, stepping.index);
    stepping.index = at.index;
    const p = panel(row.label);
    p.classList.add("vs-page", "vs-steps");
    const dots = el("div", undefined, "vs-dots");
    dots.setAttribute("aria-hidden", "true");
    row.steps.forEach((_, i) => dots.append(el("span", undefined, i < at.index ? "is-past" : i === at.index ? "is-current" : "")));
    const stage = el("div", undefined, "vs-step-card");
    stage.append(stepPicture(at.step, "vs-pic-xxl"), el("p", at.step.label, "vs-step-label"));
    // A real photo of the place on a routine's first step, when that setting is on (item 85).
    if (at.index === 0 && globalThis.photoPack) stage.append(photoPack.figure(row.id));
    // My own photos (item 30): a real photo of this step, kept on this device.
    if (globalThis.photoStore) {
      const slot = "step:" + row.id + ":" + at.index;
      showOwnPhoto(slot, stage, "My photo: " + at.step.label);
      if (!document.body.classList.contains("setup-locked")) stage.append(photoPicker(slot, () => renderSteps()));
    }
    // Video modeling (item 70): a short how-to video for this step, with captions.
    {
      const slot = "step:" + row.id + ":" + at.index;
      const spot = el("div", undefined, "step-video-spot");
      stage.append(spot);
      practiceLoader
        .loadGroup("stepVideo")
        .then(() => {
          // The step's video, and, unless setup is locked, a way to add one.
          showStepVideo(slot, spot, at.step.label);
          if (!document.body.classList.contains("setup-locked")) spot.append(videoPicker(slot, () => renderSteps()));
        })
        .catch(() => {
          /* The step works without a video. */
        });
    }
    const nav = el("div", undefined, "vs-actions vs-step-nav");
    const back = button("Back", () => go(-1));
    back.disabled = at.first;
    nav.append(back);
    if (!at.last) nav.append(button("Next step", () => go(1), "vs-primary"));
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
    if (at.last && stepping.finished) {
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
    const authored = kit.find(row.id)?.steps[at.index]?.label === at.step.label;
    /** Reads the step aloud, lighting each word. */
    const read = button("Read aloud", () =>
      /** A ready-made step uses its recorded voice when there is one; my own step is read by the device. */
      readWithHighlight(stage.querySelector(".vs-step-label"), at.step.label, () =>
        authored ? practiceAudio.readAuthored(at.step.label) : practiceAudio.readText(at.step.label)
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
    p.append(tools, supportButtons());
    if (stepping.all) {
      const list = el("ol", undefined, "vs-checklist");
      list.setAttribute("aria-label", "All steps");
      /** Each step, the current one marked. */
      row.steps.forEach((step, i) => {
        const item = el("li", undefined, i === at.index ? "is-current" : "");
        item.append(stepPicture(step), el("span", step.label));
        if (i === at.index) item.setAttribute("aria-current", "step");
        list.append(item);
      });
      p.append(list);
    }
  }
  /** Moves `delta` steps forward or back. */
  function go(delta) {
    stepping.index += delta;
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
    if (!row.completed) update(kit.change(day.rows, row.id, "toggle"));
    stepping = null;
    renderMyDay();
    focusTitle();
    const next = nextUp();
    announce(row.label + " done." + (next ? " Now: " + next.label + "." : " All done for today."));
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
   * @param {{tools?: boolean}} [options] `tools: false` for windows that aren't an activity, such as settings and staff pages.
   */
  function open(title, { tools = true } = {}) {
    const dialog = el("dialog", undefined, "pw-workspace");
    const heading = el("h2", title);
    heading.tabIndex = -1;
    dialog.setAttribute("aria-label", title);
    const header = el("div", undefined, "audio-tools-header");
    header.append(heading, ...(tools ? [windowTools()] : []), dialogExit(dialog, "Close " + title));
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

  let attemptCount = 0,
    lastResult = null;
  /** Fictional documentation and training practice. Schedules are changed on the My day page. */
  function showStaff() {
    const dialog = open("Staff practice", { tools: false });
    dialog.append(
      el(
        "p",
        "Fictional examples only. Anyone using this tab can open this practice area. Quiz results clear on reload. Notes clear when you close it. To change a person's schedule, open My day and choose Change my day."
      )
    );
    const module = kit.sampleModule;
    const result = el("p");
    result.setAttribute("role", "status");
    const quiz = el("form");
    quiz.append(el("h3", module.title), el("p", module.instructions));
    /** One quiz question as a set of answer choices. */
    module.questions.forEach((q, i) => {
      const field = el("fieldset");
      field.append(el("legend", q.prompt));
      /** A round button for each answer. */
      q.options.forEach((option, j) => {
        const label = el("label"),
          input = el("input");
        input.type = "radio";
        input.name = "q" + i;
        input.value = String(j);
        input.required = true;
        label.append(input, document.createTextNode(option));
        field.append(label);
      });
      quiz.append(field);
    });
    const submit = el("button", "Check answers", "primary");
    submit.type = "submit";
    quiz.append(submit, result);
    /** Shows the last attempt's score. Passing is practice only, with no certification. */
    function report() {
      const last = lastResult;
      if (last)
        result.textContent =
          "Attempt " +
          attemptCount +
          " · " +
          last.correct +
          " of " +
          last.total +
          " correct. " +
          (last.passed ? "Practice passed. No certification." : "Review the lesson and try again.");
    }
    report();
    /** Grades the answers and shows the result. */
    quiz.onsubmit = event => {
      event.preventDefault();
      const values = new FormData(quiz);
      lastResult = kit.grade(module.questions.map((_, i) => Number(values.get("q" + i))));
      attemptCount++;
      report();
    };
    const notes = el("section"),
      history = el("ol");
    history.setAttribute("aria-live", "polite");
    history.setAttribute("aria-label", "Practice notes");
    notes.append(el("h3", "Practice documentation"), el("p", "Choose the source and the fictional event you want to record."));
    const source = el("select"),
      events = el("fieldset", undefined, "practice-events");
    /** A form field with its name. */
    function field(name, control) {
      const label = el("label", name, "note-field");
      label.append(control);
      return label;
    }
    // Each information source, as a choice in the menu.
    for (const name of kit.sources) source.append(el("option", name));
    /** Fills the practice event choices with the examples for the chosen source. */
    function loadExamples() {
      events.replaceChildren(el("legend", "Practice event"));
      /** A round button for each example from this source, the first one chosen. */
      kit.examples[source.selectedIndex].forEach((name, index) => {
        const row = el("label"),
          radio = el("input");
        radio.type = "radio";
        radio.name = "practice-event";
        radio.value = String(index);
        radio.checked = index === 0;
        row.append(radio, el("span", name));
        events.append(row);
      });
    }
    source.onchange = loadExamples;
    loadExamples();
    notes.append(
      field("Information source", source),
      events,
      /** Records a practice note from the choices, newest first. */
      button("Record practice note", () => {
        const note = kit.record(source.selectedIndex, Number(events.querySelector(":checked").value), new Date());
        history.prepend(el("li", note.source + " · " + note.text + " Recorded " + new Date(note.recordedAt).toLocaleTimeString()));
      }),
      history,
      button("Clear practice notes", () => history.replaceChildren())
    );
    const pages = { notes, quiz };
    const bar = pageChoices(
      "Staff tools",
      [
        ["notes", "Documentation"],
        ["quiz", "Training"]
      ],
      "notes",
      /** Shows Documentation or Training. */
      key => {
        // Only the page chosen shows.
        for (const [id, node] of Object.entries(pages)) node.hidden = id !== key;
      }
    );
    dialog.append(bar, notes, quiz);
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
    Object.assign(day, kit.includeActivity(day.rows, day.removed, item.id, true, day.custom));
    persist();
    return item;
  }
  /** Puts an activity on today if it isn't there yet, and opens its steps when asked. */
  function addToDay(id, open = false) {
    const day = currentDay();
    if (!day.rows.some(row => row.id === id)) {
      Object.assign(day, kit.includeActivity(day.rows, day.removed, id, true, day.custom));
      persist();
    }
    if (open) openSteps(id);
    return kit.find(id, day.custom);
  }
  /** Takes library activities off today, for undo. */
  function removeFromDay(ids) {
    const day = currentDay();
    // Each activity taken off today.
    for (const id of ids) Object.assign(day, kit.includeActivity(day.rows, day.removed, id, false, day.custom));
    persist();
  }
  const hasToday = id => currentDay().rows.some(row => row.id === id);
  return {
    open,
    showStaff,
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
