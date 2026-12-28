/** advocacy-cards.js — Self-advocacy cards: a picture and a short phrase each. Mark favorites,
 * show one big, read it aloud or print wallet-size cards. */
const advocacyCards = (() => {
  const c = (id, text, pic, group) => Object.freeze({ id, text, pic, group });
  const cards = Object.freeze([
    c("break", "I need a break.", "⏸️", "needs"),
    c("slower", "Please say that slower.", "🐢", "understand"),
    c("show", "Can you show me?", "👀", "understand"),
    c("dont-understand", "I don't understand.", "❓", "understand"),
    c("device", "I use a communication device.", "📱", "about"),
    c("again", "Please say it again.", "🔁", "understand"),
    c("write", "Can you write it down?", "✍️", "understand"),
    c("quiet", "I need a quiet place.", "🤫", "needs"),
    c("loud", "It's too loud for me.", "🔊", "needs"),
    c("time", "I need more time.", "⏱️", "needs"),
    c("help", "I need help, please.", "🙋", "needs"),
    c("wait", "Please wait for my answer.", "⌛", "about"),
    c("no-touch", "Please don't touch me.", "✋", "safety"),
    c("space", "I need more space.", "↔️", "safety"),
    c("stop", "Please stop.", "🛑", "safety"),
    c("call", "Please call my support person.", "📞", "safety"),
    c("autism", "I'm autistic.", "♾️", "about"),
    c("disability", "I have a disability.", "🌀", "about"),
    c("hear", "I can't hear you well.", "👂", "understand"),
    c("see", "I can't see that well.", "👓", "understand"),
    c("read", "Can you read it to me?", "📖", "understand"),
    c("pictures", "Pictures help me understand.", "🖼️", "about"),
    c("steps", "Please give one step at a time.", "🪜", "understand"),
    c("yes-no", "Please ask yes or no.", "✅", "understand"),
    c("think", "Let me think about it.", "💭", "about"),
    c("say-no", "No, thank you.", "🙅", "needs"),
    c("mind", "I changed my mind.", "🔄", "needs"),
    c("ok", "I'm okay.", "🙂", "about"),
    c("not-ok", "I'm not okay.", "😟", "needs"),
    c("hurt", "Something hurts.", "🤕", "needs"),
    c("sit", "I need to sit down.", "🪑", "needs"),
    c("water", "I need water.", "💧", "needs"),
    c("bathroom", "I need the bathroom.", "🚻", "needs"),
    c("lost", "I'm lost. Can you help?", "🧭", "safety"),
    c("id-card", "My info is on this card.", "🪪", "safety"),
    c("allergy", "I have an allergy.", "⚠️", "safety"),
    c("rights", "I have a right to help.", "⚖️", "about"),
    c("accommodation", "I'd like an accommodation, please.", "🧩", "about"),
    c("thank", "Thank you for your patience.", "🙏", "about"),
    c("proud", "I can do this.", "💪", "about")
  ]);
  const KEY = "practiceworld.advocacy.v1";
  /** My favorite cards, saved on this device, or none. */
  const loadFavorites = () => {
    try {
      const v = JSON.parse(localStorage.getItem(KEY) || "[]");
      return Array.isArray(v) ? v.filter(id => cards.some(x => x.id === id)) : [];
    } catch {
      return [];
    }
  };
  /** Saves my favorite cards. Returns false when the browser won't store them. */
  const saveFavorites = ids => {
    try {
      localStorage.setItem(KEY, JSON.stringify([...new Set(ids)].filter(id => cards.some(x => x.id === id))));
    } catch {}
  };
  return { cards, KEY, loadFavorites, saveFavorites };
})();
if (typeof module === "object" && module.exports) module.exports = advocacyCards;
else globalThis.advocacyCards = advocacyCards;
