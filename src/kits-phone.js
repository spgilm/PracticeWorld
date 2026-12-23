/** kits-phone.js — Hands-on activities for phones and online (roadmap items 396–409). Every message, code, number and company is made up. Nothing typed, nothing sent. */
const kitsPhone = Object.freeze({
  id: "phone",
  title: "Phone and online, hands on",
  about: "Sort an inbox, check who it is, stop a payment, and try out phone settings. Nothing here is real, and nothing is sent.",
  setting: "library",
  cast: ["Player", "Rosa"],
  group: "digital",
  kits: [
    {
      id: "inbox",
      kind: "sort",
      title: "Eight new messages",
      pic: "📥",
      setting: "home",
      cast: ["Player"],
      about: "Some are fine. Some are tricks. Some could be either. Where would you put each one?",
      bins: [
        ["fine", "It’s fine. I’d answer it", "👍"],
        ["check", "I’d check another way", "🔎"],
        ["gone", "I’d delete or block it", "🗑️"],
        ["show", "I’d show someone I trust", "🧑‍🤝‍🧑"]
      ],
      items: [
        ["omar", "Omar: “Bowling at 6?”", "🎳", ["fine"], "You know Omar, and he doesn’t want anything strange."],
        ["clinic", "“Reminder: Town Clinic, Tuesday at 2:00”", "🩺", ["fine", "check"], "It fits what’s on your calendar."],
        [
          "bank",
          "“Your bank: tap here or your card stops today!”",
          "🏦",
          ["check", "gone", "show"],
          "Don’t tap. Call the number on the back of your card."
        ],
        ["mum", "“Mom, my phone broke. This is my new number”", "👩", ["check", "gone", "show"], "Call the old number first."],
        ["win", "“You won $1,000! Just pay $5”", "🎁", ["gone", "show"], "A real prize is free."],
        ["parcel", "“Your parcel: pay $1.99 now”", "📦", ["check", "gone", "show"], "Look in the shop’s own app."],
        ["mean", "“Nobody wants you here”", "😢", ["show", "gone"], "You don’t have to read that alone."],
        [
          "work",
          "Pat: “Can you come at nine tomorrow?”",
          "💼",
          ["fine", "check"],
          "If it’s Pat’s number, you can answer. If it’s a new number, call the store."
        ]
      ],
      done: "You checked before you tapped. Not being sure is a good reason to show someone you trust.",
      then: {
        ask: "You tapped the bank one before you thought about it. A page asks for your card number.",
        choices: [
          { label: "Close it and call my bank", say: "“You did right to stop,” they say. Nothing happened." },
          { label: "Close it and tell someone I trust", say: "“Good that you told me,” they say. You look at your account together." },
          {
            label: "I typed it in already. Call my bank now",
            say: "“We’ll stop the card,” they say. It’s a trick that catches many people."
          }
        ]
      },
      sources: [["FTC: spam text messages", "https://consumer.ftc.gov/articles/how-recognize-and-report-spam-text-messages"]]
    },
    {
      id: "whoisit",
      kind: "rounds",
      title: "Who is it, really?",
      pic: "📞",
      setting: "home",
      cast: ["Player"],
      about: "The phone rings four times today. How do you find out who it is?",
      rounds: [
        {
          text: "“This is your bank. There’s a problem. Stay on the line!”",
          pic: "🏦",
          choices: [
            {
              label: "Hang up, and call the number on my card",
              say: "“We didn’t call you,” says your bank.",
              gets: "Bank: checked with the number on my card"
            },
            { label: "Ask for their name and call back myself", say: "They hang up first.", gets: "Bank: said I’d call back" },
            {
              label: "Give the phone to someone I trust",
              say: "“Which bank?” they ask. The caller hangs up.",
              gets: "Bank: asked for help"
            }
          ]
        },
        {
          text: "It sounds just like your cousin Ty. “I need money right now. Don’t tell Mom!”",
          pic: "😰",
          choices: [
            {
              label: "Hang up, and call Ty’s own number",
              say: "“I’m at work,” says Ty. “I didn’t call you.”",
              gets: "Ty: called his own number"
            },
            {
              label: "Ask our family question",
              say: "“What’s the cat’s name?” Silence. Then the caller hangs up.",
              gets: "Ty: used a question only he knows"
            },
            { label: "Call Mom", say: "“Ty is right here,” says Mom.", gets: "Ty: told Mom anyway" }
          ]
        },
        {
          text: "“This is the clinic. Can you come at three, not two?”",
          pic: "🩺",
          choices: [
            {
              label: "“Let me call you back”",
              say: "You use the number on your letter. It really was the clinic.",
              gets: "Clinic: called back, and it was real"
            },
            { label: "Say yes. They know my name and my time", say: "Three o’clock it is.", gets: "Clinic: it fit what I knew" }
          ]
        },
        {
          text: "“This is computer support. Your computer has a virus.”",
          pic: "💻",
          choices: [
            { label: "Hang up", say: "Nobody calls to tell you that.", gets: "Computer: hung up" },
            { label: "“I don’t have a computer”", say: "“Oh,” says the voice. Click.", gets: "Computer: told him no" },
            { label: "“Take me off your list,” and block the number", say: "Blocked.", gets: "Computer: blocked" }
          ]
        }
      ],
      under: "The way to check is always the same: hang up, and use a number you already know.",
      none: "You can always hang up.",
      sources: [["FTC: fake emergencies", "https://consumer.ftc.gov/articles/scammers-use-fake-emergencies-steal-your-money"]]
    },
    {
      id: "permissions",
      kind: "sort",
      title: "What can this app use?",
      pic: "🔐",
      setting: "home",
      cast: ["Player"],
      about: "Apps ask for things. You decide. Where would you put each one?",
      bins: [
        ["while", "Only while I use it", "👌"],
        ["no", "No", "🚫"],
        ["ask", "Ask me each time", "❓"]
      ],
      items: [
        ["map", "The map wants to know where I am", "🗺️", ["while", "ask", "no"], "It helps the map. It doesn’t need it all day."],
        ["torch", "The flashlight wants my contacts", "🔦", ["no"], "A flashlight doesn’t need to know your friends."],
        ["video", "The video call app wants my camera", "📹", ["while", "ask"], "It needs it for the call. Not at other times."],
        ["game", "A puzzle game wants my microphone", "🧩", ["no", "ask"], "What would a puzzle do with your voice?"],
        ["talk", "My talk board wants my microphone", "💬", ["while", "ask", "no"], "It can listen for words, if you want it to."],
        ["photo", "The photo app wants my photos", "🖼️", ["while", "ask"], "That’s what it’s for. You can often pick only some."],
        ["pizza", "The pizza app wants to send messages all day", "🍕", ["no", "ask"], "You can say no and still order pizza."]
      ],
      done: "You can change every one of these later, in Settings.",
      then: {
        ask: "You said no to the map. Now it can’t find you. What do you do?",
        choices: [
          { label: "Change it to “Only while I use it”", say: "There you are, a blue dot on Main Street." },
          { label: "Type in where I am", say: "“Main Street and Oak.” That works, too." },
          { label: "Leave it at no", say: "You ask someone for the way." }
        ]
      }
    },
    {
      id: "recover",
      kind: "read",
      title: "Get back into my account",
      pic: "🗝️",
      setting: "library",
      cast: ["Rosa"],
      about: "You forgot a password. This made-up page helps you get back in. One line on it is a trick.",
      paper: {
        look: "sheet",
        title: "Sign-in help",
        lines: [
          // The hidden space lets a long address break after the @ on a small phone, and not inside a word.
          ["email", "Send a code to my email", "p•••@\u200bmail.example"],
          ["text", "Send a code to my phone", "555-01••"],
          ["key", "Use my backup code", "The one I printed"],
          ["trick", "“Faster! Give us your card number to prove it’s you”", ""],
          ["new", "I can’t get to any of these", "Ask for more help"],
          ["warn", "We never call you to ask for a code", ""]
        ]
      },
      tasks: [
        {
          ask: "Your phone is in your hand. Which line helps you most?",
          ok: ["text", "email"],
          hint: "Where can you see a code right now?",
          say: "A code comes to your phone or your email."
        },
        {
          ask: "Which line is a trick?",
          ok: ["trick"],
          hint: "Who would need your card number for a password?",
          say: "Nobody needs a card number to let you sign in."
        },
        {
          ask: "You don’t have your phone or your email. What’s left?",
          ok: ["key", "new"],
          hint: "Look for something on paper, or for help.",
          say: "The backup code, or asking for help. It can take a few days."
        },
        {
          ask: "Someone calls and asks for your code. Which line tells you what to think?",
          ok: ["warn"],
          hint: "Look at the last line.",
          say: "The code is only for you."
        }
      ],
      then: {
        ask: "You’re back in. What would help next time?",
        choices: [
          { label: "Write the password in one safe place", say: "A small notebook in your drawer." },
          { label: "Print a backup code", say: "It goes in the same drawer." },
          { label: "Turn on my fingerprint", say: "Your thumb is always with you." }
        ]
      }
    },
    {
      id: "settings",
      kind: "lab",
      title: "Try out phone settings",
      pic: "🎛️",
      setting: "home",
      cast: ["Player"],
      about: "Change anything. It only changes this pretend phone, and you can put it all back.",
      from: "Rosa",
      sample: "Hi! The bus is late. I’ll be there at ten past four. Can you wait inside?",
      caption: "A bus goes by. Rosa laughs.",
      controls: [
        {
          id: "size",
          name: "Letters",
          options: [
            ["s", "Small"],
            ["m", "Medium"],
            ["l", "Big"],
            ["xl", "Very big"]
          ],
          start: "m"
        },
        {
          id: "weight",
          name: "Bold",
          options: [
            ["off", "Off"],
            ["on", "On"]
          ],
          start: "off"
        },
        {
          id: "colors",
          name: "Colors",
          options: [
            ["light", "Light"],
            ["dark", "Dark"],
            ["strong", "Black and yellow"]
          ],
          start: "light"
        },
        {
          id: "space",
          name: "Space between lines",
          options: [
            ["normal", "Normal"],
            ["wide", "Wide"]
          ],
          start: "normal"
        },
        {
          id: "captions",
          name: "Captions for sounds",
          options: [
            ["off", "Off"],
            ["on", "On"]
          ],
          start: "off"
        },
        {
          id: "alert",
          name: "When a message comes",
          options: [
            ["sound", "Sound"],
            ["shake", "Shake"],
            ["flash", "Light"],
            ["none", "Nothing"]
          ],
          start: "sound"
        }
      ],
      done: "On a real phone, look in Settings under “Accessibility.” Someone at a phone shop or library can show you."
    },
    {
      id: "stopit",
      kind: "read",
      title: "Stop a payment I forgot",
      pic: "🔁",
      setting: "home",
      cast: ["Player"],
      about: "“FitFun $9.99” is on your bank page. Here’s the email you got when you signed up. Today is May 28.",
      paper: {
        look: "sheet",
        title: "Welcome to FitFun!",
        lines: [
          ["free", "Try it free", "for 7 days"],
          ["after", "After that", "$9.99 every month"],
          ["renew", "It goes on", "until you cancel"],
          ["next", "Next payment", "June 4"],
          ["how", "To cancel", "App, Me, Plan, Cancel"],
          ["mail", "Or write to", "bye@\u200bfitfun.example"]
        ]
      },
      tasks: [
        { ask: "How much does it cost after the free days?", ok: ["after"], hint: "Look for a dollar sign.", say: "$9.99, every month." },
        { ask: "When will they take the next payment?", ok: ["next"], hint: "Look for “next.”", say: "June 4. That’s one week from now." },
        {
          ask: "How can you stop it?",
          ok: ["how", "mail"],
          hint: "Look for “cancel.”",
          say: "In the app, or in an email. An email gives you something in writing."
        }
      ],
      then: {
        ask: "What would you like to do?",
        choices: [
          { label: "Cancel it today", say: "“Your plan ends on June 4.” You take a picture of it." },
          { label: "Try it for one more week, then decide", say: "You put June 3 in your calendar." },
          { label: "Keep it", say: "You like it. Now you know what it costs." },
          { label: "I pressed cancel, and they still take money. Call my bank", say: "“We’ll help you stop it,” says the bank." }
        ]
      },
      sources: [
        [
          "FTC: free trials and auto-renewals",
          "https://consumer.ftc.gov/articles/getting-and-out-free-trials-auto-renewals-and-negative-option-subscriptions"
        ]
      ]
    },
    {
      id: "twoshops",
      kind: "compare",
      title: "Same lamp, two shops",
      pic: "💡",
      setting: "home",
      cast: ["Player"],
      about: "You want a lamp. Two shops have it. What matters to you?",
      matters: [
        ["price", "It costs less in the end", "💵"],
        ["fast", "It comes soon", "🚚"],
        ["back", "I can send it back", "↩️"],
        ["known", "I know who they are", "🏬"],
        ["pay", "I can pay in a safe way", "💳"],
        ["new", "It’s new", "✨"]
      ],
      options: [
        {
          id: "bright",
          name: "Bright Home",
          setting: "store",
          about: "$24, and $5 for shipping.",
          facts: {
            price: ["no", "$29 in all."],
            fast: ["yes", "It comes on Friday."],
            back: ["yes", "30 days, for free."],
            known: ["yes", "They have a store on Main Street."],
            pay: ["yes", "With a card."],
            new: ["yes", "In a box."]
          }
        },
        {
          id: "deal",
          name: "Super Deal 4 U",
          setting: "warehouse",
          about: "$12, and $9 for shipping.",
          facts: {
            price: ["yes", "$21 in all."],
            fast: ["no", "Four to six weeks."],
            back: ["some", "You pay to send it back."],
            known: ["some", "There’s an email, but no address."],
            pay: ["yes", "With a card."],
            new: ["some", "“Like new,” it says."]
          }
        }
      ],
      questions: [
        "What does it cost with shipping?",
        "Who pays if I send it back?",
        "Where is the shop?",
        "What do other people say about it?"
      ],
      twists: {
        bright: {
          text: "On the last page, there’s a box with a check mark: “Add a light bulb club, $6 a month.”",
          facts: { price: ["no", "$29. Take the check mark out, or it’s $6 more each month."] }
        },
        deal: {
          text: "On the last page, it says: “Pay with gift cards only.”",
          facts: { pay: ["no", "Only gift cards. A real shop doesn’t ask for that."] }
        }
      },
      neither: "You close both pages. The thrift store has lamps, too."
    },
    {
      id: "whosees",
      kind: "make",
      title: "Who gets to see this photo?",
      pic: "📸",
      setting: "park",
      cast: ["Nia", "Drew"],
      about: "It’s you, Nia and Drew at a picnic. Think before it goes out.",
      card: "My photo plan",
      parts: [
        {
          id: "who",
          name: "Who can see it",
          ask: "Pick one.",
          max: 1,
          options: [
            ["us", "Only the people in it", "👥"],
            ["family", "Family and close friends", "🏠"],
            ["all", "Everyone online", "🌍"],
            ["me", "Just me", "🔒"]
          ]
        },
        {
          id: "look",
          name: "I looked for",
          ask: "Pick any.",
          options: [
            ["house", "House numbers and street signs", "🏠"],
            ["badge", "Name badges and school or work names", "🪪"],
            ["screen", "Screens, letters and cards", "💳"],
            ["other", "People in the back", "👀"]
          ]
        },
        {
          id: "asked",
          name: "I asked",
          ask: "Pick any.",
          options: [
            ["nia", "Nia", "🙋‍♀️"],
            ["drew", "Drew", "🙋"],
            ["none", "Nobody yet", "⏳"]
          ]
        }
      ],
      changes: [
        {
          when: "all",
          text: "Nia said yes. An hour later, she writes: “Can you take it down? I changed my mind.”",
          choices: [
            { label: "Take it down", say: "“Thank you,” writes Nia. A yes can turn into a no." },
            { label: "Change it to “Only us”", say: "“That’s okay for me,” writes Nia.", off: "all", on: ["who", "us"] },
            { label: "Cut her out", say: "“Good idea,” she writes." }
          ]
        },
        {
          text: "Someone you don’t know asks, “Where is this?”",
          choices: [
            { label: "Don’t answer", say: "You don’t have to." },
            { label: "“I don’t share that”", say: "They don’t write again." },
            { label: "Ask Nia and Drew what they think", say: "“Don’t tell him,” says Drew." }
          ]
        }
      ],
      done: "You can always make the circle bigger later. Making it smaller is harder."
    },
    {
      id: "enough",
      kind: "rounds",
      title: "When someone is mean online",
      pic: "🛑",
      setting: "home",
      cast: ["Player"],
      about: "Someone in a game chat is mean to you. You can stop at any step.",
      rounds: [
        {
          text: "“You’re so slow,” writes a player called Zap99.",
          pic: "💬",
          choices: [
            { label: "Don’t answer", say: "You go on playing.", id: "on", gets: "Didn’t answer" },
            { label: "“Please stop”", say: "“Make me,” writes Zap99.", id: "on", gets: "Said stop" },
            { label: "Leave the game for now", say: "You make some tea.", gets: "Took a break" }
          ]
        },
        {
          after: "on",
          text: "Zap99 writes again. It’s about how you talk. It hurts.",
          pic: "😢",
          choices: [
            { label: "Block Zap99", say: "The chat is quiet now.", gets: "Blocked them" },
            {
              label: "Take a picture of it, then report it",
              say: "The game says: “Thank you. We’ll look at it.”",
              gets: "Reported it, with a picture"
            },
            { label: "Show it to someone I trust", say: "“That’s mean, and it isn’t true,” they say.", gets: "Showed someone" }
          ]
        },
        {
          text: "Later, you still think about it.",
          pic: "🌙",
          choices: [
            { label: "Talk to someone", say: "It gets smaller when you say it out loud.", gets: "Talked about it" },
            { label: "Play with people I know", say: "Omar makes you laugh.", gets: "Played with friends" },
            { label: "Turn the chat off for good", say: "The game is still fun without it.", gets: "Turned off the chat" }
          ]
        }
      ],
      under:
        "You don’t have to answer, be nice or fix it. If someone says they’ll hurt you, tell someone you trust right away. In danger, call 911.",
      none: "You can block someone at any time."
    },
    {
      id: "isittrue",
      kind: "sort",
      title: "Would I check that?",
      pic: "🤖",
      setting: "library",
      cast: ["Rosa"],
      about: "An AI helper said these things. It always sounds sure. Some are right, and some aren’t.",
      bins: [
        ["use", "I’d use it", "👍"],
        ["check", "I’d check it", "🔎"],
        ["ask", "I’d ask a person who knows", "🧑‍⚕️"]
      ],
      items: [
        ["joke", "“Why did the bike fall over? It was two-tired.”", "🚲", ["use"], "A joke can’t be wrong. It can only be bad."],
        ["bus", "“Bus 6 runs until midnight”", "🚌", ["check"], "Look at the bus company’s page or the sign."],
        ["pill", "“You can take these two pills together”", "💊", ["ask"], "Ask a pharmacist, nurse or doctor. Always."],
        [
          "photo",
          "A photo of a whale on Main Street",
          "🐋",
          ["check", "ask"],
          "It could be made by a computer. You can’t always tell by looking."
        ],
        ["mail", "A letter it wrote for me", "✉️", ["check", "use"], "Read it first. Does it say what you mean?"],
        ["law", "“You have to pay this today”", "⚖️", ["ask", "check"], "Show it to someone who knows about it."],
        ["name", "Ten names for my new fish", "🐟", ["use"], "You’re the one who decides. Bubbles is good."]
      ],
      done: "Nobody can always tell what a computer made. Checking works better than guessing.",
      then: {
        ask: "You ask the helper, “Is that true?” It says, “Yes, 100%!” What now?",
        choices: [
          { label: "Look somewhere else, too", say: "Two places that don’t copy each other are better than one." },
          { label: "Ask someone I trust", say: "“Let’s find out,” they say." },
          { label: "It doesn’t matter this time", say: "It was only about fish names." }
        ]
      }
    },
    {
      id: "draft",
      kind: "read",
      title: "Is this what I meant?",
      pic: "✍️",
      setting: "library",
      cast: ["Morgan"],
      about: "You told an AI helper: “My heater broke on Thursday. I’d like Mr. Lee to come this week. Be friendly.” Here’s what it wrote.",
      paper: {
        look: "sheet",
        title: "A draft for Mr. Lee",
        lines: [
          ["hi", "Dear Mr. Lee,", ""],
          ["day", "My heater has been broken since Tuesday.", ""],
          ["mad", "I am very angry, and I won’t pay my rent.", ""],
          ["ask", "Please come and fix it this week.", ""],
          ["thanks", "Thank you for your help.", ""],
          ["name", "Your tenant", ""]
        ]
      },
      tasks: [
        {
          ask: "One line has a mistake about the day. Which one?",
          ok: ["day"],
          hint: "You said Thursday.",
          say: "It says Tuesday. It made that up."
        },
        {
          ask: "Which line says something you never said?",
          ok: ["mad"],
          hint: "Did you say you were angry?",
          say: "You’re not angry, and you do pay your rent."
        },
        { ask: "Which line says what you want?", ok: ["ask"], hint: "Look for “please.”", say: "That one is right. You can keep it." }
      ],
      then: {
        ask: "What do you do with it?",
        choices: [
          { label: "Fix two lines and send it", say: "Now it’s true, and it’s friendly." },
          { label: "Throw it away and write my own", say: "“My heater is broken. Can you come this week?” That’s all it takes." },
          { label: "Ask Morgan to read it with me", say: "“It’s good now,” says Morgan. You press send." }
        ]
      }
    },
    {
      id: "trouble",
      kind: "rounds",
      title: "My phone acts strange",
      pic: "🔧",
      setting: "home",
      cast: ["Player"],
      about: "Your phone is slow, and it’s warm. Go step by step. What you find decides what’s next.",
      rounds: [
        {
          text: "First: what do you do?",
          pic: "📱",
          choices: [
            { label: "Turn it off, wait, turn it on", say: "It’s a bit better.", gets: "Turned it off and on" },
            { label: "Close the apps I’m not using", say: "There were 23 open.", gets: "Closed 23 apps" },
            { label: "Take it out of the sun", say: "It cools down in ten minutes.", gets: "Cooled it down" }
          ]
        },
        {
          text: "Now look at the storage. What does it say?",
          pic: "💾",
          choices: [
            { label: "“Almost full”", say: "That makes a phone slow.", id: "full", gets: "Found out it’s full" },
            { label: "“Half full”", say: "So that isn’t it.", id: "half", gets: "Storage is okay" }
          ]
        },
        {
          after: "full",
          text: "You need room. But first, your photos.",
          pic: "🖼️",
          choices: [
            { label: "Save my photos somewhere else, then delete some", say: "Nothing gets lost.", gets: "Photos are safe in two places" },
            { label: "Delete apps I never use", say: "Bye, pizza game.", gets: "Six apps less" },
            { label: "Ask someone to do it with me", say: "You decide what goes. They press the buttons.", gets: "Did it with someone" }
          ]
        },
        {
          after: "half",
          text: "There’s an update waiting. It’s in Settings.",
          pic: "⬆️",
          choices: [
            { label: "Do it tonight, on the charger", say: "In the morning, it’s quick again.", gets: "Updated it" },
            { label: "Not now", say: "It can wait for a day.", gets: "Left the update for later" }
          ]
        },
        {
          text: "It’s still not right. The back of the phone looks swollen, or it gets hot when you don’t use it.",
          pic: "🔥",
          choices: [
            {
              label: "Stop using it, and take it to a shop",
              say: "“Good that you came,” they say. “That’s the battery.”",
              gets: "Took it to a real shop"
            },
            {
              label: "Unplug it, put it down away from the bed, and get help",
              say: "Someone goes to the shop with you.",
              gets: "Kept it away from the bed"
            },
            { label: "No, mine is fine now", say: "Good.", gets: "It works again" }
          ]
        }
      ],
      under: "You went from easy to hard, and you kept your photos safe. A shop you walk into is better than a number in a pop-up.",
      none: "You can ask for help at any step.",
      sources: [["U.S. Fire Administration: battery safety", "https://www.usfa.fema.gov/prevention/home-fires/prevent-fires/batteries/"]]
    },
    {
      id: "lostplan",
      kind: "make",
      title: "If I lose my phone",
      pic: "📍",
      setting: "home",
      cast: ["Player"],
      about: "Make a plan before it happens. Don’t put real passwords or numbers in here.",
      note: "This is only a list of steps. Keep real codes somewhere safe, on paper.",
      card: "If I lose my phone",
      keep: true,
      parts: [
        {
          id: "now",
          name: "Right away",
          ask: "Pick any.",
          options: [
            ["ring", "Ask someone to call it", "📞"],
            ["back", "Go back to where I was", "↩️"],
            ["find", "Use “Find my phone” on another device", "📍"],
            ["lock", "Lock it from there", "🔒"]
          ]
        },
        {
          id: "tell",
          name: "Who I tell",
          ask: "Pick any.",
          options: [
            ["bank", "My bank", "🏦"],
            ["company", "My phone company", "📱"],
            ["trust", "Someone I trust", "🧑‍🤝‍🧑"],
            ["place", "The bus or the shop where I was", "🚌"]
          ]
        },
        {
          id: "before",
          name: "What I do now, so I’m ready",
          ask: "Pick any.",
          options: [
            ["code", "Turn on a screen lock", "🔢"],
            ["on", "Turn on “Find my phone”", "📍"],
            ["save", "Save my photos somewhere else", "🖼️"],
            ["paper", "Write three phone numbers on paper", "📝"],
            ["talk", "Have paper cards if my phone is my voice", "💬"]
          ]
        }
      ],
      changes: [
        {
          text: "Someone answers your phone. “I found it. Come to my house to get it.”",
          choices: [
            { label: "“Please leave it at the bus office”", say: "“Okay,” they say." },
            { label: "“Let’s meet at the café. My friend is coming, too”", say: "“No problem,” they say." },
            { label: "Ask someone I trust to talk to them", say: "They find a safe place to meet." }
          ]
        }
      ],
      done: "Print it. If your phone is gone, a plan on your phone doesn’t help.",
      sources: [
        ["FTC: how to protect your phone", "https://consumer.ftc.gov/articles/how-protect-your-phone-hackers"],
        ["FCC: protect your smart device", "https://www.fcc.gov/consumers/guides/protect-your-mobile-device"]
      ]
    },
    {
      id: "warning",
      kind: "sort",
      title: "Real warning, or a trick?",
      pic: "⚠️",
      setting: "library",
      cast: ["Player"],
      about: "These come up on a screen. Pick one, then say what you’d do.",
      bins: [
        ["okay", "I can use it", "👍"],
        ["shut", "Close it. Don’t call or tap", "✖️"],
        ["ask", "I’d ask someone I trust", "🧑‍🤝‍🧑"]
      ],
      items: [
        ["virus", "“VIRUS! Call 555-0144 now!”", "🚨", ["shut", "ask"], "A real warning never asks you to call a number."],
        ["battery", "“Battery low: 10%”", "🔋", ["okay"], "Your own phone says that. Plug it in."],
        ["update", "“An update is ready,” in your Settings", "🔄", ["okay", "ask"], "Settings is the right place for updates."],
        ["prize", "“You’re visitor 1,000,000! Tap to win!”", "🎁", ["shut"], "Everybody is number one million."],
        [
          "remote",
          "“Let us control your computer to fix it”",
          "🖱️",
          ["shut", "ask"],
          "Only let someone in if you called them, with a number you know."
        ],
        ["storage", "“Your phone is almost full”", "📦", ["okay", "ask"], "Look in Settings. Nothing needs to happen today."],
        ["gift", "“Pay with gift cards to unlock your screen”", "💳", ["shut", "ask"], "Nobody real wants gift cards."],
        ["cookie", "“This site uses cookies”", "🍪", ["okay", "ask"], "You can pick “No” or “Only what’s needed.”"]
      ],
      done: "When a screen shouts at you, you have time. Nothing breaks if you close it.",
      then: {
        ask: "The red box won’t close. What now?",
        choices: [
          { label: "Close the whole browser", say: "The box is gone." },
          { label: "Turn it off and on", say: "It starts up, and it’s fine." },
          { label: "Ask the librarian", say: "“I see that one every week,” she says." }
        ]
      },
      sources: [["FTC: tech support scams", "https://consumer.ftc.gov/articles/how-spot-avoid-and-report-tech-support-scams"]]
    },
    {
      id: "papercard",
      kind: "make",
      title: "A paper card, if my phone is off",
      pic: "🪪",
      setting: "cafe",
      cast: ["Mei"],
      about: "Phones and talk apps can stop. Make a small card for your wallet.",
      card: "Please read this",
      keep: true,
      parts: [
        {
          id: "talk",
          name: "How I talk",
          ask: "Pick any.",
          options: [
            ["app", "I talk with an app. It isn’t working right now", "📱"],
            ["slow", "I need time to answer", "⏳"],
            ["yesno", "Ask me yes or no", "👍"],
            ["show", "I can point or draw", "✏️"]
          ]
        },
        {
          id: "need",
          name: "What I may need",
          ask: "Pick up to four.",
          max: 4,
          options: [
            ["bath", "Bathroom", "🚻"],
            ["water", "Water", "🥤"],
            ["food", "Something to eat", "🥪"],
            ["quiet", "A quiet place", "🤫"],
            ["sit", "A place to sit", "🪑"],
            ["bus", "The bus stop", "🚌"],
            ["charge", "A place to charge my phone", "🔌"]
          ]
        },
        {
          id: "who",
          name: "Who you can call",
          ask: "Pick any. Add the numbers on paper.",
          options: [
            ["fam", "Someone in my family", "👪"],
            ["friend", "A friend", "🧑‍🤝‍🧑"],
            ["staff", "My support person", "🙋"]
          ]
        }
      ],
      changes: [
        {
          text: "You give the card to Mei. She reads it. “Are you okay?” she asks.",
          choices: [
            { label: "Nod, and point to “Water”", say: "She brings you a glass." },
            { label: "Shake my head, and point to who to call", say: "She calls for you and stays there." },
            { label: "Draw what I want", say: "“A sandwich!” says Mei." }
          ]
        }
      ],
      done: "Print it, and put it in your wallet. Paper doesn’t need a battery."
    }
  ]
});
if (typeof module === "object" && module.exports) module.exports = kitsPhone;
