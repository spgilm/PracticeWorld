/** ui-comfort.js — Try a look before keeping it, and check whether this device can speak (roadmap items 277 and 318). Loads when opened. */
"use strict";
/** Each look shows on the real page. It goes back by itself unless someone presses "Keep this look". */
function openLookPreview() {
  const D = practiceDisplay,
    before = D.get().theme,
    dialog = dayWorkspace.open("Try a look", { tools: false }),
    sample = el("section", undefined, "look-sample"),
    say = el("p", undefined, "vs-note");
  let kept = false;
  dialog.classList.add("lessons");
  say.setAttribute("role", "status");
  dialog.addEventListener(
    "close",
    /** Closing without keeping a look puts the old one back. */
    () => {
      if (!kept && D.get().theme !== before) {
        D.setTheme(before);
        announce("The look is back to how it was.");
      }
    },
    { once: true }
  );
  const name = id => D.themes.find(([t]) => t === id)[1],
    /** Tries a look, saying whether it is the one in use now. */
    bar = pageChoices("Looks", D.themes, before, id => {
      D.setTheme(id);
      say.textContent = id === before ? "This is the look you have now." : name(id) + ". You are only trying it.";
    });
  sample.setAttribute("aria-label", "A sample");
  sample.append(
    sceneWithPeople("cafe", "role-scene", ["Player", "Nia"]),
    el("p", "Nia says, “Do you want to sit by the window?”", "lesson-prompt"),
    button("“Yes, please”", () => {}, "lesson-answer"),
    button("“I’d like the quiet corner”", () => {}, "lesson-answer")
  );
  const tools = el("div", undefined, "day-actions");
  tools.append(
    button(
      "Keep this look",
      /** Keeps the look being tried, and closes. */
      () => {
        kept = true;
        dialog.close();
        announce("Kept: " + name(D.get().theme) + ".");
      },
      "vs-primary"
    ),
    button("Put it back", () => dialog.close())
  );
  dialog.append(el("p", "Pick one and see how it looks. Nothing changes for good until you keep it."), bar, say, sample, tools);
}

/** What the browser says about speech, in plain words. Only a person can say whether they heard it. */
function openSoundCheck() {
  const dialog = dayWorkspace.open("Check the voice", { tools: false }),
    facts = el("ul", undefined, "sound-facts"),
    asked = el("div", undefined, "day-actions"),
    tips = el("div"),
    say = el("p", undefined, "vs-note");
  dialog.classList.add("lessons");
  say.setAttribute("role", "status");
  /** The voices this device has, or none if they can't be read. */
  const known = () => {
    try {
      return practiceAudio.voiceList(window.speechSynthesis?.getVoices() || []);
    } catch {
      return [];
    }
  };
  let started = false,
    ended = false,
    tried = false,
    timer = null;
  /** What this device can do for read-aloud: whether it can speak, how many English voices, the one picked and the last test. */
  function draw() {
    const voices = known(),
      picked = document.getElementById("audio-voice")?.selectedOptions?.[0]?.textContent;
    const lines = [
      window.speechSynthesis ? "This browser can speak." : "This browser can’t speak. Stories with recorded voices still work.",
      voices.length
        ? voices.length + (voices.length === 1 ? " English voice is" : " English voices are") + " on this device."
        : "The browser lists no English voice. It may still speak with its own.",
      ...(picked ? ["Picked now: " + picked + "."] : []),
      ...(tried
        ? [
            started ? "The browser says it started to speak." : "The browser hasn’t said that it started.",
            ended ? "The browser says it finished." : started ? "It hasn’t said that it finished yet." : ""
          ]
        : [])
    ].filter(Boolean);
    facts.replaceChildren(...lines.map(l => el("li", l)));
  }
  /** The browser started saying something. */
  const onWord = () => {
      started = true;
      draw();
    },
    /** The browser says it finished, after the test. */
    onEnd = () => {
      if (tried) {
        ended = true;
        draw();
      }
    };
  addEventListener("practice-speech-word", onWord);
  addEventListener("practice-speech-end", onEnd);
  window.speechSynthesis?.addEventListener?.("voiceschanged", draw);
  dialog.addEventListener(
    "close",
    /** Closing stops the test and stops listening to the browser. */
    () => {
      clearTimeout(timer);
      stopSpeech();
      removeEventListener("practice-speech-word", onWord);
      removeEventListener("practice-speech-end", onEnd);
      window.speechSynthesis?.removeEventListener?.("voiceschanged", draw);
    },
    { once: true }
  );
  const test = button(
    "Say something",
    /** Says a test sentence, asks if it was heard, and shows what the browser says after 4 seconds. */
    () => {
      started = ended = false;
      tried = true;
      tips.replaceChildren();
      practiceAudio.readAuthored("Hello. This is how I sound.");
      say.textContent = "Listen. Did you hear “Hello. This is how I sound”?";
      asked.hidden = false;
      clearTimeout(timer);
      timer = setTimeout(draw, 4000);
      draw();
    },
    "vs-primary"
  );
  test.dataset.explicitAudio = "true";
  asked.hidden = true;
  asked.append(
    /** The voice works. */
    button("I heard it", () => {
      say.textContent = "Good. That voice works.";
      tips.replaceChildren();
    }),
    /** Nothing heard: shows what to check, one at a time. */
    button("I heard nothing", () => {
      say.textContent = "Try these, one at a time. Then press “Say something” again.";
      const list = el("ol");
      // A step for each thing to check.
      for (const t of [
        "Turn up the sound for videos and music, not only the ringtone.",
        "Turn off silent mode. On an iPhone, it’s the switch or button on the side.",
        "Take out headphones, or turn off Bluetooth.",
        "Pick another voice in Audio help.",
        "Close the browser and open it again."
      ])
        list.append(el("li", t));
      tips.replaceChildren(list);
    })
  );
  draw();
  dialog.append(el("p", "Nothing plays until you press the button."), facts, test, say, asked, tips, compareVoices());
}
/** The same line in two voices and at two speeds, side by side (852, 855). Trying one changes nothing. */
function compareVoices() {
  const LINE = "Take as much time as you need.",
    WHO = "Jordan",
    box = el("details", undefined, "setting-fold voice-compare"),
    note = el("p", undefined, "vs-note"),
    recorded = Boolean(dialogueBank.lookup(LINE, { authored: true, character: WHO })),
    /** Whether this device has a voice of its own. */
    own = () => {
      try {
        return practiceAudio.voiceList(window.speechSynthesis?.getVoices() || []).length > 0;
      } catch {
        return false;
      }
    };
  note.setAttribute("role", "status");
  /** One thing to hear, with what is known about it before it plays. */
  const card = (title, about, label, run) => {
    const part = el("section", undefined, "voice-card"),
      b = button(label, () => {
        note.textContent = title + ": “" + LINE + "”";
        run();
      });
    b.dataset.explicitAudio = "true";
    part.append(el("h4", title), el("p", about), b);
    return part;
  };
  const voices = el("div", undefined, "voice-cards"),
    speeds = el("div", undefined, "voice-cards"),
    rate = document.getElementById("audio-rate"),
    mine = rate?.selectedOptions[0]?.textContent.trim() || "Usual";
  voices.append(
    card(
      "Recorded voice",
      !recorded ? "There is no recording of this line." : navigator.onLine === false ? "It may need the internet." : "Ready.",
      "Hear the recording",
      () => practiceAudio.readRecording(LINE, { character: WHO })
    ),
    card("My device’s voice", own() ? "Ready." : "No English voice is listed. It may still speak.", "Hear my device", () =>
      practiceAudio.readAuthored(LINE)
    )
  );
  speeds.append(
    card("The speed I have", mine + ".", "Hear my speed", () => practiceAudio.readAuthored(LINE)),
    card("A slower speed", "Only for this try.", "Hear it slower", () => practiceAudio.readAuthored(LINE, { pace: 0.7 }))
  );
  box.append(
    el("summary", "Compare voices and speeds"),
    el("p", "The words are: “" + LINE + "”"),
    voices,
    speeds,
    note,
    el("p", "Nothing changes here. You can change the voice and the speed under Sound tools, at the end of each page.", "vs-note")
  );
  return box;
}

/** Pick up to eight things and their order. They come first on Home, before what is used most, for this player only (item 319). */
function openMyTiles() {
  const C = playCorner,
    dialog = dayWorkspace.open("My favorites", { tools: false }),
    page = el("div"),
    MOST = 8;
  dialog.classList.add("lessons");
  dialog.append(page);
  /** `name` is a tile's label. `keep` saves my favorite tiles and says what changed. */
  const name = id => C.tiles.find(t => t.id === id).label,
    keep = (ids, said, focus) => {
      try {
        localStorage.setItem(C.FAVORITES, JSON.stringify(ids));
        announce(said);
      } catch {
        announce("This browser is not saving right now.");
      }
      draw(focus);
    };
  dialog.addEventListener("close", () => mode === "home" && home(), { once: true });
  /** A button for one of a tile's changes, named with the tile for a screen reader. */
  const act = (label, id, run) => {
    const b = button(label, run);
    b.setAttribute("aria-label", label + ": " + name(id));
    b.dataset.act = label + id;
    return b;
  };
  /** My favorite tiles in order, with move up, move down, remove and a menu to add one. */
  function draw(focus) {
    const ids = C.favorites(),
      list = el("ol", undefined, "my-tiles"),
      add = el("select"),
      label = el("label", "Add something", "vs-field");
    /** One favorite tile with its buttons. */
    ids.forEach((id, i) => {
      const li = el("li"),
        tools = el("div", undefined, "day-actions"),
        moved = [...ids];
      if (i) {
        [moved[i - 1], moved[i]] = [moved[i], moved[i - 1]];
        tools.append(act("Move up", id, () => keep(moved, name(id) + " is number " + i + " now.", "Move up" + id)));
      }
      tools.append(
        /** Takes this tile off the favorites. */
        act("Take off", id, () =>
          keep(
            ids.filter(x => x !== id),
            name(id) + " is off your favorites.",
            "add"
          )
        )
      );
      li.append(el("strong", name(id)), tools);
      list.append(li);
    });
    add.append(new Option("Pick one", ""));
    // Every tile not yet a favorite, in alphabetical order, as a choice in the menu.
    for (const t of [...C.tiles].sort((a, b) => a.label.localeCompare(b.label)))
      if (!ids.includes(t.id)) add.append(new Option(t.label, t.id));
    add.onchange = () => add.value && keep([...ids, add.value], name(add.value) + " is number " + (ids.length + 1) + ".", "add");
    label.append(add);
    page.replaceChildren(
      el(
        "p",
        ids.length ? "The first four show on Home. The rest are under See more." : "Pick what you like best. It comes first on Home."
      ),
      list,
      ids.length < MOST ? label : el("p", "That’s eight. Take one off to add another.", "vs-note")
    );
    const at = focus === "add" ? add : focus && [...page.querySelectorAll("[data-act]")].find(b => b.dataset.act === focus);
    (at?.isConnected ? at : page.querySelector("button,select"))?.focus();
  }
  draw();
  dialog.querySelector("h2").focus();
}
