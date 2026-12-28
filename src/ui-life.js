/**
 * ui-life.js — Render authored life dialogue with separate player and character roles, contextual options, optional speech and communication methods.
 * See docs/ARCHITECTURE.md and docs/MODULE_REFERENCE.md for ownership.
 */
"use strict";
// Life simulation conversations and choice/text/AAC input.
// Definitions only: app.js owns session state and startup.

/** Opens a practice conversation: who you are ("staff" or "learner") and where it happens. */
function openLifePractice(role, place) {
  life = lifeSim.start(role, place, Math.floor(Math.random() * 4294967296));
  lifeMethod = "choice";
  lifeCategory = "all";
  tokens = [];
  typed = "";
  customWords = [];
  mode = "life";
  render();
  focusTitle();
}

/** Draws the life practice: who I am talking to, what they said, my choices or my own words, and the tools. */
function renderLife() {
  const e = contextPlay.current(life),
    p = panel(life.role === "staff" ? "Staff simulator" : "Life practice");
  p.append(el("p", "You: " + lifeSim.playerRole(e) + " · " + e.name + ": " + e.relation, "player-role"), el("p", e.setting, "muted"));
  if (life.contextId) p.append(guidance("Your room position and activity are retained during this conversation."));
  if (exploration)
    p.append(
      /** Back to exploring the town, remembering this situation if anything was said. */
      button("Return to exploration", () => {
        stopSpeech();
        if (life.turn > 0) exploration = exploreKit.remember(exploration, life);
        life = null;
        tokens = [];
        typed = "";
        mode = "explore";
        render();
        focusTitle();
      })
    );
  const scene = el("div", undefined, "life-scene avatar-conversation");
  const replay = () => practiceAudio.readAuthored(life.reply, { character: e.name, tone: characterKit.tone(life) });
  const art = characterStage(e.name, life.pose, exploration?.location || e.place || life.place, replay);
  const dialog = el("div", undefined, "life-dialog");
  dialog.dataset.speechTone = characterKit.tone(life);
  dialog.append(el("h3", e.name + " · " + e.relation), el("p", life.reply, "reply"));
  const hear = button("Hear character", replay, "character-audio");
  visualKit.decorate(hear, visualKit.icon("listen"));
  hear.dataset.explicitAudio = "true";
  dialog.append(hear);
  const recordedLine = life.reply;
  if (dialogueBank.lookup(recordedLine, { authored: true, character: e.name })) {
    const b = button(
      "Play recorded dialogue",
      () => practiceAudio.readRecording(recordedLine, { character: e.name, tone: characterKit.tone(life) }),
      "recorded-dialogue-control"
    );
    b.dataset.explicitAudio = "true";
    dialog.append(b);
  }
  if (life.lastChoice) dialog.prepend(el("p", "You said: " + life.lastChoice, "player-turn"));
  scene.append(art, dialog);
  p.append(scene);
  if (life.paused) {
    p.append(
      el("p", "Take as much time as you need."),
      button(
        "Resume when ready",
        /** Goes on with the situation after a break. */
        () => {
          life = lifeSim.resume(life);
          render();
          focusTitle();
        },
        "primary"
      ),
      /** Ends the practice and goes Home. */
      button("End practice", () => {
        home();
        focusTitle();
      })
    );
    return;
  }
  /** Sends my answer (a choice or my own words) and shows the reply. */
  function send(value, method, preserveDraft = false) {
    try {
      stopSpeech();
      life = contextPlay.send(life, value, method);
      if (!preserveDraft) {
        tokens = [];
        typed = "";
      }
      render();
      focusTitle();
      announce(life.reply);
    } catch (err) {
      announce(err.message);
    }
  }
  const modes = el("div", undefined, "actions communication-modes");
  // A button for each way to answer: choose, write, or build with AAC.
  for (const [id, label] of [
    ["choice", "Choose a reply"],
    ["text", "Write a reply"],
    ["aac", "Build a sentence with AAC"]
  ]) {
    /** Answers this way from now on. */
    const b = button(label, () => {
      lifeMethod = id;
      render();
      focusTitle();
    });
    visualKit.decorate(b, visualKit.icon(id));
    b.setAttribute("aria-pressed", String(lifeMethod === id));
    modes.append(b);
  }
  const repairs = characterRepairControls(
    value => send(value, "text", true),
    () => practiceAudio.readAuthored(life.reply, { character: e.name, tone: "clear" })
  );
  if (lifeMethod === "choice") {
    p.append(el("h3", "What would you like to say?"));
    const choices = el("div", undefined, "visual-choices");
    /** One choice, with a button to hear it before choosing. */
    contextPlay.options(life).forEach((opt, i) => {
      const row = el("div", undefined, "spoken-choice"),
        hear = button("Hear choice " + (i + 1), () => globalThis.practiceAudio.readAuthored(opt), "choice-audio");
      hear.setAttribute("aria-label", "Hear choice " + (i + 1));
      hear.textContent = "🔊";
      hear.dataset.explicitAudio = "true";
      row.append(
        hear,
        button(opt, () => send(opt, "choice"), "choice-response")
      );
      choices.append(row);
    });
    p.append(choices);
  }
  p.append(modes, repairs);
  if (lifeMethod === "text") {
    const label = el("label", "Your reply");
    label.htmlFor = "life-text";
    const field = el("textarea");
    field.id = "life-text";
    field.maxLength = 600;
    field.value = typed;
    const submit = button("Send written reply", () => send(typed, "text"), "primary");
    submit.disabled = !typed.trim();
    /** Keeps what is typed; Send works once something is there. */
    field.addEventListener("input", () => {
      typed = field.value;
      submit.disabled = !typed.trim();
    });
    p.append(label, field, submit);
  }
  if (lifeMethod === "aac") {
    const categories = el("div", undefined, "actions");
    // A button for each group of words.
    for (const [id, label] of [
      ["all", "All words"],
      ...activityKit.groups.map(g => [g.id, g.label]),
      ...(life.contextId ? [["context", "Situation words"]] : []),
      ["conversation-repair", "Conversation repair phrases"],
      ["custom", "My words"]
    ]) {
      /** Shows the words of this group. */
      const b = button(label, () => {
        lifeCategory = id;
        render();
        focusTitle();
      });
      b.setAttribute("aria-pressed", String(lifeCategory === id));
      categories.append(b);
    }
    p.append(categories);
    const msg = el("p", tokens.join(" ") || "Your message is empty.", "message");
    msg.setAttribute("aria-live", "polite");
    p.append(msg);
    const board = el("div", undefined, "board symbol-board");
    const submit = button("Communicate AAC sentence", () => send(tokens.join(" "), "aac"), "primary");
    /** Takes the last word off. */
    const undo = button("Undo word", () => {
      tokens = tokens.slice(0, -1);
      sync();
    });
    /** Empties the sentence. */
    const clear = button("Clear sentence", () => {
      tokens = [];
      sync();
    });
    const voice = button("Speak sentence", () => globalThis.practiceAudio.readText(tokens.join(" ")));
    /** Shows the sentence and turns its buttons on or off. */
    function sync() {
      msg.textContent = tokens.join(" ") || "Your message is empty.";
      practiceUI.syncMessage(tokens, tokens.join(" "), { undo, send: submit, speak: voice });
    }
    // A button for each word in the group shown.
    for (const [word, symbol] of lifeCategory === "context"
      ? contextPlay.vocabulary(life)
      : lifeCategory === "conversation-repair"
        ? characterKit.vocabulary()
        : activityKit.board(lifeCategory, customWords)) {
      /** Adds the word, up to 24. */
      const b = button(word, () => {
        if (tokens.length < 24) {
          tokens = [...tokens, word];
          sync();
        }
      });
      const i = el("span", symbol, "board-symbol");
      i.setAttribute("aria-hidden", "true");
      b.prepend(i);
      b.dataset.scan = "true";
      board.append(b);
    }
    p.append(board);
    const actions = el("div", undefined, "actions");
    // Switch scanning stops on each of these.
    for (const b of [undo, clear, voice, submit]) b.dataset.scan = "true";
    actions.append(undo, clear, voice, submit);
    p.append(actions);
    sync();
    const label = el("label", "Add a practice word");
    label.htmlFor = "life-custom";
    const field = el("input");
    field.id = "life-custom";
    field.maxLength = 40;
    p.append(
      label,
      field,
      /** Adds my own word, or says why it can't be added. */
      button("Add word", () => {
        try {
          customWords = activityKit.addCustom(customWords, field.value);
          render();
          focusTitle();
        } catch (err) {
          announce(err.message);
        }
      })
    );
    p.append(...manualScanControls(p, false));
  }
  p.append(
    guidance("No score, timer or required response. You can change communication methods."),
    ...(exploration
      ? []
      : [
          /** Goes on to another situation. */
          button("Another situation", () => {
            stopSpeech();
            life = lifeSim.nextEvent(life);
            tokens = [];
            typed = "";
            render();
            focusTitle();
          })
        ]),
    /** Takes a break. */
    button("Take a break", () => {
      stopSpeech();
      life = lifeSim.pause(life);
      render();
      focusTitle();
    }),
    /** Ends the practice and goes Home. */
    button("End practice", () => {
      home();
      focusTitle();
    })
  );
}
