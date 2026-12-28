/** Fictional props. Selecting or hearing a draft never advances a scenario.
 * The explicit confirm button follows an authored transition, even after choices reorder. */
const practiceTools = (() => {
  "use strict";
  const scenes = {
    appointment: ["office", "Jamie", "Appointment card", "calendar", "Thursday · 3 pm|Visit · 30 min|Ride · 3:15 pm"],
    return: ["store", "Pat", "Receipt", "note", "Lamp · $12|Bought 5 days ago|Returns within 14 days with receipt"],
    neighbor: ["home", "Sam", "Phone", "talk", "Contact your neighbor by text or message the front desk."],
    join: ["cafe", "Sam", "Lunch table", "talk", "Alex hasn't finished the movie. You can join without talking about the ending."],
    change: ["home", "Alex", "Messages", "time", "Meeting at 2 pm · Earliest arrival 3 pm · The difference is one hour."],
    privacy: ["home", "Taylor", "Group chat", "talk", "Private means only you and Taylor received it. The group is a different audience."],
    borrow: ["library", "Jordan", "Loan note", "time", "Headphones · Due at 1 pm · Your audio lesson begins at 1."],
    conflict: ["classroom", "Sam", "Team chat", "talk", "Your last message was “fine”. Sam is checking what you meant."],
    invite: ["park", "Casey", "Game table", "play", "A game needs everyone to agree. Playing alone is also an option."],
    timetable: ["classroom", "Robin", "Schedule", "calendar", "9:00 · Art · Room 12|10:00 · Science · Room 21"],
    budget: ["cafe", "Morgan", "Menu", "cafe", "Wrap · $4|Fruit · $2|Water · $1|Available · $6"],
    directions: ["classroom", "Robin", "Project list", "note", "1 · Topic|2 · Two facts|3 · Picture|4 · Submit"],
    deadline: ["classroom", "Robin", "Planner", "calendar", "Due Friday at noon|Draft · 30 minutes|Review · 15 minutes"],
    notice: ["bus", "Robin", "Trip notice", "bus", "Tuesday · Museum trip|Meet at the gym · 8:15|Bring lunch|Return · 2 pm"],
    access: ["classroom", "Robin", "Assignment", "book", "One main idea|One example|Poster or recording"],
    interview: ["library", "Alex", "Job posting", "bag", "Library assistant|Sort returns by label|Help visitors|Work with others"],
    order: ["store", "Jamie", "Order tickets", "note", "16 · Two notebooks and one pen|61 · One notebook and two pens"],
    shift: ["office", "Riley", "Shift board", "calendar", "Tuesday · 10 am to 2 pm|Ride home · 2:15 pm|New request · Stay until 3 pm"],
    stock: ["warehouse", "Drew", "Stock cart", "box", "Shelf target · 8|Starting quantity · 3|On cart · 6"],
    priority: ["warehouse", "Morgan", "Pickup list", "note", "1 · Finish pickups by 11|2 · Sort mail after pickups"],
    handoff: ["warehouse", "Casey", "Packing log", "box", "Requested · 12 kits|Complete · 9 kits|Waiting for tape"]
  };
  // Both messages and nonverbal actions can lead to a different exchange.
  const conversations = {
    appointment: [
      ["Do you have an earlier time?", "early"],
      ["Check another ride home", "ride"]
    ],
    return: [
      ["Show the clerk my receipt and the lamp", "desk"],
      ["Call and explain the damage", "call"]
    ],
    neighbor: [
      ["Can the front desk help with loud music?", "desk"],
      ["Could you turn the music down?", "neighbor"]
    ],
    join: [
      ["Can I sit with you?", "talk"],
      ["Listen without speaking", "listen"]
    ],
    change: [
      ["I can get there at 3. Will that work?", "reply"],
      ["Wait before replying", "late"]
    ],
    privacy: [
      ["I’m keeping that private.", "pressure"],
      ["Taylor, is it okay to share this?", "answer"]
    ],
    borrow: [
      ["I need my headphones now.", "request"],
      ["Message Jordan about the headphones", "message"]
    ],
    conflict: [
      ["I meant the plan works for me.", "clear"],
      ["Can I reply after class?", "time"]
    ],
    invite: [
      ["Would you like to play cards?", "no"],
      ["Show Casey two games to choose from", "later"]
    ]
  };
  // The first entry per row is a physical or communication action, the second
  // identifies the next node. No scoring or interpretation of free-form messages.
  const choices = {
    timetable: [
      "Find science on the schedule",
      ["9:00 · Art · 12", "start-fix"],
      ["10:00 · Science · 21", "change"],
      ["Show the schedule to a teacher", "start-help"]
    ],
    directions: [
      "Mark the next step after picking trains",
      ["2 · Find two facts", "change"],
      ["4 · Turn it in", "start-fix"],
      ["Look at a sample", "start-help"]
    ],
    notice: [
      "Choose your meeting point",
      ["Museum entrance", "start-fix"],
      ["School gym", "change"],
      ["Ask to highlight it", "start-help"]
    ],
    access: ["Choose a format", ["Make a poster", "change"], ["Plan a recording with my teacher", "start-help"]],
    interview: [
      "Try an interview answer",
      ["I sorted supplies by the labels in class.", "change"],
      ["I have never had a paid job.", "start-fix"],
      ["Could you give me an example?", "start-help"]
    ],
    shift: [
      "Reply to the request",
      ["My ride leaves at 2:15. I can’t stay until 3.", "change"],
      ["Sure, I can stay.", "start-fix"],
      ["Let me check my ride first.", "start-help"]
    ],
    priority: [
      "Choose what to do at 10:50",
      ["Sort mail now", "start-fix"],
      ["Tell my coworker about the 11 o’clock pickups", "change"],
      ["Check with the supervisor", "start-help"]
    ]
  };
  const counters = {
    order: {
      title: "Pack ticket 16",
      items: [
        ["Notebooks", "book", 3],
        ["Pens", "pen", 3]
      ],
      goal: [2, 1],
      mistake: [1, 2],
      summary: ([a, b]) => "In the bag · Notebooks: " + a + " · Pens: " + b
    },
    stock: {
      title: "Move boxes from the cart to the shelf",
      items: [["Boxes", "box", 6]],
      base: 3,
      goal: [5],
      mistake: [6],
      summary: ([n]) => "On shelf: " + (3 + n) + " of 8 · On cart: " + (6 - n)
    },
    handoff: {
      title: "Count the unfinished kits",
      items: [["Unfinished kits", "box", 12]],
      goal: [3],
      mistake: [9],
      summary: ([n]) => "9 complete + " + n + " unfinished = " + (9 + n) + " of 12"
    },
    deadline: {
      title: "Plan 45 minutes of work in 5-minute blocks",
      items: [
        ["Thursday", "time", 6],
        ["Friday", "time", 9]
      ],
      goal: [6, 3],
      mistake: [0, 9],
      summary: ([a, b]) => "Thursday: " + a * 5 + " of 30 min · Friday: " + b * 5 + " of 20 min"
    },
    budget: {
      title: "Count out the price of a wrap and fruit",
      items: [["Dollars", "shop", 6]],
      goal: [6],
      mistake: [5],
      summary: ([n]) => "Set aside: $" + n + " · Left: $" + (6 - n)
    }
  };
  // Read the current task from the active branch, never from discarded history.
  const updates = {
    order: [
      "Updated request · Ticket 16|Two notebooks and one pen|Customer wants one more pen. Check with the desk.",
      "Pickup counter|Two bags · 16 and 61|Customer holds ticket 16."
    ],
    stock: ["Two sold · 6 on shelf|1 on cart · Target 8", "8 on shelf · 1 damaged|1 good box on cart|Damaged goods go to returns."],
    handoff: ["9 complete · 3 open|Supply request · Tape", "9 complete + 2 just sealed|12 requested"],
    shift: ["New offer · 9 am to 2 pm|First bus arrives at 9:30 am", "Agreed · 10 am to 2 pm|Posted · 10 am to 3 pm"],
    priority: [
      "Pickup counter · A bag has no name tag.|Check the order list before release.",
      "The supervisor is finishing pickups.|Mail cart ready."
    ],
    interview: ["Alex wants an example of checking a bin.", "Sample task · Labels available in two sizes."],
    timetable: ["Updated notice · Science in room 23", "Updated meeting place · Garden past the main desk"],
    budget: [
      "Wrap · $4|Fruit · $2|Water · $1|You need water. Budget · $6",
      "Special · Wrap and fruit $5 together|Water · $1|Available · $6"
    ],
    directions: ["Topic · Trains|Two facts added|First picture · Boat", "Topic · Trains|Printer empty|Drawing allowed"],
    deadline: ["Friday · Start 11:30|Review for 15 minutes|Due at noon", "Friday · 10 minutes available|Review needs 15 minutes"],
    notice: ["Notice · 8:15|Reminder · 8:50", "Trip notice · Bring lunch"],
    access: ["Poster · Main idea added|Example missing", "Recording · Example added|Main idea missing"]
  };
  const followUps = {
    "stock-change": {
      title: "Move the last box and check the shortage",
      items: [["Boxes", "box", 1]],
      base: 6,
      goal: [1],
      mistake: [0],
      answer: "finish",
      summary: ([n]) => "On shelf: " + (6 + n) + " of 8 · Short: " + (2 - n)
    },
    "order-change": {
      title: "Prepare a revised ticket for the desk",
      items: [
        ["Notebooks", "book", 3],
        ["Pens", "pen", 3]
      ],
      goal: [2, 2],
      answer: "finish",
      hint: "The customer added one pen to the original order.",
      summary: ([a, b]) => "Revised ticket · Notebooks: " + a + " · Pens: " + b
    },
    "handoff-team": {
      title: "Mark the two newly sealed kits",
      items: [["Newly sealed", "box", 3]],
      goal: [2],
      answer: "shared",
      hint: "Two more kits were sealed.",
      summary: ([n]) => "Completed: " + (9 + n) + " · Open: " + (3 - n)
    }
  };
  /** The prop for a scene at this step: its lines (updated ones after a change) and its counter. */
  function prop(id, step) {
    const key = step.split("-")[0];
    const update = updates[id]?.[key === "change" ? 0 : key === "team" ? 1 : -1];
    return {
      lines: update || scenes[id][4],
      counter: step === "start" ? counters[id] : followUps[id + "-" + step],
      updated: Boolean(update)
    };
  }
  /** Checks the counts against what the step asks for, and says what is right or what to change. */
  function check(id, counts, step = "start") {
    const spec = prop(id, step).counter;
    if (
      !spec ||
      !Array.isArray(counts) ||
      counts.length !== spec.items.length ||
      spec.items.some((item, i) => !Number.isInteger(counts[i]) || counts[i] < 0 || counts[i] > item[2])
    )
      throw Error("Invalid practice quantity");
    const matches = goal => goal.every((n, i) => n === counts[i]);
    if (matches(spec.goal)) return { next: spec.answer || "change", message: "That matches the task. You can use it or make a change." };
    if (spec.mistake && matches(spec.mistake))
      return { next: step + "-fix", message: "That doesn’t match yet. Adjust it or see what happens." };
    const help = {
      stock: "Count the three boxes already on the shelf.",
      order: "Compare each quantity with ticket 16.",
      budget: "Add $4 and $2. Use one dollar at a time.",
      deadline: "Try a 30-minute draft on Thursday and a 15-minute review on Friday.",
      handoff: "The completed and unfinished kits should add up to 12."
    };
    return { next: null, message: spec.hint || help[id] };
  }
  return { scenes, choices, conversations, counters, check, prop };
})();
if (typeof module !== "undefined") module.exports = practiceTools;
