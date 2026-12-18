/**
 * character.js — Bounded communication intent matching and authored response/pose selection. Not unrestricted natural-language understanding.
 * See docs/ARCHITECTURE.md and docs/MODULE_REFERENCE.md for ownership.
 */
(() => {
  "use strict";
  // Exact, authored communication intents; never retain participant input.
  const phrases = Object.freeze({
    repeat: ["please repeat that", "repeat that", "say that again"],
    rephrase: ["can you explain another way", "please explain another way", "another way"],
    repair: ["that's not what i meant", "you misunderstood", "i meant something else"],
    independent: ["i want to try myself", "i can try myself", "myself"],
    stop: ["stop talking", "no more questions", "i would like to stop"]
  });

  /**
   * Normalize a validated transient message for exact authored phrase matching.
   * Retains internal punctuation; does not store or transmit the original message.
   * @param {string} value Validated message.
   * @returns {string} Case, spacing, apostrophe and terminal-punctuation normalized text.
   */
  function normalizeMessage(value) {
    return value.trim().toLowerCase().replace(/[’]/g, "'")
      .replace(/[.!?,]+$/g, "").replace(/\s+/g, " ");
  }

  /**
   * @param {string} value Transient participant message.
   * @returns {string|null} Exact authored intent, not a probabilistic inference.
   */
  function intent(value) {
    if (typeof value !== "string") return null;
    const text = normalizeMessage(value);
    return Object.keys(phrases).find(kind => phrases[kind].includes(text)) || null;
  }

  /**
   * Resolve explicit requests without changing the fictional activity or retaining input.
   * @param {object} state Conversation with previous authored reply.
   * @param {string} value Transient message.
   * @param {object} context Authored alternative explanation and role constraints.
   * @returns {object|null} Authored reply or null to delegate to existing rules.
   */
  function respond(state, value, context) {
    const kind = intent(value);
    if (kind === "repeat") return { text: state.reply, pose: "listening", paused: false, kind };
    if (kind === "rephrase") return { text: context.explanation, pose: "listening", paused: false, kind };
    if (kind === "repair") return {
      text: "Thank you for correcting me. You can say it another way, use pictures or words, or stop.",
      pose: "thinking", paused: false, kind
    };
    if (kind === "independent" && context.role !== "staff") return {
      text: "Of course. You can try independently. I am here if you ask.",
      pose: "listening", paused: false, kind
    };
    if (kind === "stop") return {
      text: context.withdrawal ? "Okay. We can stop talking. I still do not want the book."
        : "Of course. No response is required. You can return whenever you choose.",
      pose: "waiting", paused: true, kind
    };
    return null;
  }

  /**
   * @param {object} state Prior conversation.
   * @param {object|null} response Explicit authored result.
   * @param {string} pose Current display pose.
   * @returns {object} Bounded metadata; no raw text or transcript.
   */
  function continuity(state, response, pose) {
    const prior = state.communication || {};
    const kind = response?.kind || (pose === "thinking" ? "unclear" : "ordinary");
    const repair = kind === "repair" || kind === "unclear";
    return {
      lastIntent: kind,
      repairPending: repair || (kind === "repeat" && !!prior.repairPending),
      repairs: Math.min((prior.repairs || 0) + (repair ? 1 : 0), 100),
      assistance: kind === "independent" ? "independent" : kind === "rephrase" ? "requested" : prior.assistance || "unspecified"
    };
  }

  /** @returns {string[][]} Fresh authored repair vocabulary, independent of custom words. */
  function vocabulary() {
    return [["please repeat that", "🔁"], ["another way", "💬"], ["I meant something else", "↩"], ["I would like to stop", "⏸"]];
  }

  /** @param {object} state Current conversation. @returns {string} Bounded authored speech style. */
  function tone(state) {
    return ["repeat", "rephrase", "repair"].includes(state.communication?.lastIntent) ? "clear" : "normal";
  }

  const api = { normalizeMessage, intent, respond, continuity, vocabulary, tone };
  if (typeof module !== "undefined") module.exports = api;
  else globalThis.characterKit = api;
})();
