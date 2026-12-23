/** kits-support.js — Hands-on activities for living with someone, helping, and working with support staff (after item 500).
 * Everything here is made up. A state's own rules for staff can be stricter. */
const kitsSupport = Object.freeze({
  id: "support",
  title: "Living together and getting help",
  about: "Share costs, make a backup plan, and sort what staff may and may not do. You can stop at any time.",
  setting: "home",
  cast: ["Player", "Jordan"],
  group: "mystaff",
  kits: [
    {
      id: "whopays",
      kind: "make",
      title: "Who pays for what?",
      pic: "🧾",
      setting: "kitchen",
      cast: ["Jordan"],
      about: "You’re moving in with Jordan. Pick what each of you will pay.",
      note: "Some benefits change when someone moves in. Ask Social Security or a benefits planner first.",
      card: "Our plan for money",
      keep: true,
      sources: [["Social Security: changes to report when you get SSI", "https://www.ssa.gov/blog/en/posts/2026-10-01.html"]],
      parts: [
        {
          id: "how",
          name: "How we split it",
          ask: "Pick one.",
          max: 1,
          options: [
            ["half", "Half and half", "➗"],
            ["part", "Who has more pays more", "⚖️"],
            ["things", "Each of us pays for different things", "🧺"]
          ]
        },
        {
          id: "me",
          name: "I pay for",
          ask: "Pick any.",
          options: [
            ["rent1", "Part of the rent", "🏠"],
            ["food1", "Food", "🛒"],
            ["net1", "Internet", "📶"],
            ["power1", "Power", "💡"],
            ["fun1", "Nights out", "🎬"]
          ]
        },
        {
          id: "you",
          name: "Jordan pays for",
          ask: "Pick any.",
          options: [
            ["rent2", "Part of the rent", "🏠"],
            ["food2", "Food", "🛒"],
            ["net2", "Internet", "📶"],
            ["power2", "Power", "💡"],
            ["fun2", "Nights out", "🎬"]
          ]
        },
        {
          id: "own",
          name: "What stays only mine",
          ask: "Pick any, or skip it.",
          options: [
            ["bank", "My own bank account", "🏦"],
            ["save", "My savings", "🐷"],
            ["spend", "Some money I don’t have to explain", "🙂"]
          ]
        }
      ],
      changes: [
        {
          when: "half",
          text: "Your half is $480. You have $620 a month.",
          choices: [
            {
              label: "Change it: who has more pays more",
              say: "“That’s fair,” says Jordan. “I earn more.”",
              off: "half",
              on: ["how", "part"]
            },
            { label: "Try it for one month", say: "You put it on the calendar to talk again." },
            { label: "Ask someone to look at the numbers", say: "Dana helps you see what’s left for each week." }
          ]
        },
        {
          text: "Jordan’s hours are cut. He has less money this month.",
          choices: [
            { label: "Pay a bit more this month", say: "“Thank you. Next time, it’s my turn,” says Jordan." },
            { label: "Find something to leave out", say: "You cook at home. It’s fun, and it’s cheaper." },
            { label: "“I can’t pay more”", say: "“That’s okay. I’ll ask about more hours,” says Jordan." }
          ]
        }
      ],
      done: "A plan on paper is easier than a fight. You can change it any month."
    },
    {
      id: "movein",
      kind: "sort",
      title: "Two homes into one",
      pic: "📦",
      setting: "home",
      cast: ["Jordan"],
      about: "You have two of almost everything. Pick a thing, then pick where it goes. It’s up to you two.",
      bins: [
        ["ours", "We share it", "🤝"],
        ["mine", "It stays mine", "🔒"],
        ["give", "Give it away", "🎁"],
        ["talk", "Talk about it first", "💬"]
      ],
      items: [
        ["pots", "Two sets of pots", "🍲", ["ours", "give", "talk"], "One set is enough for two people."],
        ["bear", "Your old teddy bear", "🧸", ["mine"], "Nobody else gets to decide about that."],
        ["tv", "Two TVs", "📺", ["ours", "give", "talk"], "One could go in the bedroom, or to a friend."],
        ["meds", "Your medicine", "💊", ["mine"], "Keep it in your own place, with your name on it."],
        ["mail", "Your mail and your bank papers", "✉️", ["mine"], "Living together doesn’t mean reading each other’s mail."],
        ["bed", "The bed", "🛏️", ["ours", "mine", "talk"], "Some couples share one. Some have two."],
        ["guitar", "Jordan’s loud guitar", "🎸", ["talk", "ours"], "It’s his. When he plays is for both of you."],
        ["chair", "Your chair with the high seat", "🪑", ["mine", "ours"], "You need it to get up. It stays."]
      ],
      done: "Everything has a place. The talks were worth it.",
      then: {
        ask: "Jordan wants to throw out your blue lamp. You love it.",
        choices: [
          { label: "“It stays. It’s important to me”", say: "“Okay! Then it stays,” says Jordan." },
          { label: "Put it in my own corner", say: "It looks good next to your chair." },
          { label: "“What don’t you like about it?”", say: "“It’s too bright,” he says. You change the bulb." }
        ]
      }
    },
    {
      id: "staffjob",
      kind: "sort",
      title: "Is that okay for staff to do?",
      pic: "🧑‍⚕️",
      setting: "home",
      cast: ["Kwame"],
      about: "Some things are part of the job. Some are never okay. Some you decide.",
      bins: [
        ["okay", "That’s okay", "👍"],
        ["mychoice", "Only if I say yes", "✋"],
        ["never", "Never okay. I’d tell someone", "🚫"]
      ],
      items: [
        ["knock", "Knock, and wait until you answer", "🚪", ["okay"], "It’s your home."],
        ["cook", "Cook with you", "🍳", ["okay", "mychoice"], "You can cook together, or on your own."],
        ["borrow", "Borrow money from you", "💵", ["never"], "Staff may not borrow from people they support."],
        ["photo", "Take a picture of you", "📷", ["mychoice"], "They have to ask every time. You can say no."],
        ["phone", "Read your messages", "📱", ["mychoice", "never"], "Only if you ask them to help with one."],
        ["shout", "Shout at you", "😡", ["never"], "Nobody who works for you may shout at you."],
        ["secret", "“Don’t tell anyone about this”", "🤫", ["never"], "That’s a warning sign. Tell someone you trust."],
        ["plan", "Talk about your plan with you there", "📋", ["okay", "mychoice"], "It’s about you, so you’re in the room."],
        ["dinner", "Take away your dinner because you were loud", "🍽️", ["never"], "Food is never a punishment."]
      ],
      done: "You know what’s okay in your home. Tell someone when it isn’t.",
      then: {
        ask: "Something on the “never” list happens. Who could you tell?",
        choices: [
          { label: "Someone I trust, the same day", say: "“I believe you,” they say. “Let’s call together.”" },
          { label: "My coordinator or the agency’s boss", say: "“Thank you for telling me,” she says. She writes it down." },
          { label: "The abuse hotline in my state", say: "They listen. They ask if you’re safe right now." },
          { label: "911, if I’m in danger", say: "They come right away." }
        ]
      }
    },
    {
      id: "backup",
      kind: "make",
      title: "When nobody comes",
      pic: "⏰",
      setting: "home",
      cast: ["Player"],
      about: "Sometimes a helper is sick or late. Make your plan before it happens.",
      card: "My backup plan",
      keep: true,
      parts: [
        {
          id: "wait",
          name: "How long I wait",
          ask: "Pick one.",
          max: 1,
          options: [
            ["none", "I call right away", "📞"],
            ["ten", "10 minutes", "🔟"],
            ["thirty", "30 minutes", "🕧"]
          ]
        },
        {
          id: "first",
          name: "Who I call first",
          ask: "Pick one.",
          max: 1,
          options: [
            ["office", "The agency", "🏢"],
            ["backupline", "The number for nights and weekends", "🌙"],
            ["helper", "The helper", "🧑"]
          ]
        },
        {
          id: "next",
          name: "Who else could come",
          ask: "Pick up to three.",
          max: 3,
          options: [
            ["neighbor", "A neighbor", "🏘️"],
            ["family", "Someone in my family", "👪"],
            ["friend", "A friend", "🧑‍🤝‍🧑"],
            ["other", "Another helper I know", "🙋"]
          ]
        },
        {
          id: "near",
          name: "What stays next to my bed",
          ask: "Pick any.",
          options: [
            ["phone", "My phone and charger", "🔌"],
            ["water", "Water and a snack", "🥤"],
            ["numbers", "The numbers, on paper", "📝"],
            ["talk", "My talk board or card", "💬"]
          ]
        }
      ],
      changes: [
        {
          when: "helper",
          text: "The helper doesn’t pick up. His phone is off.",
          choices: [
            {
              label: "Call the agency instead",
              say: "“He’s sick. We’re sending Kwame,” they say.",
              off: "helper",
              on: ["first", "office"]
            },
            { label: "Call a neighbor", say: "“I’ll be there in five minutes,” says Gus." },
            { label: "Call the night number", say: "Someone picks up right away.", off: "helper", on: ["first", "backupline"] }
          ]
        },
        {
          text: "It’s Sunday, 7 AM. The power is out, too.",
          choices: [
            { label: "Use the numbers on paper", say: "You don’t need to look anything up." },
            { label: "Call a neighbor to come over", say: "“I have a flashlight,” says Gus." },
            { label: "Call 911 if I’m in danger", say: "They help people who can’t get up or can’t breathe well." }
          ]
        }
      ],
      done: "Give a copy to your agency and to the people on it."
    },
    {
      id: "catlist",
      kind: "read",
      title: "Casey’s list for the cat",
      pic: "🐈",
      setting: "home",
      cast: ["Casey"],
      about: "You take care of Casey’s cat for five days. Find what you need on her list.",
      paper: {
        look: "letter",
        title: "For Pickles",
        lines: [
          ["food", "Food", "1 cup, morning"],
          ["water", "Water", "Fresh, every day"],
          ["box", "Litter box", "Every other day"],
          ["door", "Balcony door", "Keep it closed!"],
          ["hide", "If you can’t find her", "Look under the bed"],
          ["vet", "Vet, if she’s sick", "555-0119"],
          ["me", "Me, any time", "555-0163"]
        ]
      },
      tasks: [
        {
          ask: "How much food does she get? Tap that line.",
          ok: ["food"],
          hint: "Look near the top.",
          say: "One cup. She’ll tell you it isn’t enough."
        },
        {
          ask: "It’s hot. May you open the balcony door?",
          ok: ["door"],
          hint: "Look for the word “door.”",
          say: "No. Pickles likes to jump."
        },
        {
          ask: "You can’t see her anywhere. Which line helps?",
          ok: ["hide"],
          hint: "Look for “find.”",
          say: "There she is. She looks annoyed."
        },
        {
          ask: "She threw up twice. Who can you call?",
          ok: ["vet", "me"],
          hint: "Look for a phone number.",
          say: "Call the vet or Casey. Both are fine."
        }
      ],
      then: {
        ask: "On the last day, you see that a cup is broken. Pickles did it.",
        choices: [
          { label: "Leave a note", say: "“Pickles broke a cup. Sorry!” Casey laughs." },
          { label: "Send Casey a picture", say: "“Again?!” she writes. “That’s the third one.”" },
          { label: "Buy a new cup", say: "“You didn’t have to do that,” says Casey. “Thank you.”" }
        ]
      }
    },
    {
      id: "askhelper",
      kind: "make",
      title: "Questions for a new helper",
      pic: "🙋",
      setting: "cafe",
      cast: ["Drew"],
      about: "You can meet someone before they work with you. What do you want to know?",
      card: "What I want to ask",
      keep: true,
      parts: [
        {
          id: "them",
          name: "About them",
          ask: "Pick up to three.",
          max: 3,
          options: [
            ["whyjob", "Why do you do this job?", "💭"],
            ["fun", "What do you do for fun?", "🎲"],
            ["pets", "Are you okay with my cat?", "🐈"],
            ["drive", "Do you drive?", "🚗"],
            ["cook", "What can you cook?", "🍳"]
          ]
        },
        {
          id: "work",
          name: "About working with me",
          ask: "Pick up to three.",
          max: 3,
          options: [
            ["no", "What do you do when I say no?", "✋"],
            ["upset", "What do you do when I’m upset?", "🌧️"],
            ["slow", "Can you wait when I need time to talk?", "⏳"],
            ["phone", "When do you use your phone at work?", "📱"],
            ["sick", "Who comes when you’re sick?", "🤒"]
          ]
        },
        {
          id: "tell",
          name: "What I tell them",
          ask: "Pick any, or skip it.",
          options: [
            ["knock", "Knock and wait", "🚪"],
            ["ask", "Ask before you help", "❓"],
            ["me", "Talk to me, not about me", "💬"]
          ]
        }
      ],
      changes: [
        {
          when: "no",
          text: "“When you say no, I stop,” says Drew. “Then I ask what you’d like.”",
          choices: [
            { label: "“That’s a good answer”", say: "Drew smiles. “It’s your home,” he says." },
            { label: "“What if you think I’m wrong?”", say: "“Then I’ll say so. You still decide,” he says." },
            { label: "Write it down", say: "You can read it again later." }
          ]
        },
        {
          text: "It went okay. You’re not sure about him.",
          choices: [
            { label: "Ask for a second visit", say: "“Sure. Friday?” he says." },
            { label: "Meet someone else, too", say: "“We’ll find two more people,” says Taylor." },
            { label: "“No, thank you”", say: "“That’s fine. Thanks for telling me,” says Taylor." }
          ]
        }
      ],
      done: "You get to ask questions, too. Bring the card, or give it to them."
    },
    {
      id: "goodbyecard",
      kind: "make",
      title: "Goodbye to someone who helped me",
      pic: "💐",
      setting: "home",
      cast: ["Dana"],
      about: "Someone you like is leaving. Make a card, if you want to.",
      card: "For Dana",
      keep: true,
      parts: [
        {
          id: "thanks",
          name: "Thank you for",
          ask: "Pick any.",
          options: [
            ["listen", "Listening to me", "👂"],
            ["laugh", "Making me laugh", "😄"],
            ["trips", "Our trips", "🚌"],
            ["learn", "Showing me how to do things", "🧑‍🏫"],
            ["hard", "Being there on hard days", "🌧️"]
          ]
        },
        {
          id: "feel",
          name: "How I feel",
          ask: "Pick any, or skip it.",
          options: [
            ["sad", "I’m sad", "😢"],
            ["angry", "I’m a bit angry", "😠"],
            ["glad", "I’m glad I met you", "💛"],
            ["dontknow", "I don’t know yet", "🤷"]
          ]
        },
        {
          id: "how",
          name: "How I say goodbye",
          ask: "Pick one, or skip it.",
          max: 1,
          options: [
            ["cafe", "One more time at our café", "☕"],
            ["photo", "A picture together", "📷"],
            ["wave", "Just a wave", "👋"],
            ["cardonly", "Only the card", "💌"]
          ]
        }
      ],
      changes: [
        {
          when: "photo",
          text: "“I’d love a picture,” says Dana. “I just can’t post it anywhere.”",
          choices: [
            { label: "Print it for my wall", say: "It’s on your fridge now." },
            { label: "“Okay. Only for us two”", say: "“Only for us two,” says Dana." },
            { label: "Draw a picture of us", say: "She keeps it. You make a copy for yourself." }
          ]
        },
        {
          text: "A week later, you miss her.",
          choices: [
            { label: "Look at our picture or her card", say: "It hurts a bit. It’s nice, too." },
            { label: "Tell someone about it", say: "“I miss her, too,” says Kwame." },
            { label: "Do one thing we always did", say: "You go to the café on your own. They know your order." }
          ]
        }
      ],
      done: "You don’t have to give it to her. Making it can be enough."
    }
  ]
});
if (typeof module === "object" && module.exports) module.exports = kitsSupport;
