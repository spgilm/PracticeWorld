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
  /** Saved likes made safe: known job ids with a known answer. */
  const clean = raw =>
    Object.fromEntries(
      Object.entries(raw && typeof raw === "object" ? raw : {}).filter(
        ([id, v]) => /^[a-z-]{2,30}$/.test(id) && answers.some(a => a[0] === v)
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
      at = c => place[likes[c.id]] ?? 2;
    return cards
      .map((c, i) => [c, i])
      .sort((a, b) => at(a[0]) - at(b[0]) || a[1] - b[1])
      .map(x => x[0]);
  };
  return { KEY, kinds, days, find, answers, clean, load, save, say, sort };
})();
if (typeof module === "object" && module.exports) module.exports = jobShadow;
else globalThis.jobShadow = jobShadow;
