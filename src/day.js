/** My day schedule domain: the AccessFlow visual schedule (Now/Next, First/Then and picture steps)
 * Pure data and rules; ui-day.js owns rendering and storage access. What someone changes just for today is in day-changes.js.
 *
 * A day has `rows` (today's activities, in order). When today differs from other days, `usual` has the rows of a usual day.
 * On the next date the usual day is back. `aside` are activities that don't happen today, `keep` the breaks that stay where
 * they are, `next` an order planned for one date, and `cues` someone's own short words for a step. */
(() => {
  "use strict";
  // Practice game entries used by the Places and Play home tiles. Launch ids are stable.
  const catalog = [
    ["cafe", "Visit the café", "cafe", "sun"],
    ["friend", "Talk with Morgan", "talk", "mint"],
    ["bowling", "Go bowling", "bowling", "rose"],
    ["apartment", "My apartment", "home", "lilac"]
  ];
  const games = [
    ["snack", "Make a café snack", "cafe", "sun"],
    ["garden", "Potted plants", "calm", "mint"],
    ["shop", "Go grocery shopping", "town", "sky"],
    ["pet", "Play with a pet", "home", "lilac"]
  ];
  const choices = [...catalog, ...games];
  /** Every "Practice this" link must name one of these launch targets. */
  const practiceTargets = [
    ...choices.map(([id]) => id),
    "daily:laundry",
    "daily:tidy",
    "daily:shopping",
    "daily:travel",
    "daily:routine",
    "kitchen:sandwich",
    "kitchen:fruit",
    "kitchen:cereal",
    "skill:first-day",
    "skill:directions",
    "skill:bank",
    "skill:doctor",
    "skill:pharmacy",
    "skill:sick",
    "skill:food-gloves",
    "skill:retail-dates",
    "skill:cust-wet-floor",
    "skill:office-mail",
    "skill:land-gear",
    "skill:rx-pickup",
    "skill:salon-what",
    "skill:gym-desk",
    "skill:rest-order",
    "skill:movie-tickets",
    "skill:lib-shelve",
    "skill:laun-mix",
    "skill:gard-water",
    "skill:hosp-tray",
    "skill:recy-gear",
    "skill:bk-tray",
    "skill:cf-rush",
    "skill:th-seat2",
    "skill:cc-snack",
    "skill:dl-wrong",
    "skill:cp-eyes",
    "skill:eye-visit",
    "skill:blood-test",
    "skill:vaccine"
  ];

  const groups = [
    ["morning", "Morning"],
    ["home", "Home and chores"],
    ["food", "Meals"],
    ["work", "Work and program"],
    ["community", "Out in the community"],
    ["health", "Health and calm"],
    ["evening", "Evening and free time"]
  ];
  // Steps are written as "emoji label" pairs to keep the authored library compact and readable.
  const s = text => {
    const space = text.indexOf(" ");
    return Object.freeze({ emoji: text.slice(0, space), label: text.slice(space + 1) });
  };
  /** One library activity, frozen: its id, group, picture, name, summary, steps and the practice it links to. */
  const a = (id, group, emoji, label, summary, steps, practice) =>
    Object.freeze({ id, group, emoji, label, summary, steps: Object.freeze(steps.map(s)), ...(practice ? { practice } : {}) });
  // The first ten are AccessFlow's task-analysis templates, reworded for adults. The rest extend them to a full adult day.
  const library = Object.freeze([
    a("wake-up", "morning", "⏰", "Wake up", "Start the day at my own pace.", [
      "⏰ Turn off the alarm",
      "🛏️ Sit up in bed",
      "🙆 Stretch",
      "🚽 Use the bathroom",
      "💧 Drink some water"
    ]),
    a(
      "get-dressed",
      "morning",
      "👕",
      "Get dressed",
      "Put on clothes for the day.",
      ["👕 Choose a shirt", "👖 Put on pants", "🧦 Put on socks", "👟 Put on shoes", "🪞 Check the mirror"],
      "daily:routine"
    ),
    a("brush-teeth", "morning", "🪥", "Brush teeth", "Clean my teeth with a toothbrush and toothpaste.", [
      "🪥 Get my toothbrush",
      "🧴 Add toothpaste",
      "⬆️ Brush top teeth",
      "⬇️ Brush bottom teeth",
      "🚰 Rinse and spit"
    ]),
    a("shower", "morning", "🚿", "Take a shower", "Wash my hair and body.", [
      "🌡️ Set the water warm",
      "🧴 Wash my hair",
      "🧼 Wash my body",
      "🚿 Rinse off",
      "🧻 Dry with a towel"
    ]),
    a("groom", "morning", "🪞", "Get ready in the mirror", "Deodorant, hair and shaving if I want to.", [
      "🧴 Put on deodorant",
      "💇 Comb or brush my hair",
      "🪒 Shave if I want to",
      "🪞 Check the mirror"
    ]),
    a(
      "medication",
      "morning",
      "💊",
      "Take my medication",
      "Take medication with support, as directed.",
      ["👤 Check with my support person", "💊 Get my medication", "🥤 Get water", "✅ Take my medication", "📝 Mark it on my chart"],
      "skill:pharmacy"
    ),
    a("make-bed", "morning", "🛏️", "Make my bed", "Straighten the bed for the day.", [
      "🛏️ Pull up the sheet",
      "🟦 Pull up the blanket",
      "🛋️ Fluff the pillow",
      "✅ Look at my bed"
    ]),
    a(
      "breakfast",
      "food",
      "🥣",
      "Breakfast",
      "Eat the morning meal.",
      ["🪑 Sit at the table", "🥣 Get my food", "🥄 Use a spoon or fork", "😋 Eat", "🧽 Clean up"],
      "kitchen:cereal"
    ),
    a(
      "laundry",
      "home",
      "🧺",
      "Do laundry",
      "Wash, dry and put away clothes.",
      [
        "🧺 Sort light and dark clothes",
        "🫧 Put clothes and soap in the washer",
        "▶️ Start the washer",
        "🌀 Move clothes to the dryer",
        "👕 Fold and put away"
      ],
      "daily:laundry"
    ),
    a("dishes", "home", "🍽️", "Wash dishes", "Clean the dishes after a meal.", [
      "🚰 Fill the sink with warm water",
      "🫧 Add dish soap",
      "🧽 Scrub each dish",
      "💧 Rinse",
      "🍽️ Dry and put away"
    ]),
    a("clean-table", "home", "🧽", "Clean the table", "Clean up after a meal or activity.", [
      "🗑️ Throw trash away",
      "🧻 Get a wipe",
      "🧽 Wipe the table",
      "📦 Put items away",
      "✅ Look at the table"
    ]),
    a("trash", "home", "🗑️", "Take out the trash", "Empty the trash and put in a new bag.", [
      "🗑️ Tie the trash bag",
      "👐 Lift the bag out",
      "🚪 Carry it outside",
      "🚮 Put it in the bin",
      "🛍️ Put in a new bag"
    ]),
    a(
      "tidy",
      "home",
      "🧹",
      "Tidy my room",
      "Put things where they belong.",
      ["👕 Put clothes away", "📚 Put things on the shelf", "🗑️ Throw out trash", "🧹 Sweep or vacuum", "👀 Look around"],
      "daily:tidy"
    ),
    a(
      "water-plants",
      "home",
      "🪴",
      "Water the plants",
      "Give each plant a drink.",
      ["🚿 Fill the watering can", "🪴 Water each plant", "👀 Check the soil", "✅ Put the can away"],
      "garden"
    ),
    a(
      "pet-care",
      "home",
      "🐾",
      "Feed my pet",
      "Food, water and a hello.",
      ["🥣 Get the pet bowl", "🥫 Add food", "💧 Give fresh water", "🐾 Say hello to my pet"],
      "pet"
    ),
    a(
      "make-sandwich",
      "food",
      "🥪",
      "Make a sandwich",
      "Make a simple sandwich.",
      ["🧼 Wash my hands", "🍞 Get two slices of bread", "🧀 Add fillings", "🥪 Put the bread on top", "🍽️ Put it on a plate"],
      "kitchen:sandwich"
    ),
    a("pack-lunch", "food", "🍱", "Pack a lunch", "Get my lunch ready to take with me.", [
      "🍱 Get a lunch box",
      "🥪 Add my meal",
      "🍎 Add a snack",
      "💧 Add a drink",
      "🎒 Put it in my bag"
    ]),
    a("lunch", "food", "🍲", "Lunch", "Eat the midday meal.", [
      "🧼 Wash my hands",
      "🍲 Get my lunch",
      "🪑 Sit down to eat",
      "😋 Eat",
      "🧽 Clean up"
    ]),
    a(
      "snack",
      "food",
      "🍎",
      "Make a snack",
      "Choose and make a snack.",
      ["🧼 Wash my hands", "🍎 Choose a snack", "🍽️ Put it on a plate", "😋 Enjoy it"],
      "snack"
    ),
    a("cook", "food", "🍳", "Cook a simple meal", "Follow a recipe safely.", [
      "📖 Read the recipe",
      "🥕 Get the ingredients",
      "🔥 Cook with care",
      "⏲️ Check that it is done",
      "🍽️ Serve"
    ]),
    a("dinner", "food", "🍝", "Dinner", "Eat the evening meal.", [
      "🧼 Wash my hands",
      "🍽️ Set the table",
      "🍝 Serve the food",
      "😋 Eat",
      "🧽 Clear my plate"
    ]),
    a("ready-work", "work", "💼", "Get ready for work", "Have what I need before I leave.", [
      "👕 Put on work clothes",
      "🪪 Get my ID badge",
      "🍱 Get my lunch",
      "🔑 Get my keys",
      "🚪 Leave on time"
    ]),
    a(
      "bus",
      "work",
      "🚌",
      "Take the bus",
      "Ride the bus to where I am going.",
      [
        "🕒 Check the bus time",
        "🚏 Walk to the bus stop",
        "🔢 Check the bus number",
        "💳 Pay or show my pass",
        "🔔 Ring the bell for my stop"
      ],
      "daily:travel"
    ),
    a(
      "start-shift",
      "work",
      "⏱️",
      "Start my shift",
      "Arrive, check in and begin work.",
      ["👋 Say hello to my supervisor", "⏱️ Clock in", "🧥 Put my things away", "📋 Check my task list", "✅ Start my first task"],
      "skill:first-day"
    ),
    a("stock-shelves", "work", "📦", "Stock shelves", "Put new items on the shelf.", [
      "📦 Get the box",
      "🏷️ Match the label",
      "🔙 Move old items to the front",
      "➡️ Put new items in back",
      "🧹 Break down the box"
    ]),
    a(
      "dish-station",
      "work",
      "🍽️",
      "Run the dish station",
      "Wash dishes safely in a work kitchen.",
      [
        "🧼 Wash my hands",
        "🧤 Put on an apron and gloves",
        "🗑️ Scrape the plates",
        "🧺 Load the dish rack",
        "▶️ Run the dish machine",
        "🍽️ Put clean dishes away"
      ],
      "skill:food-gloves"
    ),
    a(
      "clean-restroom",
      "work",
      "🧽",
      "Clean a restroom",
      "Clean with the checklist and the right supplies.",
      [
        "🧤 Put on gloves",
        "⚠️ Put up the wet floor sign",
        "🧻 Fill paper and soap",
        "🚰 Clean sinks and mirrors",
        "🚽 Clean the toilets",
        "🧹 Mop the floor",
        "✅ Take the sign down when dry"
      ],
      "skill:cust-wet-floor"
    ),
    a(
      "sort-mail",
      "work",
      "📬",
      "Sort the mail",
      "Get the mail to the right people.",
      [
        "📥 Get the mail bin",
        "🔤 Sort by name",
        "📬 Put mail in each mailbox",
        "📦 Bring packages to the front desk",
        "📤 Take outgoing mail to the bin"
      ],
      "skill:office-mail"
    ),
    a(
      "mow-lawn",
      "work",
      "🌱",
      "Mow a lawn",
      "Mow safely and neatly.",
      [
        "🥽 Put on safety glasses and ear protection",
        "🔎 Check the yard for rocks and toys",
        "⛽ Check gas or battery",
        "↕️ Mow in straight rows",
        "🍂 Empty the bag",
        "🧽 Clean and put the mower away"
      ],
      "skill:land-gear"
    ),
    a(
      "fold-towels",
      "work",
      "🧺",
      "Fold towels",
      "Fold and stack towels neatly.",
      ["🧺 Get the towels", "↔️ Fold in half", "↕️ Fold in half again", "📚 Stack them neatly", "🔢 Count the stack"],
      "skill:directions"
    ),
    a("work-break", "work", "☕", "Take my work break", "Rest and come back on time.", [
      "⏱️ Check my break time",
      "🧥 Put my work down",
      "☕ Have a drink or snack",
      "🪑 Rest",
      "⏱️ Go back on time"
    ]),
    a("end-shift", "work", "🏁", "End my shift", "Finish up and head home.", [
      "🧹 Clean my work area",
      "📋 Tell my supervisor what I finished",
      "⏱️ Clock out",
      "🧥 Get my things",
      "👋 Say goodbye"
    ]),
    a("day-program", "work", "🏢", "Go to day program", "Arrive and choose my activities.", [
      "🎒 Get my bag",
      "🚐 Ride to program",
      "👋 Say hello",
      "📅 Check today's activities",
      "🙋 Choose what to join"
    ]),
    a(
      "grocery",
      "community",
      "🛒",
      "Grocery shopping",
      "Buy what is on my list.",
      ["📝 Make a list", "💵 Bring money or my card", "🛒 Get a cart", "✅ Find items on my list", "💳 Pay at the register"],
      "shop"
    ),
    a(
      "bank",
      "community",
      "🏦",
      "Go to the bank",
      "Do my banking safely.",
      ["🪪 Bring my ID and card", "🚶 Wait in line", "👋 Tell the teller what I need", "🧾 Check my receipt", "👛 Put money away safely"],
      "skill:bank"
    ),
    a(
      "doctor",
      "community",
      "🩺",
      "Doctor appointment",
      "Check in and talk about my health.",
      [
        "📅 Check the time",
        "🪪 Bring my ID and insurance card",
        "🗣️ Check in at the desk",
        "🪑 Wait to be called",
        "💬 Tell the doctor how I feel"
      ],
      "skill:doctor"
    ),
    a(
      "eye-visit",
      "community",
      "👓",
      "Eye exam",
      "See how well I see.",
      [
        "📅 Check the time",
        "👓 Bring my glasses",
        "🗣️ Check in at the desk",
        "🔤 Read the letters I can see",
        "🔅 Look at the light",
        "💧 Say yes or no to eye drops",
        "🕶️ Wear dark glasses home"
      ],
      "skill:eye-visit"
    ),
    a(
      "blood-test",
      "community",
      "💪",
      "Blood test",
      "A short test for my health.",
      [
        "💧 Drink water if my doctor says it’s okay",
        "🪪 Bring my ID and insurance card",
        "🗣️ Check in at the desk",
        "💬 Say what helps me",
        "🪑 Sit or lie down",
        "🌬️ Look away and breathe",
        "🩹 Hold the cotton on my arm",
        "🍎 Have a snack"
      ],
      "skill:blood-test"
    ),
    a(
      "vaccine-visit",
      "community",
      "🩹",
      "Vaccine visit",
      "I ask, I decide, then I rest.",
      [
        "💬 Ask my questions",
        "✅ Say yes, no or not today",
        "👕 Pull up my sleeve",
        "🌬️ Look away and breathe",
        "🩹 Get a bandage",
        "⏱️ Sit for 15 minutes",
        "🗣️ Tell someone if I feel sick"
      ],
      "skill:vaccine"
    ),
    a(
      "cafe",
      "community",
      "☕",
      "Go to the café",
      "Order a drink or food.",
      ["🚶 Get in line", "📋 Read the menu", "🗣️ Order", "💳 Pay", "🪑 Find a seat"],
      "cafe"
    ),
    a("walk", "community", "🚶", "Go for a walk", "Get outside and come back home.", [
      "👤 Tell someone where I am going",
      "👟 Put on shoes",
      "🧥 Get a jacket if needed",
      "🚪 Go outside",
      "🏠 Come home"
    ]),
    a(
      "bowling",
      "community",
      "🎳",
      "Go bowling",
      "Bowl with friends.",
      ["👟 Get bowling shoes", "⚖️ Pick a ball", "🎳 Take my turn", "👏 Cheer for others", "👟 Return the shoes"],
      "bowling"
    ),
    a(
      "pharmacy",
      "community",
      "💊",
      "Pick up my medicine",
      "Get my prescription at the pharmacy.",
      ["📅 Check the time", "🪪 Bring my ID and insurance card", "🚶 Wait in line", "💳 Pay", "🧾 Check my receipt"],
      "skill:rx-pickup"
    ),
    a(
      "haircut",
      "community",
      "💇",
      "Get a haircut",
      "Say what I want and pay with a tip.",
      ["📅 Check the time", "🗣️ Check in at the desk", "🪑 Wait to be called", "🪞 Check the mirror", "💳 Pay"],
      "skill:salon-what"
    ),
    a(
      "gym",
      "community",
      "🏋️",
      "Go to the gym",
      "Work out and clean up after.",
      ["👟 Put on sneakers", "🗣️ Check in at the desk", "🤸 Warm up", "🏃 Move my body", "🧘 Cool down", "💧 Drink some water"],
      "skill:gym-desk"
    ),
    a(
      "restaurant",
      "community",
      "🍽️",
      "Eat at a restaurant",
      "Get seated, order and pay.",
      ["🪑 Find a seat", "📋 Read the menu", "🗣️ Order", "🍽️ Eat", "💳 Pay"],
      "skill:rest-order"
    ),
    a(
      "movie",
      "community",
      "🎬",
      "Go to a movie",
      "Buy a ticket and enjoy the show.",
      ["📅 Check the time", "🚶 Get in line", "💳 Pay", "🪑 Find a seat", "😊 Enjoy it"],
      "skill:movie-tickets"
    ),
    a("shave", "morning", "🪒", "Shave", "Shave my face or legs safely, in private.", [
      "🚪 Close the door",
      "🧼 Wash my face",
      "🪒 Shave carefully",
      "💧 Rinse",
      "🧴 Dry with a towel"
    ]),
    a("wash-hair", "morning", "🧴", "Wash my hair", "Shampoo, rinse and dry.", [
      "🚪 Close the door",
      "🚿 Wet my hair",
      "🧴 Add shampoo",
      "💧 Rinse off",
      "🧴 Dry with a towel",
      "🪮 Comb or brush my hair"
    ]),
    a("period-care", "morning", "🩸", "Period care", "Change my pad in private.", [
      "🚪 Close the door",
      "🧼 Wash my hands",
      "🩲 Change my pad",
      "🗑️ Wrap the old pad and throw it away",
      "🧼 Wash my hands"
    ]),
    a("vacuum", "home", "🧹", "Vacuum", "Vacuum the floors.", [
      "🧸 Pick things up off the floor",
      "🔌 Plug in the vacuum",
      "🧹 Vacuum each room",
      "📦 Put the vacuum away"
    ]),
    a("bathroom-clean", "home", "🧽", "Clean the bathroom", "Sink, mirror, toilet and floor.", [
      "🧤 Put on gloves",
      "🪞 Clean sinks and mirrors",
      "🚽 Clean the toilets",
      "🧽 Wipe the counter",
      "🧼 Wash my hands"
    ]),
    a("hotel-room", "work", "🛏️", "Clean a hotel room", "Housekeeping: bed, towels, trash, floor.", [
      "🧤 Put on gloves",
      "🛏️ Pull up the sheet",
      "🛏️ Pull up the blanket",
      "🧺 Get the towels",
      "🗑️ Throw trash away",
      "🧹 Sweep or vacuum",
      "👀 Look around"
    ]),
    a("kennel-care", "work", "🐾", "Kennel care", "Animal care: food, water and a kind hello.", [
      "🧼 Wash my hands",
      "🥣 Get the pet bowl",
      "🥫 Add food",
      "💧 Give fresh water",
      "👋 Say hello",
      "🧼 Wash my hands"
    ]),
    a("pack-orders", "work", "📦", "Pack orders", "Packaging: match, count and stack.", [
      "📋 Check my task list",
      "📦 Get the box",
      "🏷️ Match the label",
      "🔢 Count the stack",
      "📚 Stack them neatly"
    ]),
    a("car-wash-shift", "work", "🚗", "Car wash shift", "Wash and dry each car.", [
      "👕 Put on work clothes",
      "🚿 Spray the car",
      "🧽 Scrub with a soft sponge",
      "💧 Rinse",
      "🧴 Dry with a towel"
    ]),
    a(
      "library-shift",
      "work",
      "📚",
      "Shelve library books",
      "Put each book back in its place.",
      [
        "📋 Check my task list",
        "🛒 Get the book cart",
        "🏷️ Match the label",
        "📚 Put the book on the shelf",
        "🙋 Ask about any I’m not sure of"
      ],
      "skill:lib-shelve"
    ),
    a(
      "laundry-shift",
      "work",
      "🧺",
      "Laundry shift",
      "Sort, wash and fold. Keep each order apart.",
      [
        "🏷️ Match the label",
        "👖 Check each pocket",
        "🧺 Load the washer",
        "🌬️ Move it to the dryer",
        "👕 Fold the clothes",
        "🏷️ Put the tag on the bag"
      ],
      "skill:laun-mix"
    ),
    a(
      "garden-shift",
      "work",
      "🪴",
      "Garden center shift",
      "Water plants and help shoppers.",
      [
        "📋 Check my task list",
        "💧 Fill the watering can",
        "🪴 Water the plants on my list",
        "🛒 Load a cart for a shopper",
        "🧹 Sweep the floor"
      ],
      "skill:gard-water"
    ),
    a(
      "hospital-shift",
      "work",
      "🍽️",
      "Hospital food service",
      "Bring the right tray to the right person.",
      [
        "🧼 Wash my hands",
        "📋 Read the tray card",
        "👀 Check the food on the tray",
        "👋 Ask the person’s name",
        "🍽️ Put the tray down",
        "🧼 Wash my hands again"
      ],
      "skill:hosp-tray"
    ),
    a(
      "recycling-shift",
      "work",
      "📦",
      "Recycling shift",
      "Wear my gear, then sort.",
      [
        "🧤 Put on gloves and a vest",
        "👀 Look for the red stop button",
        "📦 Sort cans, paper and plastic",
        "🙋 Tell someone about sharp things",
        "🧼 Wash my hands"
      ],
      "skill:recy-gear"
    ),
    a(
      "bakery-shift",
      "work",
      "🍞",
      "Bakery shift",
      "Hot trays, clean hands and the right order in each box.",
      [
        "🧼 Wash my hands",
        "🧤 Put on an apron and gloves",
        "🧤 Use the long mitts for hot trays",
        "📋 Read the order slip",
        "📦 Pack the box",
        "🏷️ Put a label on it"
      ],
      "skill:bk-tray"
    ),
    a(
      "cafe-shift",
      "work",
      "☕",
      "Shift at the café",
      "Read each order, make it and call out the name.",
      ["🧼 Wash my hands", "🏷️ Read the sticker on the cup", "☕ Make the drink", "🗣️ Say the name out loud", "🧽 Wipe the tables"],
      "skill:cf-rush"
    ),
    a(
      "theater-shift",
      "work",
      "🎟️",
      "Theater shift",
      "Check tickets, help people and clean between shows.",
      [
        "👕 Put on work clothes",
        "👀 Check the room and the day on each ticket",
        "👋 Help people find a seat",
        "🧹 Sweep the floor",
        "🗑️ Pick up the trash"
      ],
      "skill:th-seat2"
    ),
    a(
      "childcare-shift",
      "work",
      "🧸",
      "Child care shift",
      "Play and clean up. There is always a teacher in the room.",
      [
        "🧼 Wash my hands",
        "📋 Read the food list on the wall",
        "📖 Read a book with the children",
        "🧼 Wash the toys",
        "🗣️ Tell the teacher what I saw"
      ],
      "skill:cc-snack"
    ),
    a(
      "delivery-shift",
      "work",
      "🚐",
      "Delivery shift",
      "The right box to the right door, with a partner.",
      [
        "📋 Check my task list",
        "📦 Load the van. Last stop goes in first",
        "👀 Find the right number",
        "🤝 Lift heavy things with a partner",
        "📱 Take a picture at the door"
      ],
      "skill:dl-wrong"
    ),
    a(
      "computer-shift",
      "work",
      "💻",
      "Scanning and typing shift",
      "Scan, type, save and rest my eyes.",
      ["📋 Check my task list", "📄 Scan each page", "✍️ Type the names into the list", "💾 Save my work", "👀 Look far away for a moment"],
      "skill:cp-eyes"
    ),
    a("prep-veg", "work", "🥕", "Prep vegetables", "Kitchen prep: wash, cut safely, label.", [
      "🧼 Wash my hands",
      "🧤 Put on an apron and gloves",
      "📋 Read the recipe",
      "🔪 Cut the vegetables safely",
      "🧽 Clean my work area"
    ]),
    a("lock-up", "evening", "🔑", "Before bed safety check", "Lock up and check the stove.", [
      "🔑 Lock the front door",
      "🍳 Check the stove is off",
      "💡 Turn off the lights",
      "🔌 Charge my phone",
      "🔑 Put my keys in the same place"
    ]),
    a(
      "call-friend",
      "community",
      "📞",
      "Call a friend",
      "Catch up with someone I know.",
      ["📱 Find their name", "📞 Call", "👋 Say hello and my name", "💬 Talk and listen", "👋 Say goodbye"],
      "friend"
    ),
    a("wash-hands", "health", "🧼", "Wash my hands", "Wash with soap and water.", [
      "🚰 Turn on the water",
      "🧼 Get soap",
      "👏 Rub hands for 20 seconds",
      "💧 Rinse",
      "🧻 Dry"
    ]),
    a("break", "health", "⏸️", "Take a break", "Rest until I am ready.", [
      "🙋 Ask for a break",
      "🛋️ Go to a quiet place",
      "🌬️ Breathe slowly",
      "⏲️ Rest",
      "✅ Come back when I am ready"
    ]),
    a("breathe", "health", "🌬️", "Calm breathing", "Slow breaths to feel calmer.", [
      "🪑 Sit comfortably",
      "👃 Breathe in slowly",
      "✋ Hold for a moment",
      "🌬️ Breathe out slowly",
      "🔁 Do it three times"
    ]),
    a("exercise", "health", "🏃", "Exercise", "Move my body.", [
      "👟 Put on sneakers",
      "💧 Get water",
      "🙆 Warm up",
      "🏃 Move my body",
      "🧘 Cool down"
    ]),
    a("therapy", "health", "💬", "Therapy or speech session", "Work on my goals with my therapist.", [
      "🚪 Go to the room",
      "👋 Greet my therapist",
      "💬 Use words, my device, signs or pictures",
      "🎯 Practice together",
      "👋 Say goodbye"
    ]),
    a(
      "free-time",
      "evening",
      "🎮",
      "Free time",
      "Do something I enjoy.",
      ["🤔 Choose what I want to do", "🎮 Enjoy it", "⏱️ Check the time", "✅ Put things away"],
      "apartment"
    ),
    a("reading", "evening", "📖", "Read or listen to a book", "Enjoy a book or audiobook.", [
      "📍 Find a comfy spot",
      "📖 Get my book",
      "👂 Read or listen",
      "🔖 Mark my page",
      "✅ Put the book away"
    ]),
    a("plan-tomorrow", "evening", "📅", "Plan tomorrow", "Get ready for the next day.", [
      "📅 Look at tomorrow",
      "👕 Choose my clothes",
      "🎒 Pack my bag",
      "⏰ Set my alarm"
    ]),
    a("bedtime", "evening", "🌙", "Get ready for bed", "Wind down for sleep.", [
      "🛁 Wash up",
      "🪥 Brush teeth",
      "👕 Put on pajamas",
      "📱 Charge my phone",
      "💡 Turn off the light"
    ])
  ]);
  const starterIds = Object.freeze(["get-dressed", "breakfast", "brush-teeth", "bus", "lunch", "laundry", "free-time", "bedtime"]);

  // Closed picture set for activities people make themselves. Plain names double as alt text.
  const pictures = Object.freeze(
    [
      ["⭐", "Star"],
      ["✅", "Check"],
      ["🏠", "Home"],
      ["🛏️", "Bed"],
      ["🚿", "Shower"],
      ["🪥", "Toothbrush"],
      ["👕", "Shirt"],
      ["👟", "Shoes"],
      ["🧼", "Soap"],
      ["💊", "Medicine"],
      ["🍽️", "Plate"],
      ["🥣", "Bowl"],
      ["🥪", "Sandwich"],
      ["🍎", "Apple"],
      ["☕", "Cup"],
      ["💧", "Water"],
      ["🧺", "Laundry basket"],
      ["🧹", "Broom"],
      ["🧽", "Sponge"],
      ["🗑️", "Trash"],
      ["🪴", "Plant"],
      ["🐾", "Pet"],
      ["🛒", "Cart"],
      ["💵", "Money"],
      ["💳", "Card"],
      ["🏦", "Bank"],
      ["🩺", "Doctor"],
      ["🚌", "Bus"],
      ["🚗", "Car"],
      ["🚶", "Walk"],
      ["💼", "Work bag"],
      ["⏱️", "Clock"],
      ["📋", "List"],
      ["📦", "Box"],
      ["📞", "Phone"],
      ["💬", "Talk"],
      ["👋", "Wave"],
      ["🙋", "Raise hand"],
      ["🌬️", "Breath"],
      ["⏸️", "Pause"],
      ["🎮", "Game"],
      ["📖", "Book"],
      ["🎵", "Music"],
      ["🎨", "Art"],
      ["🏃", "Exercise"],
      ["🌳", "Tree"],
      ["🌙", "Moon"],
      ["📅", "Calendar"]
    ].map(pair => Object.freeze(pair))
  );
  const pictureSet = new Set(pictures.map(([emoji]) => emoji));
  const MAX_TEXT = 40,
    MAX_STEPS = 8,
    MAX_CUSTOM = 20,
    MAX_CUE = 24;

  /** Look up a library or person-made activity by id. */
  function find(id, custom = []) {
    return library.find(item => item.id === id) || custom.find(item => item.id === id);
  }
  /** A schedule row copies display fields so a later library change cannot rewrite today's view. */
  const rowFor = (item, completed = false) => ({
    id: item.id,
    label: item.label,
    emoji: item.emoji,
    steps: item.steps,
    completed,
    ...(item.practice ? { practice: item.practice } : {})
  });
  /**
   * A row that isn't an activity. Open time ("gap-1") has nothing planned and never needs Done: `completed` lets the day go
   * on past it, and `over` says that it has. A choice ("choice-1") waits for someone to pick one of its two `options`.
   */
  function special(id, more, custom) {
    if (/^gap-\d$/.test(id)) return { id, kind: "gap", label: "Open time", emoji: "🌤️", steps: [], completed: true, over: more === true };
    const two = /^choice-\d$/.test(id) && Array.isArray(more) ? more.map(other => find(other, custom)) : [];
    if (two.length !== 2 || !two[0] || !two[1] || two[0] === two[1]) return null;
    return {
      id,
      kind: "choice",
      label: two[0].label + " or " + two[1].label,
      emoji: "🔀",
      options: more.slice(),
      steps: [],
      completed: false
    };
  }
  const initial = () => starterIds.map(id => rowFor(find(id)));

  /** Whether this is still the day the app comes with: nobody has added, removed, moved or finished anything. */
  const isExample = day =>
    !day.usual &&
    !day.custom?.length &&
    day.rows.length === starterIds.length &&
    day.rows.every((row, i) => row.id === starterIds[i] && !row.completed);

  /** Removed items retain completion for this day. Re-adding appends the same row. */
  function includeActivity(rows, removed, id, include, custom = []) {
    const item = find(id, custom);
    if (!item || typeof include !== "boolean") throw Error("Invalid activity selection");
    const row = rows.find(entry => entry.id === id);
    if (!!row === include) return { rows, removed };
    if (!include) return { rows: rows.filter(entry => entry !== row), removed: [...removed, row] };
    const restored = removed.find(entry => entry.id === id) || rowFor(item);
    return { rows: [...rows, restored], removed: removed.filter(entry => entry.id !== id) };
  }

  /** Keep stable IDs and allow deferral without marking a task complete. */
  function change(rows, id, command) {
    const item = rows.find(row => row.id === id);
    if (!item) throw Error("Unknown activity");
    if (command === "later") return [...rows.filter(row => row !== item), item];
    if (command !== "toggle") throw Error("Unknown schedule command");
    return rows.map(row => (row === item ? { ...row, completed: !row.completed } : row));
  }

  /** Select the first unfinished row and its successor without modifying the schedule.
   * The First/Then view deliberately shows the immediate following row, even if completed.
   * The daily focus view instead previews the next unfinished row.
   */
  function getFirstThenActivities(activities, { nextIncomplete = false } = {}) {
    const firstIndex = activities.findIndex(activity => !activity.completed);

    if (firstIndex === -1) {
      return {
        first: null,
        then: null,
        allDone: activities.length > 0
      };
    }

    let nextIndex = firstIndex + 1;
    if (nextIncomplete) {
      // Skip activities that are already done, to find the one after Now. Open time is worth knowing about, so it counts.
      while (nextIndex < activities.length && activities[nextIndex].completed && !activities[nextIndex].kind) {
        nextIndex += 1;
      }
    }

    return {
      first: activities[firstIndex] ?? null,
      then: activities[nextIndex] ?? null,
      allDone: false
    };
  }

  /** The open time someone is in: right before the first activity that isn't done, until that one begins. */
  function openNow(rows) {
    const gap = rows[rows.findIndex(row => !row.completed) - 1];
    return gap?.kind === "gap" && !gap.over ? gap : null;
  }
  /** Where an activity is now, by what comes before and after it (878): "Lunch is now first, before Laundry. 1 of 5." */
  function placeWords(labels, at) {
    const before = labels[at - 1],
      after = labels[at + 1],
      where =
        before && after
          ? "between " + before + " and " + after
          : after
            ? "first, before " + after
            : before
              ? "last, after " + before
              : "on its own";
    return labels[at] + " is now " + where + ". " + (at + 1) + " of " + labels.length + ".";
  }

  /** Reorder by stable identity without rewriting activity records. */
  function moveActivity(rows, id, step) {
    const index = rows.findIndex(row => row.id === id);
    if (step !== 1 && step !== -1) throw Error("Invalid move");
    const target = index + step;
    if (index < 0 || target < 0 || target >= rows.length) return rows;
    const next = rows.slice();
    [next[target], next[index]] = [next[index], next[target]];
    return next;
  }

  /** Puts one row where it stands in another order: after the nearest earlier row that both have, or first. */
  function placeLike(rows, order, id) {
    const row = rows.find(r => r.id === id),
      rest = rows.filter(r => r !== row),
      ids = order.map(r => r.id),
      before = ids
        .slice(0, ids.indexOf(id))
        .reverse()
        .find(other => rest.some(r => r.id === other)),
      at = before ? rest.findIndex(r => r.id === before) + 1 : 0;
    return row ? [...rest.slice(0, at), row, ...rest.slice(at)] : rows;
  }

  /** Clamp a step position; returning the step keeps the renderer free of index arithmetic. */
  function stepAt(row, index) {
    const total = row.steps.length;
    const i = Math.min(Math.max(Math.trunc(Number(index)) || 0, 0), total - 1);
    return { index: i, total, step: row.steps[i], first: i === 0, last: i === total - 1 };
  }

  const cleanText = value => (typeof value === "string" ? value.replace(/\s+/g, " ").trim() : "");
  /** Validate a person-made activity. Pictures come from the closed set; text is length-limited. */
  function checkActivity(label, emoji, steps) {
    const name = cleanText(label);
    if (!name || name.length > MAX_TEXT) throw Error("Give the activity a short name.");
    if (!pictureSet.has(emoji)) throw Error("Choose a picture for the activity.");
    if (!Array.isArray(steps) || !steps.length || steps.length > MAX_STEPS) throw Error("Add between 1 and " + MAX_STEPS + " steps.");
    /** Each step needs short words and a known picture; otherwise the whole activity is refused with a message. */
    const clean = steps.map(step => {
      const text = cleanText(step?.label);
      if (!text || text.length > MAX_TEXT || !pictureSet.has(step?.emoji)) throw Error("Each step needs a short name and a picture.");
      return Object.freeze({ label: text, emoji: step.emoji });
    });
    return { label: name, emoji, steps: Object.freeze(clean) };
  }
  /** Create a person-made activity with the next free custom id. */
  function makeCustom(label, emoji, steps, custom = []) {
    if (custom.length >= MAX_CUSTOM) throw Error("Remove one of your own activities first.");
    const next = 1 + Math.max(0, ...custom.map(item => Number(/^custom-(\d+)$/.exec(item.id)?.[1] || 0)));
    return Object.freeze({ id: "custom-" + next, group: "mine", summary: "My own activity.", ...checkActivity(label, emoji, steps) });
  }

  /** Local calendar day; done marks only carry over within the same day. */
  function dateKey(date) {
    const pad = n => String(n).padStart(2, "0");
    return date.getFullYear() + "-" + pad(date.getMonth() + 1) + "-" + pad(date.getDate());
  }
  const views = ["full", "pair", "focus"];
  const idsOf = rows => rows.map(row => row.id);
  /**
   * Only ids, done marks, the view, person-made activities and someone's own short words cross the storage boundary. What is
   * different today is written only when there is something to write, so a plain day looks as it always did.
   */
  function savePlan(day, date) {
    const today = {
      ...(day.usual ? { usual: idsOf(day.usual) } : {}),
      ...(day.planned ? { planned: true } : {}),
      ...(day.aside?.length ? { aside: day.aside.map(a => [a.row.id, a.prev, a.next]) } : {}),
      ...(day.keep?.length ? { keep: day.keep } : {}),
      ...(day.next ? { next: day.next } : {}),
      ...(Object.keys(day.cues || {}).length ? { cues: day.cues } : {})
    };
    return JSON.stringify({
      version: 2,
      date: dateKey(date),
      view: day.view,
      /** [id, done], and for some rows a third part: what it stands in for today, or the two activities to pick from. */
      rows: day.rows.map(row => [
        row.id,
        row.kind === "gap" ? !!row.over : !!row.completed,
        ...(row.options || row.instead ? [row.options || row.instead] : [])
      ]),
      ...today,
      /** Each activity someone made, with its steps as [words, picture] pairs. */
      custom: (day.custom || []).map(item => ({
        id: item.id,
        label: item.label,
        emoji: item.emoji,
        steps: item.steps.map(step => [step.label, step.emoji]),
        ...(Number.isInteger(item.either) ? { either: item.either } : {})
      }))
    });
  }
  /** Never throws: unreadable data falls back to the starter day with a warning; bad entries are dropped. */
  function restorePlan(raw, date) {
    const fresh = warning => ({ ...newDay(), ...(warning ? { warning } : {}) });
    let data;
    try {
      data = JSON.parse(raw);
    } catch {
      return fresh("Could not read the saved day. Showing the starter day.");
    }
    if (!data || data.version !== 2 || !Array.isArray(data.rows)) return fresh("Could not read the saved day. Showing the starter day.");
    const custom = [];
    // Keep each saved activity someone made, if it has a good id, no twin and steps that pass the same checks as new ones.
    for (const item of Array.isArray(data.custom) ? data.custom.slice(0, MAX_CUSTOM) : []) {
      if (!/^custom-\d+$/.test(item?.id) || custom.some(other => other.id === item.id) || !Array.isArray(item.steps)) continue;
      try {
        const checked = checkActivity(
          item.label,
          item.emoji,
          item.steps.map(step => (Array.isArray(step) ? { label: step[0], emoji: step[1] } : null))
        );
        // Two of its steps can go in either order (712), if both are there.
        const either =
          Number.isInteger(item.either) && item.either >= 0 && item.either < checked.steps.length - 1 ? { either: item.either } : {};
        custom.push(Object.freeze({ id: item.id, group: "mine", summary: "My own activity.", ...checked, ...either }));
      } catch {
        /* drop invalid person-made activities */
      }
    }
    const now = dateKey(date),
      sameDay = data.date === now;
    /** Rows in their saved order. Unknown and repeated activities are left out, and done marks count only on the same day. */
    const build = list => {
      const rows = [];
      // An entry is an id, or [id, done, more].
      for (const entry of Array.isArray(list) ? list : []) {
        const [id, done, more] = Array.isArray(entry) ? entry : [entry],
          item = find(id, custom);
        if (rows.some(row => row.id === id)) continue;
        if (item) rows.push({ ...rowFor(item, sameDay && done === true), ...(sameDay && find(more, custom) ? { instead: more } : {}) });
        else if (sameDay) rows.push(...[special(String(id), more ?? done, custom)].filter(Boolean));
      }
      return rows;
    };
    // On another date the usual day is back, or the order someone planned for that date (720).
    const usual = Array.isArray(data.usual) ? build(data.usual) : null,
      tomorrow = !sameDay && data.next?.date === now ? build(data.next.ids) : [],
      planned = tomorrow.length ? tomorrow : null,
      saved = build(data.rows),
      rows = sameDay ? saved : planned || usual || saved,
      later = data.next?.date > now && build(data.next.ids).length ? { date: data.next.date, ids: idsOf(build(data.next.ids)) } : null,
      /** An activity that doesn't happen today, and what was around it. */
      aside = (sameDay && Array.isArray(data.aside) ? data.aside : [])
        .filter(a => Array.isArray(a) && find(a[0], custom) && !rows.some(row => row.id === a[0]))
        .map(([id, prev, next]) => ({ row: rowFor(find(id, custom)), prev: prev || null, next: next || null })),
      /** Short words of my own for a step: "laundry:0" is the first step of Do laundry. */
      cues = Object.entries(data.cues || {}).filter(
        ([k, words]) => /^[\w-]+:\d$/.test(k) && find(k.slice(0, -2), custom) && cleanText(words) && words.length <= MAX_CUE
      );
    return {
      ...newDay(),
      rows,
      view: views.includes(data.view) ? data.view : "full",
      custom,
      usual: sameDay ? usual : planned && (usual || saved),
      planned: !!planned || (sameDay && !!usual && data.planned === true),
      aside,
      keep: (Array.isArray(data.keep) ? data.keep : []).filter(id => [...rows, ...(usual || saved)].some(row => row.id === id)),
      next: later,
      cues: Object.fromEntries(cues)
    };
  }
  /** The day the app comes with, with nothing changed. */
  const newDay = () => ({
    rows: initial(),
    removed: [],
    view: "full",
    custom: [],
    usual: null,
    planned: false,
    aside: [],
    keep: [],
    next: null,
    cues: {}
  });

  const api = {
    catalog,
    games,
    choices,
    practiceTargets,
    groups,
    library,
    starterIds,
    isExample,
    pictures,
    find,
    initial,
    includeActivity,
    change,
    getFirstThenActivities,
    moveActivity,
    placeWords,
    stepAt,
    makeCustom,
    dateKey,
    savePlan,
    restorePlan,
    placeLike,
    rowFor,
    special,
    openNow,
    newDay,
    idsOf,
    cleanText,
    MAX_CUE
  };
  if (typeof module !== "undefined") module.exports = api;
  else globalThis.dayKit = api;
})();
