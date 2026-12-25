/** first-shift.js — Starting work, asking for a demonstration and getting help after a spill. */
const firstShiftTrip = (() => {
  "use strict";
  const rounds = ["Before I start", "A job I don’t know", "Something breaks"];
  const start = (round = 0) => ({ round, step: ["clock", "maker", "spill"][round] });
  /** A line for the player to show is separate from Sofia’s instructions. */
  function view({ round, step, list, again, sign, checked }) {
    const tasks = "Fill the shelf. Sweep. Break at 10.";
    const words = {
      clock: "Your shift starts now. Clock in or go to the store floor?",
      apron: "You’re clocked in. Put on your apron and name badge.",
      list:
        list === "ask"
          ? "Sofia says, “Fill the shelf first. Then sweep. Take a break at 10.”"
          : (list === "read" ? "Read it again. " : "Your list. ") + tasks,
      maker: "Sofia asks, “Can you run the label maker?” You’ve never used it.",
      show: (again ? "Sofia shows you again. " : "Sofia shows you. ") + "“Press Print. Peel off the label.”",
      label: "Your label is crooked. Try again or show Sofia?",
      spill: "A jar falls. There’s glass and sauce on the floor. Someone could slip.",
      warn: "The sign is up. Let Sofia know about the glass.",
      okay: (sign ? "Sofia sees the sign. " : "Sofia puts up a sign. ") + "“Thanks for telling me. Are you OK?”",
      break: "Take the time you need. Sofia is watching the spill.",
      clean: "There’s broken glass. Sofia has a dustpan. You can get the broom.",
      done: [
        "You’re ready. The shelf is first.",
        checked === "show"
          ? "You show Sofia. “Good that you checked. Let’s fix it together.”"
          : "You try again. The label is straight. Sofia says, “Good that you checked.”",
        "You bring the broom. Sofia helps clean up. Things break. It’s OK."
      ][round]
    }[step];
    const message = {
      clock: "Can you show me where to clock in?",
      apron: "Where can I find my apron and badge?",
      list: "What do I do first?",
      maker: "I haven’t used this before. Can you show me?",
      show: "Can you show me again?",
      label: "Can you check this label with me?",
      spill: "A jar broke. There’s glass on the floor. I need help.",
      warn: "I put up a sign. There’s broken glass on the floor.",
      okay: "I need a minute.",
      break: "I’m ready to come back.",
      clean: "Where is the broom?"
    }[step];
    return { words, message, last: round === rounds.length - 1 };
  }
  /** Nothing advances on its own, even when the player takes a break. */
  function choose(state, id) {
    const go = (step, changes) => ({ state: { ...state, step, ...changes } }),
      stay = note => ({ state, note });
    switch (state.step) {
      case "clock":
        if (id === "floor") return stay("Clock in first. Then your hours count.");
        if (id === "clock") return go("apron");
        break;
      case "apron":
        if (id === "wear") return go("list");
        break;
      case "list":
        if (id === "ask" || id === "read") return go("list", { list: id });
        if (id === "start") return go("done");
        break;
      case "maker":
        if (id === "guess") return stay("You can ask. Everyone asks at a new job.");
        if (id === "ask") return go("show");
        break;
      case "show":
        if (id === "again") return go("show", { again: true });
        if (id === "try") return go("label");
        break;
      case "label":
        if (id === "retry" || id === "show") return go("done", { checked: id });
        break;
      case "spill":
        if (id === "leave") return stay("Someone could slip. Put up the sign, or tell Sofia.");
        if (id === "sign") return go("warn", { sign: true });
        if (id === "tell") return go("okay");
        break;
      case "warn":
        if (id === "tell") return go("okay");
        break;
      case "okay":
        if (id === "ok") return go("clean");
        if (id === "minute") return go("break");
        break;
      case "break":
        if (id === "ready") return go("clean");
        break;
      case "clean":
        if (id === "hands") return stay("Glass can cut you. Use the broom.");
        if (id === "broom") return go("done");
        break;
      case "done":
        if (id === "next") return { state: start((state.round + 1) % rounds.length) };
    }
    return stay(view(state).words);
  }
  return { rounds, start, view, choose };
})();
if (typeof module === "object" && module.exports) module.exports = firstShiftTrip;
