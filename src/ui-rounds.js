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
  return control;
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
  const {large, quiet} = personal.roundAccess?.[room] || {};
  const instruction = el("h3", step ? step.prompt : "Order complete", "round-instruction");
  instruction.tabIndex = -1;
  const status = el("p", state.notice, "round-feedback");
  status.setAttribute("role", "status");
  instruction.setAttribute("aria-describedby", "round-feedback");
  status.id = "round-feedback";
  scene.classList.add("practice-round");
  if (!quiet) scene.append(roundArtwork(room));
  scene.append(instruction, status);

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
    personal = {...personal, roundAccess: {...personal.roundAccess, [room]: {large, quiet, [key]: value}}};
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
    scene.append(progress);
    for (const id of step.options) {
      const control = add(step.objects[id], () => update(practiceRounds.transition(state, {type: "choose", id})));
      control.classList.add("round-object");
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
    confirmation.hidden = true;
    scene.append(confirmation);

    function requestOrderChange(type, opener) {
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
  add("Back to previous activity", leavePracticeRound);
  roundHelpControl(add);
  scene.append(el("small", "Order " + state.seed + (state.extended ? " · Extended" : " · Standard")));
}
