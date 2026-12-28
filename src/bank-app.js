/** bank-app.js — A pretend bank app (roadmap item 137). The balance is always the start plus every line. Money is in cents. */
const bankApp = (() => {
  "use strict";
  const START = 14250;
  const line = (id, name, amount, note = "") => ({ id, name, amount, note });
  /** The pretend account at the start: pay coming in, everyday spending, a phone bill and a charge nobody remembers. */
  const first = () => ({
    lines: [
      line("pay", "Pay from Riverside Grocery", 24555, "Direct deposit"),
      line("bus", "City Bus pass", -2000),
      line("food", "Corner Market", -3142),
      line("odd", "ZZ GAMES 4 U", -2999, "I don’t know this one"),
      line("phone", "Phone bill", -1500)
    ],
    sent: 0,
    reported: false
  });
  const balance = state => state.lines.reduce((sum, x) => sum + x.amount, START);
  /** Two people have almost the same name, so the name has to be checked. */
  const people = Object.freeze([
    { id: "sam-r", name: "Sam Rivera", hint: "My friend. We had pizza." },
    { id: "sam-rr", name: "Sam Riviera", hint: "Someone I don’t know." },
    { id: "nia", name: "Nia Brooks", hint: "My friend from the center." }
  ]);
  /** Looks at a payment before it is sent. @returns {{ok:boolean,warn?:boolean,message:string}} */
  function checkSend(state, cents) {
    if (!Number.isInteger(cents) || cents <= 0) return { ok: false, message: "Pick how much to send." };
    if (cents > balance(state)) return { ok: false, warn: true, message: "That is more than you have. Pick a smaller amount." };
    return {
      ok: true,
      warn: balance(state) - cents < 5000,
      message:
        balance(state) - cents < 5000
          ? "You would have less than $50 left. Is that okay?"
          : "Check the name one more time. Money sent to the wrong person is hard to get back."
    };
  }
  /** Sends money to a person in the list, if the amount can be sent. Anything else changes nothing. */
  function send(state, personId, cents) {
    const who = people.find(p => p.id === personId);
    if (!who || !checkSend(state, cents).ok) return state;
    return { ...state, sent: state.sent + 1, lines: [...state.lines, line("sent-" + (state.sent + 1), "Sent to " + who.name, -cents)] };
  }
  /** Reporting the odd charge puts the money back while the bank looks into it. */
  function report(state) {
    const odd = state.lines.find(x => x.id === "odd");
    return state.reported || !odd
      ? state
      : { ...state, reported: true, lines: [...state.lines, line("back", "Money back while we check", -odd.amount)] };
  }
  const cards = Object.freeze([
    ["Debit card", "It uses money you have right now. When it’s gone, it’s gone."],
    ["Credit card", "It uses the bank’s money. You must pay it back. If you wait, you pay more."]
  ]);
  const fmt = cents => (cents < 0 ? "−" : "") + "$" + (Math.abs(cents) / 100).toFixed(2);
  return { START, first, balance, people, checkSend, send, report, cards, fmt };
})();
if (typeof module === "object" && module.exports) module.exports = bankApp;
