/** haircut.js — The player chooses a style, can try a sound without agreeing to it and decides when to stop. */
const haircutTrip = (() => {
  "use strict";
  const rounds = ["How I want it", "That’s too much", "I don’t like it"];
  const start = (round = 0) => ({ round, step: ["style", "ear", "short"][round] });
  /** Only the player can say what feels all right. A raised hand counts as a stop. */
  function view({ round, step, method, signal, fine, ending }) {
    const intro = { photo: "You show Tomas a picture.", say: "You say what you want.", little: "You ask for a small trim." }[method];
    const words = {
      style: "Tomas asks, “What would you like today?”",
      tools: intro + " “Can I use the clippers?” Hear buzz lets you listen before you choose.",
      ear: "Tomas bends your ear. You don’t like it. How can you let him know?",
      pause:
        (signal === "card" ? "You show the stop card. " : signal === "hand" ? "You raise your hand. " : "You say stop. ") +
        "Tomas stops. “Sorry. Do you want a break?”",
      short: "Your hair is shorter than you wanted. What do you want to say?",
      finish: (fine ? "“Are you sure?” Tomas asks. " : "Tomas listens. ") + "“I can even it out. Or shall we stop here?”",
      done: {
        yes: "You choose the clippers. You can still ask Tomas to stop.",
        scissors: "Tomas puts the clippers away. He uses only scissors.",
        rest: "Tomas puts the scissors down. You decide when you’re ready.",
        headphones: "You put on your headphones. Tomas waits until you’re ready.",
        more: "You choose to keep going. Tomas leaves your ear alone.",
        even: "Tomas evens it out, as you asked. Your hair will grow back.",
        stop: "Tomas stops. You don’t have to get any more cut."
      }[ending]
    }[step];
    const message = {
      style: "Just a little off, please.",
      tools: "Please ask before you use the clippers.",
      ear: "Stop, please. Don’t bend my ear.",
      pause: "I need a break. I’ll tell you when I’m ready.",
      short: "That’s shorter than I wanted.",
      finish: "Please stop here. No more cutting.",
      done: ending === "headphones" ? "I’ll let you know when I’m ready." : undefined
    }[step];
    return { words, message, last: round === 2 };
  }
  /** A preview leaves the choice open. A polite answer never counts as permission to keep cutting. */
  function choose(state, id, useCard = false) {
    const go = (step, changes) => ({ state: { ...state, step, ...changes } }),
      stay = note => ({ state, note }),
      done = ending => go("done", { ending });
    switch (state.step) {
      case "style":
        if (["photo", "say", "little"].includes(id)) return go("tools", { method: id });
        break;
      case "tools":
        if (id === "hear") return { state, preview: true, heard: "Tomas hasn’t started. You still choose. Clippers or scissors?" };
        if (id === "yes" || id === "scissors") return done(id);
        break;
      case "ear":
        if (id === "still")
          return stay(
            useCard ? "You can ask him to stop. You can show the stop card." : "You can ask him to stop. You can raise your hand."
          );
        if (id === "stop" || id === "hand") return go("pause", { signal: id === "hand" && useCard ? "card" : id });
        break;
      case "pause":
        if (["rest", "headphones", "more"].includes(id)) return done(id);
        break;
      case "short":
        if (id === "say" || id === "fine") return go("finish", { fine: id === "fine" });
        break;
      case "finish":
        if (id === "even" || id === "stop") return done(id);
        break;
      case "done":
        if (id === "next") return { state: start((state.round + 1) % rounds.length) };
    }
    return stay(view(state).words);
  }
  return { rounds, start, view, choose };
})();
if (typeof module === "object" && module.exports) module.exports = haircutTrip;
