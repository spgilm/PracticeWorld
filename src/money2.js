/** money2.js — Money 2.0: a pretend ATM, paying a pretend bill and a savings jar. Pretend money only. */
const money2 = (() => {
  const PIN = "1234"; // pretend, shown on screen for practice
  /** ATM: insert → pin → menu → (balance | amount → cash) → done. Cancel works at every step. */
  function atm(state, action) {
    const s = { screen: "insert", balance: 12000, tries: 0, ...state };
    if (action.type === "cancel") return { ...s, screen: "done", message: "Transaction canceled. Take your card." };
    switch (s.screen) {
      case "insert":
        return action.type === "insert" ? { ...s, screen: "pin", message: "Enter your PIN. Cover the keypad with your hand." } : s;
      case "pin":
        if (action.type !== "pin") return s;
        if (action.pin === PIN) return { ...s, screen: "menu", message: "What would you like to do?" };
        return s.tries >= 2
          ? { ...s, screen: "done", message: "Too many tries. Ask your bank for help." }
          : { ...s, tries: s.tries + 1, message: "That PIN didn't match. Try again." };
      case "menu":
        if (action.type === "balance") return { ...s, screen: "menu", message: "Your balance is $" + (s.balance / 100).toFixed(2) + "." };
        if (action.type === "withdraw") return { ...s, screen: "amount", message: "How much cash?" };
        return s;
      case "amount":
        if (action.type !== "amount") return s;
        if (!Number.isInteger(action.cents) || action.cents <= 0 || action.cents % 2000 !== 0)
          return { ...s, message: "This ATM gives $20 bills. Pick 20, 40, 60 or 80." };
        if (action.cents > s.balance) return { ...s, message: "That's more than your balance. Pick a smaller amount." };
        return {
          ...s,
          screen: "done",
          balance: s.balance - action.cents,
          cash: action.cents,
          message: "Take your cash and your card. Count it somewhere private."
        };
      default:
        return s;
    }
  }
  /** Bill pay: the amount due must be paid in full by the due date. */
  const bill = Object.freeze({ company: "City Electric (pretend)", due: "the 15th", amount: 4275 });
  /** Paying a bill: only the exact amount due counts; less or more each say why. */
  const payBill = cents =>
    cents === bill.amount
      ? { ok: true, message: "Paid in full. Save the confirmation number." }
      : cents < bill.amount
        ? { ok: false, message: "That's less than the amount due." }
        : { ok: false, message: "That's more than you owe. Pay the exact amount due." };
  /** Savings jar toward a goal. */
  const KEY = "practiceworld.savings.v1";
  /** A saved savings jar made safe: a short goal, a sensible target and the amount saved. */
  const cleanJar = raw => ({
    goal: typeof raw?.goal === "string" ? raw.goal.replace(/[<>]/g, "").slice(0, 40) : "Headphones",
    target: Number.isInteger(raw?.target) && raw.target > 0 && raw.target <= 100000 ? raw.target : 5000,
    saved: Number.isInteger(raw?.saved) && raw.saved >= 0 ? Math.min(raw.saved, 1000000) : 0
  });
  const add = (jar, cents) => ({ ...cleanJar(jar), saved: cleanJar(jar).saved + Math.max(0, Math.round(cents)) });
  const weeksLeft = (jar, perWeek) => (perWeek > 0 ? Math.max(0, Math.ceil((jar.target - jar.saved) / perWeek)) : null);
  return { PIN, atm, bill, payBill, KEY, cleanJar, add, weeksLeft };
})();
if (typeof module === "object" && module.exports) module.exports = money2;
else globalThis.money2 = money2;
