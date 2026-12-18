"use strict";

/** True only while one of the practice rooms owns the screen. */
function isPracticeRoundActive() {
  return mode === "personal" && personalRoom === "round";
}

/** A paused order never pauses another room or its originating venue. */
function isPracticeRoundPaused() {
  return isPracticeRoundActive() && personal.roundPauses?.[personal.roundRoom] === true;
}

function setPracticeRoundPaused(value) {
  if (!isPracticeRoundActive()) return;
  personal = {...personal, roundPauses: {...personal.roundPauses, [personal.roundRoom]: value === true}};
}

/** Enter from a venue without replacing its order, inventory or navigation origin. */
function openPracticeRound(room) {
  if (!Object.hasOwn(practiceRounds.titles, room)) return;
  const saved = personal.rounds?.[room];
  const origin = isPracticeRoundActive() ? personal.roundOrigin : {mode, personalRoom};
  personal = {...personal, roundRoom: room, roundOrigin: origin,
    rounds: {...personal.rounds, [room]: saved || practiceRounds.start(room, Math.floor(Math.random() * 4294967296))}};
  personalRoom = "round";
  mode = "personal";
  render();
  focusTitle();
}

/** Provide the same switch access as other venue controls and a stable return-focus identity. */
function roundEntrance(room, add = button) {
  const control = add("Practice " + practiceRounds.titles[room], () => openPracticeRound(room));
  control.dataset.scan = "true";
  control.dataset.roundEntrance = room;
  control.classList.add("round-entrance");
  control.setAttribute("aria-label", "Practice " + practiceRounds.titles[room]);
  const cue = el("span", practiceRounds.roomCues[room], "round-cue");
  cue.setAttribute("aria-hidden", "true");
  const status = el("span", practiceRounds.roomStatus(personal.rounds?.[room], personal.roundPauses?.[room]), "round-room-status");
  status.id = "round-status-" + room;
  control.setAttribute("aria-describedby", status.id);
  control.prepend(cue);
  control.append(status);
  return control;
}

/** Discover all six rooms, with a voluntary plan that never starts or reorders an activity. */
function renderRoundDiscovery(panel) {
  const section = el("section", undefined, "round-discovery");
  section.setAttribute("aria-label", "Practice rooms");
  section.append(el("h3", "Practice rooms"));
  const rooms = el("div", undefined, "grid round-discovery-grid");
  for (const room of Object.keys(practiceRounds.titles)) {
    rooms.append(roundEntrance(room, (label, action) => button(label, action, "primary")));
  }
  const summary = el("p", "", "round-plan-summary");
  summary.setAttribute("role", "status");
  const choices = el("div", undefined, "grid round-plan-grid");
  choices.hidden = true;
  choices.id = "round-plan-choices";
  const edit = button("Edit practice plan", () => {
    choices.hidden = !choices.hidden;
    edit.setAttribute("aria-expanded", String(!choices.hidden));
    if (choices.hidden) choices.replaceChildren();
    else drawChoices();
  });
  edit.dataset.scan = "true";
  edit.setAttribute("aria-expanded", "false");
  edit.setAttribute("aria-controls", choices.id);

  function syncPlan() {
    const plan = personal.roundPlan || [];
    summary.textContent = plan.length
      ? "My plan: " + plan.map(room => practiceRounds.titles[room]).join(" · ")
      : "No practice plan selected.";
    for (const control of choices.querySelectorAll("[data-plan-room]")) {
      control.setAttribute("aria-pressed", String(plan.includes(control.dataset.planRoom)));
    }
  }

  function drawChoices() {
    for (const room of Object.keys(practiceRounds.titles)) {
      const control = button("Plan " + practiceRounds.titles[room], () => {
        personal = {...personal, roundPlan: practiceRounds.togglePlan(personal.roundPlan || [], room)};
        syncPlan();
      });
      control.dataset.planRoom = room;
      control.dataset.scan = "true";
      choices.append(control);
    }
    const clear = button("Clear practice plan", () => {
      personal = {...personal, roundPlan: []};
      syncPlan();
    });
    clear.dataset.scan = "true";
    choices.append(clear);
    syncPlan();
  }

  syncPlan();
  section.append(rooms, summary, edit, choices);
  panel.append(section);
}

/** Leave voluntarily, even during a break; order, pause and preferences remain intact. */
function leavePracticeRound() {
  if (!isPracticeRoundActive() || !personal.roundOrigin) return;
  const {mode: originMode, personalRoom: originRoom} = personal.roundOrigin;
  const room = personal.roundRoom;
  personal = {...personal, roundOrigin: null};
  mode = originMode;
  personalRoom = originRoom;
  render();
  restoreFeatureActionFocus(screen, "[data-round-entrance]", "roundEntrance", room, focusTitle);
}

/** A direct entry to the shared session communication board, including during breaks. */
function roundHelpControl(add = button) {
  const control = add("Communication and help", () => openSharedAACForRound(personal.roundRoom));
  control.dataset.roundHelp = "true";
  control.dataset.scan = "true";
  return control;
}

/** Re-enter the current instruction rather than moving to unrelated controls. */
function focusRoundInstruction() {
  const instruction = screen.querySelector(".round-instruction");
  if (instruction) instruction.focus();
  else focusTitle();
}

/** Present one step at a time. The participant can change visual supports independently in each room. */
function renderPracticeRound(scene, add) {
  const room = personal.roundRoom;
  const state = personal.rounds[room];
  const step = state.tasks[state.index];
  const {large, quiet, hidePictures} = personal.roundAccess?.[room] || {};
  const instruction = el("h3", step ? step.prompt : "Order complete", "round-instruction");
  instruction.tabIndex = -1;
  const status = el("p", state.notice, "round-feedback");
  status.setAttribute("role", "status");
  instruction.setAttribute("aria-describedby", "round-feedback");
  status.id = "round-feedback";
  scene.classList.add("practice-round");
  const instructionCard = el("div", undefined, "round-instruction-card");
  instructionCard.append(instruction, status);
  scene.append(instructionCard);
  if (!quiet) scene.append(roundArtwork(room));

  function update(next, setting, clearClue = false) {
    const changedStep = next.index !== state.index || next.seed !== state.seed || next.extended !== state.extended;
    personal = {...personal, rounds: {...personal.rounds, [room]: next}};
    if (clearClue || changedStep) {
      personal = {...personal, roundClues: {...personal.roundClues, [room]: false}};
    }
    render();
    if (setting) restoreFeatureActionFocus(screen, "[data-round-setting]", "roundSetting", setting, focusRoundInstruction);
    else focusRoundInstruction();
  }

  function adjust(key, value) {
    personal = {...personal, roundAccess: {...personal.roundAccess, [room]: {...personal.roundAccess?.[room], [key]: value}}};
    update(state, key);
  }

  function setting(label, key, action, pressed) {
    const control = add(label, action, pressed);
    control.dataset.roundSetting = key;
  }

  if (state.history.length) {
    const record = el("details");
    record.append(el("summary", "Review my actions"));
    const list = el("ol");
    for (const {index} of state.history) {
      const completed = state.tasks[index];
      list.append(el("li", completed.objects[completed.target]));
    }
    record.append(list);
    scene.append(record);
  }

  if (step) {
    const progress = el("p", "Step " + (state.index + 1) + " of " + state.tasks.length);
    if (step.quantity > 1) progress.textContent += " · " + state.count + " of " + step.quantity + " collected";
    progress.classList.add("round-progress");
    instructionCard.insertBefore(progress, status);
    for (const id of step.options) {
      const control = add(step.objects[id], () => update(practiceRounds.transition(state, {type: "choose", id})));
      control.classList.add("round-object");
      control.querySelector(".action-symbol")?.remove();
      const picture = practiceRounds.objectCue(step.objects[id]);
      if (!hidePictures && picture) {
        const cue = el("span", picture, "round-cue");
        cue.setAttribute("aria-hidden", "true");
        control.setAttribute("aria-label", step.objects[id]);
        control.prepend(cue);
      }
      if (large) control.classList.add("round-large");
    }
    const hint = el("p", personal.roundClues?.[room] ? step.hint : "", "round-clue");
    hint.setAttribute("role", "status");
    scene.append(hint);
    const clue = add(personal.roundClues?.[room] ? "Hide clue" : "Show a clue", () => {
      const visible = !personal.roundClues?.[room];
      personal = {...personal, roundClues: {...personal.roundClues, [room]: visible}};
      hint.textContent = visible ? step.hint : "";
      clue.textContent = visible ? "Hide clue" : "Show a clue";
      clue.setAttribute("aria-pressed", String(visible));
    }, !!personal.roundClues?.[room]);
    const read = add("Read instruction", () => practiceAudio.readAuthored(instruction.textContent + ". " + progress.textContent));
    read.dataset.explicitAudio = "true";
  } else {
    add("Replay this order", () => update(practiceRounds.transition(state, {type: "restart"}), null, true));
    add("Next order", () => update(practiceRounds.transition(state, {type: "skip"}), null, true));
  }
  if (step) {
    const confirmation = el("section");
    confirmation.setAttribute("aria-label", "Order change confirmation");
    confirmation.dataset.priorityScan = "true";
    confirmation.hidden = true;
    scene.append(confirmation);

    function requestOrderChange(type, opener) {
      screen.querySelector(".scan-target")?.classList.remove("scan-target");
      confirmation.replaceChildren();
      confirmation.hidden = false;
      const message = type === "restart"
        ? "Restart this same order? Your current order progress will be cleared."
        : "Skip this order? A new order will start without marking this one complete.";
      confirmation.append(el("p", message));
      const keep = button("Keep current order", () => {
        confirmation.replaceChildren();
        confirmation.hidden = true;
        opener.focus();
      });
      const confirm = button(type === "restart" ? "Confirm restart" : "Confirm skip",
        () => update(practiceRounds.transition(state, {type}), null, true));
      for (const control of [keep, confirm]) control.dataset.scan = "true";
      confirmation.append(keep, confirm);
      keep.focus();
    }
    const restart = add("Restart this order", () => requestOrderChange("restart", restart));
    const skip = add("Skip this order", () => requestOrderChange("skip", skip));
  }
  if (state.history.length) add("Undo last object", () => update(practiceRounds.transition(state, {type: "undo"})));
  if (!state.history.length || !step) {
    for (const [label, extended] of [["Two choices", false], ["Three choices and extra steps", true]]) {
      const key = extended ? "extended" : "standard";
      setting(label, key, () => update(practiceRounds.start(room, state.seed, extended), key, true), state.extended === extended);
    }
  }
  setting("Larger objects", "large", () => adjust("large", !large), !!large);
  setting("Hide scenery", "quiet", () => adjust("quiet", !quiet), !!quiet);
  setting("Hide object pictures", "hidePictures", () => adjust("hidePictures", !hidePictures), !!hidePictures);
  add("Back to previous activity", leavePracticeRound);
  roundHelpControl(add);
  scene.append(el("small", "Order " + state.seed + (state.extended ? " · Extended" : " · Standard")));
}
