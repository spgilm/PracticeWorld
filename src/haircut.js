/** haircut.js — The player chooses a style, can try a sound without agreeing to it and decides when to stop. */
const haircutTrip = (() => {
  "use strict";
  const rounds = ["How I want it", "That’s too much", "I don’t like it", "Plan in the mirror"];
  /** The first three visits still open in their original order. The mirror is a separate, optional visit. */
  const start = (round = 0) => (round === 3 ? { round, step: "length", plan: true } : { round, step: ["style", "ear", "short"][round] });
  /** The mirror is a preview. No tool or change to the avatar follows from pointing to a length. */
  function planView({ step, length, top, signal, cape, ending }) {
    const sides = length === "ears" ? "to your ears" : "to your chin";
    const plan = "Sides " + sides + ". " + (top === "keep" ? "Leave the top alone." : "Trim the top a little.");
    const card = signal === "card",
      cue = card ? "show the card" : "say stop";
    const pause = card ? "You show the card." : "You say stop.";
    const done = ending === "adjust" ? "Tomas trims a little more off the sides." : "You finish here.";
    const result = ending === "adjust" ? "Sides just above your " + (length === "ears" ? "ears" : "chin") + "." : "Sides " + sides + ".";
    const look = result + (top === "keep" ? " The top is unchanged." : " The top has a small trim.");
    const [words, message] = {
      length: ["Point to a length for the sides in the mirror. Tomas waits.", "Let me show you how long."],
      top: ["“Sides " + sides + "?” Tomas waits. What about the top?", "Please leave the top alone."],
      signal: ["Tomas checks with you. “" + plan + " How will you tell me to stop?”", "I want a stop signal first."],
      cape: ["“I’ll stop when you " + cue + ",” says Tomas. The cape feels tight. Nothing has been cut.", "The cape feels tight."],
      ready: [
        "Tomas " + (cape === "off" ? "takes off" : "loosens") + " the cape and waits. “" + plan + " May I start?”",
        "Please wait until I’m ready."
      ],
      rest: [pause + " Tomas puts the scissors down. Nothing has been cut.", "Wait. I’ll tell you if I want to go on."],
      cut: ["Tomas finishes with the scissors. " + look + " “Would you like me to use the comb?”", "I’d like to check the mirror first."],
      comb: ["Tomas starts to comb your hair. You can still " + cue + " to stop.", "Stop, please."],
      stopped: [pause + " Tomas sets the comb down. He waits.", "Leave the comb down, please."],
      check: [look + " Would you like a moment alone with the mirror?", "Can I check on my own?"],
      alone: [
        "You have the mirror to yourself. " + look + " Finish here or call Tomas back for one change.",
        "I’ll let you know when I’m done."
      ],
      done:
        ending === "uncut"
          ? ["You finish without a cut. Your hair stays the same.", "No haircut today."]
          : [done + " " + look, "I’m finished."]
    }[step];
    return { words, message, last: true };
  }
  /** Only the player can say what feels all right. A raised hand counts as a stop. */
  function view(state) {
    if (state.plan) return planView(state);
    const { round, step, method, signal, fine, ending } = state;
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
      case "length":
        if (["ears", "chin"].includes(id)) return go("top", { length: id });
        if (id === "leave") return done("uncut");
        break;
      case "top":
        if (["keep", "trim"].includes(id)) return go("signal", { top: id });
        if (id === "change") return go("length");
        break;
      case "signal":
        if (["card", "word"].includes(id)) return go("cape", { signal: id });
        if (id === "change") return go("length");
        break;
      case "cape":
        if (["off", "loose"].includes(id)) return go("ready", { cape: id });
        if (id === "leave") return done("uncut");
        break;
      case "ready":
        if (id === state.signal) return go("rest");
        if (id === "cut") return go("cut");
        if (id === "leave") return done("uncut");
        break;
      case "rest":
        if (id === "cut") return go("cut");
        if (id === "leave") return done("uncut");
        break;
      case "cut":
        if (id === "comb") return go("comb");
        if (id === "check") return go("check");
        break;
      case "comb":
        if (id === state.signal) return go("stopped");
        if (id === "check") return go("check");
        break;
      case "stopped":
        if (id === "check") return go("check");
        if (id === "finish") return done("finish");
        break;
      case "check":
        if (id === "alone") return go("alone", { privateCheck: true });
        if (id === "adjust" || id === "finish") return done(id);
        break;
      case "alone":
        if (id === "adjust" || id === "finish") return done(id);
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
        if (state.round === 2 && id === "mirror") return { state: start(3) };
        if (id === "next") return { state: start(state.round >= 2 ? 0 : state.round + 1) };
    }
    return stay(view(state).words);
  }
  return { rounds, start, view, choose };
})();
if (typeof module === "object" && module.exports) module.exports = haircutTrip;
