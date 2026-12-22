/** Fictional practice only. Each step has a situation, two responses, the best
 * response index and a teaching point that is also shown on retry. */
const practiceLessons = (() => {
  "use strict";
  const references = {
    hands: ["CDC · Clean hands", "https://www.cdc.gov/clean-hands/about/index.html"],
    kitchen: ["U.S. Fire Administration · Cooking safety", "https://www.usfa.fema.gov/prevention/home-fires/prevent-fires/cooking/"],
    reporting: [
      "Massachusetts DCF · Mandated reporting",
      "https://www.mass.gov/how-to/report-child-abuse-or-neglect-as-a-mandated-reporter"
    ],
    medication: [
      "FDA · Ask your pharmacist",
      "https://www.fda.gov/consumers/consumer-updates/fda-pharmacists-help-you-use-medicines-safely"
    ],
    trauma: [
      "SAMHSA · Trauma-informed approaches",
      "https://www.samhsa.gov/mental-health/trauma-violence/trauma-informed-approaches-programs"
    ],
    choking: ["Red Cross · Choking", "https://www.redcross.org/take-a-class/resources/learn-first-aid/adult-child-choking"],
    allergy: ["Red Cross · Anaphylaxis", "https://www.redcross.org/take-a-class/resources/learn-first-aid/allergic-reaction-anaphylaxis"],
    access: [
      "ASHA · Communication supports",
      "https://www.asha.org/practice-portal/professional-issues/augmentative-and-alternative-communication/"
    ],
    ethics: ["NADSP · Code of ethics", "https://nadsp.org/resources/the-nadsp-code-of-ethics/"],
    call: ["National 911 Program", "https://www.911.gov/calling-911/"],
    child: ["Red Cross · Child and baby CPR", "https://www.redcross.org/take-a-class/cpr/performing-cpr/child-baby-cpr"],
    cpr: [
      "American Heart Association · Adult basic life support",
      "https://cpr.heart.org/en/resuscitation-science/cpr-and-ecc-guidelines/adult-basic-life-support"
    ],
    aed: ["Red Cross · AED steps", "https://www.redcross.org/take-a-class/aed/using-an-aed/aed-steps"],
    bleeding: [
      "Red Cross · Life-threatening bleeding",
      "https://www.redcross.org/take-a-class/resources/learn-first-aid/bleeding-life-threatening-external"
    ],
    seizure: ["CDC · Seizure first aid", "https://www.cdc.gov/epilepsy/first-aid-for-seizures/index.html"]
  };
  const student = [
    {
      title: "Ask for a break",
      art: "calm",
      steps: [
        [
          "The lunchroom is loud. You want quiet. What can you say or show?",
          ["I want music", "I need quiet"],
          1,
          "You can speak, point or use Senses on the talk board."
        ],
        [
          "You are still taking a break. Someone asks if you are ready. You need more time.",
          ["I need more time", "I am ready"],
          0,
          "You can ask for more time. You decide when you feel ready."
        ]
      ]
    },
    {
      title: "My body, my choice",
      art: "talk",
      steps: [
        [
          "A friend asks for a hug. You want to wave instead.",
          ["No thanks. I will wave.", "I have to hug them."],
          0,
          "You choose how to say hello. You can also say no."
        ],
        [
          "You ask to hold hands. Your friend says no. What now?",
          ["Hold their hand anyway", "Give them space"],
          1,
          "Your friend gets to choose too. You can still talk or wave."
        ]
      ]
    },
    {
      title: "Pay for a snack",
      art: "cafe",
      steps: [
        [
          "You have $5. Which snack can you buy with that money?",
          ["A $6 sandwich", "A $3 muffin"],
          1,
          "Three dollars is less than five dollars."
        ],
        [
          "You pay $5 for the $3 muffin. How much should you get back?",
          ["$2", "$3"],
          0,
          "Count up from 3 to 5. Four, five. That is two dollars."
        ]
      ]
    },
    {
      title: "Get emergency help",
      art: "home",
      refs: ["call"],
      steps: [
        [
          "Practice only. A person falls and will not wake up. You are safe in the U.S. What do you do?",
          ["Call 911 or get someone to call now", "Wait until tomorrow"],
          0,
          "Get help right away. This game cannot call anyone. Never call 911 to practice."
        ],
        [
          "The helper asks where you are. You are at the library entrance. What will help them find you?",
          ["My favorite book", "The library name, address and entrance"],
          1,
          "Tell them where you are and what happened. Stay on the line and follow their directions."
        ]
      ]
    },
    {
      title: "Wash my hands",
      art: "home",
      refs: ["hands"],
      steps: [
        [
          "You are about to make lunch. What comes first?",
          ["Wash my hands", "Put food on a plate"],
          0,
          "Wet your hands with clean running water. Add soap."
        ],
        [
          "How long do you scrub with soap?",
          ["Just one second", "At least 20 seconds"],
          1,
          "Scrub the backs of your hands, between fingers and under nails. Rinse and dry."
        ]
      ]
    },
    {
      title: "Cook safely",
      art: "cafe",
      refs: ["kitchen"],
      steps: [
        [
          "You want to fry eggs. A towel is next to the burner. Before turning on the stove, what can you do?",
          ["Move the towel away", "Leave it there"],
          0,
          "Keep things that can burn away from heat."
        ],
        [
          "Your phone rings while you fry eggs. You need to leave the kitchen.",
          ["Leave the burner on", "Turn off the burner before leaving"],
          1,
          "Stay near the pan while cooking. Ask for help if you need it."
        ]
      ]
    },
    {
      title: "Plan my morning",
      art: "home",
      steps: [
        [
          "Your bus comes at 9. It takes 10 minutes to reach the stop. When can you leave and still have extra time?",
          ["9 o'clock", "8:45"],
          1,
          "Leaving at 8:45 gets you there at 8:55. You have five extra minutes."
        ],
        [
          "You often forget your bus pass. What could help?",
          ["Put a picture of the pass on my checklist", "Check for it after I get on"],
          0,
          "Choose a reminder that works for you. You can check it before you leave."
        ]
      ]
    },
    {
      title: "Keep a password private",
      art: "talk",
      steps: [
        [
          "A new online friend asks for your password. What can you say?",
          ["I keep that private", "I will send it"],
          0,
          "Someone with your password could use your account."
        ],
        [
          "They keep asking. What can you do?",
          ["Send half the password", "Stop chatting and ask a trusted person for help"],
          1,
          "You can leave, block or report the account. You do not owe anyone a reply."
        ]
      ]
    },
    {
      title: "Tell someone I feel unsafe",
      art: "talk",
      steps: [
        [
          "Someone asks you to keep a secret that scares you. You are safe right now.",
          ["Keep it forever", "Tell someone I trust"],
          1,
          "You can talk, point, type or use your board. It is okay to ask for help."
        ],
        [
          "The first person does not listen. What else can you do?",
          ["Tell another trusted person", "Give up asking"],
          0,
          "You deserve help. If you are in immediate danger in the U.S., get to safety and call 911 or ask someone to call."
        ]
      ]
    }
  ];
  const staff = [
    {
      title: "Communication and autonomy",
      art: "talk",
      refs: ["access", "ethics"],
      steps: [
        [
          "A person you support uses a communication device. A coworker is nearby. Who do you ask about lunch?",
          ["Ask the coworker to choose", "Ask the person directly and allow response time"],
          1,
          "Keep the device within reach. Use the person's preferred communication method and allow time to compose a reply."
        ],
        [
          "The person selects neither meal. What next?",
          ["Acknowledge the refusal and explore another option", "Choose the first meal for them"],
          0,
          "Offer a way to say something else. Confirm your interpretation without requiring speech."
        ],
        [
          "A person you support is learning to pack a bag. They pause after the first step.",
          ["Finish packing for them", "Wait, then offer a picture cue if wanted"],
          1,
          "Break the task into steps. Follow the person's support plan and reduce prompts as independence grows."
        ]
      ]
    },
    {
      title: "Sensory support and privacy",
      art: "calm",
      refs: ["ethics"],
      steps: [
        [
          "A person covers their ears during a loud community event. There is no immediate danger.",
          ["Offer a quieter place and ask what helps", "Insist they stay until the event ends"],
          0,
          "Reduce demands, allow space and offer choices from the person's plan. Avoid assuming the cause."
        ],
        [
          "A coworker asks about the incident in a crowded hallway.",
          ["Give the full history here", "Move to a private space and verify their role"],
          1,
          "Use approved channels. Share only what authorized people need for support."
        ],
        [
          "Which entry separates observation from interpretation?",
          ["Covered ears and selected Quiet on the board", "Was trying to avoid work"],
          0,
          "Describe observable events and attribute the person's own message. Avoid guessing intent."
        ]
      ]
    },
    {
      title: "Adult CPR and AED",
      art: "home",
      refs: ["cpr", "aed"],
      emergency: true,
      steps: [
        [
          "The scene is safe. An adult suddenly collapses, is unresponsive and only gasps. Another worker is beside you.",
          ["Wait for regular breathing", "Send them to call 911 and get an AED while you start CPR"],
          1,
          "Gasping is abnormal. If alone with a phone, call 911 on speaker and start CPR immediately. Follow dispatcher guidance."
        ],
        [
          "For this witnessed adult collapse, what can a bystander without CPR training do?",
          ["Push hard and fast in the center of the chest", "Wait for the AED before starting"],
          0,
          "Give hands-only CPR at 100–120 compressions per minute. Let the chest rise fully between pushes. Trained rescuers should use their CPR training, including breaths."
        ],
        [
          "An automated external defibrillator (AED) arrives. What should the team do?",
          ["Keep it packed until EMS arrives", "Turn it on, place pads as shown and follow prompts"],
          1,
          "Keep everyone clear during analysis and any shock. Immediately resume CPR after a shock or a no-shock prompt unless signs of life return or responders take over."
        ]
      ]
    },
    {
      title: "Child CPR awareness",
      art: "home",
      refs: ["child"],
      emergency: true,
      steps: [
        [
          "A child is unresponsive and not breathing normally. The area is safe. You are trained in child CPR and another adult is nearby.",
          ["Send them to call 911 and get an AED while you start child CPR", "Wait for the school nurse to arrive"],
          0,
          "Start care immediately. Use the AED as soon as available and follow its prompts and dispatcher instructions."
        ],
        [
          "You are the only rescuer giving CPR to this child. What should your trained response include?",
          ["Only breaths", "Chest compressions and breaths"],
          1,
          "For a single trained rescuer, give 30 compressions and 2 breaths per cycle. If unable to give breaths, give compressions and follow the dispatcher. Practice child and infant techniques with an instructor."
        ]
      ]
    },
    {
      title: "First aid for bleeding",
      art: "home",
      refs: ["bleeding"],
      emergency: true,
      steps: [
        [
          "The area is safe. Blood is pooling rapidly from an arm wound. A colleague is present.",
          ["Have them call 911 and bring the bleeding kit now", "Complete the incident form first"],
          0,
          "Life-threatening bleeding needs immediate help. Use gloves or a barrier if available and begin care without delay."
        ],
        [
          "There is no embedded object. You have gauze. What do you do while help is coming?",
          ["Lift the gauze often to check", "Maintain firm direct pressure on the wound"],
          1,
          "Keep pressure until bleeding stops, a tourniquet controls it or help takes over. For life-threatening limb bleeding use a tourniquet if trained and available."
        ]
      ]
    },
    {
      title: "Seizure first aid",
      art: "calm",
      refs: ["seizure"],
      emergency: true,
      steps: [
        [
          "A person is having a convulsive seizure on the floor. What protects them?",
          ["Hold their arms still", "Time it, clear hazards and cushion their head"],
          1,
          "Stay nearby. Gently turn them onto their side if possible. Never restrain them or put anything in their mouth. Follow their seizure action plan."
        ],
        [
          "This is the person's first known seizure. Should you wait five minutes to call 911?",
          ["No. Call 911 now.", "Yes. Always wait."],
          0,
          "Call immediately for a first seizure, injury, seizure in water, trouble breathing or waking, or another seizure soon after. Also call for a seizure lasting over five minutes. Follow any earlier emergency steps in the plan."
        ]
      ]
    },
    {
      title: "Child protection in Massachusetts",
      art: "talk",
      refs: ["reporting"],
      steps: [
        [
          "As a Massachusetts mandated reporter you have reasonable cause to suspect a child is being abused. There is no immediate danger. What is the next step?",
          ["Wait until you have proof", "Immediately report by phone to DCF"],
          1,
          "Listen calmly. Do not investigate or promise secrecy. Use the DCF area office or the state emergency line after hours. Call 911 for immediate danger."
        ],
        [
          "You made the oral report directly. What follows?",
          ["Submit the written report to DCF within 48 hours", "Only add an internal shift note"],
          0,
          "Follow workplace safeguards too. A routine note does not fulfill the DCF report. This example covers Massachusetts children only. Adult protection and other jurisdictions have different processes."
        ]
      ]
    },
    {
      title: "Medication safety",
      art: "home",
      refs: ["medication", "ethics"],
      steps: [
        [
          "A person you support asks you to give a medication. You are not authorized to administer it.",
          ["Give it because you recognize it", "Contact the authorized clinician promptly"],
          1,
          "Stay within your role. Follow the medication plan and escalation procedure. Do not guess a dose."
        ],
        [
          "The label differs from the current instructions. Who should clarify the discrepancy before administration?",
          ["The responsible clinician or pharmacist", "A coworker who remembers last month"],
          0,
          "Flag the mismatch immediately through the approved process. Avoid sharing personal information outside the care team."
        ]
      ]
    },
    {
      title: "Trauma-informed support",
      art: "calm",
      refs: ["trauma", "ethics"],
      steps: [
        [
          "An unexpected room change upsets a person you support. There is no immediate danger. What can reduce pressure?",
          ["Crowd around and ask why", "Give space, explain the change and offer two real choices"],
          1,
          "Safety and predictability matter. Keep communication available and give time for a response."
        ],
        [
          "Later, how can the team prepare for future changes?",
          ["Ask the person what helped and update agreed supports together", "Require a personal trauma history"],
          0,
          "A person can request support without disclosing trauma. Consult the individual plan and relevant team members."
        ]
      ]
    },
    {
      title: "Support plans and incidents",
      art: "talk",
      refs: ["ethics", "access"],
      steps: [
        [
          "The plan recommends a visual countdown before transitions. The person often asks for more time. What can you do before the next transition?",
          ["Offer the countdown and a way to ask for time", "Remove the communication board"],
          0,
          "Support communication before stress builds. Follow the agreed plan and ask the person what works."
        ],
        [
          "After immediate safety needs and urgent reports are handled, which incident entry is more useful?",
          ["Was difficult again", "At 10, Jo pointed to Break. Staff paused. Jo returned at 10:08."],
          1,
          "Use observed facts, times, actions and outcomes. Distinguish when something happened from when you recorded it."
        ]
      ]
    },
    {
      title: "Choking in adults",
      art: "cafe",
      refs: ["choking"],
      emergency: true,
      steps: [
        [
          "An adult suddenly cannot cough, speak or breathe while eating. Another worker is there.",
          ["Have them call 911 now while you start trained care", "Offer water"],
          0,
          "Act immediately. For a responsive choking adult, give five back blows then five abdominal thrusts if needed. Use chest thrusts instead of abdominal thrusts in pregnancy or if unable to encircle the abdomen."
        ],
        [
          "After one cycle the responsive adult still cannot breathe. What now?",
          ["Wait for the ambulance", "Repeat back blows and thrusts"],
          1,
          "Continue until relieved or unresponsive. If unresponsive, lower them safely and begin CPR with compressions. Remove only a visible object when opening the airway. Never sweep blindly."
        ]
      ]
    },
    {
      title: "Severe allergic reactions",
      art: "cafe",
      refs: ["allergy"],
      emergency: true,
      steps: [
        [
          "After eating, a person you support develops throat swelling and breathing difficulty. They have prescribed epinephrine. You are trained and authorized.",
          ["Activate 911 and give epinephrine promptly per plan", "Wait for a rash"],
          0,
          "Suspect anaphylaxis. Have someone call 911 while you follow the emergency plan and device instructions. Do not delay epinephrine."
        ],
        [
          "The person feels better. What now?",
          ["Cancel the emergency response", "Stay with them and monitor until EMS takes over"],
          1,
          "Symptoms can return. Follow dispatcher instructions and the emergency plan. Tell responders what was given and when."
        ]
      ]
    }
  ];
  return { student, staff, references };
})();
if (typeof module !== "undefined") module.exports = practiceLessons;
