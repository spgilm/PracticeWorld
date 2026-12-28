"use strict";
/** My meeting: plan to lead your own planning meeting (ISP or IEP) and print a one-page summary. Pure data and cleaning. */
const meetingKit = (() => {
  /** Each part: id, title, question and sentence starters. @type {[string, string, string, string[]][]} */
  const parts = [
    [
      "about",
      "About me",
      "What do you want people at your meeting to know about you?",
      ["I like ", "I am good at ", "People like it when I "]
    ],
    ["working", "What is working", "What is going well right now?", ["I like my ", "I am getting better at "]],
    ["hard", "What is hard", "What is hard or not going well?", ["It is hard when ", "I don’t like it when "]],
    ["goals", "My goals", "What do you want to work on this year? Pick or write up to five.", []],
    ["help", "Help I want", "What help do you want, and who could help?", ["I want help with ", "I would like my "]],
    ["people", "Who I want there", "Who do you want at your meeting?", []]
  ];
  const goalIdeas = [
    "Get a job",
    "Keep my job",
    "Take the bus on my own",
    "Cook simple meals",
    "Manage my money",
    "Make friends",
    "Live more on my own",
    "Learn something new",
    "Stay healthy",
    "Speak up for myself"
  ];
  const peopleIdeas = ["Family", "Support staff", "Job coach", "Friend", "Teacher", "Service coordinator", "Nurse or doctor"];
  const text = (v, n) => (typeof v === "string" ? v.slice(0, n) : "");
  /** Keep only expected fields and short text. */
  function clean(o) {
    const src = o && typeof o === "object" ? o : {};
    /** @type {Record<string, any>} */
    const plan = {};
    // Every part written in my own words keeps up to 400 characters; goals and people are picked from lists.
    for (const [id] of parts) if (id !== "goals" && id !== "people") plan[id] = text(src[id], 400);
    plan.goals = Array.isArray(src.goals) ? goalIdeas.filter(g => src.goals.includes(g)).slice(0, 5) : [];
    plan.otherGoal = text(src.otherGoal, 80);
    plan.people = Array.isArray(src.people) ? peopleIdeas.filter(p => src.people.includes(p)) : [];
    plan.otherPeople = text(src.otherPeople, 120);
    // After the meeting: who said they would do what, and by when.
    plan.promises = (Array.isArray(src.promises) ? src.promises : [])
      .map(p => ({
        who: text(p?.who, 40).trim(),
        what: text(p?.what, 120).trim(),
        by: /^\d{4}-\d{2}-\d{2}$/.test(p?.by) ? p.by : "",
        done: p?.done === true
      }))
      .filter(p => p.who || p.what)
      .slice(0, 12);
    return plan;
  }
  /** [heading, text] lines for the summary, skipping empty parts. */
  function summary(plan) {
    const p = clean(plan),
      out = [];
    // Each part of the plan as a line of the summary, goals and people joined into one line each.
    for (const [id, title] of parts) {
      const value =
        id === "goals"
          ? [...p.goals, p.otherGoal].filter(Boolean).join("; ")
          : id === "people"
            ? [...p.people, p.otherPeople].filter(Boolean).join(", ")
            : p[id].trim();
      if (value) out.push([title, value]);
    }
    return out;
  }
  /** One idea on each page to present: a hello, each filled part (goals one at a time), and a thank you. */
  function slides(plan, name = "") {
    const out = [["Welcome", name ? "Hi. I’m " + name + ". This is my meeting." : "This is my meeting. Thank you for coming."]];
    // A page for each line of the summary: one page per goal, and nothing for who comes.
    for (const [title, value] of summary(plan)) {
      if (title === "My goals")
        value.split("; ").forEach((goal, i, all) => out.push([all.length > 1 ? "Goal " + (i + 1) + " of " + all.length : "My goal", goal]));
      else if (title !== "Who I want there") out.push([title, value]);
    }
    return [...out, ["Your turn", "What questions do you have? Then let’s write down who will do what."]];
  }
  return { parts, goalIdeas, peopleIdeas, clean, summary, slides };
})();
if (typeof module === "object" && module.exports) module.exports = meetingKit;
globalThis.meetingKit = meetingKit;
