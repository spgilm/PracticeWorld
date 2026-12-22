/** pay-list.js — "What I pay for": free trials and subscriptions (roadmap item 136). Pretend services. Money is in cents. */
const payList = (() => {
  "use strict";
  const list = Object.freeze(
    [
      { id: "music", name: "TuneBox music", pic: "🎵", month: 599, used: "You use it each day." },
      { id: "movies", name: "StreamFun movies", pic: "🎬", month: 1599, used: "You last used it in the summer." },
      { id: "game", name: "Gem Garden game club", pic: "💎", month: 499, used: "You play on weekends." },
      { id: "photos", name: "More room for photos", pic: "🖼️", month: 199, used: "Your phone uses it by itself." },
      { id: "trial", name: "Yoga at Home", pic: "🧘", month: 1299, trialDays: 7, used: "Free for 7 days. Then it costs money each month." }
    ].map(Object.freeze)
  );
  const fmt = cents => "$" + (cents / 100).toFixed(2);
  /** @param {string[]} kept Ids still being paid. */
  function totals(kept) {
    const month = list.filter(x => kept.includes(x.id)).reduce((sum, x) => sum + x.month, 0);
    return { month, year: month * 12 };
  }
  /** The day to be reminded: the day before a free trial ends. */
  function remindOn(start, days) {
    const d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + days - 1);
    return d;
  }
  const small = Object.freeze({
    big: "TRY IT FREE FOR 7 DAYS!",
    print: "*After 7 days you pay $12.99 each month until you cancel.",
    questions: [
      ["How long is it free?", ["7 days", "Forever", "One month"], 0],
      ["What does it cost after that?", ["$12.99 each month", "Nothing", "$12.99 one time"], 0]
    ]
  });
  return { list, fmt, totals, remindOn, small };
})();
if (typeof module === "object" && module.exports) module.exports = payList;
