/** laundry-trip.js — Choose a washer, look after your clothes and ask Ray for help. No timers or charges. */
const laundryTrip = (() => {
  "use strict";
  const rounds = ["Wash and dry", "All full", "It doesn’t start"];
  const start = (round = 0) => ({ round, step: ["choose", "busy", "stuck"][round] });
  /** Each washer has a number as well as a visible state. Only washers 3, 4 and 5 are offered. */
  function view({ round, step, activity, folded }) {
    const machines = ["running", "running", "running", "full", "empty", "running"];
    if (round === 0) {
      if (["soap", "card"].includes(step)) machines[4] = "mine";
      if (["wait", "passing"].includes(step)) machines[4] = "running";
      if (step === "washed") machines[4] = "washed";
    } else if (round === 1) {
      machines[4] = "running";
      if (step !== "busy") machines[3] = step === "done" ? "mine" : "empty";
    } else {
      machines[4] = "stuck";
      if (step !== "stuck") machines[2] = step === "done" ? "running" : "empty";
    }
    const words = {
      choose: "You need an empty washer. Look at 3, 4 and 5.",
      soap: "Your clothes are in. This washer needs one cap of soap.",
      card: "Tap your card to pay for this wash.",
      wait: "The washer is running. What would you like to do while you wait?",
      passing:
        activity === "read"
          ? "You read for a while. Check the washer when you’re ready."
          : "You listen with headphones. Check the washer when you’re ready.",
      washed: "The wash is done. Put your clothes in the dryer.",
      dry: "Your clothes are warm and dry. What works for you?",
      busy: "All the washers are full. One is done. Someone’s clothes are still in it.",
      free: "Ray moves the clothes to a basket. You can use washer 4.",
      stuck: "You paid for washer 5. It won’t start.",
      switch: "Ray moves your payment to washer 3. You can use it now.",
      done:
        round === 1
          ? "Your clothes are in washer 4."
          : round === 2
            ? "Washer 3 is running. You paid just once."
            : folded
              ? "You fold your clean clothes and pack them."
              : "You take your clothes home as they are."
    }[step];
    return { machines, words, last: round === rounds.length - 1 };
  }
  /** Only a choice moves time along. Keep someone else's laundry and a second payment out of the player's hands. */
  function choose(state, id) {
    const { round, step } = state;
    const go = (step, extra = {}) => ({ state: { ...state, step, ...extra } }),
      stay = note => ({ state, note });
    if (step === "choose") {
      if (id === "running") return stay("That one is running. Look for the empty washer.");
      if (id === "full") return stay("Someone’s clothes are in it. Take the empty one.");
      if (id === "empty") return go("soap");
    }
    if (step === "soap") {
      if (id === "bottle") return stay("One cap is enough. Too much soap stays in the clothes.");
      if (id === "cap") return go("card");
    }
    if (step === "card" && id === "pay") return go("wait");
    if (step === "wait" && ["read", "music"].includes(id)) return go("passing", { activity: id });
    if (step === "passing" && id === "check") return go("washed");
    if (step === "washed" && id === "dryer") return go("dry");
    if (step === "dry" && ["fold", "home"].includes(id)) return go("done", { folded: id === "fold" });
    if (step === "busy") {
      if (id === "take") return stay("They aren’t yours. Ask at the counter first.");
      if (id === "ask") return go("free");
    }
    if (step === "stuck") {
      if (id === "pay") return stay("Don’t pay twice. Tell the person at the counter.");
      if (id === "tell") return go("switch");
    }
    if ((step === "switch" || step === "free") && id === "use") return go("done");
    if (step === "done" && id === "next") return { state: start((round + 1) % rounds.length) };
    return stay(view(state).words);
  }
  return { rounds, start, view, choose };
})();
if (typeof module === "object" && module.exports) module.exports = laundryTrip;
