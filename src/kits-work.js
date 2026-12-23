/** kits-work.js — Hands-on activities for work and money (roadmap items 381–394). Jobs, pay, prices and forms are made up. It gives no advice about real money. */
const kitsWork = Object.freeze({
  id: "work",
  title: "Work and money, hands on",
  about: "Compare jobs, fill in a form, check a payslip and plan a month. All the money is pretend. You can stop at any time.",
  setting: "office",
  cast: ["Player", "Pat"],
  group: "working",
  kits: [
    {
      id: "threejobs",
      kind: "compare",
      title: "Three jobs side by side",
      pic: "💼",
      setting: "office",
      cast: ["Robin"],
      about: "Robin has three job ads. What matters to you at work?",
      matters: [
        ["quiet", "It’s quiet", "🤫"],
        ["people", "I talk to people", "💬"],
        ["alone", "I can work on my own", "🙂"],
        ["same", "The same tasks each day", "🔁"],
        ["sit", "I can sit", "🪑"],
        ["day", "It’s during the day", "☀️"],
        ["ride", "It’s easy to get there", "🚌"],
        ["pay", "It pays more", "💵"]
      ],
      options: [
        {
          id: "library",
          name: "Library helper",
          setting: "library",
          cast: ["Morgan"],
          about: "Put books back on the shelves. $15 an hour, ten to two.",
          facts: {
            quiet: ["yes", "It’s a library."],
            people: ["some", "People ask you where things are."],
            alone: ["yes", "You do your own cart."],
            same: ["yes", "Books, shelves, books."],
            sit: ["no", "You walk most of the time."],
            day: ["yes", "Ten to two."],
            ride: ["some", "The bus stops two blocks away."],
            pay: ["some", "$15 an hour."]
          }
        },
        {
          id: "kitchen",
          name: "Kitchen helper",
          setting: "kitchen",
          cast: ["Mei"],
          about: "Wash up and cut vegetables. $17 an hour, four to nine.",
          facts: {
            quiet: ["no", "It’s loud and hot."],
            people: ["yes", "You’re part of a team of five."],
            alone: ["no", "You work side by side."],
            same: ["some", "It changes with the menu."],
            sit: ["no", "You stand."],
            day: ["no", "Four to nine in the evening."],
            ride: ["yes", "The bus stops at the door."],
            pay: ["yes", "$17 an hour, and dinner."]
          }
        },
        {
          id: "desk",
          name: "Office mail desk",
          setting: "mailroom",
          cast: ["Drew"],
          about: "Sort mail and scan papers. $15.50 an hour, nine to one.",
          facts: {
            quiet: ["some", "The machines hum."],
            people: ["some", "You say hello on your round."],
            alone: ["yes", "You have your own desk."],
            same: ["yes", "Sort, scan, round."],
            sit: ["yes", "For most of it."],
            day: ["yes", "Nine to one."],
            ride: ["no", "Two buses, 50 minutes."],
            pay: ["some", "$15.50 an hour."]
          }
        }
      ],
      questions: [
        "Can I try it for a day?",
        "What does a normal day look like?",
        "Who would show me?",
        "Can the hours change?",
        "What if it doesn’t fit?"
      ],
      twists: {
        library: {
          text: "On a visit, you see story hour. 30 children come in.",
          facts: { quiet: ["some", "Not on Wednesdays at eleven."] }
        },
        kitchen: { text: "“We can also use someone from ten to two,” says Mei.", facts: { day: ["yes", "There’s a day shift, too."] } },
        desk: {
          text: "“A coworker drives past your street,” says Drew. “You could share the ride.”",
          facts: { ride: ["some", "You could share a ride on most days."] }
        }
      },
      neither: "Robin has new ads every week. Knowing what doesn’t fit helps, too."
    },
    {
      id: "form",
      kind: "sort",
      title: "What goes on a job form?",
      pic: "📝",
      setting: "office",
      cast: ["Jamie"],
      about: "You’re filling in a form for a job. Nobody has offered you the job yet. Where does each question go?",
      bins: [
        ["write", "I’d fill it in", "✏️"],
        ["later", "Only after they hire me", "⏳"],
        ["blank", "I’d leave it or ask why", "❓"]
      ],
      items: [
        ["name", "Name and phone number", "👤", ["write"], "They need to be able to reach you."],
        ["hours", "When can you work?", "🗓️", ["write"], "Say what’s true, also about your bus."],
        ["past", "Past jobs or volunteering", "💼", ["write"], "Volunteering counts."],
        ["bank", "Bank account number", "🏦", ["later", "blank"], "They need it to pay you, after you’re hired. Never before."],
        [
          "ssn",
          "Social Security number",
          "🔢",
          ["later", "blank"],
          "It can wait until you’re hired. You can write “I’ll give this when I’m hired.”"
        ],
        [
          "dis",
          "Do you have a disability?",
          "♿",
          ["blank", "later"],
          "Before an offer, a boss shouldn’t ask. Some forms have a page where you can choose to say. You can skip it."
        ],
        ["fee", "Pay $40 to apply", "💵", ["blank"], "A real job doesn’t cost money. Show it to someone you trust."]
      ],
      done: "You don’t have to fill in every box.",
      then: {
        ask: "There’s a box you don’t understand. What do you do?",
        choices: [
          { label: "Ask the person at the desk", say: "“Oh, that one? You can leave it,” she says." },
          { label: "Ask someone I trust to look", say: "You go through it together. You write it yourself." },
          { label: "Leave it empty and hand it in", say: "They call you about it. That’s fine, too." }
        ]
      },
      sources: [
        ["EEOC: what can’t be asked before a job offer", "https://www.eeoc.gov/employers/small-business/4-what-cant-i-ask-when-hiring"]
      ]
    },
    {
      id: "hours",
      kind: "make",
      title: "Hours that fit my life",
      pic: "🕘",
      setting: "office",
      cast: ["Pat"],
      about: "Before you talk about shifts, know what works for you.",
      card: "The hours I can work",
      keep: true,
      parts: [
        {
          id: "can",
          name: "I can work",
          ask: "Pick any.",
          options: [
            ["morn", "Mornings", "🌅"],
            ["noon", "Middle of the day", "☀️"],
            ["eve", "Evenings", "🌙"],
            ["sat", "Saturdays", "6️⃣"],
            ["sun", "Sundays", "7️⃣"]
          ]
        },
        {
          id: "keep",
          name: "I need to keep free",
          ask: "Pick any.",
          options: [
            ["class", "My class", "🎨"],
            ["doc", "Doctor visits", "🩺"],
            ["rest", "A day to rest", "🛋️"],
            ["fam", "Family", "🏠"],
            ["faith", "My faith", "🕊️"],
            ["bus", "Before my first bus", "🚌"]
          ]
        },
        {
          id: "most",
          name: "In a week, I want",
          ask: "Pick one.",
          max: 1,
          options: [
            ["ten", "About 10 hours", "🔟"],
            ["twenty", "About 20 hours", "⏱️"],
            ["thirty", "30 or more", "💪"],
            ["ask", "I need to ask about my benefits first", "❓"]
          ]
        }
      ],
      changes: [
        {
          when: "rest",
          text: "“Can you come in on your day off?” asks Pat. “Just this once?”",
          choices: [
            { label: "“Just this once, if I get Thursday off”", say: "“Done,” says Pat." },
            { label: "“No, I need that day”", say: "“Okay. I’ll ask Lee,” says Pat." },
            { label: "“Let me tell you tonight”", say: "“Tonight is fine,” says Pat." }
          ]
        },
        {
          text: "“I can give you two evenings and one morning,” says Pat. It isn’t what you asked for.",
          choices: [
            { label: "“Can we try it for a month?”", say: "“Then we look at it again,” says Pat." },
            { label: "“One evening. Two is too many”", say: "“One evening,” says Pat. “I can do that.”" },
            { label: "“That doesn’t work for me”", say: "“Thanks for being clear,” says Pat. “Let me look again.”" }
          ]
        }
      ],
      done: "A shift is something you agree on. You can ask, and so can they."
    },
    {
      id: "learn",
      kind: "make",
      title: "How I learn a new task",
      pic: "🧑‍🏫",
      setting: "kitchen",
      cast: ["Robin"],
      about: "For a job coach, a boss or a coworker who shows you things.",
      card: "How to teach me a task",
      keep: true,
      parts: [
        {
          id: "show",
          name: "At first",
          ask: "Pick any.",
          options: [
            ["watch", "Show me, and let me watch", "👀"],
            ["with", "Do it together with me", "🤝"],
            ["pics", "Give me pictures of the steps", "🖼️"],
            ["words", "Tell me in short words", "💬"],
            ["film", "Let me film it", "🎥"]
          ]
        },
        {
          id: "then",
          name: "When I try",
          ask: "Pick any.",
          options: [
            ["wait", "Wait before you help", "⏳"],
            ["ask", "Ask if I want help", "❓"],
            ["hint", "Give me a hint, not the answer", "💡"],
            ["hands", "Don’t take it out of my hands", "✋"]
          ]
        },
        {
          id: "later",
          name: "When I know it",
          ask: "Pick any.",
          options: [
            ["away", "Stand further away", "↔️"],
            ["check", "Check at the end", "✅"],
            ["go", "Leave me to it", "👋"],
            ["new", "Show me something new", "🌱"]
          ]
        }
      ],
      changes: [
        {
          when: "hands",
          text: "Robin takes the knife out of your hand to show you.",
          choices: [
            { label: "“Please give it back. Tell me instead”", say: "“Sorry,” says Robin. He gives it back." },
            { label: "Point to my card", say: "“Not out of your hands. Right,” says Robin." },
            { label: "Let him, just this once", say: "He shows you, and then it’s your turn." }
          ]
        },
        {
          text: "After two weeks, you’ve forgotten one of the steps.",
          choices: [
            { label: "Ask to see it one more time", say: "“Happy to,” says Robin." },
            { label: "Look at my pictures", say: "Step four. There it is." },
            { label: "Ask a coworker", say: "“It took me a month,” she says." }
          ]
        }
      ],
      done: "Less help is a good sign. So is asking for more."
    },
    {
      id: "cando",
      kind: "sort",
      title: "Can I do that for a customer?",
      pic: "🛍️",
      setting: "checkout",
      cast: ["Mei"],
      about: "You work at a checkout. People ask you for things. Where does each one go for you?",
      bins: [
        ["yes", "I can do that", "👍"],
        ["get", "I’d get someone", "🙋"],
        ["no", "I’d say no, kindly", "✋"]
      ],
      items: [
        ["bag", "“Can you pack it in two bags?”", "🛍️", ["yes"], "That’s part of your job."],
        ["where", "“Where’s the rice?”", "🍚", ["yes", "get"], "You can tell them, or ask someone who knows."],
        ["refund", "“I want my money back, and I lost the receipt”", "🧾", ["get"], "Only a manager can decide that."],
        ["free", "“Just give it to me for free”", "🆓", ["no", "get"], "You can’t. You can say so, or get someone."],
        ["phone", "“What’s your phone number?”", "📱", ["no", "get"], "That’s private. You don’t have to give it."],
        ["shout", "Someone shouts at you", "😠", ["get"], "Step back and get someone. You don’t have to handle it alone."],
        ["heavy", "“Carry this to my car”", "📦", ["yes", "get", "no"], "It depends on how heavy it is and what your store allows."]
      ],
      done: "“I can’t do that. I’ll get someone who can.” That sentence works almost every time.",
      then: {
        ask: "Your coworker is at lunch, and nobody else is near. A customer wants a refund now.",
        choices: [
          { label: "“She’s back at one. Can you wait, or come back?”", say: "“I’ll come back,” he says." },
          { label: "Call my manager on the phone", say: "“Two minutes,” she says. She comes down." },
          { label: "Write down his name and number", say: "“We’ll call you today,” you say." }
        ]
      }
    },
    {
      id: "handover",
      kind: "make",
      title: "A note for the next shift",
      pic: "📋",
      setting: "mailroom",
      cast: ["Drew"],
      about: "Your shift is over, and not everything is done. Tell the next person.",
      card: "For the next shift",
      parts: [
        {
          id: "did",
          name: "Done",
          ask: "Pick any.",
          options: [
            ["boxes", "Boxes 1 to 13", "📦"],
            ["floor", "The floor", "🧹"],
            ["labels", "The labels", "🏷️"]
          ]
        },
        {
          id: "open",
          name: "Not done yet",
          ask: "Pick any.",
          options: [
            ["fourteen", "Box 14 has the wrong cups in it", "📦"],
            ["tape", "The tape machine is stuck", "⚙️"],
            ["call", "A customer wants a call back", "☎️"]
          ]
        },
        {
          id: "need",
          name: "Good to know",
          ask: "Pick any.",
          options: [
            ["wet", "The back floor is wet", "⚠️"],
            ["truck", "The truck comes at four", "🚚"],
            ["who", "Ask Drew if you’re not sure", "🙋"]
          ]
        }
      ],
      changes: [
        {
          when: "tape",
          text: "“What’s wrong with the tape machine?” asks the next person.",
          choices: [
            { label: "“It got stuck at two. I didn’t try to fix it”", say: "“Good. I’ll call Drew,” she says." },
            { label: "“I don’t know”", say: "“Okay. I’ll ask,” she says." },
            { label: "Show her", say: "She sees it right away. A bit of tape is caught." }
          ]
        },
        {
          text: "On the bus, you remember one more thing: you left the light on.",
          choices: [
            { label: "Text Drew", say: "“Thanks! I’ll turn it off,” he writes." },
            { label: "Tell them tomorrow", say: "Nobody minded." },
            { label: "Call the front desk", say: "“Got it,” they say." }
          ]
        }
      ],
      done: "Saying what isn’t done is part of doing it well."
    },
    {
      id: "payslip",
      kind: "read",
      title: "Check my payslip",
      pic: "💵",
      setting: "home",
      cast: ["Player"],
      about: "Your notes say: 12 hours in week one, 10 hours in week two, $15 an hour. That’s $330 before anything is taken off.",
      paper: {
        look: "sheet",
        title: "Payslip, May 1 to May 14",
        lines: [
          ["name", "Name", "You"],
          ["hours", "Hours", "20"],
          ["rate", "Pay for each hour", "$15.00"],
          ["gross", "Pay before taxes", "$300.00"],
          ["tax", "Taxes", "$36.00"],
          ["net", "You get", "$264.00"],
          ["ask", "Questions about your pay", "Ana in the office, 555-0184"]
        ]
      },
      tasks: [
        {
          ask: "How much money do you get? Tap that line.",
          ok: ["net"],
          hint: "Look for “You get.”",
          say: "$264.00. That’s what goes into your account."
        },
        {
          ask: "Your notes say 22 hours. Which line is different?",
          ok: ["hours"],
          hint: "Add 12 and 10. Then look for “Hours.”",
          say: "It says 20. Two hours are missing. That’s $30 before taxes."
        },
        { ask: "Who can you ask?", ok: ["ask"], hint: "Look at the bottom.", say: "Ana in the office." }
      ],
      then: {
        ask: "What do you do about the two hours?",
        choices: [
          { label: "Show Ana my notes", say: "“You’re right. I’ll add it to the next one,” says Ana. She writes it down for you." },
          { label: "Ask my boss first", say: "“Tuesday, right? You stayed late,” says your boss. She tells Ana." },
          { label: "Ask someone I trust to check it with me", say: "You both count 22. Now you’re sure." },
          { label: "Wait and see", say: "Next time, it’s right, but the two hours are still missing. You can still ask." }
        ]
      }
    },
    {
      id: "month",
      kind: "rounds",
      title: "A month with $400",
      pic: "🐷",
      setting: "home",
      cast: ["Player"],
      about: "Rent and food are paid. You have $400 of pretend money for everything else. There’s no wrong way to use it.",
      money: 40000,
      rounds: [
        {
          text: "Your bus pass is $60. A single ride is $2.",
          pic: "🚌",
          choices: [
            { label: "Buy the pass", say: "Now you can ride as often as you like.", gets: "Bus pass", cost: 6000 },
            { label: "Pay for each ride, about 20 of them", say: "$40, if you stay home some days.", gets: "20 bus rides", cost: 4000 },
            { label: "Walk when I can, 8 rides", say: "It’s spring. Walking is nice.", gets: "8 bus rides", cost: 1600 }
          ]
        },
        {
          text: "Your phone plan is $45. There’s one for $25 with less data.",
          pic: "📱",
          choices: [
            { label: "Keep the $45 plan", say: "You watch a lot of shows on the bus.", gets: "Phone, big plan", cost: 4500 },
            { label: "Change to the $25 plan", say: "You use the Wi-Fi at home.", gets: "Phone, small plan", cost: 2500 }
          ]
        },
        {
          text: "Your winter shoes have a hole.",
          pic: "👟",
          choices: [
            { label: "New ones for $80", say: "They’re warm and dry.", gets: "New shoes", cost: 8000 },
            { label: "Thrift store, $18", say: "Someone wore them twice.", gets: "Thrift store shoes", cost: 1800 },
            { label: "Fix the old ones, $25", say: "Good for another winter.", gets: "Fixed shoes", cost: 2500 },
            { label: "Wait until next month", say: "Two pairs of socks will do for now." }
          ]
        },
        {
          text: "Friends are going to a concert. It’s $55.",
          pic: "🎵",
          choices: [
            { label: "Go", say: "Fun is a good reason, too.", gets: "Concert", cost: 5500 },
            { label: "Ask if there’s a cheaper seat", say: "There’s one for $30, further back.", gets: "Concert, back row", cost: 3000 },
            { label: "Meet them for pizza before", say: "$12 and lots of laughing.", gets: "Pizza with friends", cost: 1200 },
            { label: "Not this time", say: "“Next one, then!” they say." }
          ]
        },
        {
          text: "What about later? You could put something away.",
          pic: "🏦",
          choices: [
            { label: "Save $100", say: "For something big.", gets: "Savings", cost: 10000 },
            { label: "Save $30", say: "A little each month adds up.", gets: "Savings, small", cost: 3000 },
            { label: "Nothing this month", say: "That happens. There’s next month." }
          ]
        },
        {
          text: "The month isn’t over. Your headphones break.",
          pic: "🎧",
          choices: [
            { label: "Good ones for $120", say: "You wear them every day.", gets: "Good headphones", cost: 12000 },
            { label: "Simple ones for $20", say: "They do the job.", gets: "Simple headphones", cost: 2000 },
            { label: "Borrow a pair for now", say: "Your neighbor has an extra one." }
          ]
        }
      ],
      under: "It fits. Another person would do it another way, and that would be right for them.",
      over: "That’s more than $400. Take one thing off, or make a different plan for it."
    },
    {
      id: "bankletter",
      kind: "read",
      title: "Read my bank page",
      pic: "🏦",
      setting: "bank",
      cast: ["Lena"],
      about: "Here’s a page from a made-up bank. Two things on it are worth a question.",
      paper: {
        look: "sheet",
        title: "My account in May",
        lines: [
          ["start", "May 1, you had", "$212.00"],
          ["pay", "May 14, pay from work", "+ $264.00"],
          ["store", "May 15, groceries", "- $41.00"],
          ["fee", "May 16, account fee", "- $8.00"],
          ["stream", "May 20, MovieBox", "- $12.00"],
          ["end", "May 31, you have", "$415.00"],
          ["call", "Questions?", "The number on the back of your card"]
        ]
      },
      tasks: [
        { ask: "How much do you have at the end?", ok: ["end"], hint: "Look for “you have.”", say: "$415.00 on May 31." },
        {
          ask: "The bank took something for itself. Which line?",
          ok: ["fee"],
          hint: "Look for “fee.”",
          say: "$8.00. Some banks have accounts with no fee. You can ask."
        },
        {
          ask: "You stopped MovieBox in April. Which line shows that something isn’t right?",
          ok: ["stream"],
          hint: "Look for “MovieBox.”",
          say: "They still took $12.00 in May."
        },
        {
          ask: "Where do you find the right number to call?",
          ok: ["call"],
          hint: "Look at the bottom.",
          say: "On the back of your card. Not in a text or an email."
        }
      ],
      then: {
        ask: "What do you want to ask about?",
        choices: [
          {
            label: "The fee: “Is there an account without one?”",
            say: "“If your pay comes in every month, it’s free,” says Lena. She changes it."
          },
          {
            label: "MovieBox: “I stopped this”",
            say: "Lena shows you how to write to them. “If they don’t pay it back, tell us,” she says."
          },
          { label: "Both, with someone I trust next to me", say: "They listen. You do the asking." },
          { label: "Nothing today", say: "Okay. Now you know how to read it." }
        ]
      }
    },
    {
      id: "goodbye",
      kind: "make",
      title: "Leaving a job well",
      pic: "👋",
      setting: "office",
      cast: ["Pat"],
      about: "You’ve decided to leave. What do you want to do before you go?",
      card: "Before I leave",
      parts: [
        {
          id: "tell",
          name: "Tell my boss",
          ask: "Pick one.",
          max: 1,
          options: [
            ["talk", "In person", "🗣️"],
            ["letter", "In a letter", "✉️"],
            ["both", "Both", "📄"],
            ["coach", "With my job coach next to me", "🧑‍🤝‍🧑"]
          ]
        },
        {
          id: "ask",
          name: "Ask about",
          ask: "Pick any.",
          options: [
            ["last", "My last day", "🗓️"],
            ["pay", "My last pay", "💵"],
            ["ref", "A reference", "⭐"],
            ["days", "Days off I haven’t used", "🏖️"]
          ]
        },
        {
          id: "do",
          name: "On the last days",
          ask: "Pick any.",
          options: [
            ["keys", "Give back my key and badge", "🔑"],
            ["teach", "Show someone how I do my job", "👀"],
            ["bye", "Say goodbye", "👋"],
            ["numbers", "Get phone numbers of friends", "📱"],
            ["quiet", "Leave quietly", "🤫"]
          ]
        }
      ],
      changes: [
        {
          text: "“Can you stay two more weeks?” asks Pat. “I can’t find anyone.”",
          choices: [
            { label: "“One week”", say: "“One week helps a lot,” says Pat." },
            { label: "“No, my new job starts on Monday”", say: "“I understand,” says Pat. “Good luck.”" },
            { label: "“I’ve changed my mind. Can I stay?”", say: "“Yes!” says Pat. “Let’s talk about what would make it better.”" }
          ]
        }
      ],
      done: "You can leave a job and still be proud of it."
    },
    {
      id: "workless",
      kind: "compare",
      title: "Keep working, work less, or stop?",
      pic: "🗓️",
      setting: "store",
      cast: ["Walt"],
      about: "You’ve worked at the store for a long time. What matters to you now?",
      matters: [
        ["money", "I have the money I need", "💵"],
        ["people", "I see people every week", "💬"],
        ["rest", "I can rest", "🛋️"],
        ["body", "It’s easy on my body", "🦵"],
        ["time", "I have time for other things", "🎨"],
        ["useful", "I feel useful", "🌟"]
      ],
      options: [
        {
          id: "stay",
          name: "Stay as it is",
          setting: "store",
          cast: ["Walt"],
          about: "Five days a week, with the same tasks.",
          facts: {
            money: ["yes", "Nothing changes."],
            people: ["yes", "You see your team every day."],
            rest: ["no", "You’re tired by Thursday."],
            body: ["some", "The mornings are hard on your knees."],
            time: ["no", "Only on weekends."],
            useful: ["yes", "Everybody asks you where things are."]
          }
        },
        {
          id: "less",
          name: "Work two or three days",
          setting: "checkout",
          cast: ["Mei"],
          about: "Fewer days, at the front, where you can sit.",
          facts: {
            money: ["some", "You earn less. Your benefits may change, too."],
            people: ["yes", "You see people on your days."],
            rest: ["yes", "Four days off."],
            body: ["yes", "You can sit."],
            time: ["some", "There’s room for one club."],
            useful: ["yes", "They still need you."]
          }
        },
        {
          id: "stop",
          name: "Stop working",
          setting: "garden",
          cast: ["Rosa"],
          about: "A last day, a party, and a new kind of week.",
          facts: {
            money: ["some", "Ask a benefits planner before you decide."],
            people: ["some", "You have to plan it. Rosa’s garden club is on Mondays."],
            rest: ["yes", "Sleep as long as you want."],
            body: ["yes", "You go at your own speed."],
            time: ["yes", "Every day."],
            useful: ["some", "You could help out somewhere when you want to."]
          }
        }
      ],
      questions: [
        "Can I try it for a month?",
        "What happens to my money?",
        "Can I come back?",
        "Who will I see each week?",
        "What do I want to do with my time?"
      ],
      twists: {
        stay: {
          text: "“We’re getting a chair for the morning shift,” says Walt.",
          facts: { body: ["yes", "You can sit in the morning now."] }
        },
        less: { text: "“It could only be weekends,” says Walt.", facts: { rest: ["some", "No free weekends any more."] } },
        stop: {
          text: "After two weeks at home, it’s very quiet.",
          facts: { people: ["no", "Nobody comes by unless you plan it."] }
        }
      },
      neither: "You don’t have to decide this year. You can ask again any time.",
      sources: [["Social Security: working while you get benefits", "https://www.ssa.gov/redbook/"]]
    }
  ]
});
if (typeof module === "object" && module.exports) module.exports = kitsWork;
