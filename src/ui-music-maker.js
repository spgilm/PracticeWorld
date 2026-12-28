/** ui-music-maker.js — Tap pads to build a song and play it (roadmap item 171). A light moves over the beats for people who don't hear it. */
const songPlayer = (() => {
  "use strict";
  let ctx = null,
    timer = null,
    noise = null,
    out = null;
  /** Plays one sound of the song at time `when`, shaped for the chosen mood. Claps and shakers use noise; the drum, bass and notes use tones. */
  function hit(id, step, when, mood) {
    const gain = ctx.createGain();
    gain.connect(out);
    /** Shapes how loud a sound is: quick to start, fading out over `length`. */
    const env = (peak, length) => {
      gain.gain.setValueAtTime(0, when);
      gain.gain.linearRampToValueAtTime(peak, when + 0.008);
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
  /** Loops the song until stop(). `get` returns the song as it is now, so changes are heard right away. */
  function start(get, onStep) {
    stop();
    const Kind = globalThis.AudioContext || globalThis.webkitAudioContext;
    let step = 0,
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
      const song = get(),
        mood = musicMaker.moods[song.mood],
        gap = 30 / mood.bpm;
      /** Play each sound that is on at this step. */
      if (ctx && out) for (const [id] of musicMaker.sounds) if (song.beats[id][step]) hit(id, step, Math.max(next, ctx.currentTime), mood);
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
    beat = -1;
  const say = el("p", "Tap the boxes to add or take away a sound. Press Play, and the beat goes round and round.", "vs-note");
  say.setAttribute("role", "status");
  const stage = el("div", undefined, "song-stage"),
    lights = el("div", undefined, "song-lights"),
    grid = el("div", undefined, "song-grid"),
    moodBar = el("div"),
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
  /** Stops the song and turns the light off. */
  function halt() {
    songPlayer.stop();
    beat = -1;
    light();
    play.textContent = "Play";
    stage.classList.remove("is-playing");
  }
  /** Plays the song round and round. A pad changed while it plays is heard right away. */
  function begin() {
    stopSpeech();
    songPlayer.start(
      () => song,
      /** At each step: light the beat, and shake if asked and there is a sound. */
      step => {
        beat = step;
        light();
        // A short shake on each beat that has a sound, on a phone that can (item 413).
        if (feel && Object.values(song.beats).some(row => row[step])) navigator.vibrate(35);
      }
    );
    play.textContent = "Stop";
    stage.classList.add("is-playing");
    say.textContent = M.count(song) ? "Playing. You can change it while it plays." : "It’s quiet. Tap some pads to add sounds.";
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
        row.append(el("span", name, "song-name"));
        const pads = el("div", undefined, "song-pads");
        // A pad for each beat of this sound.
        for (let i = 0; i < M.STEPS; i++) {
          const b = button(
            "",
            /** Turns this pad on or off. */
            () => {
              song = M.toggle(song, id, i);
              b.setAttribute("aria-pressed", String(song.beats[id][i]));
              paint();
            },
            "song-pad"
          );
          b.dataset.step = i;
          b.setAttribute("aria-label", name + ", beat " + (i + 1));
          b.setAttribute("aria-pressed", String(song.beats[id][i]));
          pads.append(b);
        }
        row.append(pads);
        return row;
      })
    );
    light();
    paint();
  }
  /** The band on stage; the screen behind it shows the tune. */
  function paint() {
    const notes = [];
    // The notes the low and high parts play, for the screen behind the band.
    for (let i = 0; i < M.STEPS; i++) {
      if (song.beats.low[i]) notes.push("CDEGAGED"[i]);
      if (song.beats.high[i]) notes.push("GAECDEGA"[i]);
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
                song = M.clean(s);
                draw();
                moods();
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
  const tools = el("div", undefined, "day-actions");
  tools.append(
    play,
    /** Makes up a song. */
    button("Surprise me", () => {
      song = M.idea(Math.floor(Math.random() * 1e6));
      draw();
      moods();
      say.textContent = "A new song to start from. Change anything you like.";
    }),
    /** Clears the song, with Undo. */
    button("Clear all", () => {
      const old = song;
      song = { ...M.empty(), mood: song.mood };
      draw();
      say.textContent = "All clear.";
      /** Puts the song back. */
      undoNote("The song was cleared.", () => {
        song = old;
        draw();
      });
    }),
    /** Saves the song on this device. An empty song asks for a sound first. */
    button("Save this song", () => {
      const list = M.load(localStorage);
      if (!M.count(song)) {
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
      if (!M.save(localStorage, [{ ...song, name: "Song " + n }, ...list])) {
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
  words.append(lights, grid);
  page.append(saved);
  moods();
  draw();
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
