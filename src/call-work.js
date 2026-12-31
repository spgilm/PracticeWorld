/** call-work.js — Practice telling a supervisor about an absence, a delay or a day off. No message is sent. */
const callWorkTrip = (() => {
  "use strict";
  const rounds = ["I’m sick", "The bus is late", "A day off", "No answer", "Can we swap?"];
  const start = (round = 0) => ({ round, step: ["wake", "stop", "wedding", "ring", "swap"][round] });
  /** Choose how to communicate before choosing what to share. All three ways keep the same privacy. */
  function view({ round, step, how, answer, confirmed, pending }) {
    if (round >= 3) {
      const shift = confirmed ? "Saturday at 10" : "Friday at 10";
      const [words, choices, message] = {
        ring: [
          "Your bus broke down. You call Sofia at work. No answer. You hear the voicemail greeting.",
          [
            ["record", "Message", "Leave a voicemail"],
            ["pat", "Call Pat", "Call Pat, the other supervisor"]
          ],
          "My bus broke down. I’ll be late."
        ],
        voicemail: [
          "You left a voicemail for Sofia. You don’t know if she heard it.",
          [
            ["pat", "Call Pat", "Call Pat, the other supervisor"],
            ["wait", "Wait", "Mark the reply pending"]
          ],
          "I left a message. Can you tell me you got it?"
        ],
        swap: [
          "Your shift is " + shift + ". You want Saturday instead. You can keep the reason private.",
          [
            ["private", "Ask", "Ask to swap without saying why"],
            ["keep", "Keep it", "Keep Friday"]
          ],
          "Can I swap Friday for Saturday?"
        ],
        coworker: [
          "You ask Omar to swap. He says yes. Sofia has to change the schedule. It still says " + shift + ".",
          [
            ["manager", "Ask Sofia", "Ask Sofia to confirm the swap"],
            ["wait", "Wait", "Leave the swap pending"],
            ["keep", "Keep it", "Tell Omar I’ll keep Friday"]
          ],
          "Omar and I would like to swap. Can you check the schedule?"
        ],
        manager: [
          "Sofia checks the schedule. “I can change it. Do you still want Saturday?” You’re still on for " + shift + ".",
          [
            ["yes", "Yes", "Yes, please change it"],
            ["keep", "No", "No, keep Friday"]
          ],
          "Can you confirm my shift?"
        ],
        done: [
          round === 3
            ? pending
              ? "Voicemail left. Reply pending. You haven’t spoken with a supervisor."
              : "Pat answers. “I know you’ll be late. I’ll tell Sofia.” You spoke with Pat."
            : (confirmed
                ? "Sofia confirms the swap. Omar has Friday. "
                : pending
                  ? "Omar agreed. Sofia hasn’t confirmed the swap. "
                  : "No swap. ") +
              "Your shift is " +
              shift +
              ".",
          [],
          round === 4 ? "My shift is " + shift + "." : undefined
        ]
      }[step];
      return { words, choices, message, last: round === 4 };
    }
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
    if (state.step === "done") {
      if (state.round === 2 && id === "more") return { state: start(3) };
      if (id === "next") return { state: start(state.round === 2 ? 0 : (state.round + 1) % rounds.length) };
    }
    if (state.round >= 3) {
      if (!view(state).choices.some(([key]) => key === id)) return stay(view(state).words);
      if (id === "record") return go("voicemail");
      if (id === "private") return go("coworker");
      if (id === "manager") return go("manager");
      return go("done", { confirmed: id === "yes", pending: id === "wait" });
    }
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
    }
    return stay(view(state).words);
  }
  return { rounds, start, view, choose };
})();
if (typeof module === "object" && module.exports) module.exports = callWorkTrip;
