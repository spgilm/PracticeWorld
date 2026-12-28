/** ui-say-it.js — Answer in your own words: typed, said aloud or from the talk board. Stories and pretend talks share it (roadmap items 18, 249, 253 and 254).
 * `view.choices` are {label, index}; `pick(index)` takes one. The words stay on this screen. */
/** Answer in your own words. The words stay on this screen. */
function sayItMyWay(view, pick) {
  const box = el("details", undefined, "say-it"),
    input = el("input"),
    label = el("label", "What would you say or do?", "vs-field"),
    note = el("p", undefined, "vs-note"),
    ask = el("div", undefined, "say-it-maybe");
  box.append(el("summary", "Say it my way"));
  input.maxLength = 160;
  input.autocomplete = "off";
  label.append(input);
  note.setAttribute("role", "status");
  /** Matches what was typed to an answer and picks it. When unsure it asks which one was meant. */
  const send = () => {
    ask.replaceChildren();
    if (!input.value.trim()) {
      note.textContent = "Type something first, or pick an answer above.";
      return;
    }
    const found = sayIt.match(view.choices, input.value);
    if (found) {
      pick(view.choices[found.at].index);
      return;
    }
    // Not sure: ask, and never choose for the person.
    const close = sayIt.maybe(view.choices, input.value);
    note.textContent = close.length
      ? close.length > 1
        ? "I’m not sure which one you mean. Is it one of these?"
        : "I’m not sure. Is this what you mean?"
      : "I’m not sure what you mean. Try a few other words, or pick an answer above.";
    if (!close.length) return;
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
    if (e.key === "Enter") {
      e.preventDefault();
      send();
    }
  });
  const row = el("div", undefined, "day-actions");
  row.append(button("Say it", send, "vs-primary"));
  row.append(
    /** Puts the message from the talk board in the box and sends it. */
    button("Use my talk board message", () => {
      const text = aacBoards.sentence(sharedDraft);
      if (text) {
        input.value = text;
        input.focus();
      } else openTalkBoard();
    })
  );
  const Listen = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (Listen) row.append(button("Speak", () => hearWords(Listen, input, note, send, box)));
  box.append(label, row, note, ask);
  return box;
}
/** Some browsers send speech to a company to turn it into words, so ask once before the first time. */
function hearWords(Listen, input, note, send, box) {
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
          hearWords(Listen, input, note, send, box);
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
  ear.lang = "en-US";
  ear.interimResults = false;
  ear.maxAlternatives = 1;
  note.textContent = "Listening…";
  /** What was heard goes in the box and is sent. */
  ear.onresult = e => {
    input.value = e.results[0][0].transcript;
    note.textContent = "";
    send();
  };
  /** Nothing could be heard. */
  ear.onerror = () => {
    note.textContent = "I didn’t hear that. Try again, or type it.";
  };
  /** Stopped listening without hearing anything. */
  ear.onend = () => {
    if (note.textContent === "Listening…") note.textContent = "I didn’t hear anything. Try again, or type it.";
  };
  try {
    ear.start();
  } catch {
    note.textContent = "The microphone isn’t ready. You can type it.";
  }
}
