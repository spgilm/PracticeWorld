/** work-week.js — Five short days in one job (roadmap item 161). What you choose changes the hours, the pay and what your
 * supervisor says on Friday. A sick day never ends the job, and you can stop on any day and come back later. */
const workWeek = (() => {
  "use strict";
  const KEY = "practiceworld.work-week.v1",
    RATE = 16,
    SHIFT = 240;
  // Each choice: [words, minutes added to the shift, what happens, what the supervisor may say, "good" or "next", sick time].
  const c = (label, min, happens, note, kind = "good", sick = 0) => Object.freeze({ label, min, happens, note, kind, sick });
  /** One work day: who is there and the steps of the day, frozen. */
  const day = (id, name, title, people, steps) =>
    Object.freeze({
      id,
      name,
      title,
      people: Object.freeze(people),
      steps: Object.freeze(steps.map(([ask, ...choices]) => Object.freeze({ ask, choices: Object.freeze(choices) })))
    });
  const days = Object.freeze([
    day(
      "mon",
      "Monday",
      "A new schedule",
      [],
      [
        [
          "You work from 9:00 to 1:00 every day this week. When do you get there?",
          c("Ten minutes early", 0, "You put your coat away and clock in at 9:00.", "You were ready at nine."),
          c("Right at nine", 0, "You clock in on time, a little out of breath.", "You were on time."),
          c(
            "At 9:20. The bus was late",
            -20,
            "You clock in at 9:20 and say what happened. “Thanks for telling me,” says your supervisor.",
            "Leave a bit earlier, in case the bus is late.",
            "next"
          )
        ],
        [
          "Next week’s schedule has you on Saturday. You can’t work on Saturday.",
          c("Tell my supervisor today", 0, "“Thanks for telling me early. I’ll fix it.”", "You told me early about Saturday."),
          c("Ask how to change a day", 0, "There is a form for it. Your supervisor shows you.", "You asked how the schedule works."),
          c(
            "Say nothing for now",
            0,
            "You think about it all week. You can still tell them tomorrow.",
            "Tell me early when a day doesn’t work for you.",
            "next"
          )
        ]
      ]
    ),
    day(
      "tue",
      "Tuesday",
      "A new coworker",
      ["Tomas"],
      [
        [
          "Tomas starts today. He looks lost.",
          c(
            "Show him where things are",
            0,
            "“Thank you,” says Tomas. “I’ll remember one or two of them!”",
            "You helped Tomas on his first day."
          ),
          c("Say hi, and tell him who to ask", 0, "Tomas smiles and goes to find your supervisor.", "You were friendly to Tomas."),
          c("Keep doing my own work", 0, "That’s okay. Your supervisor shows him around.", "You stayed on your task.")
        ],
        [
          "Tomas uses a walker. There are boxes in the way.",
          c(
            "Ask Tomas if he wants help moving them",
            0,
            "“Yes, please.” You move two, and he moves one with his foot.",
            "You asked before you helped."
          ),
          c("Tell my supervisor the way is blocked", 0, "The boxes are gone in five minutes.", "You kept the floor safe for everyone."),
          c(
            "Wait. Someone will do it",
            0,
            "Someone does, an hour later. Tomas had to wait.",
            "Tell me when something is in the way.",
            "next"
          )
        ]
      ]
    ),
    day(
      "wed",
      "Wednesday",
      "A busy day",
      [],
      [
        [
          "It’s very busy. Your supervisor asks, “Can you stay one more hour?”",
          c("“Yes, I can stay.”", 60, "You text your ride. You clock out at 2:00.", "You stayed late when we were busy."),
          c("“I can stay for half an hour.”", 30, "“That helps a lot.” You clock out at 1:30.", "You told me what you could do."),
          c("“I can’t today. My ride comes at one.”", 0, "“No problem. Thanks for telling me.”", "You were clear about your ride.")
        ],
        [
          "There are four things to do, and your head feels full.",
          c("Ask which one comes first", 0, "“This one. Then that one.” Now it’s two things, not four.", "You asked what comes first."),
          c("Ask to take my break now", 0, "You sit down for ten minutes. You come back calmer.", "You took a break when you needed it."),
          c(
            "Try to do it all at once",
            0,
            "Two things get mixed up. You fix them together.",
            "Ask me what comes first when it’s busy.",
            "next"
          )
        ]
      ]
    ),
    day(
      "thu",
      "Thursday",
      "You wake up sick",
      [],
      [
        [
          "You have a fever and your throat hurts. Your shift starts at nine.",
          c(
            "Call before my shift starts",
            -SHIFT,
            "“Stay home and rest. You have sick time for today.”",
            "You called before your shift.",
            "good",
            SHIFT
          ),
          c(
            "Go in, then tell them I feel sick",
            -150,
            "“You don’t look well. Go home and rest.” The rest of the day is sick time.",
            "Stay home when you have a fever. Just call me.",
            "next",
            150
          ),
          c(
            "Stay in bed and tell nobody",
            -SHIFT,
            "They call at ten. “We were worried! Are you okay?” You still have your job.",
            "Call me before your shift, even for a minute.",
            "next",
            0
          )
        ],
        [
          "In the evening, your supervisor sends a text: “How are you?”",
          c("“Better. See you tomorrow.”", 0, "“Great. No need to hurry.”", "You kept me up to date."),
          c(
            "“Still sick. Can I tell you in the morning?”",
            0,
            "“Yes. Text me by eight.” In the morning, you feel fine.",
            "You told me the truth about how you felt."
          ),
          c("Turn off my phone and sleep", 0, "Sleep helps. You answer in the morning.", "You rested, and that was smart.")
        ]
      ]
    ),
    day(
      "fri",
      "Friday",
      "Something breaks, and payday",
      [],
      [
        [
          "You drop a glass jar. It breaks.",
          c("Stand by it and call for help", 0, "Someone brings a broom. Nobody gets hurt.", "You kept people away from the glass."),
          c("Put up the wet floor sign and get the broom", 0, "You sweep it up with gloves on.", "You cleaned it up the safe way."),
          c(
            "Walk away and hope nobody saw",
            0,
            "Someone almost steps on it. You go back and tell your supervisor.",
            "Tell me right away when something breaks. Everyone drops things.",
            "next"
          )
        ],
        [
          "Your pay stub comes at one.",
          c("Check the hours on it", 0, "You compare it with your own list.", "You keep track of your own hours."),
          c(
            "Ask what the words on it mean",
            0,
            "Your supervisor goes through it with you, line by line.",
            "You asked good questions about your pay."
          ),
          c("Put it in my bag for later", 0, "You look at it at home, at the kitchen table.", "You had a good week.")
        ]
      ]
    )
  ]);
  const start = job => ({ job: String(job || "retail"), picks: [] });
  const all = days.flatMap((d, i) => d.steps.map((s, k) => ({ day: i, step: k, ...s })));
  /** Where the week is now: {day, step, ask, choices}, or null when Friday is over. */
  const now = state => all[state.picks.length] || null;
  const choose = (state, i) => (now(state)?.choices[i] ? { ...state, picks: [...state.picks, i] } : state);
  const picked = state => state.picks.map((p, i) => ({ ...all[i].choices[p], day: all[i].day }));
  /** Minutes for one day: worked, and paid sick time. */
  function minutes(state, i) {
    const list = picked(state).filter(p => p.day === i);
    if (!list.length) return { worked: 0, sick: 0 };
    return { worked: SHIFT + list.reduce((n, p) => n + p.min, 0), sick: list.reduce((n, p) => n + p.sick, 0) };
  }
  const cents = x => Math.round(x * 100),
    dollars = x => x / 100;
  /** The pay stub. The taxes are pretend amounts, near what a small paycheck can look like. */
  function pay(state) {
    const week = days.map((d, i) => ({ ...minutes(state, i), name: d.name })),
      worked = week.reduce((n, d) => n + d.worked, 0),
      sick = week.reduce((n, d) => n + d.sick, 0);
    const regular = cents((worked / 60) * RATE),
      sickPay = cents((sick / 60) * RATE),
      gross = regular + sickPay;
    /** @type {[string, number][]} */
    const taken = [
      ["Social Security", Math.round(gross * 0.062)],
      ["Medicare", Math.round(gross * 0.0145)],
      ["Federal tax (pretend)", Math.round(gross * 0.04)],
      ["State tax (pretend)", Math.round(gross * 0.04)]
    ];
    return {
      week,
      worked,
      sick,
      regular: dollars(regular),
      sickPay: dollars(sickPay),
      gross: dollars(gross),
      taken: taken.map(([n, v]) => [n, dollars(v)]),
      net: dollars(gross - taken.reduce((n, [, v]) => n + v, 0))
    };
  }
  /** This fictional card is independent of the saved week. Wednesday runs from 9 AM to the selected clock-out. */
  function timeCard(out = null) {
    const minutes = days.map((_, i) => (i === 2 ? (out === null ? null : out - 9 * 60) : SHIFT));

    const total = minutes.includes(null) ? null : minutes.reduce((sum, n) => sum + n, 0);
    return { minutes, total, cents: total === null ? null : Math.round((total * RATE * 100) / 60) };
  }
  /** Preview two paid hours alongside this week's worked and paid sick minutes. No answers change. */
  function saturday(p) {
    const total = p.worked + p.sick;
    const now = { total, cents: cents(p.gross) };
    return { now, extra: { total: total + 120, cents: cents(p.regular + RATE * 2) + cents(p.sickPay) } };
  }
  /** A request, an acknowledgment and an updated slip are three different events. Only the last changes pay. */
  function review(stage, action) {
    return (
      {
        missing: { ask: "waiting", check: "original" },
        waiting: { reply: "original" },
        original: { edit: "edit" },
        edit: { keep: "original", correct: "preview" },
        preview: { edit: "edit", ask: "requested" },
        requested: { reply: "received" },
        received: { reply: "corrected" }
      }[stage]?.[action] || stage
    );
  }
  /** Friday’s talk: up to three good things, then one thing to try. The job always goes on. */
  function talk(state) {
    const list = picked(state),
      good = list.filter(p => p.kind === "good").map(p => p.note),
      next = list.filter(p => p.kind === "next").map(p => p.note);
    return { good: good.slice(0, 3), next: next[0] || "Keep doing what you’re doing.", last: "See you on Monday." };
  }
  /** Minutes as hours and minutes in words. */
  const hours = min => {
    const h = Math.floor(min / 60),
      m = min % 60;
    return h + (h === 1 ? " hour" : " hours") + (m ? " " + m + " minutes" : "");
  };
  /** A saved work week made safe: a known job and valid picks, or null. */
  function clean(raw) {
    if (!raw || typeof raw.job !== "string" || !/^[a-z]{2,20}$/.test(raw.job) || !Array.isArray(raw.picks)) return null;
    let s = start(raw.job);
    // Replay the saved choices one by one; stop at the first that doesn't fit.
    for (const p of raw.picks.slice(0, all.length)) {
      if (!Number.isInteger(p) || !all[s.picks.length].choices[p]) break;
      s = choose(s, p);
    }
    return s;
  }
  /** The work week from this device, cleaned, or none. */
  const load = storage => {
    try {
      return clean(JSON.parse(storage.getItem(KEY) || "null"));
    } catch {
      return null;
    }
  };
  /** Saves the work week, or clears it when `state` is empty. */
  const save = (storage, state) => {
    try {
      state ? storage.setItem(KEY, JSON.stringify(state)) : storage.removeItem(KEY);
      return true;
    } catch {
      return false;
    }
  };
  return {
    KEY,
    RATE,
    SHIFT,
    days,
    all,
    start,
    now,
    choose,
    picked,
    minutes,
    pay,
    timeCard,
    saturday,
    review,
    talk,
    hours,
    clean,
    load,
    save
  };
})();
if (typeof module === "object" && module.exports) module.exports = workWeek;
