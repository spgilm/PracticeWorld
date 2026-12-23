/** Five practice shifts. The original evening shift remains the default for existing callers.
 * Pure data and scoring. Choices and notes are never stored; only a score summary is saved by the UI. */
const shiftSim = (() => {
  "use strict";
  const people = ["Rosa", "Walt", "Robin"];
  // Each step has exactly one choice marked good:true.
  const steps = [
    {
      id: "handoff",
      time: "3:00 PM",
      title: "Start of shift",
      setting: "office",
      cast: ["Robin"],
      text: "You arrive for the evening shift at a home for Rosa, Walt and Robin. The day staff is about to leave. What do you do first?",
      choices: [
        {
          label: "Read the log and talk with the staff going off shift",
          good: true,
          feedback: "Good start. The log says Walt has a new dining plan today: chopped food, and someone sits with him."
        },
        {
          label: "Start making dinner right away",
          feedback: "Dinner can wait a few minutes. You missed the handoff, and the log says Walt’s dining plan changed today."
        },
        {
          label: "Check your phone messages",
          feedback: "Personal phone time comes later. The handoff is how you learn what changed today."
        }
      ]
    },
    {
      id: "med-check",
      time: "4:00 PM",
      title: "Medication pass",
      setting: "home",
      cast: ["Robin"],
      text: "Robin’s medication sheet says: Lisinopril 10 mg, 1 tablet by mouth at 4 PM. The pharmacy label on the card says 20 mg.",
      choices: [
        {
          label: "Don’t give it yet. Call the nurse or pharmacy the way your agency’s policy says, and write it down",
          good: true,
          feedback: "Right. When the label and the order don’t match, stop and check before giving anything."
        },
        {
          label: "Give it. The pharmacy label must be right",
          feedback: "Never give a medication when the label and the order don’t match. That could become a medication error."
        },
        {
          label: "Cut the tablet in half to make 10 mg",
          feedback: "Only change how a medication is given when a prescriber orders it and the label matches."
        }
      ]
    },
    {
      id: "med-choice",
      time: "4:10 PM",
      title: "Saying no to medicine",
      setting: "home",
      cast: ["Rosa"],
      text: "Rosa looks at her pills and says, “No. Not now.”",
      choices: [
        {
          label: "Respect her answer, offer again later the way her plan allows, and tell the nurse if she still says no",
          good: true,
          feedback: "Right. People can say no. Follow the plan, report it and write down exactly what she said."
        },
        {
          label: "Hide the pills in her pudding",
          feedback: "Hiding medicine in food without her consent and a prescriber’s order is never okay."
        },
        { label: "Tell her she can’t watch TV unless she takes them", feedback: "Threats are never okay. It’s Rosa’s right to say no." }
      ]
    },
    {
      id: "dinner",
      time: "5:30 PM",
      title: "Dinner",
      setting: "kitchen",
      cast: ["Walt"],
      text: "A coworker made spaghetti with whole meatballs. Walt’s new dining plan says chopped food, and someone sits with him.",
      choices: [
        {
          label: "Chop Walt’s meatballs the way his plan says, and sit with him while he eats",
          good: true,
          feedback: "Right. The dining plan applies to every meal, every time."
        },
        { label: "Let him eat them whole, just tonight", feedback: "Choking risk doesn’t take a night off. Follow the plan." },
        {
          label: "Wait to give Walt dinner until something new is cooked",
          feedback: "Walt shouldn’t wait to eat. Chopping his food makes this meal safe now."
        }
      ]
    },
    {
      id: "incident",
      time: "7:15 PM",
      title: "A fall",
      setting: "home",
      cast: ["Rosa"],
      text: "Rosa slips on the wet bathroom floor. She has a small cut on her left elbow and says, “I’m okay.”",
      choices: [
        {
          label: "Give first aid, check for other injuries, tell your supervisor and write an incident report",
          good: true,
          feedback: "Right. Even small injuries are reported the way your agency’s rules say."
        },
        {
          label: "Put on a bandage. It’s small, so no report",
          feedback: "Small injuries still need an incident report. Patterns of falls matter."
        },
        { label: "Tell Rosa to be more careful", feedback: "The wet floor caused the fall. Help Rosa, then report it and fix the hazard." }
      ]
    },
    {
      id: "rights",
      time: "8:10 PM",
      title: "A phone call",
      setting: "home",
      cast: ["Robin"],
      text: "Robin asks to call his brother. A sign in the office says “No calls after 8 PM.”",
      choices: [
        {
          label: "Help Robin make his call in private, and ask your supervisor about the sign",
          good: true,
          feedback: "Right. Phone calls are a right. A rights limit has to be in the person’s plan and approved, not on a sign."
        },
        { label: "Tell Robin it’s too late tonight", feedback: "A house sign can’t take away someone’s rights." },
        { label: "Call his brother for him and pass on a message", feedback: "Robin can speak for himself. Support his privacy." }
      ]
    }
  ];
  const note = {
    prompt: "Write your note about Rosa’s fall. Use only facts: what you saw and heard, the times, and what you did.",
    facts: [
      "7:15 PM: Rosa slipped on the wet bathroom floor.",
      "She had a small cut on her left elbow.",
      "She said, “I’m okay.”",
      "You cleaned the cut and put on a bandage.",
      "You told your supervisor at 7:25 PM and wrote an incident report."
    ]
  };

  const shifts = [
    { id: "evening", title: "Evening at home", endTime: "10:45 PM", steps, note },
    {
      id: "overnight",
      title: "Overnight",
      endTime: "6:45 AM",
      steps: [
        {
          id: "quiet",
          time: "11:30 PM",
          setting: "home",
          cast: ["Rosa"],
          title: "A quiet check",
          text: "Rosa's door is closed. Her plan calls for a quiet visual check now. The log has an empty row.",
          choices: [
            {
              label: "Follow her plan and record what you observe now",
              good: true,
              feedback: "Protect privacy and use the actual check time."
            },
            { label: "Mark asleep because the room is quiet", feedback: "Silence alone cannot confirm sleep." },
            { label: "Fill in the rest of the night now", feedback: "Future checks have not happened yet." }
          ]
        },
        {
          id: "awake",
          time: "12:30 AM",
          setting: "kitchen",
          cast: ["Rosa"],
          title: "Still awake",
          text: "Rosa comes to the kitchen and says, “I can't sleep. Can we sit here?”",
          choices: [
            {
              label: "Ask what would help and offer quiet company",
              good: true,
              feedback: "Listen for discomfort and follow her support plan."
            },
            { label: "Insist she return to bed immediately", feedback: "A routine does not replace listening to Rosa." },
            { label: "Discuss her sleep with a housemate", feedback: "Rosa can choose whom to involve." }
          ]
        },
        {
          id: "alarm",
          time: "2:10 AM",
          setting: "home",
          cast: ["Rosa"],
          title: "Smoke alarm",
          text: "The smoke alarm sounds. Rosa is beside you. The planned exit is clear.",
          choices: [
            {
              label: "Follow the evacuation plan, call 911 from outside and stay out",
              good: true,
              feedback: "At the meeting point, tell responders if anyone is missing."
            },
            { label: "Look for smoke before leaving", feedback: "Searching delays evacuation. Use the safe exit now." },
            { label: "Go back inside for the paper log", feedback: "Stay outside. Tell emergency crews what they need to know." }
          ]
        }
      ],
      note: {
        prompt: "Document Rosa's night using the facts below.",
        facts: [
          "12:30 AM — Rosa said, “I can't sleep.”",
          "You sat with her in the kitchen at her request.",
          "2:10 AM — The alarm sounded. You helped Rosa reach the meeting point.",
          "2:12 AM — You called 911 from outside."
        ]
      }
    },
    {
      id: "day",
      title: "Day program",
      endTime: "4:00 PM",
      steps: [
        {
          id: "art",
          time: "9:15 AM",
          setting: "library",
          cast: ["Dana"],
          title: "Joining a group",
          text: "Dana points to the art group but moves away when music starts.",
          choices: [
            {
              label: "Offer a quiet table and a choice to join later",
              good: true,
              feedback: "Dana can choose the activity and the setting."
            },
            { label: "Record that Dana dislikes art", feedback: "You saw Dana move away. You do not know why yet." },
            { label: "Require a full session before a break", feedback: "Offer a break when needed, without making it a reward." }
          ]
        },
        {
          id: "seizure",
          time: "11:40 AM",
          setting: "home",
          cast: ["Jordan"],
          title: "A first seizure",
          text: "Jordan is on the floor having a first known seizure. A coworker is beside you.",
          choices: [
            {
              label: "Have your coworker call 911 now. Stay, time the seizure and protect Jordan from injury",
              good: true,
              feedback: "Clear nearby hazards, cushion the head and gently turn Jordan onto one side with the mouth toward the ground."
            },
            { label: "Hold Jordan's arms still", feedback: "Restraint can cause injury. Clear hazards and have someone call 911 now." },
            {
              label: "Wait for the seizure to stop before calling",
              feedback: "A first seizure needs immediate emergency help. Call 911 now."
            }
          ]
        },
        {
          id: "ride",
          time: "3:15 PM",
          setting: "office",
          cast: ["Dana"],
          title: "Late pickup",
          text: "Dana's ride has not arrived. The center is closing and Dana asks who will stay.",
          choices: [
            {
              label: "Stay with Dana, explain the delay and follow the backup transport plan",
              good: true,
              feedback: "Confirm the approved pickup and keep Dana informed."
            },
            { label: "Promise a pickup time without checking", feedback: "Share confirmed updates and say when you will check again." },
            { label: "Send Dana with an unapproved driver", feedback: "Use the approved backup and confirm the handoff." }
          ]
        }
      ],
      note: {
        prompt: "Write Dana's pickup note. Keep other participants' information private.",
        facts: [
          "3:15 PM — Dana's ride was late. She asked, “Who will stay?”",
          "You stayed with Dana and called dispatch.",
          "3:35 PM — You confirmed the approved driver and Dana left in the van."
        ]
      }
    },
    {
      id: "outing",
      title: "Community outing",
      endTime: "1:00 PM",
      steps: [
        {
          id: "route",
          time: "9:30 AM",
          setting: "street",
          cast: ["Lee"],
          title: "Route change",
          text: "The bus to the park is canceled. Lee uses a wheelchair and wants to see the options.",
          choices: [
            {
              label: "Check accessible routes with Lee and offer a new plan",
              good: true,
              feedback: "Check the return trip too. Lee may choose to reschedule."
            },
            { label: "Take the first bus without checking the transfer", feedback: "Every part of the trip needs to be accessible." },
            { label: "Cancel for everyone without discussion", feedback: "Ask which alternatives the group prefers." }
          ]
        },
        {
          id: "missing",
          time: "11:05 AM",
          setting: "park",
          cast: ["Sam"],
          title: "Separated at the park",
          text: "At the meeting point Sam is missing. Sam needs continuous support. A colleague is with you.",
          choices: [
            {
              label: "Start the missing person plan immediately and keep the group supported",
              good: true,
              feedback: "Coordinate roles and urgent calls. Call 911 for immediate danger."
            },
            { label: "Wait until the return bus arrives", feedback: "Waiting delays help. Start the response immediately." },
            { label: "Both staff leave the group to search", feedback: "Keep coverage for everyone while activating the plan." }
          ]
        },
        {
          id: "found",
          time: "11:08 AM",
          setting: "park",
          cast: ["Sam"],
          title: "Back together",
          text: "Your colleague finds Sam near the fountain. Sam says the crowd was loud.",
          choices: [
            {
              label: "Check on Sam privately and notify everyone involved in the search",
              good: true,
              feedback: "Offer a quieter spot and complete required reports."
            },
            { label: "Demand an apology in front of the group", feedback: "Check safety and listen without blame." },
            { label: "Resume the outing without notifying searchers", feedback: "Tell the response team Sam has been found." }
          ]
        }
      ],
      note: {
        prompt: "Describe the separation and response. Follow separate incident reporting procedures too.",
        facts: [
          "11:05 AM — Sam was absent at the meeting point. You activated the plan.",
          "11:08 AM — Your colleague found Sam by the fountain.",
          "Sam said, “It was loud.” You notified the search team and offered a quiet bench."
        ]
      }
    },
    {
      id: "work",
      title: "Job site",
      endTime: "12:00 PM",
      steps: [
        {
          id: "stock",
          time: "9:00 AM",
          setting: "store",
          cast: ["Pat"],
          title: "Starting a stock task",
          text: "Pat is stocking a new aisle and asks which shelf to use.",
          choices: [
            { label: "Ask if Pat wants a shelf map or a demonstration", good: true, feedback: "Let Pat choose a cue and try the task." },
            { label: "Finish the cart for Pat", feedback: "Taking over removes a chance to practice." },
            { label: "Repeat the same instruction louder", feedback: "A different format may be clearer than louder speech." }
          ]
        },
        {
          id: "coworker",
          time: "10:20 AM",
          setting: "store",
          cast: ["Pat"],
          title: "A coworker steps in",
          text: "A coworker moves Pat's boxes and says, “You're too slow.” Pat looks at you.",
          choices: [
            {
              label: "Check privately what support Pat wants",
              good: true,
              feedback: "Offer to rehearse a response or seek help together."
            },
            { label: "Explain Pat's diagnosis to the coworker", feedback: "Keep personal information private. Address the behavior." },
            { label: "Tell Pat to ignore every comment", feedback: "Take the concern seriously and follow workplace reporting procedures." }
          ]
        },
        {
          id: "meeting",
          time: "10:40 AM",
          setting: "office",
          cast: ["Pat"],
          title: "Talking to the supervisor",
          text: "Pat wants to speak at a meeting and asks you to help prepare.",
          choices: [
            {
              label: "Practice Pat's wording and agree when to step in",
              good: true,
              feedback: "Pat leads the meeting with support available."
            },
            { label: "Speak for Pat throughout the meeting", feedback: "Pat asked for preparation and wants to speak." },
            { label: "Cancel because conflict feels uncomfortable", feedback: "Respect Pat's request to raise the issue." }
          ]
        }
      ],
      note: {
        prompt: "Record Pat's request and the support provided without guessing motives.",
        facts: [
          "10:20 AM — A coworker moved Pat's boxes and said, “You're too slow.”",
          "Pat asked to practice speaking to the supervisor.",
          "10:40 AM — You rehearsed together. Pat asked the supervisor for a meeting."
        ]
      }
    }
  ];

  /**
   * Score a finished shift.
   * @param {number[]} answers Choice index for each step, in order.
   * @param {string} [id] Shift identifier.
   * @returns {{right:number,total:number,missed:string[]}}
   */
  function score(answers, id = "evening") {
    const shift = shifts.find(s => s.id === id);
    if (!shift) throw new RangeError("Unknown practice shift");
    const { steps } = shift;
    const list = Array.isArray(answers) ? answers : [];
    const missed = steps.filter((step, i) => !step.choices[list[i]]?.good).map(step => step.title);
    return { right: steps.length - missed.length, total: steps.length, missed };
  }

  /** What an earlier choice leads to later in the same shift: {shift: {step: [the earlier step, after a good choice, after another one]}}. */
  const later = {
    evening: {
      "med-choice": [
        "med-check",
        "The nurse calls back about Robin. The order and the label will match by tomorrow.",
        "The nurse asks why Robin got his medicine before anyone checked the label."
      ],
      dinner: [
        "handoff",
        "You remember the log: Walt’s plan changed today.",
        "You find Walt’s new dining plan in the log now. His plate is already on the table."
      ],
      incident: ["med-choice", "Rosa took her pills at seven, with juice.", "Rosa hasn’t talked to you since the pills."],
      rights: [
        "incident",
        "The bathroom floor is dry, and the report is started.",
        "The bathroom floor is still wet. Nobody else knows about the fall."
      ]
    },
    overnight: {
      awake: ["quiet", "The log has one honest row: what you saw.", "The log says that Rosa is asleep. Here she is."],
      alarm: ["awake", "Rosa had tea with you. She is calm and stays close.", "Rosa is still upset. She doesn’t want to take your arm."]
    },
    day: {
      seizure: ["art", "Dana drew two pages at the quiet table.", "Dana hasn’t gone near the art room again."],
      ride: [
        "seizure",
        "Jordan is at the hospital. The nurse there has your times and notes.",
        "Jordan is at the hospital. Your supervisor asks what you did first, and when."
      ]
    },
    outing: {
      missing: ["route", "Lee picked the new route, and it worked.", "Lee is still angry about the bus."],
      found: ["missing", "It took three minutes, because everyone knew their job.", "Nobody is sure who is with the group."]
    },
    work: {
      coworker: ["stock", "Pat has the shelf map and does one box at a time.", "Pat waits for you before each box now."],
      meeting: ["coworker", "Pat decided to speak up.", "The coworker just did it again."]
    }
  };
  /** The line that an earlier choice brings to this step, or "". */
  function carried(id, index, answers) {
    const shift = shifts.find(s => s.id === id),
      row = later[id]?.[shift?.steps[index]?.id];
    if (!row) return "";
    const from = shift.steps.findIndex(s => s.id === row[0]),
      choice = shift.steps[from]?.choices[answers[from]];
    return choice ? (choice.good ? row[1] : row[2]) : "";
  }
  /** What to tell the next person: each step with what was done, and the steps that are still open. */
  function handoff(id, answers) {
    const { steps } = shifts.find(s => s.id === id);
    return steps
      .map((s, i) => ({ time: s.time, title: s.title, did: s.choices[answers[i]]?.label || "", open: !s.choices[answers[i]]?.good }))
      .filter(r => r.did);
  }
  const api = { people, steps, note, shifts, later, score, carried, handoff };
  if (typeof module !== "undefined") module.exports = api;
  return api;
})();
