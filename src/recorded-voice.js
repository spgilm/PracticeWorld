/**
 * recorded-voice.js — Cancellable embedded authored media playback and voice diagnostic. Avoid stale callback ownership and keep private draft speech separate.
 * See docs/ARCHITECTURE.md and docs/MODULE_REFERENCE.md for ownership.
 */
(() => {
  "use strict";
  // Original authored "Voice test." rendered locally with eSpeak; no engine bundled.
  // A small embedded MP3 keeps both legacy static-copy and reproducible builds compatible.
  const sample =
    "data:audio/mpeg;base64,SUQzBAAAAAAAIlRTU0UAAAAOAAADTGF2ZjYxLjcuMTAzAAAAAAAAAAAAAAD/4xjEAAy4fjgBSQAAQYuj1QUEjlECBAgQIIkYAAMMLisVk71BWK0eiAEIIAh///+XP6wQid4jD6jiwQ////ww3qOyfAuh5+j/4xjECA4IlqgBjwgAaRTLtC3W+MRX0wP9gkiWVkQ1LrpYQ/S6WVz1CH//+2tQ1T9aWExnWYtESKPR/6P0VZ/fdPAADCNerZj/4xjECg+ZLv2RhzgARm8cfH2pUmVicbHVDEcEg8fJwoLYnLxAbl5jfUDiyG5kT4lOP///////0Ief/b/yl6PpsQoSdoAC/gD/4xjEBg4h8wpZwhAB/xX8QYpeodfwRS/iv83//KX/8xjiTWlMCUj6BQICEu1QRRYdGzmACiFdGOBln8ABH9D6G3vnAAPQ/j//4xjECA8iVu5ZTRAAlBP1CeCVqQSTMx3hbw8H20C4YBvEkbK6nMTX9T/////////////1/VnM9HBCxP+SI/+jWRpbfBo71CL/4xjEBgvQBrgBgBAAb//DQuLNLoQxT0rC3Xf9dFAYBhrpU+b63Np+niqVq/sYAI30KqK+lubq8SzLh7/3qhjf5jDg+L/3V7T/4xjEERFC7rABhxAAcQotGy/VLeyPcrIb/3aqMx6pdTV///6/2W63dvN/3RSorOjrRiXJnz0QPlf6Vhx3wikiFvz81GofHFv/4xjEBw8C5uwBhTgAjr0jowa8Jl0IUYuOGqP2Cjj5L/r/Lf//////ujW+rzlPb0njyEUc3///+qTP/Rh0//zn9Bl1gACAC///4xjEBg0o5u5JyBgAQIf8gUOv+JX+bVuKemuzHiyRpcKStvdXNENUmP///9TjNwkNkVS3//9Kqwk6S1UhAn23QG3KBL7oBN//4xjEDAxYxtlgCIYEWZsnXYwgMZngwmChQJgIGRVKf///uYDLjpUJuIlf///+BYlAUqoXbWTbWgD9ujqxUFKOAoChsFZ46VL/4xjEFQzASwZZQhgC0SsjHrArhQmKwG5ZYRGiTw6AQ0+3b/GREaYaEVmSBf/BuMpA3sofLbfdOl3ze82jurz8Zxns51c1aOv/4xjEHRPrQrQpiBAA0W7H8lt3ZzL//oqtsmnX/znv1hxQAKCenLKhmf6N8piZHOxtf1+vf9P+RBRD5899cXAVAhAQEAYGAQD/4xjECAiYEoUZgxAAFQHfW36vYr/aKt/29f/2rsV//ZsWGv/+tq1qTEFNRTMuMTAwqqqqqkxBTUUzLjEwMKqqqqqqqqqqqqr/4xjEIAAAA0gBwAAAqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqkxBTUUzLjEwMKqqqqqqqqqqqqr/4xjEWwAAA0gAAAAAqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqkxBTUUzLjEwMKqqqqqqqqqqqqr/4xjElgAAA0gAAAAAqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqr/4xjExAAAA0gAAAAAqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqr/4xjExAAAA0gAAAAAqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqr/4xjExAAAA0gAAAAAqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqo=";
  /**
   * Independent media playback diagnostic. No speech API, private text or network.
   * @param {function} factory Creates a media element from the authored data URI.
   * @param {function} notify Reports playback state, not physical audibility.
   * @returns {{play:function,stop:function}} Generation-owned diagnostic.
   */
  function player(factory, notify = () => {}) {
    let active = null;
    let generation = 0;
    /** Stops the test recording. Counting up `generation` makes its callbacks ignore themselves. */
    function stop() {
      generation++;
      if (active) {
        try {
          active.pause();
        } catch {}
        active = null;
      }
    }
    /** Plays the test recording and says what happened: started, blocked, finished or unavailable. */
    function play() {
      stop();
      const owner = generation;
      try {
        const media = factory(sample);
        active = media;
        /** The recording finished: ask whether the words were heard. */
        media.onended = () => {
          if (owner !== generation) return;
          active = null;
          notify("Recorded voice finished. Did you hear the words Voice test?");
        };
        /** The recording failed: stop and say to check the sound output. */
        media.onerror = () => {
          if (owner !== generation) return;
          stop();
          notify("Recorded voice could not play. Check media output.");
        };
        notify("Requesting recorded voice playback.");
        Promise.resolve(media.play()).then(
          /** Playing started: say so. */
          () => {
            if (owner === generation && active === media) notify("Recorded voice playback started. Listen for Voice test.");
          },
          /** The browser blocked playing: stop and say to tap again. */
          () => {
            if (owner !== generation) return;
            stop();
            notify("Recorded voice was blocked. Tap Test recorded voice again.");
          }
        );
        return true;
      } catch {
        stop();
        notify("Recorded voice playback is unavailable.");
        return false;
      }
    }
    return { play, stop };
  }
  const api = { player, sample };
  if (typeof module !== "undefined") module.exports = api;
  else globalThis.recordedVoiceKit = api;
})();
