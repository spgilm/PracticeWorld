"use strict";

/** Enter from a venue without replacing its order, inventory or navigation origin. */
function openPracticeRound(room) {
  const saved = personal.rounds?.[room];
  personal = {...personal, roundRoom: room, roundOrigin: {mode, personalRoom},
    rounds: {...personal.rounds, [room]: saved || practiceRounds.start(room, Math.floor(Math.random() * 4294967296))}};
  personalRoom = "round";
  mode = "personal";
  render();
  focusTitle();
}

/** Provide the same switch access as other venue controls. */
function roundEntrance(room) {
  const control = button("Practice " + practiceRounds.titles[room], () => openPracticeRound(room));
  control.dataset.scan = "true";
  return control;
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

  function update(next) {
    personal = {...personal, rounds: {...personal.rounds, [room]: next}};
    render();
    document.querySelector(".round-instruction").focus();
  }

  function adjust(options) {
    personal = {...personal, roundAccess: {...personal.roundAccess, [room]: {large, quiet, ...options}}};
    update(state);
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
    const hint = el("p", "", "round-clue");
    hint.setAttribute("role", "status");
    scene.append(hint);
    add("Show a clue", () => { hint.textContent = step.hint; });
    const read = add("Read instruction", () => practiceAudio.readAuthored(instruction.textContent + ". " + progress.textContent));
    read.dataset.explicitAudio = "true";
  } else {
    add("Replay this order", () => update(practiceRounds.start(room, state.seed, state.extended)));
    add("Next order", () => update(practiceRounds.start(room, Math.imul(1664525, state.seed) + 1013904223, state.extended)));
  }
  if (state.history.length) add("Undo last object", () => update(practiceRounds.transition(state, {type: "undo"})));
  if (!state.history.length || !step) {
    for (const [label, extended] of [["Two choices", false], ["Three choices and extra steps", true]]) {
      add(label, () => update(practiceRounds.start(room, state.seed, extended)), state.extended === extended);
    }
  }
  add("Larger objects", () => adjust({large: !large}), !!large);
  add("Hide scenery", () => adjust({quiet: !quiet}), !!quiet);
  add("Back to previous activity", () => {
    mode = personal.roundOrigin.mode;
    personalRoom = personal.roundOrigin.personalRoom;
    render();
    focusTitle();
  });
  scene.append(el("small", "Order " + state.seed + (state.extended ? " · Extended" : " · Standard")));
}
