/** kits-people.js — Hands-on activities for getting along with people and naming feelings (roadmap items 351–364). Nothing here grades a feeling or a friendship. */
const kitsPeople = Object.freeze({
  id: "people",
  title: "People and feelings",
  about: "Invite someone, say how you like to be greeted, plan a safe date, or find words for a feeling. You can stop at any time.",
  setting: "cafe",
  cast: ["Player", "Jordan"],
  group: "together",
  kits: [
    {
      id: "invite",
      kind: "make",
      title: "Invite someone",
      pic: "💌",
      setting: "cafe",
      cast: ["Jordan"],
      about: "Put an invitation together. They can say yes, no or maybe.",
      card: "My invitation",
      parts: [
        {
          id: "who",
          name: "Who",
          ask: "Pick one.",
          max: 1,
          options: [
            ["friend", "A friend", "🧑‍🤝‍🧑"],
            ["work", "Someone from work", "💼"],
            ["like", "Someone I like", "💛"],
            ["family", "Someone in my family", "🏠"]
          ]
        },
        {
          id: "what",
          name: "What",
          ask: "Pick one.",
          max: 1,
          options: [
            ["tea", "Tea or coffee", "☕"],
            ["movie", "A movie", "🎬"],
            ["walk", "A walk", "🌳"],
            ["game", "Games at my place", "🎲"],
            ["online", "A video call", "💻"]
          ]
        },
        {
          id: "when",
          name: "When",
          ask: "Pick one.",
          max: 1,
          options: [
            ["sat", "Saturday afternoon", "🌤️"],
            ["two", "Saturday, 1 to 2 PM. I leave at 2", "🕑"],
            ["three", "Saturday, 1 to 3 PM. I leave at 3", "🕒"],
            ["eve", "One evening this week", "🌙"],
            ["you", "“When is good for you?”", "❓"]
          ]
        },
        {
          id: "easy",
          name: "Make it easy to say no",
          ask: "Pick any, or skip it.",
          options: [
            ["fine", "“It’s fine if you can’t”", "🙂"],
            ["time", "“You can tell me later”", "⏳"],
            ["other", "“We could do something else, too”", "🔄"]
          ]
        }
      ],
      asks: [
        {
          when: "two",
          label: "Stay until three?",
          text: "Your friend points to 2 PM on your invitation. “Can you stay until three?”",
          choices: [
            { label: "Point to two", say: "“See you at one, then,” they say. You still leave at two." },
            { label: "Three works for me", say: "You both agree to three. The invitation changes.", off: "two", on: ["when", "three"] },
            { label: "Let me check first", say: "Two stays on the card while you decide. You can get back to them." }
          ]
        },
        {
          label: "Two places at once",
          text: "Another Saturday. Tea with Nia is 2 to 4 PM. Cards with Sam are 3 to 5 PM. It takes 30 minutes to get there. What fits?",
          choices: [
            {
              label: "Tea until 3, then cards at 3:30",
              say: "You show them your plan. Nia knows you leave at 3 PM. Sam saves you a place for 3:30 PM. You have 30 minutes for the trip."
            },
            { label: "Just tea", say: "You tell Sam you can’t make it. You have tea with Nia until 4 PM." },
            { label: "Pass on both", say: "You turn down both invitations. Saturday is open." }
          ]
        },
        {
          label: "A friend cancels twice",
          text: "Last time Jordan couldn’t come. Today you get another message. “Sorry, I can’t make it.”",
          choices: [
            { label: "Offer Sunday", say: "You send a practice note about Sunday. Jordan can reply when ready. Sunday is still open." },
            { label: "What changed?", say: "“My shifts changed,” Jordan writes. You can ask about a day off if you want." },
            { label: "Your turn to invite me", say: "Jordan can suggest a day next time. You don’t need to write again." }
          ]
        }
      ],
      changes: [
        {
          when: "movie",
          text: "“I don’t really like movies,” they say.",
          choices: [
            { label: "“What do you like?”", say: "“Walking,” they say. “I walk everywhere.”", off: "movie", on: ["what", "walk"] },
            { label: "“Okay. Another time”", say: "“Sure,” they say." },
            { label: "Ask someone else to the movie", say: "You find someone who loves them." }
          ]
        },
        {
          text: "“No, thanks,” they say. They don’t say why.",
          choices: [
            { label: "“Okay. Thanks for telling me”", say: "They smile. A no to a plan isn’t a no to you." },
            { label: "Talk about something else", say: "You talk about the weather. It’s fine." },
            { label: "Feel sad, and do something nice for me", say: "It’s okay to be sad about it. You get yourself a hot chocolate." }
          ]
        }
      ],
      done: "One time is enough to ask. If they say no twice, let them ask next."
    },
    {
      id: "checkin",
      kind: "rounds",
      title: "Is this still okay?",
      pic: "💃",
      setting: "centerhall",
      cast: ["Lena"],
      about: "You’re dancing with Lena. People can change their mind at any time. Look, listen and ask.",
      rounds: [
        {
          text: "“Do you want to dance?” you ask. “Yes!” says Lena.",
          pic: "🙂",
          choices: [
            { label: "“Can I hold your hand?”", say: "“Yes,” she says, and holds it out.", gets: "You asked first" },
            { label: "Dance without holding hands", say: "You both wave your arms around.", gets: "You kept some space" }
          ]
        },
        {
          text: "The next song is slow. Lena says nothing. She steps back a little.",
          pic: "😐",
          choices: [
            { label: "“Is this okay?”", say: "“I’d like more space,” she says.", gets: "You asked again" },
            { label: "Step back, too", say: "She smiles. “Thanks,” she says.", gets: "You gave her space" },
            { label: "Stop and get a drink", say: "“Good idea,” says Lena.", gets: "You took a break" }
          ]
        },
        {
          text: "Now you’re tired. Lena says, “One more!”",
          pic: "😮‍💨",
          choices: [
            { label: "“No, I’m done for today”", say: "“Okay,” says Lena. “That was fun.”", gets: "You said no" },
            { label: "“One more, then I stop”", say: "“Deal,” says Lena.", gets: "You said how much" },
            { label: "“You dance. I’ll watch”", say: "She spins around. You clap.", gets: "You found another way" }
          ]
        },
        {
          text: "“Can I hug you goodbye?” asks Lena.",
          pic: "👋",
          choices: [
            { label: "“Yes”", say: "It’s a short hug.", gets: "You said yes because you wanted to" },
            { label: "“No, thanks. A wave?”", say: "She waves with both hands.", gets: "You picked a wave" },
            { label: "“Not today”", say: "“See you next week!” says Lena.", gets: "You said not today" }
          ]
        }
      ],
      under: "A yes is only for right now. Anyone can stop, and nobody has to say why.",
      none: "You can ask at any time."
    },
    {
      id: "touch",
      kind: "make",
      title: "How I like to keep in touch",
      pic: "📱",
      setting: "home",
      cast: ["Player"],
      about: "Some people like ten messages a day. Some like one a week. What about you?",
      card: "How I keep in touch",
      keep: true,
      parts: [
        {
          id: "way",
          name: "I like",
          ask: "Pick any.",
          options: [
            ["text", "Texts", "💬"],
            ["pics", "Pictures", "📷"],
            ["call", "Calls", "📞"],
            ["video", "Video calls", "💻"],
            ["meet", "Meeting up", "🧑‍🤝‍🧑"],
            ["cards", "Cards in the mail", "✉️"]
          ]
        },
        {
          id: "often",
          name: "How often",
          ask: "Pick one.",
          max: 1,
          options: [
            ["day", "Every day", "☀️"],
            ["few", "A few times a week", "📅"],
            ["week", "About once a week", "🗓️"],
            ["when", "When there’s something to say", "🤷"]
          ]
        },
        {
          id: "slow",
          name: "If I don’t answer",
          ask: "Pick any.",
          options: [
            ["busy", "I may be busy or resting", "😴"],
            ["wait", "Please wait for me", "⏳"],
            ["one", "One message is enough", "1️⃣"],
            ["check", "After a few days, call me", "☎️"]
          ]
        },
        {
          id: "never",
          name: "Please don’t",
          ask: "Pick any, or skip it.",
          options: [
            ["late", "Call late at night", "🌙"],
            ["many", "Send lots in a row", "🔁"],
            ["share", "Show my messages to others", "🙈"]
          ]
        }
      ],
      asks: [
        {
          label: "I haven’t replied yet",
          text: "A message from Nia. “Want to meet after work?” You’re still thinking.",
          choices: [
            {
              label: "Leave it for later",
              say: "After work, the message is still there. You haven’t answered. Nia has no yes or no from you."
            },
            { label: "Show “I need time”", say: "“Sure,” Nia writes. She waits for your answer. Nothing is booked." },
            { label: "No, thanks", say: "“Okay,” Nia writes. She knows you said no for today." }
          ]
        }
      ],
      changes: [
        {
          text: "Your friend likes to text all day. You don’t.",
          choices: [
            { label: "“I read them all in the evening”", say: "“Okay,” they say. “I won’t worry, then.”" },
            { label: "“Can we talk on Sundays instead?”", say: "“Sundays it is,” they say." },
            { label: "“I like you. I just like fewer texts”", say: "“Oh, good,” they say. “I thought you were angry.”" }
          ]
        }
      ],
      done: "You and a friend can like different amounts. You can meet in the middle."
    },
    {
      id: "meant",
      kind: "sort",
      title: "What could it mean?",
      pic: "🤔",
      setting: "home",
      cast: ["Player"],
      about: "You can’t hear a voice in a text. Where would you put each one? Many fit in more than one place.",
      bins: [
        ["fine", "It’s probably fine", "🙂"],
        ["ask", "I’d ask what they mean", "❓"],
        ["wait", "I’d wait a bit", "⏳"],
        ["tell", "I’d show someone I trust", "🧑‍🤝‍🧑"]
      ],
      items: [
        ["ok", "“k.”", "👌", ["fine", "ask", "wait"], "Some people just write short. It may not mean anything."],
        ["later", "“Can’t talk now”", "🕒", ["fine", "wait"], "They’re busy. They may write later."],
        ["wow", "“Wow, great job…”", "🙄", ["ask", "fine"], "It could be kind or a joke. You can ask."],
        ["place", "“See you at the usual place”", "📍", ["ask"], "There may be two usual places. Ask which one."],
        ["mean", "“Nobody likes you”", "😢", ["tell"], "That one isn’t a mix-up. It’s mean. Show someone you trust."],
        ["quiet", "No answer for a day", "📵", ["wait", "ask"], "There are many reasons, and most aren’t about you."]
      ],
      done: "You can’t always know. Asking is better than guessing.",
      then: {
        ask: "You ask, “Did I do something wrong?” They write, “No! I was at work.” What now?",
        choices: [
          { label: "“Okay, good!”", say: "They send a smile." },
          { label: "“Short answers make me worry”", say: "“I’ll add a smile next time,” they write." },
          { label: "Put my phone away and rest", say: "It was a mix-up. It’s over." }
        ]
      }
    },
    {
      id: "hello",
      kind: "make",
      title: "Hello, my way",
      pic: "👋",
      setting: "centerhall",
      cast: ["Rosa"],
      about: "How do you like people to say hello? It can be different for different people.",
      card: "Hello, my way",
      keep: true,
      parts: [
        {
          id: "close",
          name: "People I’m close to",
          ask: "Pick any.",
          options: [
            ["hug", "A hug", "🤗"],
            ["side", "A side hug", "🫂"],
            ["five", "A high five", "🖐️"],
            ["wave", "A wave", "👋"],
            ["words", "Just words", "💬"]
          ]
        },
        {
          id: "new",
          name: "People I don’t know",
          ask: "Pick any.",
          options: [
            ["wave2", "A wave", "👋"],
            ["shake", "A handshake", "🤝"],
            ["bump", "A fist bump", "👊"],
            ["nod", "A nod", "🙂"],
            ["words2", "Just words", "💬"]
          ]
        },
        {
          id: "space",
          name: "Space",
          ask: "Pick any.",
          options: [
            ["arm", "Stay an arm away", "↔️"],
            ["front", "Come from the front, not behind", "👀"],
            ["ask", "Ask before you touch me", "✋"],
            ["chair", "Don’t lean on my wheelchair", "♿"]
          ]
        }
      ],
      changes: [
        {
          when: "hug",
          text: "Today you don’t feel like a hug. Your friend opens her arms.",
          choices: [
            { label: "“No hug today”", say: "“Okay! Wave?” she says. You wave." },
            { label: "Hold up my hand for a high five", say: "She gets it right away." },
            { label: "Hug her anyway", say: "If you don’t want to, you don’t have to. She would understand." }
          ]
        },
        {
          text: "Someone comes too close and doesn’t notice.",
          choices: [
            { label: "Take a step back", say: "They stay where they are. That’s better." },
            { label: "“A bit more space, please”", say: "“Oh, sorry,” they say." },
            { label: "Show my card", say: "They read it and nod." }
          ]
        }
      ],
      done: "You can change your mind from day to day, even with people you love."
    },
    {
      id: "dates",
      kind: "compare",
      title: "Two plans for a first date",
      pic: "🌼",
      setting: "home",
      cast: ["Player"],
      about: "Riley has two ideas. What matters to you?",
      matters: [
        ["public", "Other people are around", "👥"],
        ["home", "I can get home on my own", "🚌"],
        ["end", "It’s easy to leave", "🚪"],
        ["quiet", "It’s quiet", "🤫"],
        ["cost", "It costs little", "💵"],
        ["talk", "We can talk", "💬"]
      ],
      options: [
        {
          id: "cafe",
          name: "The café",
          setting: "cafe",
          cast: ["Riley"],
          about: "Saturday at two. Tea and cake downtown.",
          facts: {
            public: ["yes", "There are always people there."],
            home: ["yes", "Your bus stops outside."],
            end: ["yes", "You can go when your cup is empty."],
            quiet: ["some", "It’s busy until three."],
            cost: ["some", "About $8 each."],
            talk: ["yes", "You sit across from each other."]
          }
        },
        {
          id: "drive",
          name: "A drive to the lake",
          setting: "street",
          cast: ["Riley"],
          about: "Friday evening. Riley drives.",
          facts: {
            public: ["no", "It’s just you two."],
            home: ["no", "You need Riley to take you home."],
            end: ["no", "The lake is far from the bus."],
            quiet: ["yes", "It’s very quiet there."],
            cost: ["yes", "It’s free."],
            talk: ["yes", "It’s a long drive."]
          }
        }
      ],
      questions: [
        "Can we meet there?",
        "What time will we be done?",
        "Can I bring a friend?",
        "Can we do the other one when we know each other better?"
      ],
      twists: {
        cafe: {
          text: "At three, Riley says, “My place is close. Want to come over?” You can say yes, no or not yet.",
          facts: { end: ["yes", "You can say “Not today” and take your bus."] }
        },
        drive: {
          text: "You tell a friend. “How do you get home if you want to leave?” they ask.",
          facts: { home: ["no", "You’d have to wait for Riley, or call someone."] }
        }
      },
      neither: "You can say no to both, or to the date. You don’t need a reason."
    },
    {
      id: "okay",
      kind: "sort",
      title: "Okay, talk about it, or get help",
      pic: "🚦",
      setting: "home",
      cast: ["Player"],
      about: "Think of someone you’re with. Where does each thing go for you?",
      bins: [
        ["good", "That feels okay", "🟢"],
        ["talk", "I’d talk about it", "🟡"],
        ["help", "I’d get help", "🔴"]
      ],
      items: [
        ["no", "He says “Okay” when I say no", "🙂", ["good"], "That’s what it should be like."],
        ["late", "He’s late a lot", "⏰", ["talk"], "It’s annoying. You can tell him."],
        [
          "phone",
          "He reads my messages without asking",
          "📱",
          ["talk", "help"],
          "Your messages are private. You can say no, and get help if it goes on."
        ],
        ["friends", "He says I can’t see my friends", "🚫", ["help"], "Nobody gets to keep you from your friends. Tell someone you trust."],
        ["money", "He takes my money", "💵", ["help"], "Your money is yours. Tell someone you trust."],
        ["hurt", "He hurts me", "⚠️", ["help"], "It’s never your fault. Tell someone you trust. In danger, call 911."],
        ["diff", "We like different music", "🎵", ["good", "talk"], "You don’t have to like the same things."]
      ],
      done: "All placed. Red ones aren’t yours to fix alone.",
      then: {
        ask: "Something in your own life feels red. What could you do?",
        choices: [
          { label: "Tell someone I trust", say: "Pick a person who listens. If they don’t, tell another one." },
          { label: "Call or text a hotline", say: "In the U.S., it’s 1-800-799-7233, or text START to 88788. It’s free, day or night." },
          { label: "Nothing is red for me", say: "Good. Now you know what to look for, for you or a friend." },
          { label: "I don’t want to say", say: "You don’t have to. You can come back here any time." }
        ]
      },
      sources: [["National Domestic Violence Hotline", "https://www.thehotline.org/"]]
    },
    {
      id: "party",
      kind: "make",
      title: "Celebrate my way",
      pic: "🎂",
      setting: "home",
      cast: ["Casey"],
      about: "A birthday, a holiday, or a good day. Big, small or not at all.",
      card: "How I’d like to celebrate",
      keep: true,
      parts: [
        {
          id: "who",
          name: "Who’s there",
          ask: "Pick any.",
          options: [
            ["me", "Just me", "🙂"],
            ["two", "One or two people", "🧑‍🤝‍🧑"],
            ["some", "A small group", "👥"],
            ["all", "Everyone", "🎉"]
          ]
        },
        {
          id: "do",
          name: "What we do",
          ask: "Pick any.",
          options: [
            ["eat", "Eat something good", "🍕"],
            ["out", "Go somewhere", "🚌"],
            ["game", "Play a game", "🎲"],
            ["music", "Music", "🎵"],
            ["quiet", "Something quiet", "🧩"],
            ["none", "Nothing special", "🛋️"]
          ]
        },
        {
          id: "no",
          name: "Please no",
          ask: "Pick any, or skip it.",
          options: [
            ["sing", "Singing at me", "🎤"],
            ["surprise", "Surprises", "😳"],
            ["photo", "Photos", "📷"],
            ["speech", "Speeches", "🗣️"],
            ["balloon", "Balloons", "🎈"]
          ]
        },
        {
          id: "gift",
          name: "Presents",
          ask: "Pick any.",
          options: [
            ["yes", "I like presents", "🎁"],
            ["list", "Ask me what I’d like", "📝"],
            ["alone", "I open them by myself", "🚪"],
            ["nothing", "No presents, please", "🙅"]
          ]
        }
      ],
      changes: [
        {
          when: "two",
          text: "“My cousins want to come, too,” says Casey. “All six.”",
          choices: [
            { label: "“Another day, please”", say: "“I’ll tell them Sunday,” says Casey." },
            { label: "“For cake only, then they go”", say: "“Half an hour,” says Casey. “I’ll watch the clock.”" },
            { label: "“Okay, all of them”", say: "It’s loud and funny.", off: "two", on: ["who", "some"] }
          ]
        },
        {
          text: "On the day, you wake up and don’t feel like it.",
          choices: [
            { label: "Move it to next week", say: "“No problem,” says Casey. “Cake keeps.”" },
            { label: "Make it smaller", say: "One person, one cake." },
            { label: "Do it anyway, and rest after", say: "You have a nice hour. Then you close your door." }
          ]
        }
      ],
      done: "Give this to the person who plans it."
    },
    {
      id: "facts",
      kind: "make",
      title: "Write down what happened",
      pic: "📝",
      setting: "home",
      cast: ["Player"],
      about: "If someone is mean to you, a few facts can help the person you tell. This one is practice, with made-up answers.",
      note: "If someone is hurting you now, don’t stop to write. Get to a safe place and tell someone. In danger, call 911.",
      card: "What happened",
      parts: [
        {
          id: "what",
          name: "What they did",
          ask: "Pick any.",
          options: [
            ["words", "Said mean things", "🗯️"],
            ["copy", "Copied how I talk or move", "🎭"],
            ["took", "Took my things", "🎒"],
            ["push", "Pushed or hit me", "⚠️"],
            ["online", "Wrote mean messages", "📱"],
            ["out", "Left me out on purpose", "🚫"]
          ]
        },
        {
          id: "where",
          name: "Where",
          ask: "Pick one.",
          max: 1,
          options: [
            ["bus", "On the bus", "🚌"],
            ["work", "At work", "💼"],
            ["cafe", "In a café", "☕"],
            ["home", "At home", "🏠"],
            ["phone", "On my phone", "💬"]
          ]
        },
        {
          id: "often",
          name: "How many times",
          ask: "Pick one.",
          max: 1,
          options: [
            ["once", "One time", "1️⃣"],
            ["twice", "A few times", "🔢"],
            ["lots", "Many times", "🔁"]
          ]
        },
        {
          id: "saw",
          name: "Who saw it",
          ask: "Pick any.",
          options: [
            ["worker", "Someone who works there", "🧑‍💼"],
            ["friend", "A friend", "🧑‍🤝‍🧑"],
            ["nobody", "Nobody", "🙈"],
            ["unsure", "I’m not sure", "🤷"]
          ]
        },
        {
          id: "tell",
          name: "Who I’ll tell",
          ask: "Pick any.",
          options: [
            ["family", "Family", "🏠"],
            ["staff", "Someone who supports me", "👋"],
            ["boss", "My boss", "🧑‍💼"],
            ["pal", "A friend I trust", "💛"]
          ]
        }
      ],
      changes: [
        {
          text: "The first person you tell says, “Just ignore it.”",
          choices: [
            { label: "Tell someone else", say: "“Thank you for telling me,” they say. “Let’s do something about it.”" },
            { label: "Show them what I wrote", say: "They read it. “Oh. I didn’t know it was so often,” they say." },
            { label: "Say “I need help, not advice”", say: "“You’re right,” they say. “What would help?”" }
          ]
        }
      ],
      done: "It wasn’t your fault. You never have to talk to the person who was mean."
    },
    {
      id: "company",
      kind: "rounds",
      title: "Ask before I help",
      pic: "🫶",
      setting: "park",
      cast: ["Nia"],
      about: "Nia is having a bad week. What would she like? You don’t have to guess.",
      rounds: [
        {
          text: "Nia is on the bench. Her eyes are red.",
          pic: "😢",
          choices: [
            { label: "“Do you want company?”", say: "“Yes, please,” she says.", gets: "You asked about company" },
            { label: "Wave, and wait", say: "She waves back and pats the bench.", gets: "You let her decide" },
            { label: "“Who did this to you?”", say: "“Nobody,” she says. “I’m just tired.”", gets: "You were worried" }
          ]
        },
        {
          text: "“My rent went up,” says Nia. “I don’t know what to do.”",
          pic: "🏠",
          choices: [
            { label: "“Do you want ideas, or shall I listen?”", say: "“Listen,” she says. And you do.", gets: "You listened" },
            {
              label: "“I can help you call someone”",
              say: "“Tomorrow,” she says. “I’ll do the talking.”",
              id: "call",
              gets: "You offered to help"
            },
            { label: "“I’ll pay it!”", say: "“That’s kind, but no,” says Nia. “I’ll work it out.”", gets: "You heard her no" }
          ]
        },
        {
          after: "call",
          text: "The next day, Nia calls about her rent. She stops in the middle and looks at you.",
          pic: "☎️",
          choices: [
            { label: "Wait", say: "She finds the word and goes on.", gets: "You waited" },
            { label: "Write the word on paper", say: "She reads it and nods.", gets: "You helped with one word" },
            {
              label: "Take the phone and talk",
              say: "She holds on to it. “I’ve got it,” she says. She does.",
              gets: "You gave the phone back"
            }
          ]
        },
        {
          text: "“Thanks,” says Nia. “How are you?”",
          pic: "🙂",
          choices: [
            { label: "Tell her", say: "She listens, too.", gets: "She listened to you" },
            { label: "“I’m a bit tired now”", say: "“Then go and rest,” says Nia.", gets: "You looked after yourself" },
            { label: "“Let’s get ice cream”", say: "“Now that’s an idea,” says Nia.", gets: "Two ice creams" }
          ]
        }
      ],
      under: "You asked, and she decided. Helping doesn’t mean fixing it.",
      none: "Just being there counts."
    },
    {
      id: "remember",
      kind: "make",
      title: "A day to remember someone",
      pic: "🕯️",
      setting: "home",
      cast: ["Player"],
      about: "Someone who died, or moved away, or a pet. You can do a little, a lot, or nothing.",
      card: "My day for them",
      keep: true,
      parts: [
        {
          id: "do",
          name: "Something for them",
          ask: "Pick any, or skip it.",
          options: [
            ["candle", "Turn on a small light", "🕯️"],
            ["photo", "Look at photos", "🖼️"],
            ["food", "Make their food", "🥧"],
            ["song", "Play their song", "🎵"],
            ["visit", "Visit a place", "🌳"],
            ["card", "Write or draw something", "✏️"]
          ]
        },
        {
          id: "with",
          name: "Who with",
          ask: "Pick any.",
          options: [
            ["me", "By myself", "🙂"],
            ["family", "Family", "🏠"],
            ["friend", "A friend", "🧑‍🤝‍🧑"],
            ["pet", "My pet", "🐈"]
          ]
        },
        {
          id: "after",
          name: "And something for me",
          ask: "Pick any.",
          options: [
            ["rest", "A rest", "🛋️"],
            ["walk", "A walk", "🚶"],
            ["talk", "Talk to someone", "💬"],
            ["show", "Watch my show", "📺"],
            ["same", "A normal day", "☀️"]
          ]
        }
      ],
      asks: [
        {
          label: "Remember in different ways",
          text: "You and Sam miss a friend. You could look at pictures. Sam could play a song. You can each choose.",
          choices: [
            { label: "Show Sam a photo", say: "Sam points to the music instead. You look at photos while Sam listens with headphones." },
            { label: "Ask about the song", say: "Sam wants a quiet day and skips the song. You can still look at your photos." },
            { label: "Nothing for me today", say: "You take time for yourself. Sam plays the song in another room." }
          ]
        }
      ],
      changes: [
        {
          text: "It’s the day, and you don’t feel like doing any of it.",
          choices: [
            { label: "Do nothing today", say: "That’s fine. They aren’t gone from your mind." },
            { label: "Do one small thing", say: "You say their name out loud. That’s enough." },
            { label: "Ask someone to sit with me", say: "They come over. You don’t have to talk." }
          ]
        }
      ],
      done: "There’s no right way, and no day when missing someone has to be over."
    },
    {
      id: "feelings",
      kind: "make",
      title: "Words for how I feel",
      pic: "💗",
      setting: "home",
      cast: ["Player"],
      about: "Pick one, two, or “I’m not sure.” You don’t have to put a word on it. Nobody checks this.",
      card: "How I feel right now",
      parts: [
        {
          id: "feel",
          name: "I feel",
          ask: "Pick any. You can feel two things at once.",
          options: [
            ["good", "Good", "🙂"],
            ["sad", "Sad", "😢"],
            ["mad", "Mad", "😠"],
            ["worried", "Worried", "😟"],
            ["tired", "Tired", "😴"],
            ["excited", "Excited", "🤩"],
            ["lonely", "Lonely", "🫥"],
            ["unsure", "I’m not sure", "🤷"],
            ["private", "I’d rather not say", "🤐"]
          ]
        },
        {
          id: "body",
          name: "In my body",
          ask: "Pick any, or skip it.",
          options: [
            ["tight", "Tight", "🪢"],
            ["heavy", "Heavy", "🪨"],
            ["fast", "Fast", "💨"],
            ["warm", "Warm", "☀️"],
            ["calm", "Calm", "🌊"],
            ["none", "Nothing much", "⬜"]
          ]
        },
        {
          id: "want",
          name: "I’d like",
          ask: "Pick any.",
          options: [
            ["alone", "To be alone", "🚪"],
            ["someone", "Someone near me", "🧑‍🤝‍🧑"],
            ["listen", "Someone to listen", "👂"],
            ["move", "To move", "🚶"],
            ["nothing", "Nothing right now", "🛋️"]
          ]
        }
      ],
      changes: [
        {
          when: "private",
          text: "“Are you sad?” someone asks. You said you’d rather not say.",
          choices: [
            { label: "“I don’t want to talk about it”", say: "“Okay,” they say. “I’m here if you do.”" },
            { label: "“Maybe later”", say: "They nod." },
            { label: "Tell them after all", say: "You can change your mind. They listen." }
          ]
        },
        {
          text: "“You look mad,” someone says. That isn’t it.",
          choices: [
            { label: "“No, I’m not”", say: "“Oh. I got that wrong,” they say. You know your feelings best." },
            { label: "Show my card", say: "“Thanks for showing me,” they say." },
            { label: "“I’m still working it out”", say: "“Take your time,” they say." }
          ]
        }
      ],
      done: "It’s your word for it. If you ever feel like hurting yourself, tell someone you trust, or call or text 988."
    }
  ]
});
if (typeof module === "object" && module.exports) module.exports = kitsPeople;
