/**
 * story-voice.js — Recorded narration for stories (roadmap item 93). One small MP3 per story; the index says where each line starts.
 * Lines without a recording, changed lines, simpler wording and offline use fall back to the device's own voice.
 */
const storyVoiceKit = (() => {
  "use strict";
  /** Short hash (FNV-1a) of the exact words. */
  function keyFor(text) {
    let h = 0x811c9dc5;
    // Mix each byte of the words into the number, the FNV-1a way.
    for (const c of new TextEncoder().encode(String(text))) h = Math.imul(h ^ c, 0x01000193) >>> 0;
    return h.toString(36);
  }
  /** Where a line sits in its story's recording, in seconds, or null. `packed` is "key,start,length key,start,length". */
  function find(packed, text) {
    const key = keyFor(text);
    const hit = String(packed || "")
      .split(" ")
      .find(part => part.startsWith(key + ","));
    if (!hit) return null;
    const [, start, length] = hit.split(",").map(Number);
    return { start: start / 100, length: length / 100 };
  }
  /** Which word is being said, judged by its share of the letters. Sentence ends count as a short pause. Returns a character position. */
  function wordAt(text, part) {
    const words = [...text.matchAll(/\S+/g)],
      weight = w => w.length + (/[.!?]["”’)]*$/.test(w) ? 6 : /[,;:]$/.test(w) ? 3 : 1);
    const total = words.reduce((n, w) => n + weight(w[0]), 0);
    let sum = 0;
    // Add up word weights until the share of the line played is passed; that word is the one being said.
    for (const w of words) {
      sum += weight(w[0]);
      if (part * total < sum) return w.index;
    }
    return words.at(-1)?.index ?? 0;
  }
  return { keyFor, find, wordAt };
})();
if (typeof module === "object" && module.exports) module.exports = storyVoiceKit;

if (typeof window !== "undefined")
  /** Plays recorded narration for story lines, with the words highlighted as they are said. */
  globalThis.storyVoice = (() => {
    "use strict";
    const on = practiceSettings.choice("practiceworld.story-voice.v1", "recorded", ["recorded", "device"]);
    let media = null,
      run = 0,
      frame = 0,
      cancelLine = null;
    const files = new Map();
    /** Stops the narration and any highlighting. */
    function stop() {
      run++;
      cancelAnimationFrame(frame);
      cancelLine?.();
      if (media) {
        media.pause();
        media = null;
      }
    }
    const tell = (name, detail) => dispatchEvent(new CustomEvent(name, { detail }));
    /** The story's recording, fetched once and kept for later lines. */
    async function source(id) {
      if (!files.has(id)) {
        const path = "media/voices/stories/" + id + ".mp3",
          /** Fetches the recording and keeps it as a local address. A failed fetch throws. */
          get = async url => {
            const r = await fetch(url);
            if (!r.ok) throw new Error(url);
            return URL.createObjectURL(await r.blob());
          };
        files.set(
          id,
          get(practiceLoader.assetUrl(path)).catch(() => get(path))
        );
        files.get(id).catch(() => files.delete(id));
      }
      return files.get(id);
    }
    /** Plays one line from a story's file. Resolves when it ends. */
    function play(url, at, text, mine) {
      /** Plays the line's slice of the recording: seeks to its start, highlights words as it goes, and stops at its end. */
      return new Promise((resolve, reject) => {
        media = new Audio(url);
        const sound = media;
        sound.preservesPitch = true;
        sound.playbackRate = Math.max(0.6, Math.min(1.4, Number(document.getElementById("audio-rate")?.value) || 1));
        let last = -1,
          settled = false,
          requested = false;
        const timer = setTimeout(() => finish(new Error("audio start timed out")), 8000);
        /** Ends one line, once: stops the sound, the timer and the highlight, then resolves, or rejects with the error. */
        function finish(error) {
          if (settled) return;
          settled = true;
          clearTimeout(timer);
          cancelAnimationFrame(frame);
          sound.onloadedmetadata = sound.onseeked = sound.onerror = null;
          sound.pause();
          if (cancelLine === cancel) cancelLine = null;
          if (media === sound) media = null;
          if (error) reject(error);
          else resolve();
        }
        /** Stops this line now. */
        function cancel() {
          finish();
        }
        cancelLine = cancel;
        /** Highlights the word being said, frame by frame, until the line ends. */
        const tick = () => {
          if (mine !== run) return finish();
          const part = (sound.currentTime - at.start) / at.length,
            index = storyVoiceKit.wordAt(text, Math.max(0, Math.min(0.999, part)));
          if (index !== last && !sound.paused) {
            last = index;
            tell("practice-speech-word", { text, index });
          }
          if (part >= 1 || sound.ended) return finish();
          frame = requestAnimationFrame(tick);
        };
        /** Starts the sound once and the highlighting with it. If the browser refuses to play, the line ends with that error. */
        const start = () => {
          if (requested || settled || mine !== run) return;
          requested = true;
          /** Playing started: stop the start timer and begin highlighting. */
          sound.play().then(() => {
            if (settled) return;
            clearTimeout(timer);
            tick();
          }, finish);
        };
        sound.onerror = () => finish(new Error("audio"));
        sound.onseeked = start;
        /** Once the file's details are known, seek to the line's start. At time 0 seeking sends no event, so start at once. */
        sound.onloadedmetadata = () => {
          // The first slice can start at zero, when seeking emits no event.
          if (Math.abs(sound.currentTime - at.start) < 0.02) start();
          else sound.currentTime = at.start;
        };
      });
    }
    /**
     * Reads story lines in the recorded voice. Returns false when any line has no recording, so the caller can use the device's voice.
     * @param {string} id Story id.
     * @param {string[]} texts Lines to read, in order.
     */
    async function read(id, texts) {
      if (on.get() !== "recorded") return false;
      practiceAudio.stop();
      const mine = run;
      try {
        await practiceLoader.loadGroup("storyVoice");
        if (mine !== run) return true;
        const found = texts.map(t => storyVoiceKit.find(globalThis.storyVoiceIndex[id], t));
        if (found.some(f => !f)) return false;
        const url = await source(id);
        if (mine !== run) return true;
        // Play each line in turn, stopping if something newer starts.
        for (let i = 0; i < texts.length && mine === run; i++) await play(url, found[i], texts[i], mine);
        if (mine === run) {
          media = null;
          tell("practice-speech-end");
        }
        return true;
      } catch {
        return mine !== run;
      }
    }
    // Any other speech or the Stop button ends the recording.
    practiceSettings.register({
      id: "story-voice",
      group: "Reading and touch",
      label: "Story voice",
      type: "select",
      options: [
        ["recorded", "Recorded voice"],
        ["device", "My device's voice"]
      ],
      get: on.get,
      /** Switching between the recorded voice and the device voice stops what is playing. */
      set: v => {
        stop();
        on.set(v);
      }
    });
    return { read, stop, playing: () => !!media };
  })();
