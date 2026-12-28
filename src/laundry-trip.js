/** laundry-trip.js — Choose a washer, look after your clothes and ask Ray for help. No timers or charges. */
const laundryTrip = (() => {
  "use strict";
  const rounds = ["Wash and dry", "All full", "It doesn’t start", "Two loads"];
  const start = (round = 0) => ({ round, step: ["choose", "busy", "stuck", "sort"][round] });
  /** Round 4 (551, 552, 554, 555): two baskets with picture labels. One is washed today, the other waits. */
  const loads = { towels: "towels", shirts: "shirts" };
  /** Each washer has a number as well as a visible state. Only washers 3, 4 and 5 are offered. */
  function view({ round, step, activity, folded, load, ending }) {
    const machines = ["running", "running", "running", "full", "empty", "running"];
    const other = load === "towels" ? "shirts" : "towels";
    if (round === 0) {
      if (["soap", "card"].includes(step)) machines[4] = "mine";
      if (["wait", "passing"].includes(step)) machines[4] = "running";
      if (step === "washed") machines[4] = "washed";
    } else if (round === 1) {
      machines[4] = "running";
      if (step !== "busy") machines[3] = step === "done" ? "mine" : "empty";
    } else if (round === 2) {
      machines[4] = "stuck";
      if (!["stuck", "charge"].includes(step) && ending !== "refund") machines[2] = step === "done" ? "running" : "empty";
    } else {
      // Washer 5 is the player's once the load is in. Washers 3 and 4 run with other people's clothes.
      machines[3] = "running";
      if (["washing", "token"].includes(step)) machines[4] = "running";
      if (step === "dryers") machines[4] = "washed";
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
      charge: "You show Ray the charge on your card, next to washer 5. It took your money and didn’t wash.",
      switch: "Ray moves your payment to washer 3. You can use it now.",
      sort: "You have two baskets. One has a towel picture, one has a shirt picture. Which load do you wash today?",
      scarf: "Washer 5 is empty, except for a scarf. It isn’t yours. Your " + load + " are ready to go in.",
      washing: "Your " + load + " are washing in washer 5. You take token 5 with you and go to read.",
      token: "You come back from reading. Your token says 5. Which washer is yours?",
      dryers: "The wash is done. Both dryers are busy. What works for you?",
      done:
        round === 1
          ? "Your clothes are in washer 4."
          : round === 2
            ? ending === "refund"
              ? "Ray gives your money back. Your card shows a refund. There’s no wash today."
              : "Washer 3 is running. You paid just once."
            : round === 3
              ? (ending === "wait"
                  ? "A dryer comes free, and your " + load + " dry there."
                  : "You take your clean, wet " + load + " home in a bag to dry.") +
                " Your " +
                other +
                " are still in their basket for another day."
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
      if (id === "tell") return go("charge");
    }
    // 553: a refund gives the money back; moving the payment keeps it for a wash today.
    if (step === "charge") {
      if (id === "move") return go("switch");
      if (id === "refund") return go("done", { ending: "refund" });
    }
    // 555: one basket is washed today. The other keeps its label and waits.
    if (step === "sort" && loads[id]) return go("scarf", { load: id });
    // 554: someone's scarf goes to Ray or the lost and found box, never into the player's basket.
    if (step === "scarf") {
      if (id === "ray" || id === "found") return go("washing", { scarf: id });
      if (id === "basket") return stay("It isn’t yours. Keep it out of your basket.");
    }
    if (step === "washing" && id === "back") return go("token");
    // 551: the token's number finds the washer. Someone else's stays shut.
    if (step === "token") {
      if (id === "5") return go("dryers");
      if (id === "3" || id === "4") return stay("Washer " + id + " is someone else’s. It stays shut. Your token says 5.");
    }
    // 552: wait for a dryer or dry at home. Neither washes the load again.
    if (step === "dryers" && (id === "wait" || id === "home")) return go("done", { ending: id });
    if ((step === "switch" || step === "free") && id === "use") return go("done");
    if (step === "done" && id === "next") return { state: start((round + 1) % rounds.length) };
    return stay(view(state).words);
  }
  return { rounds, start, view, choose };
})();
if (typeof module === "object" && module.exports) module.exports = laundryTrip;
