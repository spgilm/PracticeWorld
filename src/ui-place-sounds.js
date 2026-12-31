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
    blocked = false,
    spot = null, // the sound that is looked at now
    alone = null; // ends a steady sound that is heard by itself
  const helps = [],
    LOUD = P.levels.findIndex(l => l[0] === "busy");
  const meter = el("div", undefined, "noise-meter"),
    words = el("p", undefined, "noise-words");
  meter.setAttribute("aria-hidden", "true");
  // One part of the meter for each noise level.
  for (const l of P.levels) meter.append(el("span", undefined, "noise-" + l[0]));
  words.setAttribute("role", "status");
  const ahead = el("div", undefined, "noise-ahead"),
    sources = el("div", undefined, "noise-sources");
  /** Plays the place's background sound at this level. If the browser won't, the note says so. */
  const start = () => {
    clearTimeout(alone);
    ahead.replaceChildren();
    on = soundFx.ambient(place[0], { recipe: P.recipe(place[0]), busy: P.levels[level][2], most: P.MOST, asked: true });
    blocked = !on;
    draw();
  };
  /** Stops the sound. */
  const stop = () => {
    on = false;
    clearTimeout(alone);
    ahead.replaceChildren();
    soundFx.stopAmbient();
    draw();
  };
  const play = button("Play the sound", () => (on ? stop() : start()), "vs-primary noise-play");
  play.dataset.silent = "true";
  const less = button("Quieter", () => shift(-1)),
    more = button("Busier", () => shift(1));
  /** Makes the place louder or quieter by `by` levels, within the levels there are. While it plays, a loud level asks first (859). */
  function shift(by, sure = false) {
    const next = Math.max(0, Math.min(P.levels.length - 1, level + by));
    if (on && by > 0 && next >= LOUD && !sure) return askFirst(next);
    level = next;
    ahead.replaceChildren();
    if (on) start();
    else draw();
  }
  /** What comes next, before any of it plays. Someone can go on, or stay where they are. */
  function askFirst(next) {
    const go = button(P.levels[next][1] + " is okay", () => {
      shift(next - level, true);
      (more.disabled ? less : more).focus();
    });
    ahead.replaceChildren(
      el("p", "Next is " + P.levels[next][1] + ". It is louder: " + P.recipe(place[0]).hear + ". It hasn’t started."),
      go,
      button("Stay at " + P.levels[level][1], () => {
        ahead.replaceChildren();
        more.focus();
      })
    );
    for (const b of ahead.querySelectorAll("button")) b.dataset.silent = "true";
    [...meter.children].forEach((n, i) => n.classList.toggle("is-next", i > level && i <= next));
    go.focus();
  }
  /** Shows whether the sound of the place is playing or about to, with play or stop. */
  function draw() {
    const waiting = soundFx.pending();
    on = on && (waiting || soundFx.playing());
    play.textContent = on ? "Stop the sound" : "Play the sound";
    less.disabled = level === 0;
    more.disabled = level === P.levels.length - 1;
    [...meter.children].forEach((n, i) => {
      n.classList.toggle("is-on", i <= level);
      n.classList.remove("is-next");
    });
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
        /** Who is in the place, and what each is doing when it is written as name/doing. */
        place[4].map(p => {
          const [name, doing] = p.split("/");
          return doing ? { name, doing } : name;
        })
      )
    );
    ahead.replaceChildren();
    spot = null;
    listSounds();
    ask();
    draw();
  }
  /** Each sound of the place: find it in the picture, with or without sound, and hear it by itself (857, 858). */
  function listSounds() {
    const where = el("p", undefined, "noise-where"),
      row = el("div", undefined, "day-actions"),
      only = button("Hear only this", () => hearOnly(spot), "noise-only");
    where.setAttribute("role", "status");
    where.textContent = "Pick a sound to see where it comes from.";
    only.dataset.silent = "true";
    only.hidden = true;
    // A button for each sound. It points to the thing in the picture.
    for (const s of P.spots[place[0]]) {
      const b = button(s[0], () => {
        spot = s;
        for (const other of row.children) other.setAttribute("aria-pressed", String(other === b));
        where.textContent = s[0] + ": " + s[1] + ".";
        only.hidden = false;
        point(s);
      });
      b.setAttribute("aria-pressed", "false");
      row.append(b);
    }
    sources.replaceChildren(el("h3", "What makes the sounds?"), row, where, only);
  }
  /** A still ring around the thing that makes a sound, in dark and light so it shows on every picture. */
  function point([, , , x, y, w, h]) {
    const svg = scene.querySelector("svg"),
      ring = document.createElementNS("http://www.w3.org/2000/svg", "g");
    svg.querySelector(".sound-spot")?.remove();
    ring.classList.add("sound-spot");
    ring.innerHTML = [
      ["#1b2150", 12],
      ["#ffdc78", 6]
    ]
      .map(
        ([color, wide]) =>
          `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="18" fill="none" stroke="${color}" stroke-width="${wide}"/>`
      )
      .join("");
    svg.append(ring);
    scene.scrollIntoView({ block: "nearest" });
  }
  /** One sound by itself: the place goes quiet first. A steady sound stops after three seconds, and then nothing plays. */
  function hearOnly([, , tone]) {
    stop();
    if (tone !== "bed") {
      soundFx.play(tone, { asked: true });
      return;
    }
    soundFx.ambient(place[0], { recipe: { noise: P.recipe(place[0]).noise }, most: P.MOST, asked: true });
    alone = setTimeout(() => {
      if (!on) soundFx.stopAmbient();
    }, 3000);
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
      /** Shows what was said in words. */
      read = button("Read it instead", () => {
        say.textContent = who + ": “" + line + "”";
      });
    const options = [right, ...wrong]
      .map((t, i) => [t, (t.length * 7 + i * 5 + who.length) % 11])
      .sort((a, b) => a[1] - b[1])
      .map(x => x[0]);
    // A button for each thing it might have been.
    for (const o of options)
      box.append(
        button(
          o,
          /** Says whether that was what was said. */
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
        /** Asks again. They come closer, so it gets a level quieter, and say it again. */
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
    /** Goes to another place, with the sound off. */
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
  panelBox.append(controls, meter, words, ahead, sources);
  const lines = el("div", undefined, "lesson-choices");
  // A button for each thing to say when it's too loud.
  for (const s of P.say) lines.append(button("“" + s + "”", () => practiceAudio.readText(s), "lesson-answer"));
  help.append(
    el("h3", "When it’s too loud"),
    pickRow(
      "What helps me",
      P.helps.map(([pic, t]) => [t, t, pic]),
      () => helps,
      /** Picks this way to help, or takes it back. */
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
    /** Closing stops listening, the sound and reading aloud. */
    () => {
      document.removeEventListener("practice-place-sound", watch);
      clearTimeout(alone);
      soundFx.stopAmbient();
      stopSpeech();
    },
    { once: true }
  );
  show();
}
