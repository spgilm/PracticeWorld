/** check-in.js — Practice a fictional clinic visit. Only the choice of how to reply is used, never personal details. */
const checkInTrip = (() => {
  "use strict";
  const rounds = ["I’m here", "It takes a long time", "A paper to sign"];
  const start = (round = 0, wheels = false) => ({ round, step: ["arrive", "long", "form"][round], wheels });
  /** Keep a choice of waiting place and the player's own mobility aid through the visit. */
  function view({ step, round, wheels, place, waited, ending, reply }) {
    const words = {
      arrive: "You’re at the clinic. Where do you check in?",
      name: "“Hi,” says Dana. How do I share my name?",
      birth: "Dana asks for my birthday. Other people can hear.",
      where: "“Thanks. We’ll call you.” Where do you want to wait?",
      rosa: "They call “Rosa.” That’s someone else.",
      long: waited
        ? "You wait a little longer. No one has called you yet."
        : "You’ve been waiting a long time. You can ask or keep waiting.",
      time: "“About 20 more minutes,” says Dana. What works for you?",
      called: (place === "quiet" ? "Dana comes to the quiet spot. " : "") + "It’s your turn. They call you.",
      form: "Dana gives you a form to sign. You don’t know what it says.",
      decide: "Dana says, “It lets us send your test results to your doctor.” You decide.",
      done: {
        visit: "You’re checked in. It’s time for your visit.",
        day: "You have a new date. That’s OK.",
        trust: "You choose someone you trust to help you read it. You haven’t signed.",
        sign: "You sign. The clinic can send your results to your doctor.",
        no: "“Not today.” You leave the form unsigned."
      }[ending]
    }[step];
    return { words, place, wheels, reply, last: round === rounds.length - 1 };
  }
  /** A second choice to keep waiting leads to the call, without a clock or a forced question. */
  function choose(state, id) {
    const { step, round, wheels } = state;
    const go = (step, changes = {}) => ({ state: { ...state, step, ...changes } }),
      stay = note => ({ state, note });
    if (step === "arrive") {
      if (id === "desk") return go("name");
      if (id === "chair")
        return stay(wheels ? "Tell the desk you’re here first. Then you can wait." : "First tell the desk you’re here. Then you can sit.");
    }
    if (step === "name" && ["say", "card"].includes(id)) return go("birth", { reply: id });
    if (step === "birth" && ["say", "write"].includes(id)) return go("where", { reply: id });
    if (step === "where" && ["chair", "plant"].includes(id)) return go("rosa", { place: id });
    if (step === "rosa") {
      if (id === "go") return stay("That’s not my name. I wait for mine.");
      if (id === "wait") return go("called");
    }
    if (step === "long") {
      if (id === "ask") return go("time");
      if (id === "wait") return state.waited ? go("called") : go("long", { waited: true });
    }
    if (step === "time") {
      if (id === "day") return go("done", { ending: id });
      if (["here", "quiet"].includes(id)) return go("called", { place: id });
    }
    if (step === "called" && id === "go") return go("done", { ending: "visit" });
    if (step === "form") {
      if (id === "sign") return stay("You can ask before you sign. What does it say?");
      if (id === "ask") return go("decide");
    }
    if (step === "decide" && ["sign", "trust", "no"].includes(id)) return go("done", { ending: id });
    if (step === "done" && id === "next") return { state: start(round === rounds.length - 1 ? 0 : round + 1, wheels) };
    return stay(view(state).words);
  }
  return { rounds, start, view, choose };
})();
if (typeof module === "object" && module.exports) module.exports = checkInTrip;
