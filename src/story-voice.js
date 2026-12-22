/**
 * story-voice.js — Recorded narration for stories (roadmap item 93). One small MP3 per story; the index says where each line starts.
 * Lines without a recording, changed lines, simpler wording and offline use fall back to the device's own voice.
 */
const storyVoiceKit = (() => {
  "use strict";
  /** Short hash (FNV-1a) of the exact words. */
  function keyFor(text) {
    let h = 0x811c9dc5;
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
  globalThis.storyVoice = (() => {
    "use strict";
    const on = practiceSettings.choice("practiceworld.story-voice.v1", "recorded", ["recorded", "device"]);
    let media = null,
      run = 0,
      frame = 0;
    const files = new Map();
    function stop() {
      run++;
      cancelAnimationFrame(frame);
      if (media) {
        media.pause();
        media = null;
      }
    }
    const tell = (name, detail) => dispatchEvent(new CustomEvent(name, { detail }));
    async function source(id) {
      if (!files.has(id)) {
        const path = "media/voices/stories/" + id + ".mp3",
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
      return new Promise((resolve, reject) => {
        media = new Audio(url);
        const sound = media;
        sound.preservesPitch = true;
        sound.playbackRate = Math.max(0.6, Math.min(1.4, Number(document.getElementById("audio-rate")?.value) || 1));
        let last = -1;
        const tick = () => {
          if (mine !== run) return resolve();
          const part = (sound.currentTime - at.start) / at.length,
            index = storyVoiceKit.wordAt(text, Math.max(0, Math.min(0.999, part)));
          if (index !== last && !sound.paused) {
            last = index;
            tell("practice-speech-word", { text, index });
          }
          if (part >= 1 || sound.ended) {
            sound.pause();
            return resolve();
          }
          frame = requestAnimationFrame(tick);
        };
        sound.onerror = () => reject(new Error("audio"));
        sound.onloadedmetadata = () => {
          sound.currentTime = at.start;
        };
        sound.onseeked = () => {
          sound.onseeked = null;
          sound.play().then(tick, reject);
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
        const found = texts.map(t => storyVoiceKit.find(globalThis.storyVoiceIndex[id], t));
        if (found.some(f => !f)) return false;
        const url = await source(id);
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
      set: v => {
        stop();
        on.set(v);
      }
    });
    return { read, stop, playing: () => !!media };
  })();
