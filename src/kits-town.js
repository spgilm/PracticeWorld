/** kits-town.js — Hands-on activities for getting around and joining in (roadmap items 336–349). The town, its buses, its events and its papers are made up. */
const kitsTown = Object.freeze({
  id: "town",
  title: "Out in town",
  about: "Plan a trip, read a sign, pick something to do and speak up. You can stop at any time.",
  setting: "street",
  cast: ["Player"],
  group: "trips",
  kits: [
    {
      id: "stops",
      kind: "make",
      title: "Plan three stops",
      pic: "📍",
      setting: "street",
      cast: ["Player"],
      about: "Where do you want to go today? Three stops is plenty. One is fine, too.",
      card: "My trip today",
      parts: [
        {
          id: "where",
          name: "Where I’m going",
          ask: "Pick up to three.",
          max: 3,
          options: [
            ["bank", "Bank", "🏦"],
            ["library", "Library", "📚"],
            ["post", "Post office", "📮"],
            ["store", "Grocery store", "🛒"],
            ["cafe", "Café", "☕"],
            ["park", "Park", "🌳"],
            ["pharmacy", "Pharmacy", "💊"],
            ["thrift", "Thrift store", "👕"]
          ]
        },
        {
          id: "how",
          name: "How I get there",
          ask: "Pick any.",
          options: [
            ["walk", "Walk or roll", "🚶"],
            ["bus", "Bus", "🚌"],
            ["van", "Booked ride", "🚐"],
            ["lift", "Someone drives me", "🚗"]
          ]
        },
        {
          id: "bring",
          name: "What I bring",
          ask: "Pick any.",
          options: [
            ["phone", "Phone, charged", "📱"],
            ["card", "Money or card", "💳"],
            ["id", "ID", "🪪"],
            ["water", "Water", "💧"],
            ["quiet", "Headphones", "🎧"],
            ["talk", "My talk board or cards", "💬"],
            ["coat", "Rain coat", "🧥"]
          ]
        },
        {
          id: "tell",
          name: "Who knows where I am",
          ask: "Pick any, or skip it.",
          options: [
            ["friend", "A friend", "🧑‍🤝‍🧑"],
            ["family", "Family", "🏠"],
            ["staff", "Someone who supports me", "👋"],
            ["note", "A note on the fridge", "📝"]
          ]
        }
      ],
      changes: [
        {
          when: "bank",
          text: "The bank is closed. The sign says “Open tomorrow at nine.”",
          choices: [
            { label: "Go to my next stop", say: "The bank can wait a day.", off: "bank" },
            { label: "Go to the café and look at my plan", say: "A drink, and a new plan.", off: "bank", on: ["where", "cafe"] },
            { label: "Go home", say: "That’s okay. Your plan still works tomorrow." }
          ]
        },
        {
          when: "library",
          text: "The library opens at noon today. It’s ten thirty.",
          choices: [
            { label: "Do the other stops first", say: "You turn your list around." },
            { label: "Wait in the park", say: "There’s a bench in the sun.", on: ["where", "park"] },
            { label: "Leave it for another day", say: "Books don’t run away.", off: "library" }
          ]
        },
        {
          text: "After the first stop, you’re already tired.",
          choices: [
            { label: "Take a break, then go on", say: "Ten minutes on a bench helps." },
            { label: "Do just one more", say: "The rest can wait." },
            { label: "Go home now", say: "One stop is a trip." }
          ]
        }
      ],
      done: "Check the opening times before you go. A plan can change on the way."
    },
    {
      id: "route",
      kind: "compare",
      title: "Two ways to the library",
      pic: "♿",
      setting: "street",
      cast: ["Player"],
      about: "Both ways get you there. What matters to you today?",
      matters: [
        ["steps", "No steps", "♿"],
        ["flat", "It’s flat", "➖"],
        ["quiet", "It’s quiet", "🤫"],
        ["sit", "Places to sit", "🪑"],
        ["quick", "It’s quick", "⏱️"],
        ["shade", "Shade or a roof", "☂️"],
        ["cross", "Easy crossings", "🚦"]
      ],
      options: [
        {
          id: "main",
          name: "Along Main Street",
          setting: "street",
          about: "12 minutes, past the shops.",
          facts: {
            steps: ["yes", "There’s a ramp at the bank corner."],
            flat: ["yes", "It’s flat all the way."],
            quiet: ["no", "Buses and trucks go by."],
            sit: ["some", "There’s one bench, at the bus stop."],
            quick: ["yes", "12 minutes."],
            shade: ["yes", "The shops have a roof over the sidewalk."],
            cross: ["no", "Two big crossings. One light is short."]
          }
        },
        {
          id: "park",
          name: "Through the park",
          setting: "park",
          about: "20 minutes, past the pond.",
          facts: {
            steps: ["yes", "The path has no steps."],
            flat: ["some", "There’s one slow hill."],
            quiet: ["yes", "Mostly birds."],
            sit: ["yes", "There’s a bench every few minutes."],
            quick: ["no", "20 minutes."],
            shade: ["some", "There are trees, but no roof."],
            cross: ["yes", "Only one small street."]
          }
        }
      ],
      questions: ["Is the ramp open today?", "Is there an elevator?", "Is there a quiet place to wait?", "How long is it if I go slowly?"],
      twists: {
        main: {
          text: "On Main Street, a sign says “Ramp closed for repair.” The other way in has three steps.",
          facts: { steps: ["no", "The ramp is closed this week."] }
        },
        park: {
          text: "It rained all night. The path by the pond is full of mud.",
          facts: { flat: ["no", "There’s mud at the bottom of the hill."] }
        }
      },
      neither: "You can take the bus, book a ride, or go another day."
    },
    {
      id: "board",
      kind: "read",
      title: "Find my train on the board",
      pic: "🚉",
      setting: "trainstation",
      cast: ["Ray"],
      about: "Your ticket says “Lakeside, 3:10, platform 2.” It’s 3:00 now. Things can change, so look at the board.",
      paper: {
        look: "board",
        title: "Departures",
        lines: [
          ["harbor", "3:05 Harbor", "Platform 2"],
          ["lakeside", "3:10 Lakeside", "Platform 5"],
          ["airport", "3:20 Airport", "Canceled"],
          ["lake2", "3:40 Lakeside", "Platform 5"],
          ["mill", "3:45 Mill Town", "15 minutes late"],
          ["help", "Help desk", "Next to platform 1"]
        ]
      },
      tasks: [
        {
          ask: "Find your train.",
          ok: ["lakeside"],
          hint: "Look for “Lakeside” and 3:10.",
          say: "There it is. The platform is 5 now, not 2."
        },
        {
          ask: "What if you miss it? Find the next one.",
          ok: ["lake2"],
          hint: "Look for “Lakeside” again.",
          say: "The next one is at 3:40."
        },
        {
          ask: "Which train isn’t coming at all?",
          ok: ["airport"],
          hint: "Look for “Canceled.”",
          say: "The 3:20 to the airport is canceled."
        },
        { ask: "Where can you ask for help?", ok: ["help"], hint: "It’s near the bottom.", say: "The help desk is next to platform 1." }
      ],
      then: {
        ask: "You’re on platform 2. The board says 5. What do you do?",
        choices: [
          { label: "Go to platform 5", say: "You’re there with six minutes to spare." },
          { label: "Ask a worker to be sure", say: "“Yes, 5 today,” says Ray. “Follow me.”" },
          { label: "Take the later one", say: "You have time to sit down first." }
        ]
      }
    },
    {
      id: "bustimes",
      kind: "read",
      title: "When is my next bus?",
      pic: "🚌",
      setting: "stop",
      cast: ["Gus"],
      about: "You missed the 5:15. It’s 5:18. Look at the sign at the stop.",
      paper: {
        look: "board",
        title: "Bus 9 to Main Street",
        lines: [
          ["b1", "4:35", "Monday to Friday"],
          ["b2", "5:15", "Monday to Friday"],
          ["b3", "5:55", "Monday to Friday"],
          ["b4", "6:35", "Last bus"],
          ["other", "Bus 12 goes to Main Street, too", "Every 15 minutes, across the street"],
          ["call", "Questions?", "555-0108, stop 214"]
        ]
      },
      tasks: [
        {
          ask: "Which bus 9 comes next?",
          ok: ["b3"],
          hint: "It’s 5:18 now. Look for the first time after that.",
          say: "5:55. That’s in 37 minutes."
        },
        {
          ask: "Is there another way that’s sooner?",
          ok: ["other"],
          hint: "Look for a different bus number.",
          say: "Bus 12 goes there, too, and it comes more often."
        },
        {
          ask: "When is the last one tonight?",
          ok: ["b4"],
          hint: "Look for the word “last.”",
          say: "6:35. After that you’d need another way home."
        },
        {
          ask: "Who can you call?",
          ok: ["call"],
          hint: "Look for a phone number.",
          say: "You can call and tell them your stop number, 214."
        }
      ],
      then: {
        ask: "What do you want to do?",
        choices: [
          { label: "Take bus 12", say: "You cross at the light. It comes in six minutes." },
          { label: "Wait for the 5:55 inside the store", say: "It’s warm, and you can see the stop." },
          { label: "Call someone and say I’ll be late", say: "“Thanks for telling me,” they say." }
        ]
      }
    },
    {
      id: "booking",
      kind: "read",
      title: "Check my ride booking",
      pic: "🚐",
      setting: "street",
      cast: ["Omar"],
      about:
        "You asked for the side door with the ramp, and to be at the doctor by 10:15. You go with your service dog. Is the booking right?",
      paper: {
        look: "sheet",
        title: "Ride R-4417, Tuesday",
        lines: [
          ["pick", "Pickup", "9:00 to 9:30"],
          ["door", "Door", "Front door"],
          ["to", "Going to", "Town Clinic, by 10:15"],
          ["dog", "With you", "Service dog"],
          ["back", "Ride home", "11:30"],
          ["wait", "The driver waits", "5 minutes"],
          ["phone", "Change or cancel", "555-0163, two hours before"]
        ]
      },
      tasks: [
        {
          ask: "One line is wrong. Which one?",
          ok: ["door"],
          hint: "Where did you ask them to come?",
          say: "It says front door. You need the side door with the ramp."
        },
        {
          ask: "How long will the driver wait for you?",
          ok: ["wait"],
          hint: "Look for “waits.”",
          say: "Five minutes. So it helps to be ready early."
        },
        { ask: "How do you change it?", ok: ["phone"], hint: "Look for “change.”", say: "You call, at least two hours before." }
      ],
      then: {
        ask: "It’s the day before. What do you do about the door?",
        choices: [
          { label: "Call and fix it", say: "“Side door, ramp. Got it,” they say. You ask them to read it back to you." },
          { label: "Ask someone to call with me", say: "You talk. They’re there if you get stuck." },
          { label: "Leave it, and tell the driver tomorrow", say: "It may work. The front door has steps, so have the phone number ready." }
        ]
      }
    },
    {
      id: "event",
      kind: "make",
      title: "My plan for a loud event",
      pic: "🎪",
      setting: "park",
      cast: ["Lena"],
      about: "A concert, a fair, a game or a party. Plan it so that it works for you.",
      card: "My event plan",
      keep: true,
      parts: [
        {
          id: "spot",
          name: "Where I want to be",
          ask: "Pick any.",
          options: [
            ["back", "At the back", "🌳"],
            ["front", "Close to the front", "🎤"],
            ["edge", "Near the way out", "🚪"],
            ["seat", "A place with a chair", "🪑"],
            ["wheel", "Room for my wheelchair", "♿"]
          ]
        },
        {
          id: "help",
          name: "What helps",
          ask: "Pick any.",
          options: [
            ["ears", "Earplugs or headphones", "🎧"],
            ["quiet", "Find the quiet place first", "🤫"],
            ["water", "Water and a snack", "💧"],
            ["break", "A break every half hour", "⏸️"],
            ["buddy", "Someone I know next to me", "🧑‍🤝‍🧑"]
          ]
        },
        {
          id: "long",
          name: "How long",
          ask: "Pick one.",
          max: 1,
          options: [
            ["short", "Half an hour", "⏱️"],
            ["hour", "About an hour", "🕐"],
            ["end", "Until the end", "🌙"],
            ["see", "I’ll see how I feel", "🙂"]
          ]
        },
        {
          id: "sign",
          name: "How I say I want to go",
          ask: "Pick any.",
          options: [
            ["thumb", "Point to the way out", "👉"],
            ["text", "Send a text", "📱"],
            ["word", "Say “I’m done”", "💬"],
            ["card", "Show a card", "🃏"]
          ]
        }
      ],
      changes: [
        {
          when: "back",
          text: "The back is full. The only free place is next to a speaker.",
          choices: [
            { label: "Ask a worker for another place", say: "“Come with me,” they say. There’s room by the trees." },
            { label: "Wait in the quiet place until it’s less full", say: "After two songs, some people leave." },
            { label: "Go home, and try a smaller event", say: "You know what works for you." }
          ]
        },
        {
          text: "You’re having a good time. Your friend wants to stay longer than you do.",
          choices: [
            { label: "“You stay. I’ll go home”", say: "You both do what you want. You text when you’re home." },
            { label: "“Two more songs, then we go”", say: "“Deal,” says your friend." },
            { label: "Take a break and see", say: "Ten minutes later, you know." }
          ]
        }
      ],
      done: "You can leave at any time, even after five minutes."
    },
    {
      id: "library",
      kind: "read",
      title: "My library account",
      pic: "📚",
      setting: "library",
      cast: ["Morgan"],
      about: "Morgan shows you your page on the library’s computer. Today is March 10.",
      paper: {
        look: "sheet",
        title: "My account",
        lines: [
          ["whale", "Whale Songs", "Due March 6"],
          ["cook", "Easy Soups", "Due March 21"],
          ["hold", "The Night Bus, large print", "Ready to pick up until March 14"],
          ["wait", "Space Dogs, audio", "You’re number 3"],
          ["fee", "You owe", "$0.00"],
          ["renew", "Keep a book longer", "Press here or call 555-0129"]
        ]
      },
      tasks: [
        {
          ask: "Which book is late?",
          ok: ["whale"],
          hint: "Today is March 10. Look for a date before that.",
          say: "“Whale Songs” was due on March 6."
        },
        {
          ask: "Which one can you pick up today?",
          ok: ["hold"],
          hint: "Look for “Ready.”",
          say: "“The Night Bus” is ready. You have until March 14."
        },
        { ask: "Do you owe any money?", ok: ["fee"], hint: "Look for a dollar sign.", say: "No. It says $0.00." },
        { ask: "Where can you ask to keep a book longer?", ok: ["renew"], hint: "Look for “longer.”", say: "You can press there, or call." }
      ],
      then: {
        ask: "You haven’t finished “Whale Songs.” What do you want to do?",
        choices: [
          { label: "Ask to keep it longer", say: "“Two more weeks,” says Morgan." },
          { label: "Bring it back and get in line for it again", say: "“You’ll have it by April,” says Morgan." },
          { label: "Ask if it comes as audio", say: "“It does,” says Morgan. “You can start on the bus home.”" }
        ]
      }
    },
    {
      id: "helping",
      kind: "make",
      title: "When I can help out",
      pic: "🤲",
      setting: "centerhall",
      cast: ["Sam"],
      about: "Sam runs the food pantry. Tell him what works for you, before you say yes.",
      card: "How I can help",
      keep: true,
      parts: [
        {
          id: "days",
          name: "Days",
          ask: "Pick up to two.",
          max: 2,
          options: [
            ["mon", "Monday", "1️⃣"],
            ["tue", "Tuesday", "2️⃣"],
            ["wed", "Wednesday", "3️⃣"],
            ["thu", "Thursday", "4️⃣"],
            ["fri", "Friday", "5️⃣"],
            ["sat", "Saturday", "6️⃣"]
          ]
        },
        {
          id: "long",
          name: "How long",
          ask: "Pick one.",
          max: 1,
          options: [
            ["one", "One hour", "🕐"],
            ["two", "Two hours", "🕑"],
            ["three", "Three hours", "🕒"]
          ]
        },
        {
          id: "jobs",
          name: "What I like to do",
          ask: "Pick any.",
          options: [
            ["pack", "Pack bags", "🛍️"],
            ["hello", "Say hello at the door", "👋"],
            ["shelf", "Fill shelves", "🥫"],
            ["fold", "Fold bags in a chair", "🪑"],
            ["clean", "Clean up", "🧹"]
          ]
        },
        {
          id: "not",
          name: "Please don’t ask me to",
          ask: "Pick any, or skip it.",
          options: [
            ["heavy", "Lift heavy things", "📦"],
            ["late", "Stay after dark", "🌙"],
            ["alone", "Work alone", "🧍"],
            ["phone", "Answer the phone", "☎️"]
          ]
        }
      ],
      changes: [
        {
          text: "“Can you do one more day this week?” asks Sam. “We’re short.”",
          choices: [
            { label: "“Just this once”", say: "“Thank you,” says Sam. “Just this once.”" },
            { label: "“No, I can’t”", say: "“That’s okay,” says Sam. “I’m glad you come when you do.”" },
            { label: "“Let me check and call you”", say: "“Take your time,” says Sam." }
          ]
        }
      ],
      done: "You can change your days, take a week off, or stop."
    },
    {
      id: "fun",
      kind: "compare",
      title: "Three things to try",
      pic: "🥁",
      setting: "centerhall",
      cast: ["Casey"],
      about: "The center has three new groups. What matters to you?",
      matters: [
        ["cost", "It costs little", "💵"],
        ["quiet", "It’s quiet", "🤫"],
        ["people", "I meet people", "👥"],
        ["sit", "I can do it sitting", "🪑"],
        ["gear", "I don’t need to buy anything", "🎒"],
        ["watch", "I can watch first", "👀"],
        ["leave", "I can leave in the middle", "🚪"]
      ],
      options: [
        {
          id: "swim",
          name: "Open swim",
          setting: "gym",
          about: "Mondays at five. $4.",
          facts: {
            cost: ["some", "$4 each time."],
            quiet: ["no", "Voices echo in there."],
            people: ["some", "People swim on their own, mostly."],
            sit: ["some", "The pool has a lift and a shallow end."],
            gear: ["no", "You need a swimsuit and a towel."],
            watch: ["yes", "There are seats by the window."],
            leave: ["yes", "You can get out at any time."]
          }
        },
        {
          id: "drum",
          name: "Drum circle",
          setting: "centerhall",
          about: "Wednesdays at two. Free.",
          facts: {
            cost: ["yes", "It’s free."],
            quiet: ["no", "It’s very loud. They have earplugs."],
            people: ["yes", "Everyone plays together."],
            sit: ["yes", "Everybody sits."],
            gear: ["yes", "They have the drums."],
            watch: ["yes", "Sit in the back as long as you like."],
            leave: ["yes", "People come and go."]
          }
        },
        {
          id: "clay",
          name: "Clay class",
          setting: "library",
          about: "Six Fridays at ten. $18 for all of them.",
          facts: {
            cost: ["some", "$18, or $3 a class."],
            quiet: ["yes", "It’s calm, with soft music."],
            people: ["some", "Eight people, two at a table."],
            sit: ["yes", "You sit at a table."],
            gear: ["yes", "Clay and tools are there."],
            watch: ["no", "You sign up for all six."],
            leave: ["some", "You can, but your bowl may dry out."]
          }
        }
      ],
      questions: ["Can someone come with me?", "Is there a cheaper price?", "What do I bring?", "What if I don’t like it?"],
      twists: {
        swim: {
          text: "At the pool, a sign says “Lift being fixed until Friday.”",
          facts: { sit: ["no", "The lift isn’t working this week."] }
        },
        drum: {
          text: "The drum circle moves to a small room. It’s louder in there.",
          facts: { quiet: ["no", "It’s even louder in the small room."] }
        },
        clay: {
          text: "“One person dropped out,” says Casey. “You can try one class for $3 first.”",
          facts: { watch: ["yes", "You can try one class first."] }
        }
      },
      neither: "None of these is fine. Casey has a new list every month."
    },
    {
      id: "speak",
      kind: "make",
      title: "What I want to say",
      pic: "🎤",
      setting: "townhall",
      cast: ["Dana"],
      about: "The town asks people what they think. Make a short speech. You can say it, play it, or hand it in.",
      card: "What I want to say",
      keep: true,
      parts: [
        {
          id: "about",
          name: "It’s about",
          ask: "Pick one.",
          max: 1,
          options: [
            ["bench", "Benches at bus stops", "🪑"],
            ["light", "A crossing light that’s too short", "🚦"],
            ["ramp", "A door with no ramp", "♿"],
            ["park", "The park", "🌳"],
            ["bus", "Buses on Sunday", "🚌"]
          ]
        },
        {
          id: "why",
          name: "Why it matters to me",
          ask: "Pick up to two.",
          max: 2,
          options: [
            ["wait", "I can’t stand for long", "🧍"],
            ["safe", "I don’t feel safe there", "⚠️"],
            ["work", "I need it to get to work", "💼"],
            ["friends", "I want to see my friends", "👥"],
            ["in", "I can’t get in", "🚪"]
          ]
        },
        {
          id: "want",
          name: "What I’d like",
          ask: "Pick one.",
          max: 1,
          options: [
            ["look", "Please come and look", "👀"],
            ["fix", "Please fix it", "🔧"],
            ["try", "Please try it for a month", "🗓️"],
            ["tell", "Please tell me when you decide", "✉️"]
          ]
        },
        {
          id: "way",
          name: "How I’ll say it",
          ask: "Pick any.",
          options: [
            ["voice", "Out loud", "🗣️"],
            ["board", "With my talk board", "💬"],
            ["paper", "In writing", "📝"],
            ["someone", "Someone reads my words", "🧑‍🤝‍🧑"]
          ]
        }
      ],
      changes: [
        {
          text: "“We have a lot of people tonight,” says Dana. “You have one minute, not two.”",
          choices: [
            { label: "Say only the main thing", say: "One sentence can be enough." },
            { label: "Hand in the rest in writing", say: "Dana puts it with the papers they’ll read." },
            { label: "Ask for two minutes, because I need more time", say: "“Of course,” says Dana. “Take two.”" },
            { label: "Not today", say: "“You can speak next month,” says Dana. “Or not.”" }
          ]
        }
      ],
      done: "You don’t have to agree with anyone. You can also just listen."
    },
    {
      id: "voteplan",
      kind: "make",
      title: "My voting plan",
      pic: "🗳️",
      setting: "townhall",
      cast: ["Jordan"],
      about: "How would you like to vote? This is only about how. Who you vote for is private.",
      note: "Rules are different in each state. Your election office can tell you what is true where you live.",
      card: "My voting plan",
      keep: true,
      parts: [
        {
          id: "how",
          name: "How",
          ask: "Pick one. Not every state has all of these.",
          max: 1,
          options: [
            ["day", "In person on voting day", "🏛️"],
            ["early", "In person, early", "🗓️"],
            ["mail", "By mail", "✉️"],
            ["unsure", "I’m not sure yet", "🤔"]
          ]
        },
        {
          id: "help",
          name: "What helps me",
          ask: "Pick any.",
          options: [
            ["machine", "A machine that reads it to me", "🎧"],
            ["person", "A person I choose helps me", "🧑‍🤝‍🧑"],
            ["worker", "A poll worker helps me", "🙋"],
            ["big", "Bigger letters", "🔍"],
            ["sit", "A chair", "🪑"],
            ["alone", "I do it by myself", "🙂"]
          ]
        },
        {
          id: "ready",
          name: "Before I go",
          ask: "Pick any.",
          options: [
            ["check", "Check that I’m signed up", "✅"],
            ["sample", "Ask to see a sample ballot", "📄"],
            ["ride", "Plan my ride", "🚌"],
            ["ask", "Ask what to bring", "❓"]
          ]
        }
      ],
      changes: [
        {
          when: "machine",
          text: "The machine isn’t turned on. “Can you use paper?” asks Jordan.",
          choices: [
            { label: "“Please turn it on. I’ll wait”", say: "It takes a few minutes. Then it reads to you." },
            { label: "Call the election office", say: "“It should be ready,” they say. They call Jordan." },
            { label: "Use paper, with help from a person I choose", say: "You go to the booth together.", on: ["help", "person"] }
          ]
        },
        {
          when: "person",
          text: "Your helper says, “I’d pick the first one.”",
          choices: [
            { label: "“Just read it. I choose”", say: "“You’re right,” they say." },
            {
              label: "Ask a poll worker to help me instead",
              say: "They read it to you and don’t say what they think.",
              on: ["help", "worker"]
            },
            { label: "Use the machine that reads aloud", say: "Now it’s just you and the headphones.", on: ["help", "machine"] }
          ]
        },
        {
          text: "You make a mistake on the paper ballot.",
          choices: [
            { label: "Ask for a new one", say: "“Here you go,” says Jordan. It happens a lot." },
            { label: "Ask what to do", say: "Jordan explains it. You decide." }
          ]
        }
      ],
      done: "You can vote in private. If you want help, you can pick the person, but not your boss or someone from your union.",
      sources: [
        ["ADA.gov: rights of voters with disabilities", "https://www.ada.gov/resources/protecting-voter-rights/"],
        ["USA.gov: voter accessibility laws", "https://www.usa.gov/voter-accessibility-laws"],
        ["Vote.gov", "https://vote.gov/"]
      ]
    },
    {
      id: "report",
      kind: "make",
      title: "Report a problem in town",
      pic: "🚧",
      setting: "street",
      cast: ["Player"],
      about: "Something in town doesn’t work. Say what, where and what you’d like.",
      card: "My report",
      parts: [
        {
          id: "what",
          name: "What’s wrong",
          ask: "Pick one.",
          max: 1,
          options: [
            ["light", "The crossing light is too short", "🚦"],
            ["walk", "The sidewalk is broken", "🧱"],
            ["ramp", "The ramp is blocked", "♿"],
            ["lamp", "A street light is out", "💡"],
            ["trash", "Trash on the path", "🗑️"]
          ]
        },
        {
          id: "where",
          name: "Where",
          ask: "Pick one.",
          max: 1,
          options: [
            ["oak", "Oak and Main", "📍"],
            ["park", "The park gate", "🌳"],
            ["bus", "Bus stop 214", "🚌"],
            ["lib", "In front of the library", "📚"]
          ]
        },
        {
          id: "then",
          name: "What happens because of it",
          ask: "Pick any.",
          options: [
            ["middle", "I get stuck in the middle", "😟"],
            ["round", "I have to go the long way", "↪️"],
            ["fall", "Someone could fall", "⚠️"],
            ["late", "I miss my bus", "⏰"]
          ]
        },
        {
          id: "answer",
          name: "How they can answer me",
          ask: "Pick one.",
          max: 1,
          options: [
            ["mail", "Email", "📧"],
            ["text", "Text", "📱"],
            ["call", "Call me", "☎️"],
            ["none", "No answer needed", "🙂"]
          ]
        }
      ],
      changes: [
        {
          text: "Four weeks later, nobody has answered.",
          choices: [
            { label: "Ask once more, and be polite", say: "“It’s on our list for May,” they write." },
            { label: "Ask for something smaller first, like a sign", say: "“We can do that this week,” they write." },
            { label: "Ask neighbors if they want to sign, too", say: "Three people say yes. One says no, and that’s fine." },
            { label: "Leave it for now", say: "You did your part. You can come back to it." }
          ]
        }
      ],
      done: "Say what happened and where. You don’t need to be angry, and you don’t need to say sorry."
    },
    {
      id: "clinicday",
      kind: "day",
      title: "Get to my appointment",
      pic: "🩺",
      setting: "clinic",
      cast: ["Dana"],
      about: "The clinic is at 2:00. The bus takes half an hour. Something is in the way.",
      items: [
        {
          id: "lunch",
          text: "Lunch",
          pic: "🥪",
          at: 780,
          len: 45,
          moves: [720],
          short: 15,
          notes: { move: "You eat at noon.", short: "A sandwich on the way out." }
        },
        {
          id: "there",
          text: "Bus to the clinic",
          pic: "🚌",
          at: 800,
          len: 30,
          moves: [780],
          notes: { move: "The earlier bus gives you time to sit down first." }
        },
        {
          id: "visit",
          text: "Clinic",
          pic: "🩺",
          at: 840,
          len: 45,
          fixed: "You waited three weeks for this time. You could call and ask for another."
        },
        {
          id: "call",
          text: "Call with my cousin",
          pic: "📞",
          at: 855,
          len: 30,
          moves: [1020],
          skip: true,
          notes: { move: "“Five is good,” your cousin writes.", skip: "“Tomorrow, then,” your cousin writes." }
        },
        {
          id: "home",
          text: "Bus home",
          pic: "🚌",
          at: 870,
          len: 30,
          moves: [900, 930],
          notes: { move: "If the visit runs long, there’s another bus after that." }
        }
      ],
      done: "You can get there, be there and get home.",
      leave: "Two things are still at the same time. You can call the clinic and ask for a time that works better."
    },
    {
      id: "weather",
      kind: "rounds",
      title: "Will it rain on us?",
      pic: "⛈️",
      setting: "park",
      cast: ["Rosa", "Drew"],
      about: "You planned a picnic with Rosa and Drew. The weather keeps changing.",
      rounds: [
        {
          text: "Eight in the morning. Your phone says “Rain likely after 11.”",
          pic: "🌥️",
          choices: [
            { label: "Move the picnic to ten", say: "“Breakfast picnic!” says Drew.", id: "early", gets: "The picnic is at ten" },
            {
              label: "Keep it at noon, but near the center",
              say: "“Then we have a roof close by,” says Rosa.",
              id: "near",
              gets: "A roof close by"
            },
            { label: "Pick another day", say: "“Sunday looks good,” says Rosa.", id: "sunday", gets: "Sunday instead" }
          ]
        },
        {
          after: "early",
          text: "Half past ten. You hear thunder, far away.",
          pic: "🌩️",
          choices: [
            { label: "Pack up and go inside", say: "You’re in before the first drop.", gets: "Everybody is dry" },
            {
              label: "Ask Rosa to check the alert",
              say: "“Storm warning until two,” she reads. You all go in.",
              gets: "You know when it ends"
            }
          ]
        },
        {
          after: "near",
          text: "Noon. Your phone buzzes: “Thunderstorm warning. Go inside.”",
          pic: "⛈️",
          setting: "centerhall",
          choices: [
            { label: "Go inside right now", say: "You eat on a blanket in the hall.", gets: "A picnic on the floor" },
            { label: "Tell the people next to us, too", say: "A family with a stroller comes in with you.", gets: "New friends inside" }
          ]
        },
        {
          after: "sunday",
          text: "Sunday. It’s sunny, and very hot.",
          pic: "☀️",
          choices: [
            { label: "Sit in the shade and bring water", say: "There’s a big tree by the pond.", gets: "Water for everyone" },
            { label: "Meet in the evening", say: "At six, it’s just right.", gets: "A picnic at six" },
            { label: "Eat at my place", say: "“You have the best couch,” says Drew.", gets: "Lunch at home" }
          ]
        },
        {
          text: "Later, Drew asks, “Shall we walk home now?” The sky looks clear.",
          pic: "🌤️",
          choices: [
            {
              label: "Check my phone first",
              say: "“Warning over,” it says. The last thunder was half an hour ago. You walk home.",
              gets: "A safe way home"
            },
            { label: "Ask for a ride", say: "Rosa has room for two.", gets: "A ride with Rosa" },
            { label: "Stay a bit longer", say: "You play cards until it’s time to go.", gets: "Three games of cards" }
          ]
        }
      ],
      under:
        "The plan changed, and the day was still good. When you hear thunder, go inside. Stay in for half an hour after the last thunder.",
      none: "Nothing on the list. That’s fine.",
      sources: [["National Weather Service: lightning safety", "https://www.weather.gov/safety/lightning-safety"]]
    }
  ]
});
if (typeof module === "object" && module.exports) module.exports = kitsTown;
