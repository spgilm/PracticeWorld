/** first-shift.js — Starting work, asking for a demonstration and getting help after a spill. */
const firstShiftTrip = (() => {
  "use strict";
  const rounds = ["Before I start", "A job I don’t know", "Something breaks", "Which job comes first?", "One label at a time"];
  const start = (round = 0) => ({ round, step: ["clock", "maker", "spill", "priority", "small"][round] });
  /** The handoff is based only on sections actually filled. Demonstrations never use up a label. */
  function extra({ step, filled = 0, answered, replay, round }) {
    const label = "Soup · Shelf 3 · $2",
      next = filled + 1;
    const [words, choices, message] = {
      priority: [
        "Sofia’s list starts with the shelf. Omar asks you to sweep first. Which job comes first?",
        [
          ["check", "Ask Sofia", "Check with Sofia first"],
          ["wait", "Pause", "Pause until I know"]
        ],
        "I have two different instructions. Which job comes first?"
      ],
      waiting: [
        "You pause. The list still says shelf first. Nothing has changed.",
        [
          ["check", "Ask Sofia"],
          ["leave", "Wait", "Leave it open for now"]
        ],
        "I’ll wait until we know."
      ],
      agreed: [
        "Sofia checks with Omar. “Please sweep first, then fill the shelf. Your break is still at 10.”",
        [
          ["accept", "Swap", "Use the new order"],
          ["wait", "Pause", "Wait before changing my list"]
        ],
        "Can we change the list together?"
      ],
      sweep: [
        "The new list says sweep first. Then fill the shelf. Break at 10.",
        [["swept", "Sweep", "Sweep before filling the shelf"]],
        "I’ll sweep first."
      ],
      stock: [
        "You finished sweeping. " + (filled ? "You filled section " + filled + ". " : "") + "Section " + next + " is empty.",
        [["fill", "Fill " + next, "Fill section " + next], ...(filled ? [["pass", "Hand over", "Hand over to the next shift"]] : [])],
        "I’m on section " + next + "."
      ],
      small: [
        "The print on this label is hard to read. Ask Sofia for a different view.",
        [
          ["large", "Larger", "Ask for large print"],
          ["picture", "Picture", "Ask for a picture"]
        ],
        "Could I have a bigger label or a picture?"
      ],
      readable: [
        label + ". The item and number stay the same.",
        [
          ["silent", "Show me", "Show me without talking"],
          ["switch", "Change", "Change the view"]
        ],
        "Could you show me without talking?"
      ],
      repeatDemo: [
        replay === "printDemo"
          ? "The machine is ready. Watch Sofia press Print again."
          : "The label is still on the roll. Watch Sofia peel it again.",
        [["watch", "Watch", "Watch this step again"]],
        "Can you show me that step?"
      ],
      printDemo: [
        "Sofia shows the first step without talking. Press Print.",
        [
          ["forward", "Next", "Show the peel step"],
          ["repeat", "Again", "Repeat the print step"]
        ],
        "Show me how to press Print again."
      ],
      peelDemo: [
        "Sofia shows the second step without talking. Peel off the label.",
        [
          ["try", "My turn"],
          ["repeat", "Again", "Repeat the peel step"],
          ["back", "Back", "Back to the print step"]
        ],
        "Show me how to peel it again."
      ],
      ready: ["Your turn. " + label + ".", [["print", "Print", "Print one label"]], "I’m ready to try."],
      printed: [
        "One label is ready. Omar asks, “Where does the soup go?”",
        [
          ["answer", "Shelf 3", "Tell Omar it’s shelf 3"],
          ["later", "Later", "Ask Omar to wait"]
        ],
        "Can I finish this first?"
      ],
      paused: [
        "Omar " + (answered ? "goes to shelf 3." : "will wait.") + " Your label is still in the machine.",
        [["resume", "Resume", "Go back to the label"]],
        "I’m going back to my label."
      ],
      peel: [
        label + ". Pick up where you stopped. You already printed it.",
        [["peel", "Peel", "Peel off the printed label"]],
        "I need to peel this one."
      ],
      done: [
        round === 4
          ? "You peeled one label. " + label + "."
          : !filled
            ? "The list stays as it is until you hear back."
            : filled === 3
              ? "All three sections are full. Break at 10."
              : "For the next shift. Last filled section " + filled + ". Start with section " + next + ".",
        [],
        filled && filled < 3 ? "I filled through section " + filled + ". Section " + next + " is next." : undefined
      ]
    }[step];
    return { words, choices, message, last: round === 4 };
  }
  /** A line for the player to show is separate from Sofia’s instructions. */
  function view(state) {
    const { round, step, list, again, sign, checked } = state;
    if (round >= 3) return extra(state);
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
    return { words, message, last: round === 2 };
  }
  /** Nothing advances on its own, even when the player takes a break. */
  function choose(state, id) {
    const go = (step, changes) => ({ state: { ...state, step, ...changes } }),
      stay = note => ({ state, note });
    if (state.step === "done") {
      if (state.round === 2 && id === "more") return { state: start(3) };
      if (id === "next") return { state: start(state.round === 2 ? 0 : (state.round + 1) % rounds.length) };
    }
    if (state.round >= 3) {
      if (!extra(state).choices.some(([key]) => key === id)) return stay(extra(state).words);
      if (id === "fill") {
        const filled = (state.filled || 0) + 1;
        return go(filled === 3 ? "done" : "stock", { filled });
      }
      if (id === "repeat") return go("repeatDemo", { replay: state.step });
      if (id === "watch") return go(state.replay);
      const step = {
        check: "agreed",
        wait: "waiting",
        leave: "done",
        accept: "sweep",
        swept: "stock",
        pass: "done",
        large: "readable",
        picture: "readable",
        switch: "small",
        silent: "printDemo",
        forward: "peelDemo",
        back: "printDemo",
        try: "ready",
        print: "printed",
        answer: "paused",
        later: "paused",
        resume: "peel",
        peel: "done"
      }[id];
      return go(step, {
        ...(["picture", "large"].includes(id) ? { format: id } : {}),
        ...(id === "print" ? { printed: 1 } : {}),
        ...(["answer", "later"].includes(id) ? { answered: id === "answer" } : {})
      });
    }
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
    }
    return stay(view(state).words);
  }
  return { rounds, start, view, choose };
})();
if (typeof module === "object" && module.exports) module.exports = firstShiftTrip;
