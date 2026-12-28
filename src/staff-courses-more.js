/** staff-courses-more.js — Twelve more staff courses: six on health and safety, six on everyday support (roadmap items 183 and 184).
 * staff-academy.js calls add() with its own helpers, so every course has the same shape. Sources checked December 2026.
 * Training practice only; not a certification, and not medical or legal advice. */
const staffCoursesMore = (() => {
  "use strict";
  const sources = {
    cdcFallsHome: [
      "CDC · Family caregivers: protect your loved ones from falling",
      "https://www.cdc.gov/steadi/pdf/steadi-caregiverbrochure.pdf"
    ],
    cdcFallsDo: ["CDC · Still Going Strong: preventing falls", "https://www.cdc.gov/still-going-strong/older-adults/index.html"],
    skinPrevent: ["MedlinePlus · Preventing pressure ulcers", "https://medlineplus.gov/ency/patientinstructions/000147.htm"],
    skinCare: ["MedlinePlus · Pressure ulcers: what to ask your doctor", "https://medlineplus.gov/ency/patientinstructions/000740.htm"],
    nioshHandling: ["NIOSH · Safe patient handling and mobility", "https://www.cdc.gov/niosh/healthcare/sphm/index.html"],
    nioshHome: ["OSHA · Home healthcare: hazards and solutions", "https://www.osha.gov/home-healthcare"],
    dehydration: ["MedlinePlus · Dehydration", "https://medlineplus.gov/dehydration.html"],
    dehydrationSigns: ["MedlinePlus · Dehydration: symptoms and when to get help", "https://medlineplus.gov/ency/article/000982.htm"],
    linkGlossary: ["ACL Link Center · Glossary for IDD and mental health", "https://acl.gov/TheLinkCenter/Glossary"],
    startServices: ["National Center for START Services", "https://centerforstartservices.org/"],
    lifeline988: ["988 Suicide & Crisis Lifeline", "https://988lifeline.org/"],
    vaPain: ["Virginia DBHDS · Recognizing pain", "https://dbhds.virginia.gov/wp-content/uploads/2024/08/Recognizing-Pain-HS-Alert.pdf"],
    lifecourse: ["Charting the LifeCourse · Our framework", "https://lifecoursetools.com/about"],
    aclAT: ["ACL · State assistive technology programs", "https://acl.gov/AT"],
    prompting: ["VCU · Prompting and fading support at work", "https://vcurrtc.org/resources/viewContent.cfm/1345"],
    ciFade: [
      "University of Minnesota · Integrated employment",
      "https://publications.ici.umn.edu/impact/37-2/innovation-in-competitive-integrated-employment"
    ],
    arcFaith: ["The Arc · Position statement on spirituality", "https://thearc.org/position-statements/spirituality/"],
    ciFaith: [
      "University of Minnesota · Support in the faith community",
      "https://publications.ici.umn.edu/frontline-initiative/18-1/providing-support-in-the-faith-community"
    ],
    hipaaRules: ["HHS · The HIPAA Privacy Rule", "https://www.hhs.gov/hipaa/for-professionals/privacy/laws-regulations/index.html"],
    ocrPosts: [
      "HHS · Settlement over patient stories posted online",
      "https://www.hhs.gov/press-room/ocr-settles-hipaa-with-cadia-healthcare-facilities.html"
    ],
    nioshHomeSafe: ["NIOSH · Home healthcare workers: preventing violence", "https://www.cdc.gov/niosh/docs/2012-118/pdfs/2012-118.pdf"],
    oshaViolence: [
      "OSHA · Preventing workplace violence for social service workers",
      "https://www.osha.gov/sites/default/files/publications/OSHA3148.pdf"
    ]
  };
  /** Adds the courses in this file to the academy, each with its scenario, check questions and sources. */
  function add({ course, q, end, mix }) {
    course(
      "falls",
      "Preventing falls",
      "home",
      ["Rosa"],
      "Many falls can be prevented. Small changes at home and quick reports keep people on their feet.",
      [
        "Keep floors and stairs clear. Pick up shoes, cords and loose rugs, and wipe up spills right away.",
        "Make sure there is enough light, most of all at night between the bed and the bathroom.",
        "Help the person wear shoes that fit and don’t slip. Keep glasses, canes and walkers within reach.",
        "Report dizziness or sleepiness. A doctor or pharmacist can review the person’s medicines.",
        "After any fall, check for injury, follow your agency’s protocol, write it down and tell your supervisor. Do this even if the person says they are fine."
      ],
      null,
      {
        start: q(
          "Rosa gets up at night to use the bathroom. The hall light is out, and a laundry basket is on the floor.",
          ["Turn on another light, move the basket and offer to walk with her", "safe", "Rosa takes your arm. “Thank you,” she says."],
          ["Say “Be careful!” from the kitchen", "fix", "Rosa trips on the basket and sits down hard."]
        ),
        safe: q(
          "Rosa says she has felt dizzy all week.",
          ["Ask when it started, and tell the nurse today", "nurse", "The nurse asks the pharmacist to look at her medicines."],
          ["Help her sit until it passes, then report it", "report", "You sit with her. Then you call your supervisor."]
        ),
        fix: q(
          "Rosa says, “I’m fine.” What now?",
          [
            "Ask where it hurts before she gets up, and follow the fall protocol",
            "protocol",
            "Her wrist is sore. The nurse tells you what to do next."
          ],
          [
            "Stay with her, then fix the hall and write down what happened",
            "write",
            "You change the bulb and tell your supervisor about the fall."
          ]
        ),
        nurse: end("Dizziness is worth a call. A change in medicine may help prevent a fall."),
        report: end("You kept Rosa safe first, and then you made sure someone knew."),
        protocol: end("“I’m fine” isn’t a check. You looked for injury and followed the protocol."),
        write: end("A clear hall and a clear report can prevent the next fall.")
      },
      mix([
        [
          "What is a common cause of falls at home?",
          ["Loose rugs and things on the floor", "Shoes with good support", "A light by the bed"],
          0,
          "Clear the floor and tape down or remove rugs."
        ],
        [
          "Someone says they feel dizzy. What do you do?",
          ["Help them sit, then report it", "Stop their medicine yourself", "Tell them to walk it off"],
          0,
          "Only a prescriber changes medicine. Your report starts the review."
        ],
        [
          "When do you write down a fall?",
          ["Every time", "Only if there is blood", "Only if a visitor saw it"],
          0,
          "Even a small fall can be a sign that something changed."
        ]
      ]),
      ["cdcFallsHome", "cdcFallsDo"]
    );

    course(
      "skin",
      "Skin care and pressure injuries",
      "home",
      ["Lee"],
      "Staying in one position too long can damage the skin. Moving, looking and reporting early prevent serious wounds.",
      [
        "People who use a wheelchair, stay in bed a lot or can’t shift their weight by themselves are most at risk.",
        "Follow the person’s plan for changing position. General health advice is about every 2 hours in bed and more often in a chair.",
        "Look at the skin during care, with permission: hips, tailbone, heels, ankles and elbows.",
        "Warning signs are a spot that stays red, feels warm or hard, or looks darker than the skin around it. Redness is harder to see on darker skin, so feel for warmth, too.",
        "Report a warning sign the same day. Don’t rub the spot. Lift or use a sheet instead of dragging someone across the bed."
      ],
      null,
      {
        start: q(
          "You help Lee get dressed. You see a red spot on his hip. It is still red a while later.",
          ["Tell Lee what you see and ask if it hurts", "ask", "“A little,” Lee says. “I sat a long time yesterday.”"],
          ["Rub cream on it and say nothing", "fix", "Lee pulls away. Rubbing it hurts."]
        ),
        ask: q(
          "What do you do next?",
          [
            "Call the nurse now and write down where it is and what it looks like",
            "nurse",
            "The nurse asks Lee to stay off that side today."
          ],
          ["Ask Lee what helps him remember to shift his weight", "plan", "Lee wants a quiet alarm on his phone. You report the spot, too."]
        ),
        fix: q(
          "Lee says, “Please don’t rub it.”",
          ["Stop, say sorry and call the nurse", "nurse", "The nurse asks Lee to stay off that side today."],
          ["Stop, and check his plan for skin care", "read", "The plan says to report any red spot the same day. You do."]
        ),
        nurse: end("You caught it early. A red spot can heal much faster than an open sore."),
        plan: end("Lee chose the reminder, so it’s more likely to work."),
        read: end("The plan tells you what to do. Reading it first would have saved Lee some pain.")
      },
      mix([
        [
          "A spot on the heel stays red. What do you do?",
          ["Report it the same day", "Rub it until it fades", "Check again next week"],
          0,
          "Rubbing can make it worse. Early reports prevent wounds."
        ],
        [
          "How do you check darker skin?",
          ["Look for a darker area and feel for warmth", "Only look for red", "You can’t check it"],
          0,
          "Redness may not show, so use color, warmth and firmness together."
        ],
        [
          "How often should someone change position?",
          ["As often as their plan says", "Once a day", "Only when they ask"],
          0,
          "The plan is made for that person’s body and equipment."
        ]
      ]),
      ["skinPrevent", "skinCare"]
    );

    course(
      "lifting",
      "Lifting and protecting your back",
      "home",
      ["Drew"],
      "Lifting people by hand is a leading cause of back injury in this work. Equipment and a plan protect both of you.",
      [
        "Use the lift, slide sheet or gait belt in the person’s plan. Don’t lift someone by hand because it seems faster.",
        "Only use equipment you are trained on. Check the sling, straps and battery first.",
        "Tell the person each step before you do it, and ask them to help in the ways they can.",
        "For boxes and laundry: stand close, bend your knees, keep the load near your body and turn with your feet.",
        "Report pain, broken equipment or a plan that no longer works. Don’t wait until someone is hurt."
      ],
      null,
      {
        start: q(
          "Drew needs to move from his bed to his chair. The lift battery is dead. A coworker says, “Let’s just pick him up.”",
          ["Say no, and look for the spare battery", "wait", "You tell Drew why he has to wait. He asks for his music."],
          ["Lift him together, just this once", "fix", "Your back twists, and Drew slides. You get him back onto the bed."]
        ),
        wait: q(
          "The spare battery is charging. It needs 20 minutes.",
          ["Ask Drew what he wants to do while you wait", "choice", "Drew picks a show. Then the lift works, and he helps with the sling."],
          ["Call your supervisor about the battery", "report", "Your supervisor orders a new one and thanks you for not lifting."]
        ),
        fix: q(
          "Your back hurts. Drew says he is scared.",
          ["Stop, check that Drew isn’t hurt and call your supervisor", "stop", "You both report it. Someone brings a working lift."],
          ["Tell Drew you are sorry, and wait for the lift", "sorry", "Drew nods. “Next time, wait,” he says."]
        ),
        choice: end("Waiting was safer, and Drew was in charge of how to spend it."),
        report: end("A dead battery is a safety problem. Now it’s fixed for the next shift, too."),
        stop: end("Report your own injury the same day. Lifting by hand put you both at risk."),
        sorry: end("Drew told you what he needs. Tell your supervisor what happened, too.")
      },
      mix([
        [
          "The plan says to use a lift, and it isn’t working. What do you do?",
          ["Wait, tell the person why and report it", "Lift by hand with a coworker", "Skip the transfer and don’t mention it"],
          0,
          "The equipment is there to protect both of you."
        ],
        [
          "How do you lift a box from the floor?",
          ["Bend your knees and keep it close", "Bend at the waist with straight legs", "Twist while you lift"],
          0,
          "Your legs are stronger than your back."
        ],
        [
          "What do you do before each step of a transfer?",
          ["Tell the person what will happen", "Work in silence", "Ask a coworker about the weekend"],
          0,
          "Knowing what comes next helps the person feel safe and lets them help."
        ]
      ]),
      ["nioshHandling", "nioshHome"]
    );

    course(
      "hydration",
      "Drinking enough and spotting dehydration",
      "kitchen",
      ["Walt"],
      "Some people don’t feel thirsty, can’t ask for a drink or can’t reach one. Dehydration can become serious fast.",
      [
        "Offer drinks through the day, not only at meals. Keep one within reach, in a cup the person can use.",
        "Follow the plan for thickened drinks and for any limit on fluids. Some health conditions need less, not more.",
        "Early signs: thirst, dry mouth, dark yellow urine, using the bathroom less, tiredness, headache or dizziness.",
        "Get medical help right away for confusion, fainting, a fast heartbeat, or no urine. Call 911 if the person can’t be woken.",
        "Watch more closely in hot weather and when someone has a fever, vomiting or diarrhea."
      ],
      null,
      {
        start: q(
          "It’s a hot day. Walt says no to water at lunch. In the afternoon he is tired, and his lips are dry.",
          ["Offer him choices: cold water, juice or an ice pop his plan allows", "offer", "Walt picks the orange ice pop and smiles."],
          ["Decide he isn’t thirsty", "fix", "An hour later, Walt is dizzy when he stands up."]
        ),
        offer: q(
          "He drinks a little. What else do you do?",
          ["Write down what he drank, and offer more every half hour", "log", "By dinner, his lips look better."],
          ["Tell the nurse he is tired and has dry lips", "nurse", "The nurse tells you what to watch for tonight."]
        ),
        fix: q(
          "Walt is dizzy, and he hasn’t used the bathroom since morning.",
          ["Help him sit, offer a drink and call the nurse now", "call", "The nurse wants him seen today."],
          ["Call the nurse, and call 911 if he gets confused or faints", "watch", "You stay with him. He stays awake and starts to drink."]
        ),
        log: end("Small drinks, often, and a good note. The next shift knows how he is doing."),
        nurse: end("You reported early signs before they became an emergency."),
        call: end("Dizziness and no urine are signs to act on right away. You did."),
        watch: end("You knew who to call, and when it would become an emergency.")
      },
      mix([
        [
          "Which can be an early sign of dehydration?",
          ["Dark yellow urine", "Clear, pale urine", "Asking for seconds at dinner"],
          0,
          "Dark urine, a dry mouth and tiredness are common early signs."
        ],
        [
          "Someone’s plan limits fluids. It’s hot. What do you do?",
          ["Ask the nurse before you change anything", "Give as much as they want", "Give nothing until it cools down"],
          0,
          "The limit is there for a health reason. The nurse can adjust it."
        ],
        [
          "A person is suddenly confused on a hot day. What now?",
          ["Get medical help right away", "Let them nap", "Write it down for tomorrow"],
          0,
          "Sudden confusion can be an emergency."
        ]
      ]),
      ["dehydration", "dehydrationSigns", "ddsSwallow"]
    );

    course(
      "mental-health",
      "Mental health and IDD together",
      "home",
      ["Taylor"],
      "People with IDD can have depression, anxiety and other mental health conditions, too. A change is a message, not just “part of the disability.”",
      [
        "Know what is usual for the person: sleep, eating, energy, and what they enjoy.",
        "Notice changes, such as sleeping a lot more or less, leaving favorite things, crying, anger or new fears.",
        "Rule out pain and illness first. A health problem can look like a mood problem, and the other way around.",
        "Write down facts: what you saw, how often and since when. That helps the clinician more than a label.",
        "If someone talks about dying or hurting themselves, stay with them, call or text 988, and tell your supervisor. Call 911 if they are in danger now."
      ],
      null,
      {
        start: q(
          "Taylor used to love bowling. For three weeks she has stayed in bed on Saturdays. A coworker says, “She’s just being lazy.”",
          ["Sit with Taylor and ask how she has been feeling", "talk", "“Heavy,” Taylor says. “I don’t want to see people.”"],
          ["Agree, and let her sleep", "fix", "The next week, she stops eating breakfast, too."]
        ),
        talk: q(
          "What helps Taylor most now?",
          [
            "Thank her, write down what changed and since when, and tell the team",
            "note",
            "The team makes a doctor’s visit. Taylor wants you to come along."
          ],
          [
            "Ask what one small thing would feel okay today",
            "small",
            "Taylor picks tea on the porch. You tell the team what she said, too."
          ]
        ),
        fix: q(
          "Two things have changed now. What do you do?",
          ["Report both changes to the nurse today", "report", "The nurse asks about pain, sleep and medicines."],
          ["Go back to Taylor and ask how she feels", "note", "The team makes a doctor’s visit. Taylor wants you to come along."]
        ),
        note: end("Dates and facts help a clinician see a pattern. Taylor’s own words help most."),
        small: end("One small, chosen thing can help on a heavy day. Reporting it brings more help."),
        report: end("“Lazy” hid a real problem for a week. Facts moved it forward.")
      },
      mix([
        [
          "Someone stops doing a thing they love. What could that be?",
          ["A sign of depression, pain or illness", "Always just a phase", "A reason to take away privileges"],
          0,
          "A change from what is usual is worth reporting."
        ],
        [
          "Which note helps a clinician most?",
          ["“In bed until noon the last three Saturdays. Before that, up by 8.”", "“She is lazy lately.”", "“Bad attitude.”"],
          0,
          "Facts and dates show a pattern. Labels hide it."
        ],
        [
          "Someone says, “I want to die.” What do you do first?",
          ["Stay with them and call or text 988", "Tell them not to talk like that", "Wait and see how they feel tomorrow"],
          0,
          "Take it seriously every time. Call 911 if they are in danger now."
        ]
      ]),
      ["linkGlossary", "startServices", "lifeline988"]
    );

    course(
      "pain",
      "Recognizing pain in someone who doesn’t use words",
      "home",
      ["Lena"],
      "Everyone feels pain. Not everyone can tell you. You may be the first to notice, because you know what is usual.",
      [
        "Look for changes in the face, voice, body and habits: a tight face, moaning, holding a body part, or not eating.",
        "New anger, hitting or self-injury can be pain. Ask “What hurts?” before “What behavior is this?”",
        "Help the person show you: pictures, a body map, yes and no, or their device. Give them time.",
        "Common causes are teeth, ears, constipation, periods, reflux, sores, and falls nobody saw.",
        "Report what you see now. Some pain can’t wait, such as chest pain, trouble breathing or a hard, swollen belly."
      ],
      null,
      {
        start: q(
          "Lena uses a picture board. Today she slaps the side of her face again and again, and she won’t eat.",
          ["Bring her board and ask, “Does something hurt?”", "show", "Lena points to “hurt”, then to her jaw."],
          ["Tell her to stop hitting", "fix", "Lena cries and hits harder."]
        ),
        show: q(
          "She told you where it hurts. Now what?",
          [
            "Call the nurse: what you saw, when it began, and where she pointed",
            "nurse",
            "The nurse makes a dentist visit for this afternoon."
          ],
          ["Offer soft food, and report it before your break", "soft", "She eats some yogurt. Your supervisor calls the nurse."]
        ),
        fix: q(
          "What else could the hitting mean?",
          ["“She may be in pain.” Get her board", "nurse", "She points to her jaw. The nurse makes a dentist visit for today."],
          ["Check her plan for how she shows pain", "plan", "The plan says, “Hits her face when her teeth hurt.” You call the nurse."]
        ),
        nurse: end("A bad tooth was behind it. Your facts got Lena care the same day."),
        soft: end("Comfort helps, and the report matters more. Pain can come back when the yogurt is gone."),
        plan: end("Someone wrote down how Lena shows pain. If a plan doesn’t say, ask the team to add it.")
      },
      mix([
        [
          "A person starts hitting their ear. What do you think of first?",
          ["Their ear may hurt", "They want attention", "They need a consequence"],
          0,
          "Check for pain and illness before anything else."
        ],
        [
          "How can you help someone show you pain?",
          ["Use pictures or a body map, and wait", "Guess and move on", "Ask their roommate instead"],
          0,
          "Give time and a way to answer. Then report what they showed you."
        ],
        [
          "Which can’t wait for a regular visit?",
          ["Trouble breathing or a hard, swollen belly", "A small scratch", "A dry elbow"],
          0,
          "Some signs are emergencies. Call 911 and follow your protocol."
        ]
      ]),
      ["vaPain"]
    );

    course(
      "families",
      "Working with families",
      "home",
      ["Nia", "Rosa"],
      "Families often know the person best and stay the longest. You work with them, and the person still leads.",
      [
        "Ask the person how they want their family involved, and what is private.",
        "Listen to the family’s history. They have seen what works, what scares the person and what brings joy.",
        "Share good news, not only problems. Ask first what the person is fine with sharing.",
        "When a family is worried or angry, slow down and find the reason. Don’t argue, and don’t promise what you can’t do.",
        "Know who the legal guardian is, if there is one, and what they decide. Everyone else needs the person’s okay."
      ],
      null,
      {
        start: q(
          "Nia wants to take the bus alone. Her mother, Rosa, calls you. “Absolutely not! She’ll get lost.”",
          ["Ask Rosa what worries her most", "listen", "“She got lost once, when she was twelve,” Rosa says."],
          ["Tell Rosa that Nia is an adult and hang up", "fix", "Rosa calls your supervisor. Nia is upset that you two are fighting."]
        ),
        listen: q(
          "Now you know why. What do you suggest?",
          ["Ask Nia if the three of you can make a plan together", "plan", "Nia says yes. She shows her mother the bus card she made."],
          [
            "Tell Rosa what travel practice looks like, if Nia agrees",
            "share",
            "Rosa asks to ride along the first time. Nia thinks about it. “Okay. One time.”"
          ]
        ),
        fix: q(
          "How do you repair this?",
          ["Call Rosa back, say sorry and ask what worries her", "repair", "Rosa takes a breath. “I’m just scared for her.”"],
          ["Ask Nia how she wants to handle it", "lead", "“I’ll call her,” Nia says. “Stay with me while I do.”"]
        ),
        plan: end("Fear got smaller when everyone could see the plan, and it is still Nia’s plan."),
        share: end("Nia decided what to share and what help to accept. That is working together."),
        repair: end("Behind most anger is a worry. Asking about it opened the door."),
        lead: end("Nia spoke for herself, with you next to her.")
      },
      mix([
        [
          "A father asks how his adult son’s date went. What do you do?",
          ["Say, “You can ask him”", "Tell him everything", "Say there was no date"],
          0,
          "It’s the son’s news to share. Be kind, honest and private."
        ],
        [
          "What do families often know that you don’t?",
          ["What has worked over many years", "Your agency’s schedule", "How to write your note"],
          0,
          "Ask for their history. It can save everyone time and worry."
        ],
        [
          "A family member is shouting. What helps?",
          ["Listen, name the worry and say what you can do", "Shout back", "Promise whatever they ask"],
          0,
          "Calm and honest works better than winning."
        ]
      ]),
      ["lifecourse"]
    );

    course(
      "assistive-tech",
      "Assistive technology",
      "kitchen",
      ["Lee"],
      "A tool can do what a helper used to do. The right one gives a person more control over their own day.",
      [
        "Assistive technology can be simple, like a jar opener or a picture list, or high tech, like a talking tablet.",
        "Start with what the person wants to do, then look for a tool. Don’t start with the gadget.",
        "Try before you buy. Every state has an assistive technology program with demonstrations and device loans.",
        "Keep it charged, clean, close by and switched on. A device in a drawer helps no one.",
        "Never take a device away as a consequence. For many people it is their voice, their legs or their memory."
      ],
      null,
      {
        start: q(
          "Lee wants to cook without staff standing over him. He forgets to turn off the stove.",
          ["Ask Lee what would help him remember", "ask", "“Something that beeps,” Lee says. “Not a person.”"],
          ["Tell him he can only use the microwave", "fix", "Lee stops cooking. He eats cereal for dinner."]
        ),
        ask: q(
          "How do you find the right tool?",
          [
            "Call the state program and try a stove shut-off device on loan",
            "loan",
            "It turns the stove off after 15 minutes. Lee likes it."
          ],
          [
            "Set a timer on his phone and practice together",
            "timer",
            "It works four times out of five. The team wants something surer, too."
          ]
        ),
        fix: q(
          "Lee says, “I liked cooking.”",
          ["Say sorry, and ask what would help him do it safely", "loan", "You try a stove shut-off device on loan. Lee cooks again."],
          ["Bring it to his next planning meeting", "meeting", "Lee tells the team himself. They write “cook dinner” in his plan."]
        ),
        loan: end("The tool watches the stove, so nobody has to watch Lee."),
        timer: end("A simple tool is a good start. You can add another one if the risk is still there."),
        meeting: end("The plan now starts from what Lee wants. The tool comes next.")
      },
      mix([
        [
          "What do you ask first?",
          ["“What do you want to do?”", "“Which tablet is on sale?”", "“Can someone do it for you?”"],
          0,
          "The goal comes first. Then you look for a tool that fits."
        ],
        [
          "Where can someone try a device before buying it?",
          ["The state assistive technology program", "Only at a hospital", "Nowhere"],
          0,
          "State programs offer demonstrations, short loans and used devices."
        ],
        [
          "Someone threw a cup. Can staff take away their talking tablet?",
          ["No. It’s their voice", "Yes, for an hour", "Yes, until they say sorry"],
          0,
          "Taking away someone’s way to communicate is never a consequence."
        ]
      ]),
      ["aclAT"]
    );

    course(
      "stepping-back",
      "Stepping back so skills grow",
      "cafe",
      ["Alex"],
      "Too much help can keep someone from learning. Good support gets smaller as the skill gets bigger.",
      [
        "Wait first. Count to ten in your head before you help.",
        "Start with the least help that works: wait, then a hint, then a gesture, then show it. Touch comes last, and only with a yes.",
        "Use help that stays when you leave, such as a picture list, a phone alarm or a coworker.",
        "Plan the fade. Decide what you will do less of this week, and check how it went.",
        "A mistake that is safe is part of learning. Step in for danger, or when the person asks."
      ],
      null,
      {
        start: q(
          "Alex is learning to close the café. He stops and looks at you. He has done this step before.",
          ["Smile, wait and count to ten", "wait", "At eight, Alex checks his list. He turns off the coffee machine."],
          ["Turn off the machine for him", "fix", "Alex steps back. He waits for you to do the next step, too."]
        ),
        wait: q(
          "He did it without you. What about tomorrow?",
          ["Ask Alex if you can stand by the door this time", "door", "“Okay,” Alex says. “I’ll wave if I need you.”"],
          ["Ask his coworker Dana to be the person he checks with", "natural", "Dana says she’s happy to. She works every closing shift."]
        ),
        fix: q(
          "How do you give the step back to him?",
          ["Say, “My mistake. This one’s yours,” and wait", "door", "Alex grins and wipes the counter. He waves you toward the door."],
          ["Point to his list and say nothing", "list", "He reads the list and does the next two steps."]
        ),
        door: end("More distance is a kind of fading. Alex decides when to call you."),
        natural: end("A coworker is support that stays. That is how a job lasts."),
        list: end("A gesture is less help than words, and the list can stay after you go.")
      },
      mix([
        [
          "Someone stops in the middle of a step they know. What do you do first?",
          ["Wait", "Do it for them", "Hold their hand and move it"],
          0,
          "Waiting gives the person time to think. It is help, too."
        ],
        [
          "Which is the smallest help?",
          ["Point to the picture list", "Do half the task", "Give every direction out loud"],
          0,
          "Use the least help that works, then use less next time."
        ],
        [
          "When do you step in right away?",
          ["When someone could get hurt", "When it’s slow", "When it isn’t done your way"],
          0,
          "Slow and different are fine. Danger is not."
        ]
      ]),
      ["prompting", "ciFade"]
    );

    course(
      "faith-culture",
      "Supporting someone’s faith and culture",
      "home",
      ["Amina"],
      "Faith, food, language and holidays can be a big part of who someone is. Support what they choose, not what you believe.",
      [
        "Ask what matters to the person, and how often. Two people of the same faith can want very different things.",
        "Put it in the schedule: services, prayer times, holidays, foods and fasting. A ride is often the biggest barrier.",
        "Ask a nurse or doctor before a fast changes meals or medicine times. The person still decides about their faith.",
        "Don’t bring your own faith to work. Don’t invite, pray over or correct someone who hasn’t asked.",
        "Help the person belong, not only attend. They can greet people, sing, serve or join a group."
      ],
      null,
      {
        start: q(
          "Amina wants to go to Friday prayer. The van is booked for groceries at the same time.",
          [
            "Ask Amina what time she needs to be there, and look for another ride",
            "ride",
            "Amina knows someone at the mosque who drives past your street."
          ],
          ["Tell her groceries come first", "fix", "Amina goes to her room and closes the door."]
        ),
        ride: q(
          "What else helps for next week?",
          ["Put Friday prayer on her weekly plan", "plan", "Amina adds the time and her blue scarf to the picture schedule."],
          ["Ask Amina who she’d like to sit with", "belong", "She wants to sit with her friend, without staff beside her."]
        ),
        fix: q(
          "How do you make this right?",
          [
            "Knock, say sorry and ask how to help her get there today",
            "belong",
            "You find a ride. She wants to sit with her friend, without staff beside her."
          ],
          ["Ask the team to move groceries to Thursday", "moved", "The van is free every Friday now. Amina adds prayer to her schedule."]
        ),
        plan: end("When it’s on the plan, Amina doesn’t have to ask every week."),
        moved: end("The barrier was a schedule, not Amina. Changing it once helps every week."),
        belong: end("She goes as a member and a friend, not as someone’s client.")
      },
      mix([
        [
          "You don’t share the person’s faith. What do you do?",
          ["Support what they choose", "Suggest your own place of worship", "Say you don’t do religion"],
          0,
          "It’s their faith and their day. You help make it possible."
        ],
        [
          "Someone wants to fast. They take medicine with food. What now?",
          ["Help them ask the nurse or doctor for a safe plan", "Tell them they can’t fast", "Skip the medicine"],
          0,
          "Health and faith can often both fit with a plan."
        ],
        [
          "How do you learn what someone wants?",
          ["Ask them", "Guess from their name", "Look it up online"],
          0,
          "People of the same culture don’t all live it the same way."
        ]
      ]),
      ["arcFaith", "ciFaith"]
    );

    course(
      "social-media",
      "Social media and the people you support",
      "office",
      ["Robin"],
      "One post can share someone’s private life with the world. Keep the people you support off your own accounts.",
      [
        "Don’t post photos, names, stories or places about someone you support, even without a name. People can often tell.",
        "“She said it was okay” isn’t enough for an agency post. That takes written permission, and the person can take it back.",
        "The person can have their own accounts. Help them with privacy settings, scams and what to do about mean comments, if they want help.",
        "Follow your agency’s rule about friend requests. Be kind when you say no, and explain it’s your job’s rule.",
        "Did you post something, or see a coworker’s post? Tell your supervisor right away. Deleting it isn’t enough."
      ],
      null,
      {
        start: q(
          "Robin wins a ribbon at the art fair and hugs you. A coworker says, “Post that picture! It’s so sweet.”",
          ["Keep it off your page, and ask Robin what he wants to do with the photo", "ask", "“I want it on MY page,” Robin says."],
          ["Post it without his name", "fix", "A neighbor comments, “Is that Robin from the group home?”"]
        ),
        ask: q(
          "Robin opens his own account.",
          ["Ask if he wants help checking who can see it", "own", "He sets it to “friends only” and posts the ribbon."],
          ["Send him the photo, then delete it from your phone", "send", "Robin has his picture. You don’t keep a copy."]
        ),
        fix: q(
          "Now people know where Robin lives. What do you do?",
          [
            "Take it down, and tell your supervisor right away",
            "report",
            "Your supervisor starts the privacy steps. You tell Robin what happened, too."
          ],
          [
            "Tell Robin, say sorry and ask your supervisor what’s next",
            "report",
            "Robin says, “Ask me next time.” Your supervisor starts the privacy steps."
          ]
        ),
        own: end("It’s Robin’s news, on Robin’s page, seen by the people he picked."),
        send: end("A photo of someone at work doesn’t belong on your personal phone."),
        report: end("Leaving out the name didn’t hide him. Reporting it quickly was the right thing to do.")
      },
      mix([
        [
          "Is a post okay if it has no name?",
          ["No. People can often tell who it is", "Yes, always", "Yes, if it’s a nice story"],
          0,
          "A place, a face or a small detail can be enough."
        ],
        [
          "Someone you support sends you a friend request. What helps?",
          ["Follow agency policy, and explain it kindly", "Accept it in secret", "Ignore it and hope they forget"],
          0,
          "A clear, kind answer respects the person. Silence can hurt."
        ],
        [
          "You see a coworker’s post about someone you support. What do you do?",
          ["Tell your supervisor right away", "Like it", "Share it with the team"],
          0,
          "Reporting protects the person. It isn’t about getting someone in trouble."
        ]
      ]),
      ["hipaaRules", "ocrPosts"]
    );

    course(
      "working-alone",
      "Working alone safely",
      "home",
      ["Jamie"],
      "Many support jobs happen in homes, at night or on the road. A few habits make sure help is never far away.",
      [
        "Tell someone where you will be, when you will finish and how to reach you. Check in at the times you agreed on.",
        "Keep your phone charged and on you. Know the address you are in, so you can give it to 911.",
        "Before a first visit, ask about pets, weapons, stairs, smoking and anyone else in the home.",
        "If you feel unsafe, leave and call for help. Your plan says how to keep the person you support safe, too.",
        "Report every threat, injury and close call, even small ones. It is never “part of the job.”"
      ],
      null,
      {
        start: q(
          "It’s your first evening visit to Jamie’s apartment. A man you don’t know is shouting in the hallway.",
          [
            "Stay in your locked car and call Jamie and the office",
            "call",
            "Jamie says, “That’s the neighbor. I’m okay. My door is locked.”"
          ],
          ["Walk past him quickly", "fix", "The man steps in front of you and yells."]
        ),
        call: q(
          "The office asks what you see.",
          [
            "Say where you are and what is happening, and agree on a plan",
            "plan",
            "You agree to wait ten minutes, then call again. The hallway gets quiet."
          ],
          ["Ask Jamie what he wants to do tonight", "choice", "Jamie would rather talk by phone tonight. The office agrees."]
        ),
        fix: q(
          "You feel unsafe.",
          ["Step back, leave the building and call 911", "leave", "You get to your car. You call 911, then Jamie, then the office."],
          ["Keep your distance, speak calmly and go back out", "leave", "He lets you go. You call 911, then Jamie, then the office."]
        ),
        plan: end("You waited somewhere safe, someone knew where you were, and Jamie knew you were coming."),
        choice: end("A visit can change. Jamie still got support, and you both stayed safe."),
        leave: end("Leaving is allowed. Write a report tonight so the next visit starts with a plan.")
      },
      mix([
        [
          "What should someone always know when you work alone?",
          ["Where you are and when you’ll be done", "What you had for lunch", "Your password"],
          0,
          "If you don’t check in, they know where to look."
        ],
        [
          "Someone in the home threatens you. What do you do?",
          ["Leave, call for help and report it", "Stay so you don’t lose the shift", "Argue until they stop"],
          0,
          "Your safety comes first. A report helps protect the next person."
        ],
        [
          "What do you ask before a first home visit?",
          ["Pets, stairs and who will be there", "How much the rent is", "Nothing. Just go"],
          0,
          "Knowing what to expect helps you plan a safe visit."
        ]
      ]),
      ["nioshHomeSafe", "oshaViolence"]
    );
  }
  return { sources, add };
})();
if (typeof module === "object" && module.exports) module.exports = staffCoursesMore;
