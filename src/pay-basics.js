/** pay-basics.js — From the first-day papers to payday (roadmap item 168). Nothing here asks for a real number.
 * The forms change every year, so this teaches the idea and links to the official page. */
const payBasics = (() => {
  "use strict";
  const checked = "2026-12-22";
  const sources = Object.freeze({
    w4: ["IRS: About Form W-4", "https://www.irs.gov/forms-pubs/about-form-w-4"],
    i9: ["USCIS: Form I-9", "https://www.uscis.gov/i-9"],
    overtime: ["U.S. Department of Labor: Overtime pay", "https://www.dol.gov/agencies/whd/overtime"]
  });
  // A box on a paper: [its name, a made-up answer, what it means].
  const papers = Object.freeze([
    {
      id: "w4",
      pic: "📄",
      name: "Form W-4",
      why: "It tells your job how much tax to take from each check.",
      source: "w4",
      boxes: [
        ["Name and address", "Jordan Reed, 12 Elm Street", "Write it the way it is on your ID."],
        [
          "Social Security number",
          "Not shown here",
          "You write this on the real form only, and hand it to the person who hires you. Never text it or email it."
        ],
        ["Single, married or head of household", "Single", "Pick the one that fits you. A tax helper can tell you if you are not sure."],
        ["Sign and date", "Jordan Reed, May 3", "The form does not count until you sign it."]
      ]
    },
    {
      id: "i9",
      pic: "🪪",
      name: "Form I-9",
      why: "It shows who you are and that you can work in the United States. Every job has it.",
      source: "i9",
      boxes: [
        ["Your part", "Name, address, date of birth", "You fill in your part by your first day of work."],
        [
          "Papers to show",
          "State ID and Social Security card",
          "You choose from the list on the form. Your job can’t tell you which ones to bring."
        ],
        ["When", "Within three work days", "Bring the real papers, not photos. You get them back right away."],
        ["Their part", "Your boss fills this in", "They look at your papers and give them back."]
      ]
    },
    {
      id: "deposit",
      pic: "🏦",
      name: "Direct deposit",
      why: "Your pay goes straight to your bank account. No line, no lost check.",
      boxes: [
        ["Bank name", "Town Credit Union", "The name is on your card and in your bank app."],
        ["Routing number", "The bank’s number", "Nine numbers that say which bank it is. It’s on the bottom of a check, on the left."],
        ["Account number", "Your own number", "It says which account is yours. Only give it to your job, your bank or someone you trust."],
        ["Checking or savings", "Checking", "Your bank can tell you which one you have."]
      ]
    },
    {
      id: "handbook",
      pic: "📘",
      name: "Employee handbook",
      why: "It has the rules: breaks, sick time, what to wear and who to call.",
      boxes: [
        ["Sick time", "Call before your shift", "It says who to call and how early."],
        ["Breaks", "One each shift", "It says how long and when."],
        ["I have read this", "Sign here", "You can ask for time to read it, or for someone to read it with you."]
      ]
    }
  ]);
  /** What to do at the time clock. [what happens, choices [words, right?, why]] */
  const clock = Object.freeze([
    [
      "It’s 8:56. Your shift starts at 9:00. Your job says you can clock in five minutes early.",
      [
        ["Clock in now", true, "8:56 is inside the five minutes."],
        ["Start working and clock in at 9:15", false, "Then you work for fifteen minutes with no pay."]
      ]
    ],
    [
      "It’s time for lunch. Lunch is not paid at this job.",
      [
        ["Clock out, eat, then clock in", true, "Your hours will be right."],
        ["Keep working while I eat", false, "If you work, you should be paid. Ask your boss how it works."]
      ]
    ],
    [
      "You get home and remember: you didn’t clock out!",
      [
        ["Tell my supervisor today, with the time I left", true, "They can fix it. This happens to everyone."],
        ["Say nothing", false, "Your pay could be wrong. Telling them is quick."]
      ]
    ],
    [
      "A coworker says, “Clock me in? I’ll be there in ten minutes.”",
      [
        ["“Sorry, I can’t do that.”", true, "Each person clocks in for themselves. You both could lose your job."],
        ["Do it, just this once", false, "It’s kind, but it’s against the rules at every job."]
      ]
    ],
    [
      "Your pay stub says 18 hours. Your own list says 20.",
      [
        ["Show my list and ask about it", true, "“Can we look at this together?” is a good way to start."],
        ["Let it go", false, "It’s your money. Asking is okay."]
      ]
    ]
  ]);
  const RATE = 16,
    FULL = 40;
  // Pretend weeks: hours for each day.
  const weeks = Object.freeze([
    ["part", "A part-time week", [4, 4, 4, 4, 4, 0, 0]],
    ["most", "A longer week", [6, 6, 6, 6, 8, 0, 0]],
    ["over", "A week with overtime", [8, 8, 8, 8, 8, 4, 0]]
  ]);
  const cents = x => Math.round(x * 100),
    dollars = x => x / 100;
  /** Hours, overtime and take-home pay for one week. Overtime is every hour past 40, at one and a half times the pay. */
  function week(hours, rate = RATE) {
    const total = hours.reduce((n, h) => n + h, 0),
      regular = Math.min(total, FULL),
      extra = Math.max(0, total - FULL);
    const base = cents(regular * rate),
      over = cents(extra * rate * 1.5),
      gross = base + over;
    const taken = [
      ["Social Security", Math.round(gross * 0.062), "It pays people who retire or have a disability."],
      ["Medicare", Math.round(gross * 0.0145), "It helps pay for health care."],
      ["Federal tax (pretend)", Math.round(gross * 0.06), "It pays for things the whole country uses."],
      ["State tax (pretend)", Math.round(gross * 0.04), "It pays for roads, schools and parks in your state."]
    ];
    return {
      total,
      regular,
      extra,
      base: dollars(base),
      over: dollars(over),
      gross: dollars(gross),
      taken: taken.map(([n, v, w]) => [n, dollars(v), w]),
      net: dollars(gross - taken.reduce((n, [, v]) => n + v, 0))
    };
  }
  /** Split a shift at the boundary used by week(). Never count the same minute in both lines. */
  function byLine(hours) {
    let remaining = FULL * 60;
    const regular = [],
      extra = [];
    for (const h of hours) {
      const minutes = h * 60,
        base = Math.min(remaining, minutes);
      regular.push(base);
      extra.push(minutes - base);
      remaining -= base;
    }
    return { regular, extra };
  }
  return { checked, sources, papers, clock, RATE, FULL, weeks, week, byLine };
})();
if (typeof module === "object" && module.exports) module.exports = payBasics;
