/** ui-say-it.js — Answer in your own words: typed, said aloud or from the talk board. Stories and pretend talks share it (roadmap items 18, 249, 253 and 254).
 * `view.choices` carry a label and index. A chat can also wait mid-reply. Only `pick(index)` takes a turn. */
/** Answer in your own words. The words stay on this screen. */
function sayItMyWay(view, pick) {
  const box = el("details", undefined, "say-it"),
    input = el("input"),
    label = el("label", "What would you say or do?", "vs-field"),
    note = el("p", undefined, "vs-note"),
    ask = el("div", undefined, "say-it-maybe");
  const summary = el("summary", "Say it my way");
  box.append(summary);
  let waiting = false,
    listening;
  /** A partial word, a changed reply or leaving this turn cancels the old microphone request. */
  function cancelVoice() {
    listening?.abort();
    listening = undefined;
    box.querySelector(".speech-ask")?.remove();
  }
  /** Old suggestions no longer apply once the words change. */
  function changed() {
    cancelVoice();
    ask.replaceChildren();
    note.textContent = "";
  }
  input.addEventListener("input", changed);
  box.addEventListener("toggle", () => {
    if (!box.open) changed();
  });
  input.maxLength = 160;
  input.autocomplete = "off";
  label.append(input);
  note.setAttribute("role", "status");
  /** Matches what was typed to an answer and picks it. When unsure it asks which one was meant. */
  const send = () => {
    if (waiting || !box.isConnected || !box.open) return;
    changed();
    if (!input.value.trim()) {
      note.textContent = "Type something first, or pick an answer above.";
      return;
    }
    const found = sayIt.match(view.choices, input.value);
    // A partial match like “two” alone must never confirm a stop for someone.
    if (found && !view.choices[found.at].meaning) {
      pick(view.choices[found.at].index);
      return;
    }
    // Not sure: ask, and never choose for the person.
    const close = found ? [found.at] : sayIt.maybe(view.choices, input.value);
    note.textContent = close.length
      ? close.length > 1
        ? "I’m not sure which one you mean. Is it one of these?"
        : "I’m not sure. Is this what you mean?"
      : "I’m not sure what you mean. Try a few other words, or pick an answer above.";
    if (!close.length) return;
    // Read possible meanings together without choosing, recording a reply or revealing a private draft.
    if (close.length === 2) {
      const preview = el("details", undefined, "story-help");
      preview.append(el("summary", "What could each reply mean?"));
      for (const at of close) {
        const choice = view.choices[at];
        preview.append(el("strong", choice.label), el("p", choice.meaning || choice.feedback));
      }
      ask.append(preview);
    }
    ask.append(
      ...close.map(at => button(view.choices[at].label, () => pick(view.choices[at].index), "lesson-answer")),
      /** Not what they meant: says to try other words, and goes back to the box. */
      button("No, something else", () => {
        ask.replaceChildren();
        note.textContent = "Okay. Try other words, or pick an answer above.";
        input.focus();
      })
    );
  };
  /** Enter in the box sends it. */
  input.addEventListener("keydown", e => {
    if (e.key === "Enter" && !e.isComposing) {
      e.preventDefault();
      send();
    }
  });
  const row = el("div", undefined, "day-actions"),
    paused = el("div", undefined, "day-actions");
  row.append(button("Say it", send, "vs-primary"));
  row.append(
    /** Copy only on request. The person can keep editing before they send. */
    button("Use my talk board message", () => {
      changed();
      const text = aacBoards.sentence(sharedDraft);
      if (text) {
        input.value = text;
        input.focus();
      } else openTalkBoard();
    })
  );
  const Listen = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (Listen)
    row.append(
      button("Speak", () => {
        changed();
        listening = new AbortController();
        hearWords(Listen, input, note, send, box, listening.signal);
      })
    );
  if (view.wait) {
    /** Resume keeps the draft. Stop clears only this input, never the Talk board or the turn. */
    function resume(stop) {
      changed();
      waiting = false;
      view.wait(false);
      paused.replaceWith(row);
      summary.textContent = "Say it my way";
      if (stop) {
        input.value = "";
        box.open = false;
        summary.focus();
      } else input.focus();
    }
    paused.append(
      button("Resume", () => resume(false), "vs-primary"),
      button("Stop", () => resume(true))
    );
    row.append(
      button("I’m still saying it", () => {
        changed();
        stopSpeech();
        waiting = true;
        view.wait(true);
        summary.textContent = "I’m still saying it";
        note.textContent = "Take your time. Resume when you’re ready.";
        row.replaceWith(paused);
        input.focus();
      })
    );
  }
  box.append(label, row, note, ask);
  return box;
}
/** Some browsers send speech to a company to turn it into words, so ask once before the first time. */
function hearWords(Listen, input, note, send, box, signal) {
  const allowed = practiceSettings.flag("practiceworld.speech-input.v1", false);
  if (!allowed.get()) {
    const ask = el("div", undefined, "speech-ask");
    ask.append(
      el("p", "Your browser may send your voice to its maker to turn it into words. PracticeWorld doesn’t keep it."),
      button(
        "Okay, use my voice",
        /** Remembers the yes, and listens for words. */
        () => {
          allowed.set(true);
          ask.remove();
          hearWords(Listen, input, note, send, box, signal);
        },
        "vs-primary"
      ),
      /** No microphone: back to typing. */
      button("No, I’ll type", () => {
        ask.remove();
        input.focus();
      })
    );
    if (!box.querySelector(".speech-ask")) box.append(ask);
    ask.querySelector("button").focus();
    return;
  }
  stopSpeech();
  const ear = new Listen();
  const dialog = box.closest("dialog");
  let ended = false;
  const active = () => !ended && !signal.aborted && box.isConnected && box.open && (!dialog || dialog.open);
  // A turn can disappear without a close event, for example by choosing a different reply.
  const observer = new MutationObserver(() => {
    if (!active()) cancel();
  });
  /** Release the observer as soon as the browser stops listening. */
  function release() {
    ended = true;
    observer.disconnect();
    signal.removeEventListener("abort", cancel);
    dialog?.removeEventListener("close", cancel);
  }
  /** Ignore late events even if the user has already resumed the very same word. */
  function cancel() {
    release();
    ear.onresult = ear.onerror = ear.onend = null;
    ear.abort?.();
  }
  signal.addEventListener("abort", cancel, { once: true });
  dialog?.addEventListener("close", cancel, { once: true });
  observer.observe(dialog || document.body, { childList: true, subtree: true });
  ear.lang = "en-US";
  ear.interimResults = false;
  ear.maxAlternatives = 1;
  note.textContent = "Listening…";
  /** What was heard goes in the box and is sent. */
  ear.onresult = e => {
    if (!active()) return;
    input.value = e.results[0][0].transcript;
    note.textContent = "";
    send();
  };
  /** Nothing could be heard. */
  ear.onerror = () => {
    if (!active()) return;
    note.textContent = "I didn’t hear that. Try again, or type it.";
  };
  /** Stopped listening without hearing anything. */
  ear.onend = () => {
    if (active() && note.textContent === "Listening…") note.textContent = "I didn’t hear anything. Try again, or type it.";
    release();
  };
  try {
    ear.start();
  } catch {
    release();
    note.textContent = "The microphone isn’t ready. You can type it.";
  }
}
