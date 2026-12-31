/** job-shadow.js — Follow someone through a day at work before you try it (roadmap item 170). Six cards for each job, with
 * something good and something hard in every one. What you say about it sorts the Career explorer. */
const jobShadow = (() => {
  "use strict";
  const KEY = "practiceworld.job-likes.v1";
  // [time, what happens]. The kind says which card is the good part and which is the hard part.
  const kinds = Object.freeze(["morning", "work", "busy", "hard", "good", "end"]);
  /** One job to follow, frozen: who does it, what they do and the cards of their day in order. */
  const d = (id, person, doing, ...cards) =>
    Object.freeze({
      id,
      person,
      doing,
      cards: Object.freeze(cards.map(([time, text], i) => Object.freeze({ time, text, kind: kinds[i] })))
    });
  const days = Object.freeze([
    d(
      "stocker",
      "Casey",
      "box",
      ["7:00", "Casey starts early. The store is quiet, and the boxes are waiting."],
      ["7:30", "Casey opens boxes and puts cans on the shelf. Old ones go in front."],
      ["11:00", "Shoppers come. Every few minutes, someone asks, “Where is the rice?”"],
      ["12:00", "The boxes are heavy, and Casey’s back is tired. Casey uses a cart and asks for help."],
      ["1:30", "The shelf is full and straight. “That’s my favorite part,” says Casey."],
      ["3:00", "Casey clocks out and buys dinner with the staff discount."]
    ),
    d(
      "dishwasher",
      "Sam",
      "tray",
      ["10:00", "Sam puts on an apron and fills the sink. The kitchen smells like soup."],
      ["10:30", "Sam scrapes, rinses and loads the machine. It’s the same steps each time."],
      ["12:30", "Lunch! Plates come in fast. There’s no time to talk."],
      ["1:00", "It’s hot and loud, and Sam’s hands get wet. Gloves help."],
      ["2:30", "Everyone in the kitchen eats together. The cook makes Sam’s favorite."],
      ["4:00", "Every plate is clean. Sam turns off the lights."]
    ),
    d(
      "library-page",
      "Jordan",
      "book",
      ["9:00", "Jordan fills a cart with books that came back."],
      ["9:30", "Jordan puts each book where it goes. A, B, C."],
      ["3:30", "School is out. The library fills up."],
      ["4:00", "Someone talks loudly on the phone. Jordan has to ask them to go outside."],
      ["4:30", "A boy finds the book he wanted. Jordan showed him where to look."],
      ["6:00", "Jordan checks every table and says good night."]
    ),
    d(
      "laundry",
      "Rosa",
      "basket",
      ["8:00", "Rosa opens the doors and wipes the machines."],
      ["8:30", "Rosa sorts clothes by color and starts six washers."],
      ["11:00", "All the dryers stop at the same time. Rosa folds as fast as she can."],
      ["1:00", "A sock is missing, and the customer is upset. Rosa looks in every machine."],
      ["2:00", "Warm towels, soft music and a cup of tea. “This is nice,” says Rosa."],
      ["4:00", "Rosa ties the last bag and puts the name on it."]
    ),
    d(
      "animal-care",
      "Gus",
      "can",
      ["7:00", "The dogs bark when Gus comes in. They know it’s breakfast."],
      ["7:30", "Gus reads each card. This dog gets one cup. That one gets a pill, too."],
      ["10:00", "Gus cleans every room and walks four dogs."],
      ["11:00", "One dog is scared and growls. Gus steps back and gets a helper."],
      ["1:00", "A family takes the brown dog home. Gus waves until the car is gone."],
      ["3:00", "Gus washes his hands and goes home. His shoes have hair on them."]
    ),
    d(
      "office-assistant",
      "Pat",
      "clipboard",
      ["8:30", "Pat makes coffee and turns on the lights."],
      ["9:00", "Pat answers the phone. “Good morning! Who would you like to talk to?”"],
      ["11:00", "The phone rings, the copier beeps and someone needs a pen."],
      ["11:30", "A caller is angry. Pat stays calm and gets the manager."],
      ["2:00", "Pat puts every folder in its place. It looks great."],
      ["4:30", "Pat writes a list for tomorrow and turns off the lights."]
    ),
    d(
      "barista",
      "Riley",
      "cup",
      ["6:00", "It’s dark outside. Riley grinds the first coffee."],
      ["6:30", "Riley makes a tea, a latte and a hot chocolate."],
      ["8:00", "The line goes out the door. Riley writes each name on a cup."],
      ["8:30", "Riley makes the wrong drink. “I’m sorry. I’ll make you a new one.”"],
      ["10:00", "A man comes every day. Riley knows his order before he says it."],
      ["2:00", "Riley wipes the counter. There’s still a lot of the day left."]
    ),
    d(
      "landscaper",
      "Drew",
      "can",
      ["7:00", "Drew loads the truck: gloves, rakes and lots of water."],
      ["7:30", "Drew mows in straight lines. He wears ear protection."],
      ["11:00", "Three yards before lunch. The team works side by side."],
      ["1:00", "The sun is hot. Drew drinks water and rests in the shade."],
      ["2:00", "The garden looks beautiful, and people stop to look."],
      ["3:30", "Drew cleans the tools. He is tired and will sleep well."]
    ),
    d(
      "recycling",
      "Kwame",
      "box",
      ["6:00", "Kwame puts on gloves, a vest and ear protection."],
      ["6:15", "The line starts to move. Cans go here, paper goes there."],
      ["9:00", "It moves fast. Kwame looks at one thing at a time."],
      ["10:00", "There’s broken glass on the line. Kwame pushes the red stop button."],
      ["12:00", "“We saved all that from the trash,” says Kwame. He points to a big pile."],
      ["2:00", "Kwame takes off the gear and washes up."]
    ),
    d(
      "hospital-food",
      "Mei",
      "tray",
      ["6:30", "Mei washes her hands and puts on a hair net."],
      ["7:00", "Mei reads each card: soft food, no salt, no nuts."],
      ["8:00", "Forty trays go out in one hour."],
      ["8:30", "A man says no to his food. Mei doesn’t argue. She tells the nurse."],
      ["9:00", "A woman says, “You’re the first smile I’ve seen today.”"],
      ["2:00", "Mei wipes the carts and checks tomorrow’s list."]
    ),
    d(
      "bakery-helper",
      "Lena",
      "tray",
      ["4:30", "It’s still dark. Lena takes the first bus."],
      ["5:00", "Lena puts rolls on trays. The oven is already hot."],
      ["7:00", "The doors open. Twenty people want coffee cake."],
      ["9:00", "It’s very warm in here. Lena drinks water and stands by the back door."],
      ["10:00", "A little girl gets a warm roll and does a dance."],
      ["11:30", "Lena goes home for a nap. She has the whole afternoon."]
    ),
    d(
      "childcare-helper",
      "Amina",
      "book",
      ["8:00", "Amina looks at the list on the wall: who is here, who can’t eat what."],
      ["8:30", "Amina builds a tower with three children. It falls down. They cheer."],
      ["10:00", "Snack time. Eight cups, eight names, two spills."],
      ["11:00", "Two children cry at the same time. Amina calls the other teacher."],
      ["12:30", "Nap time. One child holds Amina’s hand until he sleeps."],
      ["3:00", "Amina washes the toys. Her back is tired."]
    ),
    d(
      "data-clerk",
      "Lee",
      "phone",
      ["9:00", "Lee turns on the computer and picks up a pile of paper."],
      ["9:15", "Lee scans page after page. It’s quiet. He listens to music."],
      ["11:00", "Three people need their papers right now."],
      ["1:00", "Lee’s eyes hurt. He stands up and looks out the window."],
      ["3:00", "The pile is gone. Lee likes an empty desk."],
      ["4:00", "Lee locks up the private papers and goes home."]
    )
  ]);
  const find = id => days.find(x => x.id === id) || null;
  const answers = Object.freeze([
    ["yes", "I’d like to try it", "👍"],
    ["maybe", "Maybe", "🤔"],
    ["no", "Not for me", "👎"]
  ]);
  /** A task the worker tried, their own example, and one short practice with support. No preview writes to the work log. */
  const examples = {
    stocker: [
      "sort",
      "Stocking cans",
      "I use the picture on the shelf to find the right spot.",
      "A cart brings two cans. Where does the older one go?",
      "In front",
      "Behind",
      "The shelf card shows the older can in front."
    ],
    dishwasher: [
      "clean",
      "Washing plates",
      "I put plates in one rack and cups in another.",
      "A plate is ready for the rack. Which one?",
      "Plates",
      "Cups",
      "Sam points to the picture of a plate."
    ],
    "library-page": [
      "sort",
      "Shelving books",
      "I check the first letter on each book.",
      "The books go in ABC order. Which goes first?",
      "Brown",
      "Smith",
      "Jordan shows the alphabet. B comes before S."
    ],
    laundry: [
      "sort",
      "Sorting clothes",
      "I put dark shirts in a basket with a dark sign.",
      "A dark shirt needs a basket. Which sign matches?",
      "Dark",
      "Light",
      "Rosa holds up a sign the same color as the shirt."
    ],
    "animal-care": [
      "cards",
      "Reading feeding cards",
      "I match the photo of the dog to the photo on the card.",
      "The card has a brown dog on it. Which bowl has the same picture?",
      "Brown dog",
      "White dog",
      "Gus shows you the two photos side by side."
    ],
    "office-assistant": [
      "help",
      "Helping a caller",
      "I keep a list of names by my phone.",
      "A caller asks for Pat. Which name do you look for?",
      "Pat",
      "Lee",
      "A helper spells it with you. P, A, T."
    ],
    barista: [
      "orders",
      "Making drinks",
      "I write each order on a cup before I start.",
      "Riley points to an order for tea. Which cup?",
      "Tea",
      "Coffee",
      "Read the order and the cup together. Both say tea."
    ],
    landscaper: [
      "plants",
      "Caring for a yard",
      "I mark the next row with a flag.",
      "The first row is done. Which row is next?",
      "By the flag",
      "The finished row",
      "Drew marks the next row with a flag."
    ],
    recycling: [
      "sort",
      "Sorting the line",
      "I match each thing with a picture on a bin.",
      "Where does this sheet of paper go?",
      "Paper",
      "Metal",
      "Kwame points to a sheet on the paper bin."
    ],
    "hospital-food": [
      "cards",
      "Reading tray cards",
      "I check each room number with a partner.",
      "The card says room 12. Which tray matches?",
      "Room 12",
      "Room 21",
      "Mei points to 1 first, then 2."
    ],
    "bakery-helper": [
      "orders",
      "Filling trays",
      "I use a picture of a full tray to check mine.",
      "The picture shows two rolls. You have one. What is left?",
      "One more",
      "Two more",
      "Lena points to the one empty spot."
    ],
    "childcare-helper": [
      "help",
      "Building together",
      "I wait for a child to choose the next block.",
      "A child points to a blue block. Which do you offer?",
      "Blue",
      "Green",
      "Amina shows you which block the child chose."
    ],
    "data-clerk": [
      "sort",
      "Sorting scans",
      "I keep a sample bill by the scanner.",
      "This page says Power bill. Which folder?",
      "Bills",
      "Letters",
      "Lee shows you the word bill at the top."
    ]
  };
  /** Another task from each person's busy card. Either task can lead into the explorer. */
  const busyTasks = {
    stocker: ["help", "Finding the rice", "I walk with the shopper to the sign for rice."],
    dishwasher: ["sort", "Sorting a rush of plates", "I stack the small plates together first."],
    "library-page": ["help", "Helping after school", "I ask which book someone is looking for."],
    laundry: ["clean", "Folding laundry", "I fold one dryer load at a time."],
    "animal-care": ["clean", "Cleaning rooms", "I put a check by each room when I finish."],
    "office-assistant": ["sort", "Keeping track of requests", "I write one line for each thing I need to do."],
    barista: ["help", "Calling out a name", "I ask how to say the name on the cup."],
    landscaper: ["help", "Working with the team", "I ask who wants to work together on the next yard."],
    recycling: ["cards", "Checking what goes where", "I look at the picture card by each bin."],
    "hospital-food": ["orders", "Getting trays ready", "I line up small groups of trays so I can count them."],
    "bakery-helper": ["help", "Helping with the line", "I tell people which cake we have left."],
    "childcare-helper": ["cards", "Handing out cups", "I check each name against the card on the table."],
    "data-clerk": ["help", "Handling requests", "I ask each person which paper they need first."]
  };
  /** More jobs that use this task. The filter is separate from saved job preferences. */
  const tasks = {
    sort: ["Putting things in order", "stocker library-page laundry recycling mailroom data-clerk dishwasher office-assistant"],
    clean: ["Cleaning and laundry", "dishwasher custodian housekeeper car-wash animal-care laundry"],
    cards: ["Checking a card", "animal-care hospital-food theater-usher recycling childcare-helper"],
    help: [
      "Helping people",
      "office-assistant greeter cashier childcare-helper stocker library-page barista landscaper bakery-helper data-clerk"
    ],
    orders: ["Filling orders", "barista bakery-helper packager hospital-food"],
    plants: ["Looking after plants", "landscaper garden-worker garden-center"]
  };
  const matching = (cards, key) => (Object.hasOwn(tasks, key) ? cards.filter(c => tasks[key][1].split(" ").includes(c.id)) : cards);
  const busy = d => d.cards.findIndex(k => k.kind === "busy");
  /** A condition is a question to ask, never an offer from a workplace. */
  const supports = [
    ["pictures", "Picture steps"],
    ["partner", "A person to show me"],
    ["quiet", "A quiet place for breaks"]
  ];
  const condition = value => supports.find(([key]) => key === value)?.[1];
  const describe = value =>
    condition(value)
      ? "I’d like to try it with help. " + condition(value) + ". I need to ask."
      : answers.find(([id]) => id === value)?.[1] || "";
  /** Saved likes made safe: known job ids with a known answer. */
  const clean = raw =>
    Object.fromEntries(
      Object.entries(raw && typeof raw === "object" ? raw : {}).filter(
        ([id, v]) => /^[a-z-]{2,30}$/.test(id) && (answers.some(a => a[0] === v) || !!condition(v))
      )
    );
  /** The jobs I liked from this device, cleaned, or none. */
  const load = storage => {
    try {
      return clean(JSON.parse(storage.getItem(KEY) || "null"));
    } catch {
      return {};
    }
  };
  /** Saves the jobs I liked after cleaning them. Returns false when the browser won't store them. */
  const save = (storage, likes) => {
    try {
      storage.setItem(KEY, JSON.stringify(clean(likes)));
      return true;
    } catch {
      return false;
    }
  };
  /** Says something about a job, or takes it back when `value` is empty. */
  const say = (likes, id, value) => {
    const out = { ...likes };
    if (value) out[id] = value;
    else delete out[id];
    return clean(out);
  };
  /** Jobs you want to try come first, and the ones that are not for you go last. Nothing disappears. */
  const sort = (cards, likes) => {
    const place = { yes: 0, maybe: 1, no: 3 },
      at = c => (condition(likes[c.id]) ? 1 : (place[likes[c.id]] ?? 2));
    return cards
      .map((c, i) => [c, i])
      .sort((a, b) => at(a[0]) - at(b[0]) || a[1] - b[1])
      .map(x => x[0]);
  };
  return {
    examples,
    busyTasks,
    tasks,
    matching,
    busy,
    supports,
    condition,
    describe,
    KEY,
    kinds,
    days,
    find,
    answers,
    clean,
    load,
    save,
    say,
    sort
  };
})();
if (typeof module === "object" && module.exports) module.exports = jobShadow;
else globalThis.jobShadow = jobShadow;
