/** kits-home.js — Hands-on activities for running my home (roadmap items 321–334). Everything is made up: prices, letters, homes and plans. */
const kitsHome = Object.freeze({
  id: "home",
  title: "Running my home",
  about: "Shop, plan, sort and set things up. You can stop at any time.",
  setting: "home",
  cast: ["Player"],
  group: "homelife",
  kits: [
    {
      id: "swap",
      kind: "rounds",
      title: "The store is out of it",
      pic: "🛒",
      setting: "store",
      cast: ["Kwame"],
      about: "You have $15 and five things to get. The store has a surprise or two.",
      money: 1500,
      ask: "What do you do?",
      rounds: [
        {
          text: "Milk. Your usual one is sold out.",
          pic: "🥛",
          choices: [
            { label: "Get the bigger one for $4.50", say: "It lasts longer.", gets: "Big milk", cost: 450 },
            { label: "Get the store’s own milk for $2.90", say: "It tastes about the same.", gets: "Store milk", cost: 290 },
            { label: "Skip it today", say: "There’s a little left at home." }
          ]
        },
        {
          text: "Cereal. It went up from $3 to $5.",
          pic: "🥣",
          choices: [
            { label: "Buy it anyway for $5", say: "You like this one.", gets: "My usual cereal", cost: 500 },
            { label: "Try another kind for $2.80", say: "It has a pirate on the box.", gets: "Pirate cereal", cost: 280 },
            { label: "Get oats for $1.90", say: "Oats make a lot of breakfasts.", gets: "Oats", cost: 190 }
          ]
        },
        {
          text: "Soup for your friend, who can’t have nuts. The label is hard to read.",
          pic: "🥫",
          choices: [
            {
              label: "Ask Kwame to read it to me",
              say: "“No nuts in this one,” says Kwame. He shows you the line.",
              gets: "Soup",
              cost: 220
            },
            { label: "Leave it, because I’m not sure", say: "Not sure is a good reason. Your friend will say thank you." },
            {
              label: "Call my friend and ask",
              say: "“That kind is fine,” your friend says. “I eat it all the time.”",
              gets: "Soup",
              cost: 220
            }
          ]
        },
        {
          text: "Bananas. They’re all green.",
          pic: "🍌",
          choices: [
            { label: "Take green ones for later", say: "They’ll be ready in three days.", gets: "Green bananas", cost: 120 },
            { label: "Get apples for $2.40", say: "Apples are ready now.", gets: "Apples", cost: 240 },
            { label: "Skip the fruit", say: "Okay. There’s next week." }
          ]
        },
        {
          text: "Cookies. They aren’t on your list. They look good.",
          pic: "🍪",
          choices: [
            { label: "Get them for $3.50", say: "It’s your money, and you like cookies.", gets: "Cookies", cost: 350 },
            { label: "Get the small pack for $1.20", say: "Just enough for tonight.", gets: "Small cookies", cost: 120 },
            { label: "Stick to my list", say: "You walk on." }
          ]
        }
      ],
      under: "It fits your money. You had to change your plan, and you did.",
      over: "That’s more than you have. Give one thing back, or ask Kwame to hold it for you."
    },
    {
      id: "receipt",
      kind: "read",
      title: "Check my receipt",
      pic: "🧾",
      setting: "checkout",
      cast: ["Mei"],
      about: "You bought milk, bread, eggs and one bag of apples. Look at the receipt.",
      paper: {
        look: "receipt",
        title: "Corner Store",
        lines: [
          ["milk", "Milk", "$2.90"],
          ["bread", "Bread", "$3.00"],
          ["eggs", "Eggs", "$3.60"],
          ["apples", "Apples", "$4.00"],
          ["apples2", "Apples", "$4.00"],
          ["total", "Total", "$17.50"],
          ["phone", "Questions? Call the store", "555-0142"]
        ]
      },
      tasks: [
        { ask: "How much did it all cost? Tap that line.", ok: ["total"], hint: "Look for the word “Total.”", say: "Yes. $17.50 in all." },
        {
          ask: "You bought one bag of apples. Which line is extra?",
          ok: ["apples", "apples2"],
          hint: "Something is there two times.",
          say: "Apples are there twice. You paid for two bags."
        },
        { ask: "Where can you ask about it?", ok: ["phone"], hint: "Look near the bottom.", say: "You can call, or go back to the store." }
      ],
      then: {
        ask: "What do you want to do?",
        choices: [
          { label: "Show Mei the receipt and the bag", say: "“You’re right,” says Mei. She gives you $4.00 back." },
          { label: "Call the store from home", say: "“Bring the receipt this week,” they say. They write your name down." },
          { label: "Ask someone I trust to look first", say: "They see it, too. You go back together." },
          { label: "Let it go this time", say: "That’s your choice. You know how to check now." }
        ]
      }
    },
    {
      id: "meals",
      kind: "make",
      title: "Plan some meals",
      pic: "🍲",
      setting: "kitchen",
      cast: ["Player"],
      about: "Pick food you like. There are no points and no rules about how much.",
      card: "My meal ideas",
      keep: true,
      parts: [
        {
          id: "skip",
          name: "I don’t eat",
          ask: "Is there anything you don’t eat? Skip this if there isn’t.",
          options: [
            ["meat", "Meat", "🥩"],
            ["dairy", "Milk and cheese", "🧀"],
            ["eggs", "Eggs", "🥚"],
            ["pork", "Pork", "🥓"],
            ["spicy", "Spicy food", "🌶️"],
            ["mushy", "Mushy food", "🥣"]
          ]
        },
        {
          id: "morning",
          name: "Breakfast",
          ask: "Pick up to three for the week.",
          max: 3,
          options: [
            ["oats", "Oats with fruit", "🥣"],
            ["toast", "Toast", "🍞"],
            ["eggs-b", "Eggs", "🍳"],
            ["yogurt", "Yogurt", "🥛‍🥄"],
            ["cereal", "Cereal", "🥛"],
            ["leftover", "Leftovers", "🍱"]
          ]
        },
        {
          id: "noon",
          name: "Lunch",
          ask: "Pick up to three.",
          max: 3,
          options: [
            ["sandwich", "Sandwich", "🥪"],
            ["soup", "Soup", "🍲"],
            ["salad", "Salad", "🥗"],
            ["wrap", "Bean wrap", "🌯"],
            ["rice", "Rice bowl", "🍚"],
            ["pizza-l", "Cold pizza", "🍕"]
          ]
        },
        {
          id: "evening",
          name: "Dinner",
          ask: "Pick up to four.",
          max: 4,
          options: [
            ["tacos", "Tacos", "🌮"],
            ["pasta", "Pasta", "🍝"],
            ["chicken", "Chicken and rice", "🍗"],
            ["chili", "Bean chili", "🫘"],
            ["fish", "Fish and peas", "🐟"],
            ["curry", "Curry", "🍛"],
            ["breakfast-d", "Breakfast for dinner", "🥞"],
            ["out", "Eat out", "🍽️"]
          ]
        },
        {
          id: "with",
          name: "Who I eat with",
          ask: "Pick any.",
          options: [
            ["me", "By myself", "🙂"],
            ["friend", "A friend", "🧑‍🤝‍🧑"],
            ["house", "People I live with", "🏠"],
            ["staff", "Someone who supports me", "👋"]
          ]
        }
      ],
      changes: [
        {
          when: "tacos",
          text: "It’s Tuesday. There are no taco shells left.",
          choices: [
            { label: "Put it on rice", say: "Taco bowls. Good idea." },
            { label: "Have pasta instead", say: "Tacos can wait.", off: "tacos", on: ["evening", "pasta"] },
            { label: "Go and get some", say: "You’re back in 20 minutes." }
          ]
        },
        {
          when: "chicken",
          text: "The chicken is still frozen, and you’re hungry now.",
          choices: [
            { label: "Have breakfast for dinner", say: "Pancakes at night are great.", off: "chicken", on: ["evening", "breakfast-d"] },
            { label: "Eat a snack and wait", say: "Dinner is late, and that’s fine." },
            { label: "Swap it with tomorrow", say: "Put it in the fridge tonight, so it’s ready." }
          ]
        },
        {
          text: "A friend asks, “Can I come and eat with you on Thursday?”",
          choices: [
            { label: "Say yes, and ask what they eat", say: "“Anything but fish,” they say.", on: ["with", "friend"] },
            { label: "Say “Not this week”", say: "“Next week, then!” they say." },
            { label: "Ask to meet for a snack instead", say: "Tea and toast is a meal, too." }
          ]
        }
      ],
      done: "This is a plan, not a promise. You can eat something else."
    },
    {
      id: "supplies",
      kind: "make",
      title: "Things we’re running out of",
      pic: "🧻",
      setting: "home",
      cast: ["Player"],
      about: "Look around your home. What do you need to buy?",
      card: "My shopping list",
      keep: true,
      parts: [
        {
          id: "bath",
          name: "Bathroom",
          ask: "What’s nearly gone?",
          options: [
            ["paper", "Toilet paper", "🧻"],
            ["soap", "Hand soap", "🧼"],
            ["paste", "Toothpaste", "🪥"],
            ["shampoo", "Shampoo", "🧴"],
            ["pads", "Pads", "🩹"],
            ["razor", "Razors", "🪒"]
          ]
        },
        {
          id: "clean",
          name: "Cleaning",
          ask: "What’s nearly gone?",
          options: [
            ["dish", "Dish soap", "🍽️"],
            ["laundry", "Laundry soap", "🧺"],
            ["bags", "Trash bags", "🗑️"],
            ["sponge", "Sponges", "🧽"]
          ]
        },
        {
          id: "other",
          name: "Everything else",
          ask: "What’s nearly gone?",
          options: [
            ["bulbs", "Light bulbs", "💡"],
            ["batteries", "Batteries", "🔋"],
            ["food", "Pet food", "🐈"],
            ["bandage", "Bandages", "🩹"]
          ]
        }
      ],
      changes: [
        {
          when: "laundry",
          text: "Your laundry soap is sold out. The one next to it has a strong smell.",
          choices: [
            { label: "Ask for one with no smell", say: "It’s on the bottom shelf. It says “Free and clear.”" },
            { label: "Try another store", say: "It can wait until Saturday." },
            { label: "Take the strong one", say: "You can use less of it." }
          ]
        },
        {
          when: "paper",
          text: "There’s a big pack for $12 and a small one for $4.",
          choices: [
            { label: "Get the big pack", say: "It costs less for each roll. You need room for it." },
            { label: "Get the small pack", say: "It’s easy to carry on the bus." },
            { label: "Ask to share the big one with a neighbor", say: "Half each, $6 each." }
          ]
        },
        {
          text: "The store is closed today. The sign says “Back tomorrow.”",
          choices: [
            { label: "Go tomorrow", say: "Your list will still be there." },
            { label: "Borrow one thing from a neighbor", say: "“Of course,” they say." },
            { label: "Order it on my phone", say: "Check the delivery price first." }
          ]
        }
      ],
      done: "Take it with you, or read it to someone."
    },
    {
      id: "mail",
      kind: "sort",
      title: "Sort my mail",
      pic: "📬",
      setting: "home",
      cast: ["Player"],
      about: "Seven things came today. Pick one, then pick where it goes. Some fit in more than one place.",
      bins: [
        ["do", "Do something", "✅"],
        ["keep", "Keep it", "📁"],
        ["ask", "Ask someone I trust", "🧑‍🤝‍🧑"],
        ["toss", "Recycle it", "♻️"]
      ],
      items: [
        ["bill", "Electric bill, due on the 20th", "💡", ["do", "ask"], "It needs to be paid. You can do it or ask for help."],
        ["ad", "Pizza ad: two for one", "🍕", ["toss", "keep"], "It’s an ad. You don’t have to do anything."],
        ["prize", "“You won a car! Send $50”", "🚗", ["toss", "ask"], "A real prize is free. Don’t send money."],
        ["benefit", "A letter about your benefits", "🏛️", ["ask", "do"], "These have dates in them. Don’t throw it away."],
        ["card", "Birthday card from your aunt", "🎂", ["keep", "do"], "You may want to keep it, or say thank you."],
        ["visit", "Clinic: “See you on May 6”", "🩺", ["do", "keep", "ask"], "Put it on your calendar."],
        [
          "wrong",
          "A letter for someone who moved",
          "📮",
          ["do", "ask"],
          "It isn’t yours. Write “Not at this address” and put it back in the mail."
        ]
      ],
      done: "All sorted. The ones with dates come first.",
      then: {
        ask: "The benefits letter says “Answer in 10 days.” What’s next?",
        choices: [
          { label: "Read it with someone I trust today", say: "You find the date and write it down." },
          { label: "Call the number on an older letter", say: "“We can explain it,” they say. “Do you have the letter with you?”" },
          { label: "Put it where I’ll see it tomorrow", say: "It’s on the fridge, with the date in big letters." }
        ]
      }
    },
    {
      id: "places",
      kind: "place",
      title: "Where my things go",
      pic: "🗝️",
      setting: "home",
      cast: ["Player"],
      about: "Put each thing where you will look for it. There’s no wrong place. You can move it later.",
      keep: true,
      bins: [
        ["door", "By the door", "🚪"],
        ["bed", "Next to my bed", "🛏️"],
        ["kitchen", "In the kitchen", "🍽️"],
        ["bath", "In the bathroom", "🚿"],
        ["bag", "In my bag", "🎒"],
        ["shelf", "On my shelf", "📚"]
      ],
      items: [
        ["keys", "Keys", "🔑"],
        ["phone", "Phone charger", "🔌"],
        ["glasses", "Glasses", "👓"],
        ["wallet", "Wallet and ID", "👛"],
        ["headphones", "Headphones", "🎧"],
        ["umbrella", "Umbrella", "☂️"],
        ["papers", "Important papers", "📄"]
      ],
      done: "Everything has a place.",
      then: {
        ask: "A week later, your keys aren’t where you put them. What helps?",
        choices: [
          { label: "Look in the pockets of my coat", say: "There they are." },
          { label: "Pick a new place that’s easier", say: "A plan can change. You can move them on your list." },
          { label: "Ask someone to look with me", say: "Two people look faster than one." },
          { label: "Put a picture on the hook", say: "Now the hook tells you what goes there." }
        ]
      }
    },
    {
      id: "homes",
      kind: "compare",
      title: "Look at two apartments",
      pic: "🏢",
      setting: "leasing",
      cast: ["Pat"],
      about: "Pat shows you two apartments. What matters to you?",
      matters: [
        ["step", "I can get in with no steps", "♿"],
        ["bath", "A shower I can use", "🚿"],
        ["counter", "I can reach the kitchen", "🍳"],
        ["quiet", "It’s quiet", "🤫"],
        ["bus", "It’s near the bus", "🚌"],
        ["cost", "It costs less", "💵"],
        ["light", "Lots of light", "☀️"],
        ["laundry", "Laundry in the building", "🧺"]
      ],
      options: [
        {
          id: "elm",
          name: "12 Elm Street",
          setting: "home",
          about: "One bedroom on the first floor. $780 a month.",
          facts: {
            step: ["yes", "There’s a ramp at the side door."],
            bath: ["some", "The shower has a small edge to step over."],
            counter: ["yes", "The counters are low."],
            quiet: ["no", "The bus stop is under the window."],
            bus: ["yes", "It’s right outside."],
            cost: ["yes", "$780, and heat is included."],
            light: ["some", "The kitchen is bright. The bedroom isn’t."],
            laundry: ["no", "The laundromat is two blocks away."]
          }
        },
        {
          id: "hill",
          name: "40 Hill Road",
          setting: "hallway",
          about: "One bedroom on the third floor. $850 a month.",
          facts: {
            step: ["yes", "There’s an elevator."],
            bath: ["yes", "You can roll or walk right in. There are bars to hold."],
            counter: ["some", "The high shelves are too high for most people."],
            quiet: ["yes", "It looks over a garden."],
            bus: ["no", "The bus is a 12 minute walk."],
            cost: ["no", "$850, and you pay for heat."],
            light: ["yes", "There are big windows."],
            laundry: ["yes", "It’s in the basement."]
          }
        }
      ],
      questions: [
        "Can I see the bathroom?",
        "What do I pay for each month?",
        "Can you put in a bar to hold?",
        "Who do I call when something breaks?",
        "Can I come back and look again?"
      ],
      twists: {
        elm: {
          text: "You visit again in the evening. Buses stop there until midnight. It’s loud.",
          facts: { quiet: ["no", "It’s louder than you thought. Buses run until midnight."] }
        },
        hill: {
          text: "You visit again. A sign on the elevator says “Out of order until Friday.”",
          facts: { step: ["some", "The elevator breaks sometimes. Then there are 30 stairs."] }
        }
      },
      neither: "You don’t have to pick one of these. Pat keeps your number."
    },
    {
      id: "agree",
      kind: "make",
      title: "Our house agreement",
      pic: "🤝",
      setting: "kitchen",
      cast: ["Omar"],
      about: "You and Omar share a home. Pick what you’d like. He gets a say, too.",
      card: "Our house agreement",
      keep: true,
      parts: [
        {
          id: "dishes",
          name: "Dishes",
          ask: "Pick one.",
          max: 1,
          options: [
            ["own", "We each wash our own", "🍽️"],
            ["cook", "If you cook, you don’t wash", "🍳"],
            ["chart", "We take turns on a chart", "📋"]
          ]
        },
        {
          id: "guests",
          name: "Guests",
          ask: "Pick any.",
          options: [
            ["tell", "Tell each other the day before", "💬"],
            ["late", "Guests go home by 10", "🌙"],
            ["over", "Sleeping over is okay if we both say yes", "🛏️"],
            ["knock", "Nobody goes in my room", "🚪"]
          ]
        },
        {
          id: "quiet",
          name: "Quiet time",
          ask: "Pick one.",
          max: 1,
          options: [
            ["nine", "After 9 at night", "🕘"],
            ["ten", "After 10 at night", "🕙"],
            ["phones", "Headphones any time", "🎧"]
          ]
        },
        {
          id: "food",
          name: "Food",
          ask: "Pick any.",
          options: [
            ["shelf", "We each have a shelf", "🥫"],
            ["share", "We share milk and bread", "🥛"],
            ["ask", "Ask before you eat mine", "✋"]
          ]
        },
        {
          id: "stuck",
          name: "If we don’t agree",
          ask: "Pick any.",
          options: [
            ["talk", "We talk on Sunday", "🗓️"],
            ["break", "We take a break first", "⏸️"],
            ["third", "We ask someone we both trust", "🧑‍🤝‍🧑"]
          ]
        }
      ],
      changes: [
        {
          when: "nine",
          text: "“Nine is too early for me,” says Omar. “I get home at eight.”",
          choices: [
            { label: "Try 10 instead", say: "“Thanks,” says Omar.", off: "nine", on: ["quiet", "ten"] },
            { label: "Keep 9, but headphones are fine after that", say: "“I can do that,” says Omar." },
            { label: "Say “I need nine. I get up at five”", say: "“Oh, right,” says Omar. “Nine, then.”" }
          ]
        },
        {
          when: "late",
          text: "“My sister drives two hours,” says Omar. “Can she stay later?”",
          choices: [
            { label: "Yes, family can stay later", say: "“You’ll like her,” says Omar." },
            { label: "Yes, on weekends", say: "“Weekends work,” says Omar." },
            { label: "No, I need the house quiet", say: "“Okay,” says Omar. “I’ll go and see her, then.”" }
          ]
        },
        {
          text: "“Can we change it later?” asks Omar.",
          choices: [
            { label: "Yes, any time we both agree", say: "You both put your names on it." },
            { label: "Let’s try it for two weeks first", say: "“Good,” says Omar. “Then we’ll see.”" }
          ]
        }
      ],
      done: "More than one agreement can work. This one is yours and Omar’s.",
      // Things that come up later. Something for tonight goes beside the agreement and doesn’t change it.
      asks: [
        {
          label: "Ask for one quiet evening",
          text: "You have a test tomorrow, so you ask for quiet from 8 tonight. “My friend is here until 9,” says Omar. “Could it be from 9?”",
          choices: [
            {
              label: "Yes, from 9 tonight",
              say: "“Thanks,” says Omar. Your agreement stays the same.",
              note: "Tonight only: quiet from 9."
            },
            {
              label: "Ask if they can stay in his room",
              say: "“Sure, we’ll stay in my room,” says Omar. Your agreement stays the same.",
              note: "Tonight only: quiet from 8, and Omar’s friend stays in his room."
            },
            { label: "Keep the usual time tonight", say: "Nothing changes tonight. Your agreement stays the same." }
          ]
        },
        {
          label: "Offer to swap a chore",
          text: "You offer Omar a swap this week: you do the dishes if he does the laundry. “Not this week,” says Omar. “I have late shifts.”",
          choices: [
            {
              label: "OK, maybe another week",
              say: "You each keep your own chores. Either of you can ask again another day.",
              note: "Chores stay as they are. Either of you can ask about a swap another day."
            },
            {
              label: "Ask what day would work",
              say: "“Ask me on Sunday,” says Omar. Your chores stay as they are until then.",
              note: "Ask Omar about the swap again on Sunday."
            }
          ]
        },
        {
          label: "Omar asks for some of my milk",
          when: "shelf",
          text: "“Can I have some milk from your shelf?” asks Omar. Nothing moves until you answer.",
          choices: [
            {
              label: "Yes, this time",
              say: "You say yes. The milk stays on your shelf, and Omar has some.",
              note: "Omar asked, and you said yes to some milk this time."
            },
            { label: "No, sorry", say: "You say no. Omar buys his own. Your shelf stays yours." },
            { label: "Let’s share milk from now on", say: "You both agree. Milk is shared now.", on: ["food", "share"] }
          ]
        },
        {
          label: "His guest wants to stay longer",
          when: "late",
          text: "It’s 10. Your agreement says guests go home by 10. “Can my friend stay one more hour?” asks Omar.",
          choices: [
            {
              label: "Yes, one more hour tonight",
              say: "“Thanks,” says Omar. The agreement still says 10.",
              note: "Tonight only: Omar’s guest stays until 11."
            },
            {
              label: "Suggest the café down the street",
              say: "“Good idea,” says Omar. They go to the café, and home gets quiet.",
              note: "Tonight: Omar and his friend went to the café."
            },
            { label: "No, 10 is the time", say: "“Okay,” says Omar. His friend goes home at 10." }
          ]
        },
        {
          label: "Look at quiet time again after a week",
          when: "nine",
          text: "After a trial week, Omar asks to look at quiet time again. Now it says: after 9 at night. He asks for: after 10 at night.",
          choices: [
            { label: "We both agree to 10", say: "You both agree. Quiet time is after 10 now.", off: "nine", on: ["quiet", "ten"] },
            {
              label: "Not yet",
              say: "Both stay on your card until you both agree.",
              note: "Asked for: quiet after 10. Now: after 9. Not agreed yet."
            },
            { label: "Keep 9", say: "“Okay,” says Omar. Quiet time stays after 9." }
          ]
        }
      ]
    },
    {
      id: "fullday",
      kind: "day",
      title: "Too much in one day",
      pic: "🗓️",
      setting: "home",
      cast: ["Player"],
      about: "Some of today is on at the same time. Tap a thing to change it. Leave out what doesn’t need to be today.",
      items: [
        {
          id: "wash",
          text: "Laundry",
          pic: "🧺",
          at: 600,
          len: 90,
          moves: [780, 1080],
          skip: true,
          notes: { skip: "Laundry can wait a day." }
        },
        {
          id: "dentist",
          text: "Dentist",
          pic: "🦷",
          at: 660,
          len: 60,
          fixed: "They have no other time this month. You could still call and ask."
        },
        {
          id: "lunch",
          text: "Lunch with Nia",
          pic: "🥪",
          at: 705,
          len: 60,
          moves: [750, 780],
          short: 30,
          skip: true,
          notes: { move: "“That’s fine,” Nia writes.", short: "“A quick one, then!” Nia writes.", skip: "“Another day,” Nia writes." }
        },
        {
          id: "club",
          text: "Art club",
          pic: "🎨",
          at: 840,
          len: 120,
          short: 60,
          skip: true,
          notes: { short: "You can leave halfway. They don’t mind.", skip: "You call and tell them." }
        },
        {
          id: "favor",
          text: "Help a neighbor carry boxes",
          pic: "📦",
          at: 870,
          len: 60,
          moves: [1020],
          skip: true,
          notes: {
            move: "“Five is better for me, too,” says your neighbor.",
            skip: "“No problem,” says your neighbor. “Thanks for telling me.”"
          }
        }
      ],
      done: "Nothing is on at the same time now. This day fits.",
      leave: "Two things are still at the same time. You can sort it out later, or ask someone to look with you."
    },
    {
      id: "care",
      kind: "make",
      title: "How I like help",
      pic: "🚿",
      setting: "home",
      cast: ["Nia"],
      about: "For someone who helps you wash, dress or eat. Pick what you want them to know. You can leave anything out.",
      card: "How I like help",
      keep: true,
      note: "This is about how people treat you, not about your health.",
      parts: [
        {
          id: "before",
          name: "Before you start",
          ask: "Pick any.",
          options: [
            ["knock", "Knock and wait for my answer", "✊"],
            ["ask", "Ask me if now is a good time", "❓"],
            ["name", "Tell me your name", "👋"],
            ["say", "Tell me what you’re about to do", "💬"]
          ]
        },
        {
          id: "private",
          name: "Private",
          ask: "Pick any.",
          options: [
            ["door", "Close the door", "🚪"],
            ["towel", "Keep me covered with a towel", "🧖"],
            ["self", "I wash my own private parts", "🧽"],
            ["one", "Only one person in the room", "1️⃣"]
          ]
        },
        {
          id: "time",
          name: "When",
          ask: "Pick any.",
          options: [
            ["morning", "In the morning", "🌅"],
            ["evening", "In the evening", "🌙"],
            ["slow", "Don’t rush me", "🐢"],
            ["warm", "Warm up the room first", "♨️"]
          ]
        },
        {
          id: "stop",
          name: "When I want to stop",
          ask: "Pick any.",
          options: [
            ["hand", "I hold up my hand", "✋"],
            ["word", "I say “Stop”", "🛑"],
            ["pull", "I pull away", "↩️"],
            ["card", "I show a card", "🃏"]
          ]
        }
      ],
      changes: [
        {
          text: "A new person comes to help. They start before you’re ready.",
          choices: [
            { label: "Hold up my hand, then show my card", say: "“I’m sorry,” they say. They read it and start again." },
            { label: "Ask for someone I know", say: "“I’ll call and ask,” they say." },
            { label: "Say “Not today”", say: "They stop. It’s your choice." },
            { label: "Tell someone I trust later", say: "They listen, and they help you fix it." }
          ]
        }
      ],
      done: "You can change this card whenever you like. If help ever feels wrong, tell someone you trust."
    },
    {
      id: "plan",
      kind: "read",
      title: "Read an emergency plan",
      pic: "🔥",
      setting: "home",
      cast: ["Player"],
      about: "This is a made-up plan for a made-up home. Find things in it. It isn’t a drill, and you don’t need to call anyone.",
      paper: {
        look: "sheet",
        title: "Our plan · 8 Oak Street",
        lines: [
          ["ways", "Two ways out", "Front door, or kitchen door"],
          ["meet", "Where we meet", "The big tree by the front gate"],
          ["who", "Who helps me on the stairs", "Omar. If he’s out, Mrs. Diaz next door"],
          ["friend", "Friend in another town", "Aunt Rosa, 555-0177"],
          ["bag", "Bag to take", "By the front door"],
          ["fire", "If there’s a fire", "Get out. Stay out. Then call 911"],
          ["practice", "We practice", "First Sunday, spring and fall"]
        ]
      },
      tasks: [
        {
          ask: "The front door is blocked. Where could you go?",
          ok: ["ways"],
          hint: "Look for the ways out.",
          say: "The kitchen door is the second way out."
        },
        {
          ask: "You’re outside. Where do you wait for the others?",
          ok: ["meet"],
          hint: "Look for where to meet.",
          say: "At the big tree. Then everyone can be counted."
        },
        {
          ask: "Omar isn’t home. Who helps on the stairs?",
          ok: ["who"],
          hint: "Look for who helps.",
          say: "Mrs. Diaz next door. A second person is a good idea."
        },
        {
          ask: "There’s a fire. What comes first?",
          ok: ["fire"],
          hint: "Look for “fire.”",
          say: "Get out first, and stay out. Then call 911 from outside."
        }
      ],
      then: {
        ask: "Would you like to do something about your own home?",
        choices: [
          { label: "Ask someone to make a plan with me", say: "A plan works best when everyone at home knows it." },
          { label: "Find two ways out of my room", say: "Look at the door, and then for a second way." },
          { label: "Not now", say: "That’s fine. This was just reading." }
        ]
      },
      sources: [
        ["Ready.gov: practice your home fire escape plan", "https://www.ready.gov/home-fire-escape-plan"],
        [
          "U.S. Fire Administration: home fire escape plans",
          "https://www.usfa.fema.gov/prevention/home-fires/prepare-for-fire/home-fire-escape-plans/"
        ]
      ]
    }
  ]
});
if (typeof module === "object" && module.exports) module.exports = kitsHome;
