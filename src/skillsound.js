/**
 * skillsound.js — Local optional synthesized activity cues. Stop pending sound on pause or screen changes; never require audio to complete an action.
 * See docs/ARCHITECTURE.md and docs/MODULE_REFERENCE.md for ownership.
 */
(() => {
  "use strict";
  // Optional local Web Audio cues. Generation ownership prevents delayed audio unlock from playing stale sounds.
  const frequencies = { pick: 330, place: 440, remove: 290, return: 260, test: 523.25 };
  /** The tone for an action, or null when it has none. */
  function frequency(action) {
    return Object.hasOwn(frequencies, action) ? frequencies[action] : null;
  }
  /** A player for the short sounds of hands-on skills. It respects the sound setting and says when sound can't start. */
  function player(factory, enabled = () => true, notify = () => {}) {
    let context = null,
      active = null,
      generation = 0;
    // Invalidate both pending resume callbacks and active oscillators.
    function stop() {
      generation++;
      if (active) {
        try {
          active.stop();
        } catch {}
        active = null;
      }
    }
    /** Plays the sound for one action, if sound is on. */
    function play(action) {
      const f = frequency(action);
      if (!f || !enabled()) return false;
      stop();
      const owner = generation;
      try {
        context = context || factory();
        if (!context) {
          notify("Sound effects are unavailable in this browser.");
          return false;
        }
        /** Plays the tone once the audio is running. A newer sound cancels this one. */
        function cue() {
          if (owner !== generation || !enabled()) return false;
          if (context.state !== "running") {
            notify("Sound is still blocked. Tap Test sounds again.");
            return false;
          }
          try {
            const o = context.createOscillator(),
              g = context.createGain(),
              now = context.currentTime,
              duration = action === "test" ? 0.35 : 0.16;
            o.type = "sine";
            o.frequency.value = f;
            g.gain.setValueAtTime(action === "test" ? 0.15 : 0.1, now);
            g.gain.exponentialRampToValueAtTime(0.001, now + duration);
            o.connect(g).connect(context.destination);
            active = o;
            /** When the tone ends, unplug it and forget it. */
            o.onended = () => {
              try {
                o.disconnect();
                g.disconnect();
              } catch {}
              if (active === o) active = null;
            };
            o.start(now);
            o.stop(now + duration + 0.01);
            if (action === "test") notify("Test tone requested. If silent, check device media volume and audio output.");
            return true;
          } catch {
            notify("Sound effects could not start.");
            return false;
          }
        }
        if (context.state === "running") return cue();
        /** Wake the audio first; if the browser blocks it, say how to try again. */
        Promise.resolve(context.resume()).then(cue, () => {
          if (owner === generation) notify("Sound playback was blocked. Tap Test sounds again.");
        });
        return true;
      } catch {
        notify("Sound effects are unavailable in this browser.");
        return false;
      }
    }
    return { play, stop };
  }
  if (typeof module !== "undefined") {
    module.exports = { frequency, player };
    return;
  }
  const enabled = document.getElementById("scene-sound"),
    status = document.getElementById("sound-status");
  const p = player(
    /** Makes the audio context, or null when the browser has none. */
    () => {
      const AC = window.AudioContext || window.webkitAudioContext;
      return AC ? new AC() : null;
    },
    () => enabled.checked && !document.hidden && !document.querySelector("dialog.quiet-space[open]"),
    t => (status.textContent = t)
  );
  /** Turning sounds on plays a test tone; turning them off stops any tone. */
  enabled.addEventListener("change", () => {
    if (enabled.checked) p.play("test");
    else {
      p.stop();
      status.textContent = "Activity sounds off.";
    }
  });
  /** Test sounds: turns sounds on and plays the test tone. */
  document.getElementById("audio-test-sound").addEventListener("click", () => {
    enabled.checked = true;
    p.play("test");
  });
  /** When the page is hidden, stop any tone. */
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) p.stop();
  });
  globalThis.skillSound = p;
})();
