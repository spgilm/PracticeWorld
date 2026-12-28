/**
 * Legacy DSP Academy and Communication Lab screens. State remains shell-owned.
 * This module defines renderers only; it does not initialize state or persist messages.
 */
"use strict";

/**
 * Restore one prior authored decision without carrying feedback from a discarded response.
 * Legacy graphs have unique choice labels within each node; labels remain English in state.
 */
function rewindDSP(graph, current) {
  let previous = practiceEngine.begin(graph);
  // Replays every choice but the last, to get the step before it.
  for (const entry of current.history.slice(0, -1)) {
    const choice = practiceEngine.look(graph, previous).choices.find(c => c.label === entry.label);
    previous = practiceEngine.select(graph, previous, choice.index, entry.way || 0);
  }
  return previous;
}

/** Open a legacy scenario without resetting the staff language preference. */
function openDSP(graph) {
  scenario = graph;
  state = practiceEngine.begin(graph);
  paused = false;
  mode = "dsp";
  render();
  focusTitle();
}

/** Opens the Communication Lab with one fictional person. `place` is one of the contexts in data.js. */
function openLab(place) {
  context = place;
  mode = "aac";
  tokens = [];
  typed = "";
  response = place.prompt;
  render();
  focusTitle();
}

/** Render the current decision, response, or optional reflection using the shared engine. */
function renderDSP() {
  /** Draws the scenario again. */
  const refresh = () => {
      render();
      focusTitle();
    },
    /** Ends the practice and goes Home. */
    leave = () => {
      home();
      focusTitle();
    };
  if (!practiceLanguage.ready()) {
    const p = panel(scenario.title),
      note = el("p", staffT("Loading staff language…"));
    note.setAttribute("role", "status");
    p.append(
      note,
      /** Goes on in English. */
      button(staffT("Use English"), () => {
        practiceLanguage.set("en");
        refresh();
      }),
      button(staffT("End practice"), leave)
    );
    practiceLanguage.prepare().then(
      /** Once the language loads, the scenario is drawn in it. */
      () => {
        if (p.isConnected && mode === "dsp") refresh();
      },
      /** The language didn't load: offers English or another try. */
      () => {
        if (!p.isConnected) return;
        note.textContent = staffT("The language could not load. You can continue in English or try again.");
        p.append(button(staffT("Try again"), refresh));
      }
    );
    return;
  }
  const p = panel(paused ? staffT("Practice paused") : staffT(scenario.title));
  p.lang = practiceLanguage.htmlLang();
  if (paused) {
    p.append(
      el("p", staffT("Take as much time as you need. No response is required.")),
      button(
        staffT("Resume when ready"),
        /** Goes on after a break. */
        () => {
          paused = false;
          refresh();
        },
        "primary"
      ),
      button(staffT("End practice"), leave)
    );
    return;
  }

  const label = el("label", staffT("Language"), "vs-field"),
    language = el("select");
  language.id = "dsp-language";
  label.htmlFor = language.id;
  // Each language, as a choice in the menu.
  for (const [code, name] of practiceLanguage.LANGS) {
    const option = el("option", name);
    option.value = code;
    language.append(option);
  }
  language.value = practiceLanguage.current();
  /** Changes the language and draws the scenario again. */
  language.addEventListener("change", () => {
    practiceLanguage.set(language.value);
    refresh();
  });
  label.append(language);
  p.append(label);

  const view = practiceEngine.look(scenario, state),
    last = state.history.at(-1);
  if (last) p.append(el("p", staffT(last.feedback), "reply"));
  p.append(el("p", staffT(view.text)));
  const read = button(staffT("Read aloud"), () => practiceLanguage.read([last?.feedback, view.text, ...view.choices.map(c => c.label)]));
  read.dataset.explicitAudio = "true";
  read.dataset.authoredAudio = "true";
  p.append(read, button(staffT("Stop reading"), stopSpeech));

  if (last) {
    const previous = rewindDSP(scenario, state),
      taken = practiceEngine.look(scenario, previous).choices.find(c => c.label === last.label);
    if (taken?.or?.length) {
      const way = ((last.way || 0) + 1) % practiceEngine.responses(taken).length;
      p.append(
        /** Shows the other way the person might have answered. */
        button(way ? staffT("See another response") : staffT("See the first response"), () => {
          state = practiceEngine.select(scenario, previous, taken.index, way);
          refresh();
        })
      );
    }
    p.append(
      /** Goes back one step. */
      button(staffT("Go back one step"), () => {
        state = previous;
        refresh();
      })
    );
  }

  if (view.end) {
    const list = el("ol");
    // Each choice made, and what it led to.
    for (const h of state.history) list.append(el("li", staffT(h.label) + " — " + staffT(h.feedback)));
    p.append(
      el("h3", staffT("Optional reflection")),
      list,
      /** Starts the scenario again. */
      button(staffT("Replay"), () => {
        state = practiceEngine.begin(scenario);
        refresh();
      }),
      scenarioFollowupButton(scenario.id, staffT(view.text), true),
      button(staffT("Choose another scenario"), leave)
    );
  } else {
    const choices = el("div", undefined, "grid");
    // A button for each choice here.
    for (const choice of view.choices)
      choices.append(
        /** Takes this choice. */
        button(staffT(choice.label), () => {
          state = practiceEngine.select(scenario, state, choice.index);
          refresh();
        })
      );
    p.append(choices);
  }
  p.append(
    /** Takes a break. */
    button(staffT("Pause practice"), () => {
      paused = true;
      refresh();
    })
  );
  if (!view.end) p.append(button(staffT("End practice"), leave));
}

/**
 * Render the legacy communication practice board.
 * @returns {void} Mounts transient composition controls and synchronizes command availability.
 * @sideEffects Bound actions update tokens/typed/response, request local speech, or pause;
 * no storage or network request is introduced.
 */
function renderCommunicationLab() {
  const p = panel(context.title + " · Communication Lab");
  p.append(
    el("h3", context.speaker),
    el("p", response, "reply"),
    el("p", "Choose words, type your own message, or pause. No communication is graded.")
  );
  const msg = el("p", tokens.join(" ") || "Your message is empty.", "message");
  msg.setAttribute("aria-live", "polite");
  p.append(msg);
  const board = el("div", undefined, "board");
  // A button for each word on the board.
  for (const word of words)
    board.append(
      /** Adds a word to the message, or says why it can't be added. */
      button(word, () => {
        try {
          tokens = practiceEngine.compose(tokens, word);
          msg.textContent = tokens.join(" ");
          sync();
        } catch {
          announce("Message board is full. You can send, undo or clear.");
        }
      })
    );
  p.append(board);
  const label = el("label", "Your own words (optional)");
  label.htmlFor = "typed";
  const field = el("textarea");
  field.id = "typed";
  field.rows = 2;
  field.maxLength = 300;
  field.value = typed;
  /** Keeps what is typed and updates the buttons. */
  field.addEventListener("input", () => {
    typed = field.value;
    sync();
  });
  p.append(label, field);
  const full = () => [tokens.join(" "), typed.trim()].filter(Boolean).join(" ");
  const actions = el("div", undefined, "actions");
  /** Takes the last word off. */
  const undo = button("Undo word", () => {
    tokens = tokens.slice(0, -1);
    msg.textContent = tokens.join(" ") || "Your message is empty.";
    sync();
  });
  /** Empties the message. */
  const clear = button("Clear", () => {
    tokens = [];
    typed = "";
    field.value = "";
    msg.textContent = "Your message is empty.";
    sync();
  });
  const send = button(
    "Communicate",
    /** Sends the message to the person in the scenario, and shows their reply. */
    () => {
      try {
        const next = practiceEngine.reply(full());
        response = next.text;
        tokens = [];
        typed = "";
        paused = next.paused;
        render();
        focusTitle();
        announce(response);
      } catch {
        announce("Please shorten the message.");
      }
    },
    "primary"
  );
  const speak = button("Speak message", () => globalThis.practiceAudio.readText(full()));
  /** Turns the message buttons on or off for what is in the message now. */
  function sync() {
    practiceUI.syncMessage(tokens, full(), { undo, send, speak });
  }
  actions.append(undo, clear, speak, send);
  p.append(actions);
  sync();
}
