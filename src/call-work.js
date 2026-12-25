/** call-work.js — Practice telling a supervisor about an absence, a delay or a day off. No message is sent. */
const callWorkTrip = (() => {
  "use strict";
  const rounds = ["I’m sick", "The bus is late", "A day off"];
  const start = (round = 0) => ({ round, step: ["wake", "stop", "wedding"][round] });
  /** Choose how to communicate before choosing what to share. All three ways keep the same privacy. */
  function view({ round, step, how, answer }) {
    const contact = { call: "You call Sofia.", text: "You text Sofia.", with: "Someone calls Sofia with you." }[how];
    const words = {
      wake: "You wake up sick. Work starts at 10. What do you do first?",
      method: "Each job has its own rules. At this job, how do you want to tell Sofia?",
      details: contact + " How much do you want to share?",
      stop: "Your bus is late. You’ll be 15 minutes late for work.",
      arrive: "You text Sofia. Now you’re at work. What comes next?",
      wedding: "Your sister is getting married on a Friday. You need that day off.",
      morning: "Sofia says, “Friday is busy. Can you work in the morning?” You can ask again.",
      done: [
        "Sofia says, “Thanks for telling me. Get some rest.”",
        "You clock in. Sofia knew when to expect you.",
        answer === "yes"
          ? "You agree to work Friday morning. You have the afternoon off."
          : (answer === "help" ? "Someone helps you ask. " : "You ask for the whole day again. ") + "Sofia says, “OK. I’ll find someone.”"
      ][round]
    }[step];
    const message = {
      wake: "Can you help me let work know I’m sick?",
      method: "Can you call work with me?",
      details: "I’m sick today. I can’t come in.",
      stop: "My bus is late. I’ll be there 15 minutes late.",
      arrive: "I’m here. Where do I clock in?",
      wedding: "Can I have Friday off?",
      morning: "I need the whole day off on Friday. Can we plan for that?"
    }[step];
    return { words, message, last: round === 2 };
  }
  /** Give a reason on the same picture. Asking again has no penalty. */
  function choose(state, id) {
    const go = (step, changes) => ({ state: { ...state, step, ...changes } }),
      stay = note => ({ state, note });
    switch (state.step) {
      case "wake":
        if (id === "go") return stay("Others could get sick, too. Tell work first.");
        if (id === "rest") return stay("Tell work first. Then rest.");
        if (id === "tell") return go("method");
        break;
      case "method":
        if (["call", "text", "with"].includes(id)) return go("details", { how: id });
        break;
      case "details":
        if (id === "all") return stay("You can keep that private. “I’m sick today” is enough.");
        if (id === "sick") return go("done");
        break;
      case "stop":
        if (id === "wait") return stay("If Sofia knows, she can plan. You can text her.");
        if (id === "text") return go("arrive");
        break;
      case "arrive":
        if (id === "sorry") return stay("You told her. That’s enough. Clock in.");
        if (id === "clock") return go("done");
        break;
      case "wedding":
        if (id === "home") return stay("Ask first. Then someone can cover for you.");
        if (id === "ask") return go("morning");
        break;
      case "morning":
        if (["yes", "again", "help"].includes(id)) return go("done", { answer: id });
        break;
      case "done":
        if (id === "next") return { state: start((state.round + 1) % rounds.length) };
    }
    return stay(view(state).words);
  }
  return { rounds, start, view, choose };
})();
if (typeof module === "object" && module.exports) module.exports = callWorkTrip;
