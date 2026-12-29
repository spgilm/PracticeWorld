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
  const cents = (n, most) => (Number.isInteger(n) && n >= 0 ? Math.min(n, most) : 0);
  /** One jar made safe: a short goal, a sensible target and the amount saved. */
  const cleanOne = (raw, goal, target) => ({
    goal: typeof raw?.goal === "string" ? raw.goal.replace(/[<>]/g, "").slice(0, 40) : goal,
    target: Number.isInteger(raw?.target) && raw.target > 0 && raw.target <= 100000 ? raw.target : target,
    saved: cents(raw?.saved, 1000000)
  });
  const SECOND = Object.freeze({ goal: "A day at the lake", target: 6000 });
  /**
   * A saved savings jar made safe. A jar saved before there were two still opens as one.
   * `rest` is true when nothing goes in next week. `other` is the second jar, if there is one.
   */
  const cleanJar = raw => ({
    ...cleanOne(raw, "Headphones", 5000),
    rest: raw?.rest === true,
    other: raw?.other && typeof raw.other === "object" ? cleanOne(raw.other, SECOND.goal, SECOND.target) : null
  });
  /** Puts money in, all in the first jar or divided. Someone who puts money in is saving again. */
  function add(jar, amount, forOther = 0) {
    const j = cleanJar(jar),
      whole = Math.max(0, Math.round(amount)),
      part = j.other ? Math.min(whole, Math.max(0, Math.round(forOther))) : 0;
    return { ...j, rest: false, saved: j.saved + whole - part, other: j.other && { ...j.other, saved: j.other.saved + part } };
  }
  /** Skips next week, or takes that back. What is saved stays either way. */
  const skip = jar => ({ ...cleanJar(jar), rest: !cleanJar(jar).rest });
  /** Starts a second jar, or puts both together again. The money together is the same before and after. */
  function second(jar) {
    const j = cleanJar(jar);
    return j.other ? { ...j, saved: j.saved + j.other.saved, other: null } : { ...j, other: { ...SECOND, saved: 0 } };
  }
  const together = jar => jar.saved + (jar.other?.saved || 0);
  /** About how many weeks are left for every jar, one longer when next week is skipped. */
  function weeksLeft(jar, perWeek) {
    if (!(perWeek > 0)) return null;
    const togo = Math.max(0, jar.target - jar.saved) + (jar.other ? Math.max(0, jar.other.target - jar.other.saved) : 0),
      weeks = Math.ceil(togo / perWeek);
    return weeks && jar.rest ? weeks + 1 : weeks;
  }
  return { PIN, atm, bill, payBill, KEY, cleanJar, add, skip, second, together, weeksLeft };
})();
if (typeof module === "object" && module.exports) module.exports = money2;
else globalThis.money2 = money2;
