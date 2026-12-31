/** Gentle interface and place sounds made with the Web Audio API: no sound files, nothing to download.
 * Off by default. A person can still request a preview. Stop and Quiet space cancel pending starts. */
const soundFx = (() => {
  "use strict";
  const KEY = "practiceworld.sounds.v1";
  // Short tones: [oscillator type, start Hz, end Hz, seconds, peak gain]
  const tones = {
    tap: ["sine", 660, 520, 0.07, 0.05],
    chime: ["triangle", 880, 1320, 0.45, 0.07],
    whoosh: ["sine", 320, 140, 0.22, 0.035],
    ring: ["square", 880, 880, 0.18, 0.03],
    // Small sounds inside a place (place-sounds.js). All softer than a chime.
    clatter: ["triangle", 2300, 1500, 0.08, 0.016],
    beep: ["square", 1040, 1040, 0.09, 0.008],
    ding: ["sine", 1180, 880, 0.5, 0.022],
    bird: ["sine", 2300, 3100, 0.16, 0.014],
    tick: ["triangle", 1500, 900, 0.03, 0.01],
    thud: ["sine", 92, 48, 0.16, 0.04],
    murmur: ["triangle", 190, 150, 0.3, 0.016],
    // Only by request in the salon. A short motor buzz without an abrupt start or stop.
    clippers: ["sawtooth", 113, 121, 0.36, 0.014]
  };
  // Ambient beds per place: filtered noise (center Hz, Q, gain) plus optional chirps for birds.
  const ambience = {
    cafe: { noise: [900, 0.7, 0.018] },
    store: { noise: [300, 0.5, 0.014] },
    checkout: { noise: [300, 0.5, 0.014] },
    park: { noise: [2200, 0.4, 0.008], chirps: true },
    garden: { noise: [2200, 0.4, 0.008], chirps: true },
    yard: { noise: [2200, 0.4, 0.008], chirps: true },
    street: { noise: [500, 0.4, 0.016] },
    bus: { noise: [180, 0.6, 0.02] },
    library: { noise: [1200, 0.8, 0.005] },
    laundromat: { noise: [220, 1.2, 0.02] },
    warehouse: { noise: [160, 0.6, 0.018] },
    kitchen: { noise: [700, 0.6, 0.01] }
  };
  /** The kinds of sounds, each with its own switch. Reading aloud is separate and has its own controls. */
  const kinds = Object.freeze([
    ["taps", "Taps on buttons"],
    ["chimes", "Chimes and rings"],
    ["places", "Sounds of a place"]
  ]);
  const kindOf = name => (name === "tap" ? "taps" : ["chime", "whoosh", "ring"].includes(name) ? "chimes" : "places");
  /** The saved sound settings, or the defaults when nothing is saved or storage fails. */
  const settings = () => {
    try {
      const v = JSON.parse(localStorage.getItem(KEY) || "{}");
      return {
        on: v.on === true,
        volume: Number.isFinite(v.volume) ? Math.min(1, Math.max(0, v.volume)) : 0.6,
        // Each kind can be off on its own (item 288).
        off: Array.isArray(v.off) ? v.off.filter(k => kinds.some(([id]) => id === k)) : []
      };
    } catch {
      return { on: false, volume: 0.6, off: [] };
    }
  };
  /** Saves the sound settings. A browser that won't store them changes nothing. */
  const save = v => {
    try {
      localStorage.setItem(KEY, JSON.stringify(v));
    } catch {}
  };
  let ctx = null,
    bed = null,
    pending = null,
    generation = 0,
    hushed = false,
    ducked = false;
  const active = new Set();
  /** Tells the page that the place sound started, stopped or was blocked, so its button can show it. */
  const changed = (blocked = false) => {
    if (typeof document !== "undefined" && typeof CustomEvent === "function")
      document.dispatchEvent(new CustomEvent("practice-place-sound", { detail: { blocked } }));
  };
  const quiet = () => typeof document !== "undefined" && (document.hidden || !!document.querySelector("dialog.quiet-space[open]"));
  /** `asked` is true when the person just pressed Play for this sound, so the setting does not need to be on. */
  function context(asked) {
    if (!(asked || settings().on) || (typeof AudioContext === "undefined" && typeof webkitAudioContext === "undefined")) return null;
    if (quiet()) return null;
    try {
      if (!ctx || ctx.state === "closed") ctx = new (globalThis.AudioContext || globalThis.webkitAudioContext)();
      return ctx;
    } catch {
      return null;
    }
  }
  /** Quiet for everything nobody asked for, for one visit (841). A sound someone presses Play for still plays. */
  const hush = on => {
    hushed = on;
  };
  const GAMES = "practiceworld.quiet-games.v1";
  /** The games that are quiet on this device (856). Reading aloud isn't one of these sounds. */
  const quietGames = () => {
    try {
      const list = JSON.parse(localStorage.getItem(GAMES) || "[]");
      return Array.isArray(list) ? list.filter(id => /^[a-z-]{1,20}$/.test(id)) : [];
    } catch {
      return [];
    }
  };
  /** Makes one game quiet, or gives it its sounds back. The other games keep theirs. */
  const setQuietGame = (id, on) => {
    try {
      localStorage.setItem(GAMES, JSON.stringify([...quietGames().filter(g => g !== id), ...(on ? [id] : [])]));
    } catch {}
  };
  /** Play a short named tone. An optional signal cancels just this tone, including a delayed device start. */
  function play(name, { asked = false, busy = 1, signal, blocked, game } = {}) {
    if (signal?.aborted || (!asked && (hushed || (game && quietGames().includes(game))))) return false;
    if (!asked && settings().off.includes(kindOf(name))) return false;
    const t = tones[name],
      c = t && context(asked);
    if (!c) return false;
    const owner = generation,
      requested = Date.now();
    /** Plays the tone once audio is running, unless it was cancelled, the scene changed, Quiet is on or it waited too long. */
    function start() {
      if (signal?.aborted || owner !== generation || quiet() || c.state !== "running" || Date.now() - requested > 400) return false;
      if (!asked && (!settings().on || settings().off.includes(kindOf(name)))) return false;
      return playTone(c, t, busy, signal);
    }
    try {
      if (c.state === "running") return start();
      // A delayed button tap would sound like feedback for a different action.
      Promise.resolve(c.resume())
        .then(start)
        .catch(() => false)
        .then(ok => {
          if (!ok && blocked && !signal?.aborted && owner === generation && !quiet()) blocked();
        });
      return true;
    } catch {
      return false;
    }
  }
  /** Track a short cue until it finishes so Stop can silence a cue already in progress. */
  function playTone(c, t, busy, signal) {
    const [type, f0, f1, dur, peak] = t,
      now = c.currentTime,
      osc = c.createOscillator(),
      gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(f0, now);
    osc.frequency.exponentialRampToValueAtTime(f1, now + dur);
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(peak * settings().volume * (ducked ? 0.3 : 1) * Math.min(busy, 1.6), now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(gain).connect(c.destination);
    /** Stops this tone early. */
    const cancel = () => {
      try {
        osc.stop();
      } catch {}
    };
    /** When a tone ends, forget it. */
    osc.onended = () => {
      active.delete(osc);
      signal?.removeEventListener("abort", cancel);
    };
    osc.start(now);
    active.add(osc);
    osc.stop(now + dur + 0.02);
    signal?.addEventListener("abort", cancel, { once: true });
    return true;
  }
  /** How loud a place is: its own level, times how busy it is, never over the most it may be. */
  const loudness = (recipe, busy = 1, most = 0.03) => Math.min(recipe.noise[2] * busy, most);
  /**
   * Start the quiet background sound for a place; replaces any current one.
   * @param {string} kind Place id.
   * @param {{recipe?:object,busy?:number,most?:number,asked?:boolean}} how A fuller recipe and level from place-sounds.js.
   * @returns {boolean} True while starting or playing. Only playing() confirms a running source.
   */
  function ambient(kind, { recipe = ambience[kind], busy = 1, most, asked = false } = {}) {
    const replaced = endBed();
    const c = recipe && (asked || (!hushed && !settings().off.includes("places"))) && context(asked);
    if (!c) {
      if (replaced) changed();
      return false;
    }
    const owner = generation;
    /** A delayed unlock belongs only to this request, even if another place uses the same context. */
    function finish(ok) {
      if (generation !== owner) return false;
      if (pending) clearTimeout(pending.timer);
      pending = null;
      if (ok && c.state === "running" && !quiet() && (asked || (settings().on && !settings().off.includes("places")))) {
        try {
          return startBed(c, recipe, busy, most, asked);
        } catch {
          endBed();
        }
      }
      generation++;
      changed(true);
      return false;
    }
    if (c.state === "running") return finish(true);
    pending = { timer: setTimeout(() => finish(false), 4000) };
    try {
      Promise.resolve(c.resume()).then(
        () => finish(true),
        () => finish(false)
      );
      changed();
      return true;
    } catch {
      return finish(false);
    }
  }
  /** Allocate the background and its timers only after the device allows audio. */
  function startBed(c, recipe, busy, most, asked) {
    const buffer = c.createBuffer(1, c.sampleRate * 2, c.sampleRate),
      data = buffer.getChannelData(0);
    // Fill two seconds of sound with random noise, the base of a place's background sound.
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    const src = c.createBufferSource();
    src.buffer = buffer;
    src.loop = true;
    const filter = c.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = recipe.noise[0];
    filter.Q.value = recipe.noise[1];
    const gain = c.createGain(),
      level = loudness(recipe, busy, most);
    gain.gain.value = level * settings().volume * (ducked ? 0.3 : 1);
    src.connect(filter).connect(gain).connect(c.destination);
    const timers = [];
    bed = { src, gain, timers, level };
    src.start();
    if (recipe.swell) {
      const lfo = c.createOscillator(),
        depth = c.createGain();
      lfo.frequency.value = 1 / recipe.swell;
      bed.depth = depth;
      depth.gain.value = gain.gain.value * 0.3;
      lfo.connect(depth).connect(gain.gain);
      lfo.start();
      /** Stops the slow wobble in the sound when the background ends. */
      timers.push(() => {
        try {
          lfo.stop();
        } catch {}
      });
    }
    /** Plays `tone` now and then: every few seconds (sooner when the place is busy), each time only by chance, until the scene’s sound stops. */
    const again = (tone, seconds, chance) => {
      const id = setInterval(
        /** Each time, play the tone only by chance, so the place doesn't sound like a clock. */
        () => {
          if (Math.random() < chance) play(tone, { asked, busy });
        },
        (seconds * 1000) / Math.max(0.5, busy)
      );
      timers.push(() => clearInterval(id));
    };
    if (recipe.chirps) again("bird", 5.2, 0.5);
    // Start each extra sound a place has, such as a bell or a bird, on its own timer.
    for (const [tone, seconds, chance] of recipe.extras || []) again(tone, seconds, chance);
    changed();
    return true;
  }
  /** Invalidate outstanding device requests before releasing any of their sources. */
  function endBed() {
    generation++;
    const waiting = !!pending;
    if (pending) clearTimeout(pending.timer);
    pending = null;
    // Stop every tone that is still playing.
    for (const osc of active) {
      try {
        osc.stop();
      } catch {}
    }
    active.clear();
    if (!bed) return waiting;
    try {
      bed.src.stop();
    } catch {}
    // Stop every timer of the background sound.
    for (const end of bed.timers) end();
    bed = null;
    return true;
  }
  /** Stops the place sound and tells the page. */
  function stopAmbient() {
    if (endBed()) changed();
  }
  /** Lower the background while speech plays. */
  function duck(on) {
    ducked = on;
    if (!bed || !ctx) return;
    const target = bed.level * settings().volume * (on ? 0.3 : 1);
    bed.gain.gain.setTargetAtTime(target, ctx.currentTime, 0.1);
    bed.depth?.gain.setTargetAtTime(target * 0.3, ctx.currentTime, 0.1);
  }
  const api = {
    KEY,
    kinds,
    kindOf,
    tones,
    ambience,
    settings,
    save,
    play,
    ambient,
    stopAmbient,
    duck,
    hush,
    quietGames,
    setQuietGame,
    loudness,
    pending: () => !!pending,
    playing: () => !!bed,
    hasContext: () => !!ctx
  };
  if (typeof module !== "undefined") module.exports = api;
  globalThis.soundFx = api;
  if (typeof document !== "undefined") {
    /** While someone is speaking, play sounds more quietly. */
    addEventListener("practice-speech-word", () => {
      if (!ducked) duck(true);
    });
    addEventListener("practice-speech-end", () => duck(false));
    /** When the page is hidden, stop the place sound. */
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) stopAmbient();
    });
    // Soft tap on any button press, only when sounds are on.
    document.addEventListener(
      "click",
      event => {
        const b = event.target.closest?.("button");
        if (b && !b.matches("#audio-stop, #quiet-space, #audio-start.is-on, [data-silent], [aria-label='Quiet space']"))
          play("tap", { game: b.closest("[data-game]")?.dataset.game });
      },
      true
    );
  }
  if (globalThis.practiceSettings) {
    practiceSettings.register({
      id: "sounds",
      label: "Gentle sounds (taps, chimes and place sounds)",
      type: "toggle",
      get: () => settings().on,
      /** Turning gentle sounds off also stops the place sound. */
      set: on => {
        save({ ...settings(), on });
        hush(false);
        if (!on) stopAmbient();
      }
    });
    // A switch in Settings for each kind of sound.
    for (const [id, label] of kinds)
      practiceSettings.register({
        id: "sound-" + id,
        label: label + " (when gentle sounds are on)",
        type: "toggle",
        get: () => !settings().off.includes(id),
        /** Turns one kind of sound on or off; turning place sounds off stops them now. */
        set: on => {
          const off = settings().off.filter(k => k !== id);
          save({ ...settings(), off: on ? off : [...off, id] });
          if (!on && id === "places") stopAmbient();
        }
      });
    practiceSettings.register({
      id: "sound-volume",
      label: "Sound volume",
      type: "select",
      options: [
        ["0.3", "Quiet"],
        ["0.6", "Medium"],
        ["1", "Loud"]
      ],
      get: () => String(settings().volume),
      /** Changes the volume and applies it to what is playing. */
      set: v => {
        save({ ...settings(), volume: Number(v) });
        duck(ducked);
      }
    });
  }
  return api;
})();
