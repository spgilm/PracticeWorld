/** lend-money.js — Lending to a friend, keeping a card private and reporting a charge. All amounts are fictional. */
const lendMoneyTrip = (() => {
  "use strict";
  const rounds = ["Bus fare", "Again", "My card"];
  const start = (round = 0) => ({ round, step: ["fare", "again", "card"][round] });
  const fare = [
    ["yes", "Yes", "Lend Sam $3"],
    ["no", "No", "Say no to Sam"]
  ];
  /** Use the same balance for the wallet and the spoken result. Each round stands alone, even after a no. */
  const balance = ({ ending }) => (ending === "lent" ? 5 : 25);

  /** Every message is something the player can show without disclosing a secret or making a real call. */
  function view(state) {
    const { step, ending, how } = state;
    switch (step) {
      case "fare":
        return {
          words: "Your friend Sam asks, “Can I borrow $3 for the bus?”",
          choices: [...fare, ["when", "When?", "Ask when Sam can pay me back"]],
          message: "When can you pay me back?"
        };
      case "friday":
        return {
          words: "“I can pay you back on Friday,” says Sam. You still get to decide.",
          choices: fare,
          message: "I need to think about it."
        };
      case "again":
        return {
          words: "Another friend, Alex, still owes you $3. “Can I borrow $20?” You have $25. You want a $10 movie ticket.",
          choices: [
            ["first", "$3 first", "Ask for the $3 back first"],
            ["no", "No", "Say no to Alex"],
            ["yes", "Yes", "Lend Alex $20"]
          ],
          message: "Can you pay me back the $3 first?"
        };
      case "push":
        return {
          words: (how === "first" ? "You ask for the $3 back first." : "You say no.") + " “I thought we were friends!” says Alex.",
          choices: [
            ["firm", "Still no", "We are friends. And my answer is no."],
            ["time", "A minute", "I need a minute"]
          ],
          message: "We’re friends. I’m not lending you money today."
        };
      case "card":
        return {
          words: "“Can I have your card and PIN?” asks Casey. “I’ll go to the store for you.” Your PIN is your secret number.",
          choices: [
            ["together", "Together", "Go to the store together"],
            ["no", "No", "Keep my card and say no"],
            ["give", "Give card", "Give Casey my card and PIN"]
          ],
          message: "I keep my card with me. We can go together."
        };
      case "kept":
        return {
          words:
            how === "together"
              ? "You go together. You pay for your own things. Your card stays with you."
              : "“OK,” says Casey. You keep your card and your number to yourself.",
          choices: [["later", "Another day", "Practice a different situation with my card"]],
          message: "I’ll keep my card with me."
        };
      case "missing":
        return {
          words: "Another day. Your bank app shows $12 missing. You didn’t spend it. Tell your bank right away.",
          choices: [
            ["bank", "My bank", "Call my bank now"],
            ["trust", "Tell Lee", "Tell Lee, someone I trust, and ask for help calling now"]
          ],
          message: "Money is missing. Can you sit with me while I call my bank now?"
        };
      case "help":
        return {
          words: "Lee sits with you. Call your bank now. Use the number on your card.",
          choices: [
            ["bank", "With Lee", "Call my bank with Lee here now"],
            ["alone", "In private", "Call my bank in private now"]
          ],
          message: "I didn’t spend that $12. Can you check it?"
        };
      case "called":
        return {
          words: "You call the bank right away. You use the number on your card. “I didn’t spend that $12.”",
          choices: [
            ["trust", "Tell Lee", "Tell Lee, someone I trust"],
            ["private", "Done", "Keep this between me and my bank"]
          ],
          message: "I told my bank. Can you sit with me?"
        };
      case "done":
        return {
          words: {
            bus: how === "when" ? "You lend Sam $3. You both write down “$3 back on Friday.”" : "You lend Sam $3 for the bus.",
            keep: "“OK,” says Sam. You keep your $3.",
            lent: "You lend Alex $20. You have $" + balance(state) + " left. The movie ticket costs $10.",
            firm: "“We are friends. And my answer is no.” You keep your $" + balance(state) + ". A friend can hear no.",
            time: "You take a break. You still have $" + balance(state) + ". You can decide later.",
            bank: "With Lee beside you, you call the number on your card right away. “I didn’t spend that $12.”",
            alone: "Lee gives you space. You call the number on your card right away. “I didn’t spend that $12.”",
            trust: "You told the bank. Now you tell Lee. “I’m here,” says Lee.",
            private: "Your bank knows about the $12. You decide who else to tell."
          }[ending]
        };
    }
  }
  /** Lending is up to the player. Only handing over a card and its secret number leaves the scene in place. */
  function choose(state, id) {
    const { step } = state,
      go = (step, extra) => ({ state: { ...state, step, ...extra } }),
      done = ending => go("done", { ending });
    if (step === "done" && id === "next") return { state: start((state.round + 1) % rounds.length) };
    if (!view(state).choices?.some(([key]) => key === id)) return { state, note: view(state).words };
    switch (step) {
      case "fare":
      case "friday":
        if (id === "when") return go("friday", { how: id });
        return done(id === "yes" ? "bus" : "keep");
      case "again":
        return id === "yes" ? done("lent") : go("push", { how: id });
      case "card":
        if (id === "give") return { state, note: "Keep your card and PIN with you. You can go together." };
        return go("kept", { how: id });
      case "kept":
        return { state: { round: state.round, step: "missing" } };
      case "missing":
        return go(id === "bank" ? "called" : "help");
      default:
        return done(id);
    }
  }
  return { rounds, start, view, choose, balance };
})();
if (typeof module === "object" && module.exports) module.exports = lendMoneyTrip;
