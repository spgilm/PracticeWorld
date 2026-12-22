/**
 * Legacy DSP Academy and Communication Lab screens. State remains shell-owned.
 * This module defines renderers only; it does not initialize state or persist messages.
 */
"use strict";

/**
 * Render one authored staff scenario node or its optional reflection.
 * @returns {void} Mounts native choices; click handlers update the authoritative engine state.
 */
function renderDSP() {
  const n = scenario.nodes[state.node],
    p = panel(scenario.title);
  p.append(el("p", n.text));
  if (state.history.length) p.append(el("p", state.history.at(-1).feedback, "reply"));
  if (n.end) {
    const list = el("ol");
    for (const h of state.history) list.append(el("li", h.label + " — " + h.feedback));
    p.append(
      el("h3", "Optional reflection"),
      list,
      button("Replay", () => {
        state = E.begin(scenario);
        render();
        focusTitle();
      }),
      scenarioFollowupButton(scenario.id, n.text),
      button("Choose another scenario", () => {
        home();
        focusTitle();
      })
    );
  } else {
    const g = el("div", undefined, "grid");
    n.choices.forEach((c, i) =>
      g.append(
        button(c.label, () => {
          state = E.select(scenario, state, i);
          render();
          focusTitle();
        })
      )
    );
    p.append(g);
  }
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
  for (const word of words)
    board.append(
      button(word, () => {
        try {
          tokens = E.compose(tokens, word);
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
  field.addEventListener("input", () => {
    typed = field.value;
    sync();
  });
  p.append(label, field);
  const full = () => [tokens.join(" "), typed.trim()].filter(Boolean).join(" ");
  const actions = el("div", undefined, "actions");
  const undo = button("Undo word", () => {
    tokens = tokens.slice(0, -1);
    msg.textContent = tokens.join(" ") || "Your message is empty.";
    sync();
  });
  const clear = button("Clear", () => {
    tokens = [];
    typed = "";
    field.value = "";
    msg.textContent = "Your message is empty.";
    sync();
  });
  const send = button(
    "Communicate",
    () => {
      try {
        const next = E.reply(full());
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
  function sync() {
    practiceUI.syncMessage(tokens, full(), { undo, send, speak });
  }
  actions.append(undo, clear, speak, send);
  p.append(actions);
  sync();
}
