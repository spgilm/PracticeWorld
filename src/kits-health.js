/** kits-health.js — Hands-on activities for health visits (roadmap items 366–377). Practice in asking and telling. The people, papers and labels are made up,
 * and nothing here names an illness, changes a medicine or gives a dose. */
const kitsHealth = Object.freeze({
  id: "health",
  title: "Health visits, my way",
  about: "Make a list of questions, say who comes in, read a paper from the clinic. You can stop at any time.",
  setting: "clinic",
  cast: ["Player", "Dana"],
  group: "healthtalk",
  kits: [
    {
      id: "questions",
      kind: "make",
      title: "My questions for a visit",
      pic: "❓",
      setting: "clinic",
      cast: ["Dana"],
      about: "Pick what you want to ask. You can read it, show it or play it.",
      note: "This stays practice. For your own health, ask your doctor, nurse or pharmacist.",
      card: "My questions",
      keep: true,
      parts: [
        {
          id: "first",
          name: "First, I want to ask",
          ask: "Pick up to three.",
          max: 3,
          options: [
            ["what", "What is this?", "🔍"],
            ["why", "Why do I need it?", "🤔"],
            ["hurt", "Will it hurt?", "😬"],
            ["other", "Is there another way?", "🔀"],
            ["no", "What if I say no?", "✋"],
            ["next", "What happens next?", "➡️"],
            ["when", "When do I come back?", "🗓️"],
            ["who", "Who do I call with a question?", "📞"]
          ]
        },
        {
          id: "how",
          name: "Tell me",
          ask: "Pick any.",
          options: [
            ["slow", "Slowly", "🐢"],
            ["short", "In short words", "✂️"],
            ["draw", "With a drawing", "✏️"],
            ["write", "In writing", "📝"],
            ["twice", "Two times", "🔁"]
          ]
        },
        {
          id: "talk",
          name: "I’ll ask",
          ask: "Pick any.",
          options: [
            ["voice", "Out loud", "🗣️"],
            ["board", "With my talk board", "💬"],
            ["list", "By showing this list", "📄"],
            ["friend", "With someone I trust", "🧑‍🤝‍🧑"]
          ]
        }
      ],
      changes: [
        {
          text: "“We only have five minutes left,” says Dana. You have asked one question.",
          choices: [
            { label: "Ask the most important one now", say: "“Good one,” says Dana. She answers it." },
            { label: "Give her my list and ask for a call", say: "“I’ll call you tomorrow at ten,” says Dana." },
            { label: "Ask for a longer visit next time", say: "“30 minutes. I’ll book it,” says Dana." }
          ]
        }
      ],
      done: "The list does the remembering for you."
    },
    {
      id: "letter",
      kind: "read",
      title: "Read my appointment letter",
      pic: "✉️",
      setting: "home",
      cast: ["Player"],
      about: "A letter comes from the clinic. You work on Tuesday afternoons.",
      paper: {
        look: "sheet",
        title: "Town Clinic",
        lines: [
          ["who", "For", "You"],
          ["when", "Your visit", "Tuesday, May 6, 2:00"],
          ["early", "Please come", "15 minutes early"],
          ["bring", "Bring", "Your card and a list of your medicines"],
          ["food", "Before the visit", "You can eat and drink"],
          ["change", "To change your visit", "555-0131, one day before"],
          ["help", "Tell us if you need", "A ramp, an interpreter, or more time"]
        ]
      },
      tasks: [
        {
          ask: "When is your visit?",
          ok: ["when"],
          hint: "Look for a day and a time.",
          say: "Tuesday, May 6, at 2:00. That’s when you work."
        },
        { ask: "What time should you be there?", ok: ["early"], hint: "Look for “early.”", say: "15 minutes early. So, at 1:45." },
        { ask: "How can you change it?", ok: ["change"], hint: "Look for “change.”", say: "You can call, at least one day before." },
        {
          ask: "You need more time than most people. Where does it say you can ask?",
          ok: ["help"],
          hint: "Look at the last lines.",
          say: "You can ask for more time, a ramp or an interpreter."
        }
      ],
      then: {
        ask: "The visit is during your shift. What do you do?",
        choices: [
          { label: "Call and ask for another day", say: "“Thursday at eleven?” they ask. You write it down." },
          { label: "Ask my boss for the time off", say: "“Go. Your health comes first,” says your boss." },
          { label: "Ask someone to call with me", say: "You talk, and they hold the calendar." }
        ]
      }
    },
    {
      id: "clear",
      kind: "sort",
      title: "Clear, or not clear?",
      pic: "💡",
      setting: "clinic",
      cast: ["Dana"],
      about: "The clinic gave you these. Would you know what to do? Put each one where it fits for you.",
      bins: [
        ["clear", "I’d know what to do", "✅"],
        ["ask", "I’d ask about it", "❓"]
      ],
      items: [
        ["easy", "“Take it easy for a while”", "🛋️", ["ask"], "How long is a while? What is easy? You can ask."],
        ["back", "“Come back on May 20 at 10:00”", "🗓️", ["clear"], "It has a day and a time."],
        ["water", "“Drink more water”", "💧", ["ask", "clear"], "How much is more? It’s fine to ask."],
        [
          "dry",
          "“Keep the bandage dry until Friday”",
          "🩹",
          ["clear", "ask"],
          "It says what and until when. You may still want to ask about showers."
        ],
        ["bad", "“Call us if it gets bad”", "📞", ["ask"], "What does bad look like? Ask what to watch for."],
        [
          "usual",
          "“Take your medicine as usual”",
          "💊",
          ["ask", "clear"],
          "If anything about it is new to you, ask the pharmacist or nurse."
        ]
      ],
      done: "When something isn’t clear, the person who wrote it can explain it.",
      then: {
        ask: "You ask, “What does ‘if it gets bad’ mean?” What would help you most?",
        choices: [
          { label: "A short list of what to watch for", say: "Dana writes three things in big letters." },
          { label: "A picture", say: "She draws it on the back of the paper." },
          { label: "Saying it back to her", say: "“Exactly,” says Dana. “Then I know I said it well.”" }
        ]
      }
    },
    {
      id: "noticed",
      kind: "sort",
      title: "I noticed, I heard, I don’t know",
      pic: "👁️",
      setting: "urgentcare",
      cast: ["Priya"],
      about: "Your arm is itchy. Priya wants to know what happened. All three kinds of answers help her.",
      bins: [
        ["saw", "I noticed it", "👁️"],
        ["told", "Someone told me", "👂"],
        ["dont", "I don’t know", "🤷"]
      ],
      items: [
        ["itch", "It itches at night", "🌙", ["saw"], "You feel it yourself."],
        ["red", "There’s a red spot on my arm", "🔴", ["saw"], "You can see it."],
        ["ivy", "“It’s from a plant,” says my coworker", "🌿", ["told"], "That’s what your coworker thinks."],
        ["mom", "“You had this when you were little,” says my mom", "👩", ["told", "dont"], "You heard it from her. You may not remember."],
        ["start", "The hour it started", "🕐", ["dont", "saw"], "Most people don’t know the exact time."],
        ["cream", "What was in the cream", "🧴", ["dont"], "You can bring the tube or a photo of it."]
      ],
      done: "“I don’t know” is a good answer. Guessing can mix things up.",
      then: {
        ask: "Priya writes down, “It hurts.” You said it itches.",
        choices: [
          { label: "“No, it itches. It doesn’t hurt”", say: "She changes it. “Thanks,” she says." },
          { label: "Point to “itchy” on my body card", say: "“Itchy. Got it,” says Priya." },
          { label: "Ask her to read back what she wrote", say: "She reads it out. You fix one word." }
        ]
      }
    },
    {
      id: "private",
      kind: "make",
      title: "Who can know what",
      pic: "🔒",
      setting: "clinic",
      cast: ["Dana", "Walt"],
      about: "At a visit, you can say who comes in and who hears what. You can change it next time.",
      card: "My privacy at a visit",
      keep: true,
      parts: [
        {
          id: "in",
          name: "Who comes in with me",
          ask: "Pick one.",
          max: 1,
          options: [
            ["alone", "Nobody. I go in alone", "🙂"],
            ["part", "Someone, for part of it", "⏱️"],
            ["all", "Someone, the whole time", "🧑‍🤝‍🧑"],
            ["day", "I’ll say on the day", "🤷"]
          ]
        },
        {
          id: "hear",
          name: "They can hear about",
          ask: "Pick any, or skip it.",
          options: [
            ["date", "My next visit", "🗓️"],
            ["meds", "My medicines", "💊"],
            ["home", "What to do at home", "🏠"],
            ["every", "Everything", "👂"],
            ["nothing", "Nothing. I’ll tell them myself", "🤐"]
          ]
        },
        {
          id: "room",
          name: "In the room",
          ask: "Pick any.",
          options: [
            ["knock", "Knock before you come in", "✊"],
            ["cover", "Give me something to cover up with", "🧥"],
            ["talkme", "Talk to me, not about me", "💬"],
            ["low", "Don’t say my name and problem out loud at the desk", "🤫"]
          ]
        }
      ],
      changes: [
        {
          when: "alone",
          text: "“I’ll come in with you,” says your dad, and stands up.",
          choices: [
            { label: "“Not this time, Dad”", say: "“All right,” he says. “I’ll be right here.”" },
            { label: "Show Dana my card", say: "“We’ll come and get you later,” Dana says to him." },
            { label: "“You can come in at the end”", say: "He sits down again.", off: "alone", on: ["in", "part"] }
          ]
        },
        {
          text: "Someone at the desk asks loudly, “So, what’s the problem?” People turn around.",
          choices: [
            { label: "“Can we talk over there?”", say: "“Of course. Sorry,” they say." },
            { label: "Write it down", say: "They read it and nod." },
            { label: "“I’ll tell the nurse”", say: "“That’s fine,” they say." }
          ]
        }
      ],
      done: "It’s your visit. You can say yes to one person and no to another.",
      sources: [
        [
          "HHS: sharing health information with family and friends",
          "https://www.hhs.gov/hipaa/for-individuals/faq/523/can-my-health-care-provider-share-or-discuss-my-health-information-with-my-family/index.html"
        ]
      ]
    },
    {
      id: "waiting",
      kind: "rounds",
      title: "While I wait",
      pic: "🪑",
      setting: "urgentcare",
      cast: ["Nia"],
      about: "You’re in a waiting room. Things change while you wait. What do you do?",
      rounds: [
        {
          text: "You’ve just come in. It’s loud and full.",
          pic: "🔊",
          choices: [
            { label: "Tell the desk I’m here", say: "“Thanks. It’ll be about 40 minutes,” says Nia.", gets: "They know you’re here" },
            {
              label: "Ask for a quieter place",
              say: "“There’s a chair in the hall,” says Nia. “I’ll come and get you.”",
              gets: "A quieter chair"
            },
            {
              label: "Sit down and wait",
              say: "Nia sees you after a while. “Did you sign in?” she asks. You do it now.",
              gets: "You signed in"
            }
          ]
        },
        {
          text: "40 minutes go by. Nobody has called you.",
          pic: "⏰",
          choices: [
            { label: "Ask how much longer", say: "“Two people before you,” says Nia.", gets: "You know how long" },
            { label: "Ask for a text, and wait outside", say: "“I’ll text you,” says Nia.", gets: "Fresh air" },
            { label: "Keep waiting", say: "You listen to your music.", gets: "Two songs" }
          ]
        },
        {
          text: "Now you feel worse than when you came in.",
          pic: "😣",
          choices: [
            {
              label: "Go to the desk and say so",
              say: "“Thank you for telling me,” says Nia. She takes you in right away.",
              gets: "You told them it changed"
            },
            {
              label: "Ask someone near me to get the nurse",
              say: "They go right away. Nia comes to your chair.",
              gets: "Someone helped you tell them"
            },
            { label: "Show my body card", say: "Nia looks at it. “Come with me,” she says.", gets: "You showed where it hurts" }
          ]
        }
      ],
      under: "When something changes, tell someone who works there. Don’t wait for your name.",
      none: "You can always tell the desk."
    },
    {
      id: "goinghome",
      kind: "read",
      title: "Going home from the hospital",
      pic: "🏠",
      setting: "urgentcare",
      cast: ["Priya"],
      about: "This is a made-up paper for a made-up patient. Find the things you’d want to know.",
      paper: {
        look: "sheet",
        title: "Going home",
        lines: [
          ["first", "1. Today", "Rest. Keep the bandage dry"],
          ["second", "2. Until Friday", "No lifting"],
          ["third", "3. Next visit", "Friday, 11:00, Dr. Osei"],
          ["call", "Call us if", "it’s red, hot, or hurts more"],
          ["phone", "Our number, day and night", "555-0150"],
          ["nine", "Call 911 if", "you can’t breathe well"],
          ["odd", "Follow up PRN w/ PCP", ""]
        ]
      },
      tasks: [
        { ask: "What’s the first thing to do today?", ok: ["first"], hint: "Look for “Today.”", say: "Rest, and keep the bandage dry." },
        {
          ask: "It’s midnight and you have a question. What number do you call?",
          ok: ["phone"],
          hint: "Look for “day and night.”",
          say: "555-0150. Someone answers all night."
        },
        { ask: "It’s red and hot. Which line is about that?", ok: ["call"], hint: "Look for “red.”", say: "That line says to call them." },
        {
          ask: "One line isn’t in plain words. Which one?",
          ok: ["odd"],
          hint: "Which one would you ask about?",
          say: "It’s short for “see your own doctor if you need to.” You had every right to ask."
        }
      ],
      then: {
        ask: "Priya asks, “Can you tell me what you’ll do at home?”",
        choices: [
          { label: "Tell her in my own words", say: "“That’s it,” says Priya. “I forgot to say: no baths.” You’re glad you did it." },
          { label: "Ask for the paper in big, plain words", say: "She prints another one." },
          { label: "Ask my friend to listen, too", say: "You put her on speaker. Now two people know." },
          { label: "“I don’t feel ready to go home”", say: "“Then let’s talk about that first,” says Priya. She sits down." }
        ]
      },
      sources: [
        [
          "AHRQ: Be Prepared to Go Home",
          "https://www.ahrq.gov/sites/default/files/wysiwyg/professionals/systems/hospital/engagingfamilies/strategy4/Strat4_Tool_2b_IDEAL_Booklet_508.pdf"
        ]
      ]
    },
    {
      id: "label",
      kind: "read",
      title: "Is this my bottle?",
      pic: "💊",
      setting: "pharmacy",
      cast: ["Kwame"],
      about: "Your name in this story is Alex Rivera. Look at the label before you leave the pharmacy.",
      note: "The label is made up. For your own medicine, ask your pharmacist.",
      paper: {
        look: "label",
        title: "Town Pharmacy",
        lines: [
          ["name", "Alexa Riviera", "Born 3/12/1961"],
          ["med", "Name of the medicine", "Made-up-ol"],
          ["how", "How to take it", "Ask your pharmacist"],
          ["look", "What it looks like", "Yellow, round"],
          ["refill", "Refills left", "2"],
          ["date", "Use before", "May 2027"],
          ["phone", "Questions?", "555-0119, ask for the pharmacist"]
        ]
      },
      tasks: [
        {
          ask: "Is the name right? Tap the line with the name.",
          ok: ["name"],
          hint: "Your name in this story is Alex Rivera.",
          say: "It says Alexa Riviera. That’s someone else."
        },
        {
          ask: "Which line tells you what the pills should look like?",
          ok: ["look"],
          hint: "Look for a color.",
          say: "Yellow and round. If yours look different, ask before you take one."
        },
        { ask: "Who can you ask?", ok: ["phone"], hint: "Look near the bottom.", say: "The pharmacist. You can call or ask at the desk." }
      ],
      then: {
        ask: "It isn’t your name. What do you do?",
        choices: [
          { label: "Give it back and tell Kwame", say: "“Thank you,” he says. “That could have gone wrong.” He gets yours." },
          { label: "Ask him to check my birthday, too", say: "He reads it out, and it matches this time." },
          { label: "I’m home already, so I call", say: "“Please don’t take any,” says Kwame. “Bring it back, and I’ll have yours ready.”" }
        ]
      },
      sources: [
        [
          "FDA pharmacists help you use medicines safely",
          "https://www.fda.gov/consumers/consumer-updates/fda-pharmacists-help-you-use-medicines-safely"
        ],
        ["MedlinePlus: filling your prescription", "https://medlineplus.gov/ency/patientinstructions/000766.htm"]
      ]
    },
    {
      id: "dentist",
      kind: "make",
      title: "My dentist plan",
      pic: "🦷",
      setting: "clinic",
      cast: ["Alex"],
      about: "Make a plan with Alex before she starts.",
      card: "My dentist plan",
      keep: true,
      parts: [
        {
          id: "stop",
          name: "My sign for stop",
          ask: "Pick one or two.",
          max: 2,
          options: [
            ["hand", "I put my hand up", "✋"],
            ["squeak", "I squeeze a toy that squeaks", "🧸"],
            ["sound", "I make a sound", "🗣️"],
            ["turn", "I turn my head", "↩️"]
          ]
        },
        {
          id: "before",
          name: "Before you start",
          ask: "Pick any.",
          options: [
            ["show", "Show me the tool", "🔧"],
            ["tell", "Tell me what it feels like", "💬"],
            ["count", "Count while you do it", "🔢"],
            ["quiet", "Just do it, and don’t talk", "🤫"]
          ]
        },
        {
          id: "helps",
          name: "What helps",
          ask: "Pick any.",
          options: [
            ["music", "My music", "🎧"],
            ["glasses", "Dark glasses", "🕶️"],
            ["blanket", "A heavy blanket", "🛏️"],
            ["hold", "Something to hold", "🧸"],
            ["person", "Someone next to me", "🧑‍🤝‍🧑"]
          ]
        },
        {
          id: "breaks",
          name: "Breaks",
          ask: "Pick one.",
          max: 1,
          options: [
            ["minute", "Every minute", "1️⃣"],
            ["asked", "When I ask", "✋"],
            ["two", "Two short visits, not one long one", "✌️"]
          ]
        }
      ],
      changes: [
        {
          text: "You give your sign. “Just a second,” says Alex, and doesn’t stop.",
          choices: [
            { label: "Give my sign again", say: "She stops. “You’re right. Stop means stop,” she says." },
            { label: "Sit up", say: "“I’m sorry,” says Alex. “I should have stopped.”" },
            { label: "Finish today’s visit here", say: "“Okay,” says Alex. “I’ll make it safe for now, and we’ll pick another day.”" }
          ]
        }
      ],
      done: "Ask her to put it in your notes, so the next person knows, too."
    },
    {
      id: "allergy",
      kind: "sort",
      title: "Safe, ask, or leave it",
      pic: "🥜",
      setting: "centerhall",
      cast: ["Casey"],
      about: "In this story, you can’t have nuts. Where does each food go for you?",
      bins: [
        ["eat", "I’d eat it", "🍽️"],
        ["ask", "I’d ask first", "❓"],
        ["leave", "I’d leave it", "✋"]
      ],
      items: [
        ["apple", "A whole apple you wash yourself", "🍎", ["eat", "ask", "leave"], "It’s just an apple. You can still say no."],
        ["cake", "Homemade cake, no label", "🍰", ["ask", "leave"], "Only the person who made it knows. If they aren’t sure, leave it."],
        ["may", "Cookies: “May contain nuts”", "🍪", ["leave"], "The label tells you there may be nuts in it."],
        ["bag", "Chips with a label, no nuts on it", "🥔", ["eat", "ask"], "You can read it, or ask someone to read it to you."],
        [
          "spoon",
          "Ice cream, scooped with the spoon from the nut kind",
          "🍨",
          ["leave", "ask"],
          "The spoon can bring nuts over. Ask for a clean one, or leave it."
        ],
        ["think", "“I don’t think it has nuts”", "🤷", ["leave", "ask"], "“I don’t think so” isn’t sure. Ask the cook, or leave it."]
      ],
      done: "You don’t have to be polite about your allergy.",
      then: {
        ask: "You ate something, and your mouth feels strange. What do you do?",
        choices: [
          { label: "Tell someone right away", say: "They stay with you and get your plan and your medicine." },
          { label: "Use my allergy plan", say: "You do what you and your doctor wrote down. If it’s hard to breathe, someone calls 911." },
          { label: "Show my allergy card", say: "They read it and know what to do." }
        ]
      },
      sources: [["MedlinePlus: food allergy", "https://medlineplus.gov/ency/article/000817.htm"]]
    },
    {
      id: "seizure",
      kind: "rounds",
      title: "Someone has a seizure",
      pic: "🕖",
      setting: "centerhall",
      cast: ["Andre", "Lena"],
      about: "Andre has epilepsy. He told you what helps. Practice what to do, step by step.",
      rounds: [
        {
          text: "Andre falls down and shakes. What’s first?",
          pic: "😟",
          choices: [
            { label: "Look at the clock", say: "It’s 7:12. Now you’ll know how long it takes.", gets: "You looked at the time" },
            { label: "Move the chairs away", say: "He can’t hit anything now.", gets: "You made space" },
            { label: "Call for someone to help", say: "Lena comes and kneels next to you.", gets: "You weren’t alone" }
          ]
        },
        {
          text: "His head is on the hard floor.",
          pic: "🧥",
          choices: [
            { label: "Put something soft under his head", say: "Your folded jacket fits.", gets: "You kept his head safe" },
            { label: "Turn him gently on his side", say: "That helps him breathe.", gets: "You turned him on his side" }
          ]
        },
        {
          text: "“Hold him down! Put a spoon in his mouth!” shouts someone.",
          pic: "🥄",
          choices: [
            { label: "“No. Nothing in his mouth”", say: "It could hurt him. They put the spoon down.", gets: "You kept his mouth free" },
            { label: "“No. Don’t hold him”", say: "You let him shake. It stops on its own.", gets: "You didn’t hold him down" }
          ]
        },
        {
          text: "When would you call 911?",
          pic: "📞",
          choices: [
            { label: "When it’s longer than 5 minutes", say: "Yes. That’s why the clock helps.", gets: "You know the 5 minutes" },
            { label: "When he has a second one right after", say: "Yes. Two in a row need help.", gets: "You know about a second one" },
            {
              label: "When he’s hurt, or it’s in water",
              say: "Yes. Also if he can’t breathe well after it.",
              gets: "You know what else needs help"
            },
            { label: "Right away, because I’m not sure", say: "That’s okay, too. They tell you what to do.", gets: "You asked for help" }
          ]
        },
        {
          text: "It’s over. Andre opens his eyes. He’s confused.",
          pic: "😴",
          choices: [
            { label: "Stay, and talk quietly", say: "“You’re at game night. I’m here,” you say.", gets: "You stayed" },
            { label: "Ask the others to give him space", say: "It’s quiet around him now.", gets: "You gave him quiet" },
            { label: "Wait with water and food", say: "You wait until he’s all the way awake.", gets: "You waited with the water" }
          ]
        }
      ],
      under: "Stay with him, keep him safe, and look at the time. That’s most of it.",
      sources: [["CDC: first aid for seizures", "https://www.cdc.gov/epilepsy/first-aid-for-seizures/index.html"]]
    },
    {
      id: "eyesears",
      kind: "make",
      title: "What helps me see and hear",
      pic: "👓",
      setting: "eyeclinic",
      cast: ["Riley"],
      about: "Eyes and ears change over the years. Pick what helps you, and show it to people.",
      card: "To see and hear well, I need",
      keep: true,
      parts: [
        {
          id: "see",
          name: "To see well",
          ask: "Pick any.",
          options: [
            ["big", "Big letters", "🔠"],
            ["light", "More light", "💡"],
            ["glasses", "My glasses", "👓"],
            ["aloud", "Someone who reads it to me", "🗣️"],
            ["contrast", "Dark letters on white", "⬛"]
          ]
        },
        {
          id: "hear",
          name: "To hear well",
          ask: "Pick any.",
          options: [
            ["face", "Look at me when you talk", "🙂"],
            ["one", "One person at a time", "☝️"],
            ["quiet", "A quiet place", "🤫"],
            ["captions", "Captions", "💬"],
            ["aids", "My hearing aids", "🦻"]
          ]
        },
        {
          id: "check",
          name: "I’d like to get checked",
          ask: "Pick any, or skip it.",
          options: [
            ["eyecheck", "My eyes", "👁️"],
            ["earcheck", "My ears", "👂"]
          ]
        }
      ],
      changes: [
        {
          when: "aids",
          text: "The battery of your hearing aid is empty at a meeting.",
          choices: [
            { label: "Ask people to write it down", say: "Someone types while they talk." },
            { label: "Sit close to the person who talks", say: "That helps a lot." },
            { label: "Stop, and get a new battery", say: "“We’ll wait for you,” they say." }
          ]
        },
        {
          text: "A form at the clinic has tiny letters.",
          choices: [
            { label: "Ask for a bigger copy", say: "“Of course,” they say. It’s twice as big." },
            { label: "Ask someone to read it to me", say: "They read each line. You say what to write." },
            { label: "Take it home", say: "You read it with your big lamp." }
          ]
        }
      ],
      done: "Show it at a visit, at work or at a restaurant.",
      sources: [["NIA: hearing loss", "https://www.nia.nih.gov/health/hearing-and-hearing-loss/hearing-loss-common-problem-older-adults"]]
    }
  ]
});
if (typeof module === "object" && module.exports) module.exports = kitsHealth;
