/** kits-choice.js — Hands-on activities for adult decisions: who decides, papers to sign, paying later, an animal, getting around (after item 500).
 * Everything here is made up: prices, papers and shops. See docs/roadmap/wave-25-my-choice.md. */
const kitsChoice = Object.freeze({
  id: "mylife",
  title: "My life, my choice",
  about: "Find out who decides what, read before you sign, and make your own plan. You can stop at any time.",
  setting: "park",
  cast: ["Player"],
  group: "mychoice",
  kits: [
    {
      id: "whodecides",
      kind: "sort",
      title: "Who decides?",
      pic: "🙋",
      setting: "home",
      cast: ["Player", "Casey"],
      about: "Pick a thing, then pick who decides. Many things have more than one good place.",
      bins: [
        ["me", "I decide", "🙋"],
        ["us", "We decide together", "🤝"],
        ["facts", "I decide, after I get the facts", "🔎"]
      ],
      items: [
        ["hair", "The color of my hair", "💇", ["me"], "It’s on your head."],
        ["bed", "When I go to bed", "🛏️", ["me"], "Adults pick their own bedtime. You can still plan for an early shift."],
        ["music", "Loud music at ten at night", "🔊", ["us"], "Other people live here and next door, too."],
        ["tattoo", "Getting a tattoo", "🦊", ["me", "facts"], "It’s your body. A clean shop with a license matters."],
        [
          "pills",
          "Stopping a medicine",
          "💊",
          ["facts"],
          "Talk to your doctor or pharmacist first. Some medicines are not safe to stop all at once."
        ],
        [
          "guest",
          "A friend sleeps on the couch",
          "🛋️",
          ["us", "me"],
          "If you share the couch, ask. If you live alone, look at your lease."
        ],
        ["faith", "Which church, temple or mosque I go to, or none", "🕊️", ["me"], "Nobody else can decide that for you."],
        ["dog", "Getting a dog", "🐕", ["us", "facts"], "Your lease and your roommate have a say. So does the dog."],
        ["love", "Who I go out with", "💛", ["me"], "You and the other person. Nobody else has to say yes."],
        ["loan", "Borrowing money", "💵", ["facts", "me"], "Find out what it costs in the end."]
      ],
      done: "People can tell you what they think. That isn’t the same as deciding for you. Some people have a guardian or a written plan. Ask what yours says.",
      then: {
        ask: "Someone says, “You’re not allowed to do that.” What could you say?",
        choices: [
          {
            label: "“Where does it say that?”",
            say: "If it’s in a lease or a plan, you can read it. If it isn’t, it may only be their opinion."
          },
          { label: "“I hear you. I still want to do it.”", say: "You listened. That’s all you have to do." },
          { label: "“Help me do it safely.”", say: "Now they have a job, and it’s a good one." },
          { label: "Talk to someone who’s on my side", say: "A friend, a self-advocacy group or an advocate can help you." }
        ]
      }
    },
    {
      id: "myway",
      kind: "make",
      title: "My plan to do it my way",
      pic: "🗺️",
      setting: "park",
      cast: ["Player"],
      about: "You want to do something, and people worry. Make a plan that’s yours.",
      card: "My plan",
      keep: true,
      parts: [
        {
          id: "what",
          name: "I want to",
          ask: "Pick one.",
          max: 1,
          options: [
            ["concert", "Go to a concert alone", "🎶"],
            ["trip", "Take a trip for a night", "🧳"],
            ["night", "Stay home alone at night", "🌙"],
            ["cook", "Cook on the stove by myself", "🍳"],
            ["bike", "Ride my bike to work", "🚲"]
          ]
        },
        {
          id: "why",
          name: "Because",
          ask: "Pick any.",
          options: [
            ["fun", "It’s fun", "😄"],
            ["learn", "I want to learn it", "🧠"],
            ["free", "I like to be on my own", "🕊️"],
            ["adult", "Other adults do it, too", "🙂"],
            ["because", "Because I want to", "💪"]
          ]
        },
        {
          id: "could",
          name: "What could go wrong",
          ask: "Pick the ones that matter to you.",
          options: [
            ["lost", "I get lost", "🧭"],
            ["phone", "My phone is empty", "🔋"],
            ["late", "I miss the last ride", "🚌"],
            ["scared", "I get scared", "😟"],
            ["hurt", "I get hurt", "🩹"]
          ]
        },
        {
          id: "then",
          name: "What I’ll do about it",
          ask: "Pick any.",
          options: [
            ["try", "Try it in the daytime first", "☀️"],
            ["charge", "Take a charger", "🔌"],
            ["card", "Carry a card with an address and a number", "🪪"],
            ["text", "Text someone when I’m there", "💬"],
            ["money", "Keep $20 for a ride", "💵"],
            ["class", "Take a class for it", "🧑‍🏫"]
          ]
        }
      ],
      changes: [
        {
          when: "concert",
          text: "The band starts an hour later. Now the last bus is a problem.",
          choices: [
            { label: "Book a ride home before I go", say: "It’s in your phone: 11:15, by the big gate." },
            { label: "Leave before the last song", say: "You hear it from the bus stop." },
            { label: "Ask who else is going my way", say: "Two people from the center are. You share a ride." }
          ]
        },
        {
          text: "Someone you like says, “I don’t think you should do that.”",
          choices: [
            { label: "Show them my plan", say: "They read it. “Okay. You thought of more than I did.”" },
            { label: "Ask what worries them most", say: "It’s one thing. You add it to your plan." },
            { label: "Say thank you, and do it anyway", say: "You’re allowed to. You text them when you’re back." }
          ]
        }
      ],
      done: "You can show this plan to anyone, or to nobody. It’s yours."
    },
    {
      id: "signit",
      kind: "read",
      title: "Read it before I sign",
      pic: "✍️",
      setting: "gym",
      cast: ["Robin"],
      about: "A gym wants you to sign this. Find the parts that matter. It’s a made-up paper.",
      paper: {
        look: "sheet",
        title: "Sunny Gym · Member form",
        lines: [
          ["price", "Each month", "$10"],
          ["join", "To join (one time)", "$49"],
          ["long", "How long", "12 months"],
          ["renew", "After 12 months", "It goes on until you stop it"],
          ["stop", "To stop", "Send a letter 30 days before"],
          ["mind", "Changed your mind?", "You have 3 days to cancel"],
          ["sign", "Sign here", "____________"]
        ]
      },
      tasks: [
        {
          ask: "The sign outside said $10. What else do you pay?",
          ok: ["join"],
          hint: "Look for something you pay one time.",
          say: "$49 to join. The first month is $59, not $10."
        },
        { ask: "How long do you have to stay?", ok: ["long"], hint: "Look for months.", say: "12 months. That’s a year." },
        {
          ask: "What happens after a year, if you do nothing?",
          ok: ["renew"],
          hint: "Look at the line right after “How long.”",
          say: "It keeps going, and you keep paying."
        },
        {
          ask: "You signed it yesterday, and you’re sorry. Which line helps?",
          ok: ["mind"],
          hint: "Look for “changed.”",
          say: "You have three days to cancel."
        }
      ],
      then: {
        ask: "The man says, “This price is only for today.” What do you do?",
        choices: [
          { label: "“I’ll take it home and read it”", say: "A good price can wait one day. If it can’t, that tells you something." },
          { label: "“Please read page two to me”", say: "He does. You ask him to stop at the word “letter.”" },
          { label: "Sign it", say: "You know what it says now, so that’s a real choice." },
          { label: "“No, thank you”", say: "You walk out. The sun is free." }
        ]
      }
    },
    {
      id: "court",
      kind: "read",
      title: "A letter from the court",
      pic: "⚖️",
      setting: "home",
      cast: ["Nia"],
      about: "You’re not in trouble. A court asks many people to help with a trial. This is a made-up letter.",
      paper: {
        look: "letter",
        title: "Oak County Court",
        lines: [
          ["what", "You are called for", "Jury duty"],
          ["when", "Come on", "Monday, March 8, 8:30 AM"],
          ["where", "Come to", "Court House, 1 Main Street, Room 4"],
          ["answer", "Send the form back by", "February 20"],
          ["help", "Need help to take part?", "Check box 6 and tell us what you need"],
          ["cant", "Can’t serve?", "Check box 7 and tell us why"],
          ["phone", "Questions", "Jury office, 555-0163"]
        ]
      },
      tasks: [
        {
          ask: "What do you have to do first, and by when?",
          ok: ["answer"],
          hint: "Look for the form.",
          say: "Send the form back by February 20."
        },
        {
          ask: "You need breaks and plain words. Which line is for you?",
          ok: ["help"],
          hint: "Look for the word “help.”",
          say: "Box 6. You can ask for what you need."
        },
        {
          ask: "You think you can’t do it at all. Which line?",
          ok: ["cant"],
          hint: "Look for “can’t.”",
          say: "Box 7. The court decides, and it writes back to you."
        },
        {
          ask: "Who can you call about this letter?",
          ok: ["phone"],
          hint: "Look near the bottom.",
          say: "The jury office. Use the number on the letter."
        }
      ],
      then: {
        ask: "A man calls: “You missed jury duty! Pay with gift cards now, or we’ll arrest you!”",
        choices: [
          { label: "Hang up", say: "Courts never ask you to pay on the phone. That was a scam." },
          { label: "Call the number on my letter", say: "“That wasn’t us,” says the jury office. “Thank you for telling us.”" },
          { label: "Tell someone I trust", say: "They tell you it happened to them, too." }
        ]
      },
      sources: [
        [
          "FTC: calls that say you missed jury duty",
          "https://consumer.ftc.gov/consumer-alerts/2026/06/ignore-calls-texts-and-emails-threatening-arrest-you-missing-jury-duty"
        ]
      ]
    },
    {
      id: "paylater",
      kind: "rounds",
      title: "A month with “pay later”",
      pic: "📆",
      setting: "checkout",
      cast: ["Player"],
      about: "Your bills are paid. You have $90 left for this month. “Pay later” means part now, and the rest in the next weeks.",
      money: 9000,
      ask: "What do you do?",
      rounds: [
        {
          text: "Headphones, $80. Or four payments of $20: two of them come this month.",
          pic: "🎧",
          choices: [
            { label: "Pay all $80 now", say: "They’re yours. There’s $10 left.", gets: "Headphones", cost: 8000 },
            {
              id: "split",
              label: "Four payments of $20",
              say: "$40 this month, and $40 next month.",
              gets: "Two payments for headphones",
              cost: 4000
            },
            { label: "Wait for now", say: "You put them on your list." }
          ]
        },
        {
          text: "Your boots have a hole. New ones are $60. Or four payments of $15: two come this month.",
          pic: "🥾",
          choices: [
            { label: "Pay all $60 now", say: "Dry feet, and no more payments.", gets: "Boots", cost: 6000 },
            { label: "Four payments of $15", say: "$30 this month, and $30 next month.", gets: "Two payments for boots", cost: 3000 },
            { label: "Get used boots for $18", say: "The thrift store has your size.", gets: "Used boots", cost: 1800 }
          ]
        },
        {
          after: "split",
          text: "The second payment for the headphones didn’t go through. Your card was nearly empty that day.",
          pic: "⚠️",
          choices: [
            { label: "Pay the late fee", say: "$7 for being two days late.", gets: "Late fee", cost: 700 },
            { label: "Call them and ask for a new date", say: "“This one time,” they say. No fee." },
            { label: "Send the headphones back", say: "They take them back. Ask when your money comes." }
          ]
        },
        {
          text: "Your friend’s birthday is on Saturday.",
          pic: "🎂",
          choices: [
            { label: "Dinner for two, $30", say: "You both have the noodles.", gets: "Birthday dinner", cost: 3000 },
            { label: "Bake a cake for $8", say: "It leans to one side. Your friend loves it.", gets: "Cake things", cost: 800 },
            { label: "Make a card", say: "You draw all your best days on it." }
          ]
        }
      ],
      under: "It fits this month. If you picked “pay later,” some of next month’s money is already spent.",
      over: "That’s more than you have. Small payments add up fast. Give one thing back.",
      sources: [
        [
          "CFPB: fees for “buy now, pay later”",
          "https://www.consumerfinance.gov/ask-cfpb/do-buy-now-pay-later-bnpl-loans-have-fees-en-2118/"
        ]
      ]
    },
    {
      id: "animal",
      kind: "compare",
      title: "A dog, a cat, or Saturdays at the shelter?",
      pic: "🐾",
      setting: "kennel",
      cast: ["Rosa"],
      about: "You love animals. What matters to you?",
      matters: [
        ["company", "Someone is there when I come home", "🏠"],
        ["money", "It fits my money", "💵"],
        ["time", "It fits my day", "🕘"],
        ["out", "I get outside more", "🌳"],
        ["away", "I can still go away for a weekend", "🧳"],
        ["quiet", "It’s quiet", "🤫"]
      ],
      options: [
        {
          id: "dog",
          name: "A dog",
          setting: "park",
          cast: ["Player"],
          about: "Biscuit is seven. He likes naps and hates thunder.",
          facts: {
            company: ["yes", "He’s at the door before you are."],
            money: ["no", "Food is about $60 a month. The vet is extra."],
            time: ["some", "Three walks a day, also when it rains."],
            out: ["yes", "Every single day."],
            away: ["no", "Someone has to stay with him."],
            quiet: ["some", "He barks at the mail."]
          }
        },
        {
          id: "cat",
          name: "A cat",
          setting: "home",
          cast: ["Player"],
          about: "Mrs. Pepper is ten. She sits on whatever you’re reading.",
          facts: {
            company: ["yes", "She comes when she wants to."],
            money: ["some", "Food and litter are about $40 a month. The vet is extra."],
            time: ["yes", "Food two times a day, and clean her box."],
            out: ["no", "She likes the window."],
            away: ["some", "A neighbor can feed her for two days."],
            quiet: ["yes", "Until five in the morning."]
          }
        },
        {
          id: "saturday",
          name: "Walk dogs at the shelter",
          setting: "kennel",
          cast: ["Rosa"],
          about: "Two hours each Saturday, with Rosa and nine dogs.",
          facts: {
            company: ["no", "Your home stays the way it is."],
            money: ["yes", "It’s free."],
            time: ["yes", "Two hours a week."],
            out: ["yes", "Every Saturday."],
            away: ["yes", "Just tell Rosa."],
            quiet: ["no", "Nine dogs. You get used to it."]
          }
        }
      ],
      questions: [
        "What does my lease say?",
        "Who helps when I’m sick?",
        "What does the vet cost?",
        "Can I try it for two weeks first?",
        "What does my roommate think?"
      ],
      twists: {
        dog: {
          text: "“Your landlord wants $300 up front for a dog,” says Rosa.",
          facts: { away: ["some", "Your neighbor loves him and wants to help."] }
        },
        cat: { text: "Your roommate sneezes for a whole hour.", facts: { company: ["some", "She has to stay in your room now."] } },
        saturday: {
          text: "“We need someone on Wednesdays, too,” says Rosa.",
          facts: { time: ["some", "Two evenings a week, if you want to."] }
        }
      },
      neither: "None of these today is fine, too. You can say hello to the neighbor’s dog."
    },
    {
      id: "wheels",
      kind: "compare",
      title: "Three ways to go where I want",
      pic: "🚲",
      setting: "street",
      cast: ["Walt"],
      about: "You want to go more places on your own. What matters to you?",
      matters: [
        ["when", "I can go any time", "🕘"],
        ["money", "It doesn’t cost much", "💵"],
        ["learn", "I can start soon", "📅"],
        ["safe", "I feel safe", "🛟"],
        ["rain", "It works in bad weather", "🌧️"],
        ["far", "I can go far", "🛣️"]
      ],
      options: [
        {
          id: "car",
          name: "Learn to drive",
          setting: "street",
          cast: ["Walt"],
          about: "First a test on paper, then lessons, then a test on the road.",
          facts: {
            when: ["yes", "Day or night."],
            money: ["no", "Lessons, a car, gas and insurance."],
            learn: ["no", "It takes months, or longer. Some people find out it isn’t for them."],
            safe: ["some", "A driving coach can check what’s safe for you."],
            rain: ["yes", "You stay dry."],
            far: ["yes", "Anywhere there’s a road."]
          }
        },
        {
          id: "bike",
          name: "An electric bike or trike",
          setting: "park",
          cast: ["Player"],
          about: "A motor helps you up the hills. A trike has three wheels.",
          facts: {
            when: ["yes", "It’s in your yard."],
            money: ["some", "You pay a lot one time, and then not much."],
            learn: ["yes", "Practice in an empty lot this weekend."],
            safe: ["some", "Helmet, lights and quiet streets."],
            rain: ["no", "You get wet. Ice is dangerous."],
            far: ["some", "About ten miles, and then it needs to charge."]
          }
        },
        {
          id: "bus",
          name: "Bus pass and booked rides",
          setting: "bus",
          cast: ["Andre"],
          about: "The bus for most days, and a booked ride for the rest.",
          facts: {
            when: ["some", "Not late at night."],
            money: ["yes", "Many cities have a lower price for people with a disability."],
            learn: ["yes", "Tomorrow, if you like."],
            safe: ["yes", "Someone else drives."],
            rain: ["yes", "Most stops have a roof."],
            far: ["some", "Where the bus goes."]
          }
        }
      ],
      questions: [
        "Can I try it one time first?",
        "What does it cost each month?",
        "Who can teach me?",
        "What do I do if it breaks down?",
        "What does my doctor say about driving?"
      ],
      twists: {
        car: {
          text: "“You can ride with me on Sundays until then,” says Walt.",
          facts: { learn: ["some", "You start with the book this week."] }
        },
        bike: { text: "Someone stole the lamp off your bike.", facts: { money: ["no", "A new lamp and a strong lock are $70."] } },
        bus: { text: "There’s a new night bus on Fridays.", facts: { when: ["yes", "Until midnight on Fridays."] } }
      },
      neither: "You can mix them. Lots of people do."
    }
  ]
});
if (typeof module === "object" && module.exports) module.exports = kitsChoice;
