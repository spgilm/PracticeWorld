/** ui-place-sounds.js — Hear a place at your own level, listen to someone over the noise, and pick what helps (roadmap item 130). */
/** @param {string} [first] A place id. Nothing plays until the Play button is pressed. */
function openPlaceSounds(first) {
  const P = placeSounds,
    dialog = dayWorkspace.open("The sound of each place"),
    scene = el("div"),
    panelBox = el("div", undefined, "noise-panel"),
    listen = el("section", undefined, "noise-listen"),
    help = el("section", undefined, "noise-help");
  dialog.classList.add("lessons", "place-sounds");
  let place = P.tries.find(t => t[0] === first) || P.tries.find(t => t[0] === "cafe"),
    level = 0,
    on = false,
    blocked = false;
  const helps = [];
  const meter = el("div", undefined, "noise-meter"),
    words = el("p", undefined, "noise-words");
  meter.setAttribute("aria-hidden", "true");
  for (const l of P.levels) meter.append(el("span", undefined, "noise-" + l[0]));
  words.setAttribute("role", "status");
  const start = () => {
    on = soundFx.ambient(place[0], { recipe: P.recipe(place[0]), busy: P.levels[level][2], most: P.MOST, asked: true });
    blocked = !on;
    draw();
  };
  const stop = () => {
    on = false;
    soundFx.stopAmbient();
    draw();
  };
  const play = button("Play the sound", () => (on ? stop() : start()), "vs-primary noise-play");
  play.dataset.silent = "true";
  const less = button("Quieter", () => shift(-1)),
    more = button("Busier", () => shift(1));
  function shift(by) {
    level = Math.max(0, Math.min(P.levels.length - 1, level + by));
    if (on) start();
    else draw();
  }
  /** Shows whether the sound of the place is playing or about to, with play or stop. */
  function draw() {
    const waiting = soundFx.pending();
    on = on && (waiting || soundFx.playing());
    play.textContent = on ? "Stop the sound" : "Play the sound";
    less.disabled = level === 0;
    more.disabled = level === P.levels.length - 1;
    [...meter.children].forEach((n, i) => n.classList.toggle("is-on", i <= level));
    const feedback = blocked
      ? "The sound didn’t start. Try Play again or choose Read it instead. "
      : on && waiting
        ? "Starting the sound. You can stop now. "
        : "";
    words.textContent = feedback + "Level: " + P.levels[level][1] + ". You may hear " + P.recipe(place[0]).hear + ".";
  }
  /** The place's picture with the people in it. */
  function show() {
    scene.replaceChildren(
      sceneWithPeople(
        place[3],
        "role-scene",
        place[4].map(p => {
          const [name, doing] = p.split("/");
          return doing ? { name, doing } : name;
        })
      )
    );
    ask();
    draw();
  }
  /** Listen to someone in the place: hear their line and pick what it means. */
  function ask() {
    const [who, line, right, wrong] = P.lines[place[0]],
      h = el("h3", "Listen to " + who),
      say = el("p", undefined, "noise-said"),
      box = el("div", undefined, "lesson-choices"),
      note = el("p");
    note.setAttribute("role", "status");
    const hear = authoredLineButton("Hear " + who, () => line),
      read = button("Read it instead", () => {
        say.textContent = who + ": “" + line + "”";
      });
    const options = [right, ...wrong]
      .map((t, i) => [t, (t.length * 7 + i * 5 + who.length) % 11])
      .sort((a, b) => a[1] - b[1])
      .map(x => x[0]);
    for (const o of options)
      box.append(
        button(
          o,
          () => {
            note.textContent =
              o === right ? "Yes. " + who + " said, “" + line + "”" : "That sounds close. You can ask " + who + " to say it again.";
          },
          "lesson-entry"
        )
      );
    box.append(
      button(
        "I didn’t catch it. Ask again",
        () => {
          if (level > 0) shift(-1);
          note.textContent = "You: “" + P.say[1] + "” " + who + " comes closer and says it again.";
          practiceAudio.readAuthored(line);
        },
        "lesson-entry"
      )
    );
    listen.replaceChildren(
      h,
      el("p", "Turn the sound on first if you want to practice with noise."),
      el("div", undefined, "day-actions"),
      say,
      el("p", "What did " + who + " say?"),
      box,
      note
    );
    listen.children[2].append(hear, read);
  }
  const picks = pickRow(
    "Place",
    P.tries.map(([id, name, pic]) => [id, name, pic]),
    () => [place[0]],
    id => {
      if (on) soundFx.stopAmbient();
      on = false;
      blocked = false;
      place = P.tries.find(t => t[0] === id);
      show();
    }
  );
  const controls = el("div", undefined, "day-actions noise-controls");
  controls.setAttribute("role", "group");
  controls.setAttribute("aria-label", "Sound");
  controls.append(play, less, more);
  panelBox.append(controls, meter, words);
  const lines = el("div", undefined, "lesson-choices");
  for (const s of P.say) lines.append(button("“" + s + "”", () => practiceAudio.readText(s), "lesson-answer"));
  help.append(
    el("h3", "When it’s too loud"),
    pickRow(
      "What helps me",
      P.helps.map(([pic, t]) => [t, t, pic]),
      () => helps,
      t => {
        const i = helps.indexOf(t);
        if (i < 0) helps.push(t);
        else helps.splice(i, 1);
      },
      true
    ),
    el("p", "Words you can use:"),
    lines,
    button("Open my calm plan", () => openCalmPlan())
  );
  const page = el("div"),
    spread = storySpread(page);
  spread.scene.append(scene, panelBox);
  spread.words.append(listen);
  dialog.append(
    el("p", "Some places are loud. Practice at a level that feels okay. Nothing plays until you press Play, and you can stop at any time."),
    picks,
    page,
    help
  );
  // The sound stops with the window, with Quiet space and with every Stop audio button.
  const watch = event => {
    if (on && event.detail?.blocked) blocked = true;
    draw();
  };
  document.addEventListener("practice-place-sound", watch);
  dialog.addEventListener(
    "close",
    () => {
      document.removeEventListener("practice-place-sound", watch);
      soundFx.stopAmbient();
      stopSpeech();
    },
    { once: true }
  );
  show();
}
