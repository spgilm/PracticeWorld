/** at-my-door.js — A visitor can ask. Only an invitation from the player opens the door. */
const myDoorTrip = (() => {
  "use strict";
  const rounds = ["I don’t know them", "A friend, but not now", "He wants to stay"];
  const start = (round = 0) => ({ round, step: ["knock", "friend", "stay"][round] });

  /** The office confirms a particular visit. The person at home still decides when it happens. */
  function view({ step, ending, answer }) {
    switch (step) {
      case "knock":
        return {
          words: "Someone knocks. You aren’t expecting anyone. The door is closed.",
          choices: [
            ["ask", "Who?", "Ask who it is"],
            ["quiet", "No reply", "Don’t answer"],
            ["open", "Open", "Open the door"]
          ],
          message: "Who is it, please?"
        };
      case "repair":
        return {
          words: "“Hi, I’m Ines. I’m here to fix the sink.” Nobody told you. You have the office number.",
          choices: [
            ["office", "Call", "Call the office on the number I already have"],
            ["wait", "Wait", "Ask her to wait outside"],
            ["let", "Let in", "Let her in"]
          ],
          message: "Please wait outside while I check."
        };
      case "waiting":
        return {
          words: "“Sure,” says Ines. She waits outside. You can use the office number you already have.",
          choices: [
            ["office", "Call", "Call the office"],
            ["later", "Not today", "Ask her to come back another day"]
          ],
          message: "Did you send Ines to fix my sink?"
        };
      case "checked":
        return {
          words: "You call the office. “Yes, we sent Ines to fix your sink.” You still get to choose.",
          choices: [
            ["let", "Let in", "Let Ines in"],
            ["later", "Later", "Ask for another day"]
          ],
          message: "I’d like to set up another day, please."
        };
      case "friend":
        return {
          words: "Omar is at the door. “Want to hang out?” You’re tired.",
          choices: [
            ["visit", "Come in", "Invite Omar in"],
            ["no", "Not today"],
            ["tomorrow", "Tomorrow", "How about tomorrow?"]
          ],
          message: "I’m tired today. Can we meet another time?"
        };
      case "again":
        return {
          words: "You say no. “Come on, just five minutes!” says Omar. It’s still up to you.",
          choices: [
            ["no", "Still no", "Say no again"],
            ["five", "5 minutes", "OK, five minutes"]
          ],
          message: "I still need some time to myself. See you soon."
        };
      case "stay":
        return {
          words: "Another day, Omar brings a bag. “Could I stay here for a few weeks?”",
          choices: [
            ["think", "Think", "I need time to think"],
            ["no", "No", "No, you can’t stay"],
            ["yes", "Yes", "Yes, you can stay"]
          ],
          message: "I need time to think. Please don’t leave your bag."
        };
      case "bag":
        return {
          words:
            (answer === "no" ? "You say no." : "You ask for time.") + " Omar puts his bag down outside anyway. The door is still closed.",
          choices: [
            ["trust", "Get help", "Tell someone I trust"],
            ["go", "Please go", "Ask him to go"]
          ],
          message: "Please take your bag and go."
        };
      case "support":
        return {
          words: "You tell someone you trust. “I’m here with you.” You can ask them to help you tell Omar.",
          choices: [
            ["go", "Please go", "Ask him to go"],
            ["together", "Together", "Ask them to tell Omar with me"]
          ],
          message: "Can you help me ask Omar to leave?"
        };
      case "leaving":
        return {
          words: "“Please take your bag and go.” Omar leaves. You can tell someone what happened.",
          choices: [
            ["trust", "Get help", "Tell someone I trust"],
            ["rest", "Rest", "I want some time to myself"]
          ],
          message: "Someone wanted to stay at my place. Can we talk?"
        };
      case "done":
        return {
          words: {
            quiet: "You don’t answer. The knocking stops. Your door stays closed.",
            let: "You invite Ines in to fix the sink.",
            later: "Ines leaves. You can pick another day with the office.",
            visit: "You invite Omar in. You can end the visit when you want.",
            tomorrow: "“Tomorrow sounds good,” says Omar through the door. You have today to yourself.",
            no: "“OK. See you soon,” says Omar through the door. You take a break.",
            five: "You invite Omar in for five minutes. You can still end the visit sooner.",
            help: "Omar takes his bag and goes. Someone you trust is there for you.",
            rest: "Omar has gone. You take some time for yourself. You can ask for help later."
          }[ending]
        };
    }
  }
  /** Keeping the door closed, asking for help and asking for time are decisions in their own right. */
  function choose(state, id) {
    const go = (step, extra) => ({ state: { ...state, step, ...extra } }),
      done = ending => go("done", { ending }),
      stay = note => ({ state, note });
    switch (state.step) {
      case "knock":
        if (id === "ask") return go("repair");
        if (id === "quiet") return done("quiet");
        if (id === "open") return stay("Ask first. The door can stay closed.");
        break;
      case "repair":
        if (id === "wait") return go("waiting");
        if (id === "office") return go("checked");
        if (id === "let") return stay("Check first. A real worker can wait.");
        break;
      case "waiting":
        if (id === "office") return go("checked");
        if (id === "later") return done("later");
        break;
      case "checked":
        if (["let", "later"].includes(id)) return done(id);
        break;
      case "friend":
        if (id === "no") return go("again");
        if (["visit", "tomorrow"].includes(id)) return done(id);
        break;
      case "again":
        if (["no", "five"].includes(id)) return done(id);
        break;
      case "stay":
        if (id === "yes") return stay("Ask the office first. Your lease here has rules about guests.");
        if (["think", "no"].includes(id)) return go("bag", { answer: id });
        break;
      case "bag":
        if (id === "trust") return go("support");
        if (id === "go") return go("leaving");
        break;
      case "support":
        if (["go", "together"].includes(id)) return done("help");
        break;
      case "leaving":
        if (id === "trust") return done("help");
        if (id === "rest") return done("rest");
        break;
      case "done":
        if (id === "next") return { state: start((state.round + 1) % rounds.length) };
    }
    return stay(view(state).words);
  }
  return { rounds, start, view, choose };
})();
if (typeof module === "object" && module.exports) module.exports = myDoorTrip;
