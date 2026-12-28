/** tone.js — Tone of voice: the same words said different ways. Each item has a caption that
 * describes the tone, so Deaf and hard-of-hearing players can play too. */
const toneGame = (() => {
  const tones = Object.freeze({
    kind: { label: "Kind", face: "happy", caption: "warm, gentle voice" },
    annoyed: { label: "Annoyed", face: "mad", caption: "flat, short, sharp voice" },
    joking: { label: "Joking", face: "excited", caption: "bouncy, playful voice with a laugh" },
    sad: { label: "Sad", face: "sad", caption: "slow, quiet, low voice" }
  });
  /** One line to hear in a tone of voice, frozen: its words, the tone, how fast and how high, who says it, and the face and caption that go with the tone. */
  const it = (text, tone, rate, pitch, who = "Alex") =>
    Object.freeze({ text, tone, rate, pitch, who, face: tones[tone].face, caption: tones[tone].caption });
  const items = Object.freeze([
    it("Nice job.", "kind", 0.95, 1.15),
    it("Nice job.", "annoyed", 1.2, 0.8, "Pat"),
    it("Nice job.", "joking", 1.1, 1.4, "Andre"),
    it("I'm fine.", "sad", 0.75, 0.7, "Mei"),
    it("I'm fine.", "annoyed", 1.25, 0.85, "Lena"),
    it("I'm fine.", "kind", 1, 1.1, "Nia"),
    it("Thanks a lot.", "kind", 0.95, 1.1, "Priya"),
    it("Thanks a lot.", "annoyed", 1.15, 0.8, "Ray"),
    it("Oh, great.", "joking", 1.1, 1.35, "Kwame"),
    it("Oh, great.", "sad", 0.75, 0.75, "Sofia"),
    it("See you later.", "kind", 1, 1.1, "Gus"),
    it("See you later.", "sad", 0.75, 0.7, "Omar")
  ]);
  /** Something else that can sound the same. A voice never proves what someone feels (item 258). */
  const others = Object.freeze({
    kind: "someone who is being polite.",
    annoyed: "someone who is tired or in a hurry.",
    joking: "someone who is nervous.",
    sad: "someone who is sick, or just quiet."
  });
  /** Says whether the picked tone is the right one, and why. */
  const check = (item, pick) =>
    pick === item.tone
      ? {
          ok: true,
          message: "It could be " + tones[item.tone].label.toLowerCase() + ": " + item.caption + ".",
          other: "It could also be this: " + others[item.tone] + " If it matters, ask: “How did you mean that?”"
        }
      : { ok: false, message: "Listen again. It could be that, but look at the face and listen to the speed.", other: "" };
  return { tones, items, others, check };
})();
if (typeof module === "object" && module.exports) module.exports = toneGame;
else globalThis.toneGame = toneGame;
