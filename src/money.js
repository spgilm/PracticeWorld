"use strict";
/** Money practice: paying with the next-dollar strategy, reading a fictional paystub and planning a week. Pure functions. */
const moneyKit = (() => {
  const cents = x => Math.round(x * 100);
  const fmt = x => "$" + (cents(x) / 100).toFixed(2);
  const items = [
    ["Sandwich", 4.25],
    ["Bus fare", 2.4],
    ["Coffee", 1.85],
    ["Notebook", 3.1],
    ["Socks", 5.5],
    ["Apple", 0.79],
    ["Movie snack", 6.15],
    ["Soap", 2.99]
  ];
  /** Dollars to hand over with the next-dollar strategy. */
  const nextDollar = price => Math.ceil(cents(price) / 100);
  /** @returns {{ok:boolean, exact?:boolean, change?:number, message:string}} */
  function check(price, dollars) {
    const need = nextDollar(price);
    if (dollars < need) {
      const more = need - dollars;
      return { ok: false, message: "Not enough yet. Add " + more + " more dollar" + (more === 1 ? "" : "s") + "." };
    }
    const change = (dollars * 100 - cents(price)) / 100;
    return dollars === need
      ? {
          ok: true,
          exact: true,
          change,
          message: "Right! " + fmt(need) + " covers " + fmt(price) + ". Your change is " + fmt(change) + "."
        }
      : {
          ok: true,
          exact: false,
          change,
          message: "That works, but you only need " + fmt(need) + ". Your change would be " + fmt(change) + "."
        };
  }
  const paystub = {
    employer: "Riverside Grocery (practice)",
    period: "December 8 to 14",
    hours: 20,
    rate: 15,
    deductions: [
      ["Federal income tax", 18.0],
      ["State income tax", 13.5],
      ["Social Security", 18.6],
      ["Medicare", 4.35]
    ]
  };
  const gross = paystub.hours * paystub.rate;
  const taken = paystub.deductions.reduce((sum, [, amount]) => sum + cents(amount), 0) / 100;
  const net = (cents(gross) - cents(taken)) / 100;
  const paystubQuestions = [
    ["How many hours did you work?", [String(paystub.hours), "15", "40"], 0, "The hours line says " + paystub.hours + "."],
    [
      "How much did you earn before taxes? This is called gross pay.",
      [fmt(gross), fmt(net), fmt(paystub.rate)],
      0,
      paystub.hours + " hours × " + fmt(paystub.rate) + " = " + fmt(gross) + "."
    ],
    [
      "How much do you take home? This is called net pay.",
      [fmt(net), fmt(gross), fmt(taken)],
      0,
      fmt(gross) + " minus " + fmt(taken) + " in taxes = " + fmt(net) + "."
    ]
  ];
  const budgetDefaults = [
    ["Rent share", 100],
    ["Food", 60],
    ["Bus pass", 20],
    ["Phone", 15],
    ["Fun", 25],
    ["Savings", 20]
  ];
  /** @returns {{spent:number, left:number, over:boolean}} */
  function budget(income, amounts) {
    const spent = amounts.reduce((sum, a) => sum + Math.max(0, cents(Number(a) || 0)), 0) / 100;
    const left = (cents(Number(income) || 0) - cents(spent)) / 100;
    return { spent, left, over: left < 0 };
  }
  return { items, fmt, nextDollar, check, paystub, gross, taken, net, paystubQuestions, budgetDefaults, budget };
})();
if (typeof module === "object" && module.exports) module.exports = moneyKit;
globalThis.moneyKit = moneyKit;
