/** smoke-alarm.js — A silent picture exercise. An uncertain alarm always has a way outside. */
const smokeAlarmTrip = (() => {
  "use strict";
  const rounds = ["Burnt toast", "Real smoke", "A chirp"];
  const start = (round = 0) => ({ round, step: ["toast", "smoke", "chirp"][round] });
  /** Only the first situation has a known cooking cause. The third names a replaceable battery. */
  function view({ round, step, ears, ending }, hands = "both") {
    const loud = hands === "none" ? "You show it’s too loud." : hands === "both" ? "You cover your ears." : "You cover one ear.";
    const words = {
      toast: ears
        ? loud + " It’s only the toast. If you’re unsure, get out."
        : "The alarm sounds. You know it’s burnt toast. There’s no fire. If unsure, get out.",
      smoke: "You see smoke. You don’t know where it’s coming from. Your way out is clear.",
      outside: "Stay outside. Get help now. Practice calling 9-1-1 or ask a neighbor. No call is made.",
      chirp: "One short chirp each minute. This alarm says “Low battery.” Its battery can be changed.",
      done: {
        clear: "You open the window. The smoke clears and the alarm stops. The battery stays in.",
        call: "You practice calling 9-1-1. “There’s smoke in my home. I’m outside. My address is…”",
        neighbor: "Your neighbor calls 9-1-1 now. You stay outside together and wait for firefighters.",
        change: "You follow the instructions and change the battery. You test the alarm.",
        help: "Nia helps you check the instructions. You change the battery and test the alarm together."
      }[ending]
    }[step];
    const message = {
      toast: "The alarm is loud. Can you help me?",
      smoke: "Smoke! I need help getting out now.",
      outside: "Please call 911 now. There’s smoke in my home.",
      chirp: "Can you help me check the alarm instructions and change the battery?",
      done: ending === "call" ? "There’s smoke in my home. I’m outside. My address is…" : undefined
    }[step];
    return { words, message, last: round === 2 };
  }
  /** An exit is always available in the kitchen. Outside, nobody goes back in for a phone. */
  function choose(state, id) {
    const go = (step, changes) => ({ state: { ...state, step, ...changes } }),
      stay = note => ({ state, note }),
      done = ending => go("done", { ending });
    switch (state.step) {
      case "toast":
        if (id === "ears") return go("toast", { ears: true });
        if (id === "battery") return stay("Leave the battery in so the alarm can warn you.");
        if (id === "window") return done("clear");
        if (id === "out") return go("outside");
        break;
      case "smoke":
        if (id === "find") return stay("Get out now. Don’t look for the smoke. Stay outside.");
        if (id === "things") return stay("Get out now. Leave your things. Stay outside.");
        if (id === "out") return go("outside");
        break;
      case "outside":
        if (id === "phone") return stay("Stay outside. Never go back for a phone. Ask a neighbor to call 9-1-1. Practice only.");
        if (id === "call" || id === "neighbor") return done(id);
        break;
      case "chirp":
        if (id === "ignore") return stay("This battery is low. Get help now. A sealed alarm may need replacing.");
        if (id === "change" || id === "help") return done(id);
        break;
      case "done":
        if (id === "next") return { state: start((state.round + 1) % rounds.length) };
    }
    return stay(view(state).words);
  }
  return { rounds, start, view, choose };
})();
if (typeof module === "object" && module.exports) module.exports = smokeAlarmTrip;
