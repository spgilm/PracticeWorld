/** careers.js — Career explorer: 27 job cards with a workplace scene, "A day looks like…", the
 * skills used and "Try it" links to job tracks and stories. */
const careerCards = (() => {
  /** One career card, frozen: its id, title, place, a day in the job, skills, tags and links. */
  const c = (id, title, setting, day, skills, tags, links) =>
    Object.freeze({ id, title, setting, day, skills: Object.freeze(skills), tags: Object.freeze(tags), links: Object.freeze(links) });
  const cards = Object.freeze([
    c(
      "cashier",
      "Cashier",
      "checkout",
      "Greet customers, scan items, take payment and give change.",
      ["Counting money", "Being friendly", "Paying attention"],
      ["helping"],
      { task: ["register", "bag"], story: ["skill-checkout", "skill-customer"], game: ["lemonade"] }
    ),
    c(
      "stocker",
      "Stocker",
      "store",
      "Unload boxes, put items on shelves and rotate older items to the front.",
      ["Lifting safely", "Matching labels", "Working on your own"],
      ["helping"],
      { track: ["retail"], task: ["shelf"], story: ["skill-heavy-box"] }
    ),
    c(
      "dishwasher",
      "Dishwasher",
      "kitchen",
      "Scrape plates, run the dish machine and stack clean dishes.",
      ["Following steps", "Working fast and safe", "Teamwork"],
      ["cooking"],
      { track: ["food"] }
    ),
    c(
      "prep-cook",
      "Prep cook",
      "kitchen",
      "Wash, cut and label food before the restaurant opens.",
      ["Knife safety", "Measuring", "Labeling and dating"],
      ["cooking"],
      { track: ["prep"] }
    ),
    c(
      "custodian",
      "Custodian",
      "hallway",
      "Clean floors and restrooms with a checklist and the right supplies.",
      ["Following a checklist", "Using supplies safely", "Working on your own"],
      ["helping"],
      { track: ["custodial"] }
    ),
    c(
      "mailroom",
      "Mailroom clerk",
      "mailroom",
      "Sort mail by name, deliver it and bring packages to the front desk.",
      ["Reading names", "Sorting", "Being on time"],
      ["reading"],
      { track: ["office"], task: ["mail"] }
    ),
    c(
      "landscaper",
      "Landscaper",
      "yard",
      "Mow, rake and plant outside, wearing safety gear.",
      ["Using equipment safely", "Working outside", "Following directions"],
      ["outdoors", "gardening"],
      { track: ["landscaping"] }
    ),
    c(
      "housekeeper",
      "Hotel housekeeper",
      "hotelroom",
      "Make beds, restock towels and clean rooms, respecting guests' privacy.",
      ["Following a checklist", "Respecting privacy", "Working quickly"],
      ["helping"],
      { track: ["housekeeping"] }
    ),
    c(
      "animal-care",
      "Animal care helper",
      "kennel",
      "Feed and water animals, clean kennels and walk dogs.",
      ["Patience", "Following feeding cards", "Calm with animals"],
      ["animals"],
      { track: ["animalcare"], story: ["skill-vol-shelter"] }
    ),
    c(
      "car-wash",
      "Car wash attendant",
      "carwash",
      "Wash, rinse and dry cars and talk with customers.",
      ["Using equipment safely", "Being friendly", "Paying attention to detail"],
      ["cars", "outdoors"],
      { track: ["carwash"] }
    ),
    c(
      "library-page",
      "Library page",
      "library",
      "Put books back on the shelves in order and help keep the library tidy.",
      ["Alphabetical order", "Working quietly", "Paying attention"],
      ["reading"],
      { track: ["libraryjob"], task: ["books"], story: ["skill-library-card", "ev-books-find"] }
    ),
    c(
      "office-assistant",
      "Office assistant",
      "office",
      "Answer the phone, make copies and keep the office organized.",
      ["Phone skills", "Using office machines", "Being organized"],
      ["tech"],
      { track: ["office"], story: ["skill-office-phone"] }
    ),
    c(
      "packager",
      "Packaging",
      "warehouse",
      "Pack orders, match labels and lift safely.",
      ["Counting", "Matching labels", "Lifting safely"],
      ["games"],
      { track: ["packaging"], task: ["pack"] }
    ),
    c(
      "recycling",
      "Recycling sorter",
      "warehouse",
      "Sort cans, bottles and paper on a moving line.",
      ["Sorting", "Safety gear", "Working at a steady pace"],
      ["outdoors", "helping"],
      { track: ["recyclejob"], task: ["recycle"], game: ["sort"] }
    ),
    c(
      "greeter",
      "Greeter",
      "store",
      "Say hello at the door, hand out carts and point people to aisles.",
      ["Being friendly", "Giving directions", "Standing for a long time"],
      ["helping", "community"],
      { story: ["skill-retail-find"] }
    ),
    c(
      "barista",
      "Barista",
      "cafe",
      "Take orders, make coffee drinks and keep the counter clean.",
      ["Remembering orders", "Being friendly", "Working fast and safe"],
      ["cooking", "music"],
      { track: ["cafejob"], task: ["cups"], place: ["cafe"], game: ["snack"] }
    ),
    c(
      "laundry",
      "Laundry attendant",
      "laundromat",
      "Wash, dry and fold laundry for customers.",
      ["Sorting colors", "Folding", "Using machines"],
      ["fashion"],
      { track: ["laundryjob"], task: ["tags"], game: ["sort"], story: ["skill-laundromat-pay"] }
    ),
    c(
      "parking",
      "Parking attendant",
      "street",
      "Direct cars, hand out tickets and help drivers find spots.",
      ["Giving directions", "Paying attention", "Working outside"],
      ["cars", "outdoors"],
      { game: ["route"] }
    ),
    c(
      "movers-helper",
      "Mover's helper",
      "warehouse",
      "Carry boxes and furniture with a team and protect people's things.",
      ["Lifting safely", "Teamwork", "Being careful"],
      ["sports"],
      { story: ["skill-heavy-box", "skill-pk-heavy"] }
    ),
    c(
      "garden-worker",
      "Community garden worker",
      "garden",
      "Plant, weed and water garden beds with neighbors.",
      ["Gardening", "Teamwork", "Working outside"],
      ["gardening", "outdoors"],
      { game: ["garden"], story: ["ev-garden-job"] }
    ),
    c(
      "garden-center",
      "Garden center worker",
      "garden",
      "Water plants, load carts and help shoppers find what they need.",
      ["Following a watering list", "Lifting safely", "Being friendly"],
      ["gardening", "helping"],
      { track: ["gardenjob"], task: ["plants"] }
    ),
    c(
      "hospital-food",
      "Hospital food service",
      "kitchen",
      "Fill trays, match each one to the right person and bring them on a cart.",
      ["Matching cards", "Washing hands often", "Being kind"],
      ["helping", "cooking"],
      { track: ["hospitaljob"], task: ["tray"] }
    ),
    c(
      "bakery-helper",
      "Bakery helper",
      "kitchen",
      "Take bread out of the oven, fold boxes and pack orders. The day starts early.",
      ["Getting up early", "Working safely with heat", "Reading labels"],
      ["cooking"],
      { track: ["bakeryjob"], task: ["bakerybox"] }
    ),
    c(
      "theater-usher",
      "Theater usher",
      "theater",
      "Check tickets, help people find a seat and clean up between shows.",
      ["Reading tickets", "Staying calm", "Being friendly"],
      ["music", "community"],
      { track: ["theaterjob"], task: ["tickets"] }
    ),
    c(
      "childcare-helper",
      "Child care helper",
      "classroom",
      "Play, read, hand out snacks and clean toys. A teacher is always in the room.",
      ["Being kind and patient", "Following safety rules", "Telling the teacher what you see"],
      ["helping", "music"],
      { track: ["childjob"], task: ["toys"] }
    ),
    c(
      "delivery-helper",
      "Delivery helper",
      "street",
      "Ride in the van, find the right door and lift with a partner.",
      ["Reading addresses", "Lifting safely", "Teamwork"],
      ["cars", "outdoors"],
      { track: ["deliveryjob"], task: ["van"], game: ["route"] }
    ),
    c(
      "data-clerk",
      "Computer and scanning clerk",
      "office",
      "Scan papers, type names into a list and keep private things private.",
      ["Typing with care", "Sorting", "Keeping things private"],
      ["tech", "reading"],
      { track: ["computerjob"], task: ["scans"] }
    )
  ]);
  /** Cards matching any chosen interest come first. */
  const filter = (interests = []) => (interests.length ? cards.filter(k => k.tags.some(t => interests.includes(t))) : [...cards]);
  return { cards, filter, find: id => cards.find(k => k.id === id) || null };
})();
if (typeof module === "object" && module.exports) module.exports = careerCards;
else globalThis.careerCards = careerCards;
