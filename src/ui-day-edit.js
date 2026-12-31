/**
 * ui-day-edit.js — Change my day: whose schedule it is, activities to add, a form for my own activity, and Start fresh. What is
 * changed here is for every day. It comes with My day (group "dayPlan") and draws under the button Change my day.
 */
const dayEdit = (() => {
  "use strict";
  const kit = globalThis.dayKit,
    { desk } = dayWorkspace,
    openGroups = new Set();
  /** Puts an activity on every day and keeps its group open in the list. */
  function addActivity(id, group) {
    desk.include(id, true);
    openGroups.add(group);
    desk.draw();
    document.querySelector('.vs-group[data-group="' + group + '"] summary')?.focus();
    announce(kit.find(id, desk.day().custom).label + " added to the end of My day.");
  }
  /** Deletes a custom activity from every day, with a way to undo it. */
  function deleteCustom(item) {
    const day = desk.day(),
      { rows, usual, removed, aside, custom, cues } = day,
      without = rows => rows?.filter(row => row.id !== item.id && row.instead !== item.id && !row.options?.includes(item.id)) ?? null;
    desk.update({
      rows: without(day.rows),
      usual: without(day.usual),
      removed: without(day.removed),
      aside: day.aside.filter(a => a.row.id !== item.id),
      custom: day.custom.filter(other => other.id !== item.id),
      cues: Object.fromEntries(Object.entries(day.cues).filter(([k]) => !k.startsWith(item.id + ":")))
    });
    desk.draw();
    document.querySelector(".vs-edit-toggle").focus();
    /** Puts the activity back. */
    undoNote(item.label + " was deleted.", () => {
      desk.update({ rows, usual, removed, aside, custom, cues });
      desk.draw();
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
    const day = desk.day();
    const box = el("section", undefined, "vs-edit");
    box.dataset.setup = "true";
    box.setAttribute("aria-label", "Change my day tools");
    const profile = el("label", "Schedule for", "vs-field");
    const select = el("select");
    // Each person's schedule on this device, as a choice in the menu.
    for (const name of desk.profiles) select.append(el("option", name));
    select.value = dayWorkspace.profile();
    /** Shows another person's schedule. */
    select.onchange = () => {
      desk.pickProfile(select.value);
      desk.draw();
      document.querySelector(".vs-edit select")?.focus();
      announce(dayWorkspace.profile() + " schedule selected.");
    };
    profile.append(select);
    box.append(
      el("h3", "Change my day"),
      el("p", "What you change here is for every day. For one day, use Just for today.", "vs-note"),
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
        line.append(desk.activityPicture(item), el("span", item.label, "vs-library-label"), add);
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
          desk.startFresh();
          desk.draw();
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
      const day = desk.day();
      const chosen = [...steps.children]
        .map(item => ({ label: item.querySelector("input").value, emoji: item.querySelector("select").value }))
        .filter(step => step.label.trim());
      try {
        const item = kit.makeCustom(name.value, art.select.value, chosen, day.custom);
        day.custom = [...day.custom, item];
        desk.include(item.id, true);
        openGroups.add("mine");
        desk.draw();
        desk.cardFor(item.id)?.querySelector("button")?.focus();
        announce(item.label + " added to the end of My day.");
      } catch (error) {
        feedback.textContent = error.message;
      }
    });
    return form;
  }
  return { tools: editTools };
})();
