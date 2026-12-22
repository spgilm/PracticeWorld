/**
 * ai-partner.js — An optional on-device practice partner. A supporter turns it on. It runs only
 * on this device (WebLLM with a small model, loaded from free CDNs); nothing is sent to a server
 * and the chat is never saved. Replies are checked and kept short. Without WebGPU it falls back to
 * the conversation simulator.
 */
const aiPartner = (() => {
  const MODEL = "Qwen2.5-0.5B-Instruct-q4f16_1-MLC",
    MAX_TURNS = 20,
    MAX_WORDS = 40;
  const scenes = Object.freeze({
    cafe: {
      title: "Order at the café",
      role: "a friendly café worker named Morgan",
      place: "a small town café",
      topic: "taking a food and drink order",
      opener: "Hi! Welcome in. What can I get for you?"
    },
    coworker: {
      title: "Chat with a coworker",
      role: "a friendly coworker named Alex at a grocery store",
      place: "the break room at work",
      topic: "friendly small talk on a lunch break",
      opener: "Hey! How's your shift going?"
    },
    store: {
      title: "Ask for help at the store",
      role: "a helpful store clerk named Casey",
      place: "a grocery store",
      topic: "helping a shopper find things",
      opener: "Hi there! Can I help you find something?"
    }
  });
  /** The fixed instructions for a scene. The rules are the same for every scene. */
  function buildPrompt(sceneId) {
    const s = scenes[sceneId];
    if (!s) throw new Error("Unknown scene");
    return [
      "You are " + s.role + " in " + s.place + ". This is practice for an adult who is learning everyday conversation skills.",
      "Rules: Reply in 1 or 2 short sentences. Use plain, simple words. Be kind and patient. Stay on the topic of " + s.topic + ".",
      "Never ask for personal information such as a full name, address, phone number, passwords or money details.",
      "If the person goes off topic, gently bring the talk back to " + s.topic + ". Do not give medical, legal or money advice."
    ].join("\n");
  }
  const blocked = [
    "kill",
    "suicide",
    "sex",
    "drug",
    "weapon",
    "gun",
    "password",
    "address",
    "social security",
    "credit card",
    "bank account",
    "naked",
    "hate"
  ];
  /** Checks a reply: unsafe words are replaced with a friendly redirect; long replies are trimmed. */
  function filterReply(text, sceneId = "cafe") {
    const s = scenes[sceneId] || scenes.cafe;
    const clean = String(text || "")
      .replace(/\s+/g, " ")
      .trim();
    if (!clean || blocked.some(w => clean.toLowerCase().includes(w))) return { text: "Let's get back to " + s.topic + ".", blocked: true };
    const words = clean.split(" ");
    return { text: words.length > MAX_WORDS ? words.slice(0, MAX_WORDS).join(" ") + "…" : clean, blocked: false };
  }
  /** A chat that keeps at most MAX_TURNS of the person's turns. */
  function canTalk(history) {
    return history.filter(m => m.role === "user").length < MAX_TURNS;
  }
  const supported = () => typeof navigator !== "undefined" && !!navigator.gpu;
  return { MODEL, MAX_TURNS, MAX_WORDS, scenes, buildPrompt, blocked, filterReply, canTalk, supported };
})();
if (typeof module === "object" && module.exports) module.exports = aiPartner;
else globalThis.aiPartner = aiPartner;
