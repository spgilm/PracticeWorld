/** ui-music-maker.js — Tap pads to build a song and play it (roadmap item 171). A light moves over the beats for people who don't hear it.
 * A song can have two parts, and one sound can be heard alone, moved or made softer (items 776–780). */
const songPlayer = (() => {
  "use strict";
  let ctx = null,
    timer = null,
    noise = null,
    out = null;
  /** Plays one sound of the song at time `when`, shaped for the chosen mood. Claps and shakers use noise; the drum, bass and notes use tones. `loud` goes from 0 to 1. */
  function hit(id, step, when, mood, loud) {
    const gain = ctx.createGain();
    gain.connect(out);
    /** Shapes how loud a sound is: quick to start, fading out over `length`. */
    const env = (peak, length) => {
      gain.gain.setValueAtTime(0, when);
      gain.gain.linearRampToValueAtTime(peak * loud, when + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, when + length);
    };
    /** One note that slides from one pitch to another and fades. */
    const tone = (type, from, to, length, peak) => {
      const o = ctx.createOscillator();
      o.type = type;
      o.frequency.setValueAtTime(from, when);
      if (to !== from) o.frequency.exponentialRampToValueAtTime(to, when + length * 0.6);
      env(peak, length);
      o.connect(gain);
      o.start(when);
      o.stop(when + length + 0.03);
    };
    /** A short burst of noise, for drums and shakers. */
    const hiss = (freq, length, peak) => {
      const s = ctx.createBufferSource(),
        f = ctx.createBiquadFilter();
      s.buffer = noise;
      f.type = "bandpass";
      f.frequency.value = freq;
      f.Q.value = 0.8;
      env(peak, length);
      s.connect(f).connect(gain);
      s.start(when);
      s.stop(when + length + 0.03);
    };
    if (id === "drum") tone("sine", 150, 48, 0.32, 0.55);
    else if (id === "clap") hiss(1700, 0.16, 0.5);
    else if (id === "shaker") hiss(6500, 0.07, 0.2);
    else if (id === "bass")
      tone("triangle", ((mood.root * (step >= 4 ? 1.125 : 1)) / 2) * 1, (mood.root * (step >= 4 ? 1.125 : 1)) / 2, 0.34, 0.42);
    else
      tone(
        mood.wave,
        mood[id][step],
        mood[id][step],
        id === "low" ? 0.4 : 0.3,
        mood.wave === "sawtooth" || mood.wave === "square" ? 0.07 : 0.17
      );
  }
  /** Loops the song until stop(). `get` returns the song as it is now, so changes are heard right away. `onRound` runs just before each new round, so another part can start on the first beat. */
  function start(get, onStep, onRound) {
    stop();
    const Kind = globalThis.AudioContext || globalThis.webkitAudioContext;
    let step = 0,
      rounds = 0,
      next = 0;
    if (Kind) {
      ctx ??= new Kind();
      ctx.resume?.();
      out = ctx.createGain();
      out.gain.value = 0.5;
      out.connect(ctx.destination);
      if (!noise) {
        noise = ctx.createBuffer(1, ctx.sampleRate / 2, ctx.sampleRate);
        const d = noise.getChannelData(0);
        // Half a second of random noise, for the drums.
        for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      }
      next = ctx.currentTime + 0.08;
    }
    /** Plays one step of the song and plans the next one from the audio clock, so the beat stays even. */
    const tick = () => {
      if (step === 0 && rounds++) onRound?.();
      const song = get(),
        mood = musicMaker.moods[song.mood],
        gap = 30 / mood.bpm;
      // Play each sound that is on at this step, as loud as someone made it. One that is off makes no sound.
      for (const [id] of ctx && out ? musicMaker.sounds : []) {
        const loud = musicMaker.volumes[musicMaker.levelOf(song, id)][1];
        if (song.beats[id][step] && loud) hit(id, step, Math.max(next, ctx.currentTime), mood, loud);
      }
      onStep(step);
      step = (step + 1) % musicMaker.STEPS;
      next += gap;
      timer = setTimeout(tick, ctx ? Math.max(0, (next - ctx.currentTime - 0.05) * 1000) : gap * 1000);
    };
    tick();
  }
  /** Stops the song and fades out what is still sounding. */
  function stop() {
    clearTimeout(timer);
    timer = null;
    if (out && ctx) {
      out.gain.setTargetAtTime(0, ctx.currentTime, 0.02);
      out = null;
    }
  }
  return {
    start,
    stop,
    /** Whether the song is playing. */
    get playing() {
      return timer !== null;
    }
  };
})();
/** Tap pads to build a song. A light moves over the beats, so it can be followed by eye. */
function openMusicMaker() {
  const M = musicMaker,
    dialog = dayWorkspace.open("Beat maker"),
    page = el("div");
  dialog.classList.add("lessons", "music-maker");
  dialog.append(page);
  let song = M.idea(3),
    beat = -1,
    // The part on the screen, the part that comes when this round ends (0 is none), and the one sound that is heard alone.
    part = 1,
    waiting = 0,
    only = "",
    sound = "drum";
  /** The part on the screen, as a song. */
  const here = () => M.part(song, part);
  /** Changes the beats of the part on the screen. The other part stays the same. */
  const change = next => {
    song = M.setPart(song, part, next.beats);
    marks();
  };
  /** The words for one part. */
  const partName = n => "Part " + n;
  const say = el("p", "Tap the boxes to add or take away a sound. Press Play, and the beat goes round and round.", "vs-note");
  say.setAttribute("role", "status");
  const stage = el("div", undefined, "song-stage"),
    lights = el("div", undefined, "song-lights"),
    grid = el("div", undefined, "song-grid"),
    moodBar = el("div"),
    partBar = el("div"),
    helper = el("div"),
    tuner = el("details", undefined, "setting-fold song-tuner"),
    tunerBox = el("div"),
    saved = el("div", undefined, "song-saved");
  lights.setAttribute("aria-hidden", "true");
  // A light for each beat.
  for (let i = 0; i < M.STEPS; i++) lights.append(el("span", String(i + 1)));
  let feel = false;
  /** Shakes the phone with the beat, or stops. */
  const shake = button("Feel the beat", () => {
    feel = !feel;
    shake.setAttribute("aria-pressed", String(feel));
    say.textContent = feel ? "Your phone shakes with the beat." : "No shaking.";
    if (feel) navigator.vibrate(35);
    else navigator.vibrate(0);
  });
  shake.setAttribute("aria-pressed", "false");
  shake.hidden = typeof navigator.vibrate !== "function" || !matchMedia("(pointer: coarse)").matches;
  const play = button("Play", () => (songPlayer.playing ? halt() : begin()), "vs-primary song-play");
  /** Stops the song and turns the light off. A part that was still waiting doesn't come. */
  function halt() {
    songPlayer.stop();
    beat = -1;
    waiting = 0;
    parts();
    light();
    play.textContent = "Play";
    stage.classList.remove("is-playing");
  }
  /** Plays the song round and round. A pad changed while it plays is heard right away. */
  function begin() {
    stopSpeech();
    songPlayer.start(
      () => M.heard(here(), only),
      /** At each step: light the beat, and shake if asked and there is a sound. */
      step => {
        beat = step;
        light();
        // A short shake on each beat that has a sound, on a phone that can (item 413).
        if (feel && Object.values(M.heard(here(), only).beats).some(row => row[step])) navigator.vibrate(35);
      },
      /** A new round: the part that was waiting starts now. */
      () => {
        if (waiting) showPart(waiting);
      }
    );
    play.textContent = "Stop";
    stage.classList.add("is-playing");
    say.textContent = M.count(here()) ? "Playing. You can change it while it plays." : "It’s quiet. Tap some pads to add sounds.";
  }
  /** Lights this beat, and the pads of this beat. */
  function light() {
    [...lights.children].forEach((s, i) => s.classList.toggle("is-on", i === beat));
    // Each pad of this beat is marked.
    for (const b of grid.querySelectorAll(".song-pad")) b.classList.toggle("is-now", +b.dataset.step === beat);
  }
  /** The rows of pads: one row for each sound, one pad for each beat. */
  function draw() {
    grid.replaceChildren(
      ...M.sounds.map(([id, name, color]) => {
        // A row of pads for each sound.
        const row = el("div", undefined, "song-row pad-" + color);
        row.setAttribute("role", "group");
        row.setAttribute("aria-label", name);
        row.dataset.sound = id;
        row.append(el("span", name, "song-name"));
        const pads = el("div", undefined, "song-pads");
        // A pad for each beat of this sound.
        for (let i = 0; i < M.STEPS; i++) {
          const b = button(
            "",
            /** Turns this pad on or off. */
            () => change(M.toggle(here(), id, i)),
            "song-pad"
          );
          b.dataset.step = i;
          b.setAttribute("aria-label", name + ", beat " + (i + 1));
          pads.append(b);
        }
        row.append(pads);
        return row;
      })
    );
    light();
    marks();
  }
  /** Marks the pads that are on, and how loud each sound is. The pads stay the same buttons, so nobody loses their place. */
  function marks() {
    const { beats } = here();
    // Each row: its pads, how loud it is, and whether it can be heard now.
    for (const row of grid.children) {
      const id = row.dataset.sound,
        level = M.levelOf(song, id),
        name = M.sounds.find(x => x[0] === id)[1],
        words = [only === id ? "only this one" : "", level < M.FULL ? M.volumes[level][0].toLowerCase() : ""].filter(Boolean).join(", ");
      row.classList.toggle("is-quiet", Boolean(only && only !== id) || level === 0);
      row.setAttribute("aria-label", name + (words ? ", " + words : ""));
      row
        .querySelector(".song-name")
        .replaceChildren(name, ...(words ? [el("span", words, "song-how")] : []), ...(level < M.FULL ? [bars(level)] : []));
      // Pressed means this beat has the sound.
      for (const b of row.querySelectorAll(".song-pad")) b.setAttribute("aria-pressed", String(beats[id][+b.dataset.step]));
    }
    // While one sound is heard alone, a line says so, with a button to hear them all.
    helper.replaceChildren(...(only ? [aloneLine()] : []));
    paint();
  }
  /** Says which sound is heard alone, with a way back to all of them. */
  function aloneLine() {
    const p = el("p", undefined, "helper-line"),
      name = M.sounds.find(x => x[0] === only)[1].toLowerCase();
    p.append(
      el("span", "You hear only the " + name + "."),
      button("Hear all the sounds", () => {
        only = "";
        marks();
        tune();
        say.textContent = "You hear all the sounds again.";
        play.focus();
      })
    );
    return p;
  }
  /** Three bars that show how loud a sound is. */
  function bars(level) {
    const box = el("span", undefined, "song-bars");
    box.setAttribute("aria-hidden", "true");
    // One bar for each step up from off.
    for (let i = 1; i <= M.FULL; i++) box.append(el("span", undefined, i <= level ? "is-on" : ""));
    return box;
  }
  /** Shows part 1 or part 2, and plays it when the song is playing. */
  function showPart(n) {
    part = n;
    waiting = 0;
    parts();
    marks();
    say.textContent = M.count(here()) ? partName(n) + "." : partName(n) + " is empty. Tap some pads to add sounds.";
  }
  /** Part 1 and part 2. While the song plays, the other part waits for the first beat (778). */
  function parts() {
    const focus = partBar.contains(document.activeElement) && document.activeElement.dataset.part,
      row = el("div", undefined, "day-actions song-parts");
    row.setAttribute("role", "group");
    row.setAttribute("aria-label", "Parts of the song");
    // A button for each part. The one that waits says so.
    for (const n of [1, 2]) {
      const b = button(partName(n) + (waiting === n ? ", next" : ""), () => {
        if (!songPlayer.playing) return showPart(n);
        waiting = n === part ? 0 : n;
        parts();
        say.textContent = waiting ? partName(n) + " starts when this round ends." : partName(part) + " goes on.";
      });
      b.dataset.part = n;
      b.setAttribute("aria-pressed", String(n === part));
      b.classList.toggle("is-waiting", waiting === n);
      row.append(b);
    }
    partBar.replaceChildren(row);
    if (focus) row.querySelector('[data-part="' + focus + '"]').focus();
  }
  /** Tools for one sound: hear it alone, move it, make it softer (776, 777, 779). And an answer in the last four beats (780). */
  function tune(focus) {
    const name = M.sounds.find(x => x[0] === sound)[1].toLowerCase(),
      row = el("div", undefined, "day-actions"),
      move = el("div", undefined, "day-actions"),
      /** Hears only this sound, or all of them. The beat goes on. */
      alone = button("Hear only this sound", () => {
        only = only === sound ? "" : sound;
        marks();
        tune("alone");
        say.textContent = !only
          ? "You hear all the sounds again."
          : M.levelOf(song, only) === 0
            ? "The " + name + " is off. Make it louder to hear it."
            : "You hear only the " + name + ". The other sounds are still there.";
      }),
      /** Moves the whole row one beat. */
      go = (words, by) =>
        button(words, () => {
          change(M.shift(here(), sound, by));
          say.textContent = "The " + name + " is one beat " + (by > 0 ? "later." : "earlier.");
        });
    alone.dataset.focus = "alone";
    alone.setAttribute("aria-pressed", String(only === sound));
    row.append(alone);
    move.append(go("One beat earlier", -1), go("One beat later", 1));
    tunerBox.replaceChildren(
      el("h4", "Which sound?"),
      pickRow(
        "Which sound?",
        M.sounds.map(([id, n]) => [id, n]),
        () => [sound],
        /** Picks the sound to change. A sound that is heard alone stays alone until someone says so. */
        v => {
          sound = v;
          tune(v);
        }
      ),
      row,
      el("h4", "How loud?"),
      pickRow(
        "How loud?",
        M.volumes.map(([n], i) => [String(i), n]),
        () => [String(M.levelOf(song, sound))],
        /** Makes the sound softer, or as it was. Its pads stay on. */
        v => {
          song = M.setLevel(song, sound, Number(v));
          marks();
          say.textContent =
            "The " + name + (v === "0" ? " is off. Its pads stay as they are." : " is " + M.volumes[v][0].toLowerCase() + " now.");
        }
      ),
      el("h4", "Move it"),
      move,
      el("h4", "Make an answer"),
      el("p", "Beats 5 to 8 can answer beats 1 to 4. Copy them, then change the answer."),
      /** Copies the first half into the last half. Undo brings back only the last half. */
      button("Copy beats 1 to 4", () => {
        const old = here(),
          n = part;
        change(M.reply(old));
        say.textContent = "Beats 5 to 8 are the same as 1 to 4 now. Change the answer any way you like.";
        undoNote("Beats 5 to 8 were changed.", () => {
          song = M.setPart(song, n, M.lastHalf(M.part(song, n), old).beats);
          marks();
        });
      })
    );
    if (focus) tunerBox.querySelector('[data-focus="' + focus + '"],[data-value="' + focus + '"]')?.focus();
  }
  /** A whole other song: part 1 on the screen, and every sound heard. */
  function open(next) {
    song = next;
    part = 1;
    waiting = 0;
    only = "";
    parts();
    marks();
    moods();
    tune();
  }
  /** The band on stage; the screen behind it shows the tune. */
  function paint() {
    const notes = [],
      { beats } = here();
    // The notes the low and high parts play, for the screen behind the band.
    for (let i = 0; i < M.STEPS; i++) {
      if (beats.low[i]) notes.push("CDEGAGED"[i]);
      if (beats.high[i]) notes.push("GAECDEGA"[i]);
    }
    const people = [
      { name: "Nia", feeling: "happy" },
      { name: "Kwame", feeling: "excited" }
    ];
    stage.replaceChildren(sceneWithPeople("music", "role-scene", people, { phase: "evening" }, { notes }));
  }
  /** The three moods, which set the speed and the notes. */
  function moods() {
    moodBar.replaceChildren(
      pageChoices(
        "Mood",
        Object.entries(M.moods).map(([id, m]) => [id, m.name]),
        song.mood,
        /** Changes the song's mood. */
        key => {
          song = { ...song, mood: key };
        }
      )
    );
  }
  /** The songs kept on this device. */
  function shelf() {
    const list = M.load(localStorage);
    saved.replaceChildren(
      el("h3", "My songs"),
      ...(list.length
        ? /** One saved song with open, rename and delete. */
          list.map((s, i) => {
            const row = el("div", undefined, "day-actions");
            row.append(
              /** Opens this saved song. */
              button("Open " + s.name, () => {
                open(M.clean(s));
                say.textContent = s.name + " is open. Press Play.";
                play.focus();
              }),
              /** Deletes this song, with Undo. */
              button("Delete " + s.name, () => {
                const rest = list.filter((_, j) => j !== i);
                M.save(localStorage, rest);
                shelf();
                say.textContent = s.name + " was deleted.";
                saved.querySelector("button")?.focus() ?? play.focus();
                /** Puts the song back. */
                undoNote(s.name + " was deleted.", () => {
                  M.save(localStorage, list);
                  shelf();
                  say.textContent = s.name + " is back.";
                });
              })
            );
            return row;
          })
        : [el("p", "Songs you save show up here.")])
    );
  }
  const how =
      "Tap a box to add a sound. Tap it again to take it away. Each row is one sound, and the beats go from left to right. Press Play to hear it.",
    explain = button("Hear how it works", () => {
      const was = songPlayer.playing;
      if (was) halt();
      say.textContent = how + (was ? " Your beat is still here. Press Play when you want it back." : "");
      practiceAudio.readAuthored(how);
    }),
    tools = el("div", undefined, "day-actions");
  explain.dataset.explicitAudio = "true";
  tools.append(
    play,
    /** Says how it works. The beat stops for it, the pads stay as they are, and only Play brings the beat back (860). */
    explain,
    /** Makes up a song. */
    button("Surprise me", () => {
      open(M.idea(Math.floor(Math.random() * 1e6)));
      say.textContent = "A new song to start from. Change anything you like.";
    }),
    /** Clears the song, with Undo. */
    button("Clear all", () => {
      const old = song;
      open({ ...M.empty(), mood: song.mood });
      say.textContent = "All clear.";
      /** Puts the song back. */
      undoNote("The song was cleared.", () => open(old));
    }),
    /** Saves the song on this device. An empty song asks for a sound first. */
    button("Save this song", () => {
      const list = M.load(localStorage);
      if (!M.count(song) && !M.count(M.part(song, 2))) {
        say.textContent = "Add a sound first.";
        return;
      }
      if (list.length >= M.MAX) {
        say.textContent = "There is room for " + M.MAX + " songs. Delete one first.";
        return;
      }
      let n = list.length + 1;
      // The next number that isn't a song's name yet.
      while (list.some(s => s.name === "Song " + n)) n++;
      if (!M.save(localStorage, [{ ...M.clean(song), name: "Song " + n }, ...list])) {
        say.textContent = "This browser is not saving right now.";
        return;
      }
      photoAlbum.save(
        photoAlbum.add(photoAlbum.load(), {
          key: "song:" + n,
          setting: "music",
          cast: ["Player", "Nia"],
          caption: "Made “Song " + n + "” with the band"
        })
      );
      shelf();
      say.textContent = "Saved as “Song " + n + ".” There is a picture of it in your album, too.";
    })
  );
  const { scene, words } = storySpread(page);
  scene.append(stage, tools, say, moodBar);
  tuner.append(el("summary", "Change one sound"), tunerBox);
  words.append(partBar, helper, lights, grid, tuner);
  page.append(saved);
  moods();
  parts();
  draw();
  tune();
  shelf();
  /** The song stops when reading aloud stops or Stop is pressed. */
  const quiet = () => {
    if (songPlayer.playing) halt();
  };
  addEventListener("practice-speech-end", quiet);
  document.getElementById("audio-stop")?.addEventListener("click", quiet);
  dialog.addEventListener(
    "close",
    /** Closing stops the song and stops listening. */
    () => {
      songPlayer.stop();
      removeEventListener("practice-speech-end", quiet);
      document.getElementById("audio-stop")?.removeEventListener("click", quiet);
    },
    { once: true }
  );
}
