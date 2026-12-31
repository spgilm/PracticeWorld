/**
 * job-tasks.js — Hands-on job tasks (roadmap items 162 and 163). Each task is data: "sort" uses the sort board, "pack"
 * matches an order slip, "bag" fills grocery bags and "register" rings up a sale and gives change. Nothing is timed.
 * The steps that needed help are kept on this device, so a person can show their job coach.
 */
const jobTasks = (() => {
  "use strict";
  const KEY = "practiceworld.job-tasks.v1";
  const tasks = Object.freeze([
    {
      id: "register",
      kind: "register",
      title: "Ring up a sale",
      about: "Scan each item, then give the right change.",
      scene: ["checkout", "Player", "Rosa/bag"],
      track: "retail"
    },
    {
      id: "bag",
      kind: "bag",
      title: "Bag groceries",
      about: "Heavy things go in first. Soft things go on top.",
      scene: ["checkout", "Player/bag", "Omar"],
      track: "retail",
      items: [
        ["milk", "Milk", "🥛", 3],
        ["soup", "Canned soup", "🥫", 3],
        ["juice", "Orange juice", "🧃", 3],
        ["apples", "Apples", "🍎", 2],
        ["cereal", "Cereal", "🥣", 2],
        ["bread", "Bread", "🍞", 1],
        ["eggs", "Eggs", "🥚", 1],
        ["chips", "Chips", "🥔", 1]
      ]
    },
    {
      id: "shelf",
      kind: "sort",
      title: "Stock the milk shelf",
      about: "Milk that goes bad soonest goes in front. Today is May 10.",
      scene: ["store", "Player/box"],
      track: "retail",
      set: {
        title: "Milk shelf",
        bins: [
          ["front", "Front of the shelf", "⬇️"],
          ["back", "Back of the shelf", "⬆️"],
          ["off", "Take it off the shelf", "🗑️"]
        ],
        items: [
          ["m12", "Milk · use by May 12", "🥛", "front", "May 12 is soon. Put it in front, so it sells first."],
          ["m25", "Milk · use by May 25", "🥛", "back", "May 25 is a long time away. It goes in back."],
          ["m8", "Milk · use by May 8", "🥛", "off", "May 8 is over. No one should buy it."],
          ["m13", "Milk · use by May 13", "🥛", "front", "May 13 is soon. Put it in front."],
          ["m27", "Milk · use by May 27", "🥛", "back", "May 27 is a long time away. It goes in back."],
          ["leak", "Milk · the lid is broken", "🥛", "off", "A broken lid isn’t safe. Tell your boss, too."]
        ]
      }
    },
    {
      id: "mail",
      kind: "sort",
      title: "Sort the mail cart",
      about: "Read the name. Find the right desk.",
      scene: ["mailroom", "Player", "Pat"],
      track: "office",
      set: {
        title: "Mail cart",
        bins: [
          ["d1", "1st floor · Ana, Ben, Cruz", "1️⃣"],
          ["d2", "2nd floor · Diaz, Ellis, Fox", "2️⃣"],
          ["front", "Front desk · no name", "🛎️"]
        ],
        items: [
          ["cruz", "Letter for Cruz", "✉️", "d1", "Look for Cruz on the 1st floor list."],
          ["fox", "Package for Fox", "📦", "d2", "Look for Fox on the 2nd floor list."],
          ["ana", "Card for Ana", "💌", "d1", "Look for Ana on the 1st floor list."],
          ["none", "Letter with no name", "✉️", "front", "No name? The front desk will find out."],
          ["ellis", "Letter for Ellis", "✉️", "d2", "Look for Ellis on the 2nd floor list."],
          ["diaz", "Magazine for Diaz", "📰", "d2", "Look for Diaz on the 2nd floor list."]
        ]
      }
    },
    {
      id: "pack",
      kind: "pack",
      title: "Pack an order",
      about: "Match the box to the order slip.",
      scene: ["warehouse", "Player/box", "Andre"],
      track: "packaging",
      slip: "Order 118",
      want: { mugblue: 2, towel: 1, candle: 3 },
      shelf: [
        ["mugblue", "Blue mug", "☕‍🟦"],
        ["mugred", "Red mug", "☕‍🟥"],
        ["towel", "Kitchen towel", "🧻"],
        ["candle", "Candle", "🕯️"],
        ["soap", "Soap", "🧼"]
      ]
    },
    {
      id: "table",
      kind: "sort",
      title: "Set a table",
      about: "Pick a thing. Then pick its place at the table.",
      scene: ["restaurant", "Player", "Morgan"],
      track: "food",
      set: {
        title: "Place setting",
        bins: [
          ["left", "Left of the plate", "⬅️"],
          ["middle", "In the middle", "⏺️"],
          ["right", "Right of the plate", "➡️"],
          ["top", "Above the plate", "⬆️"]
        ],
        items: [
          ["fork", "Fork", "🍴", "left", "The fork goes on the left."],
          ["knife", "Knife", "🔪", "right", "The knife goes on the right."],
          ["plate", "Plate", "🍽️", "middle", "The plate goes in the middle."],
          ["spoon", "Spoon", "🥄", "right", "The spoon goes next to the knife."],
          ["glass", "Glass", "🥛", ["top", "right"], "The glass goes at the top right."],
          ["napkin", "Napkin", "🧻", ["left", "middle"], "The napkin can go on the plate or by the fork."]
        ]
      }
    },
    {
      id: "books",
      kind: "sort",
      title: "Shelve library books",
      about: "Look at the first letter of the writer’s last name.",
      scene: ["library", "Player/book", "Jordan"],
      track: "libraryjob",
      set: {
        title: "Library shelves",
        bins: [
          ["ag", "A to G", "📕"],
          ["hp", "H to P", "📗"],
          ["qz", "Q to Z", "📘"]
        ],
        items: [
          ["baker", "Bread at Home, by Baker", "📖", "ag", "Baker starts with B. B is in A to G."],
          ["lopez", "Stars, by Lopez", "📖", "hp", "Lopez starts with L. L is in H to P."],
          ["reed", "Dogs We Love, by Reed", "📖", "qz", "Reed starts with R. R is in Q to Z."],
          ["hill", "Old Trains, by Hill", "📖", "hp", "Hill starts with H. H is in H to P."],
          ["yang", "Easy Soups, by Yang", "📖", "qz", "Yang starts with Y. Y is in Q to Z."],
          ["diaz2", "Birds, by Diaz", "📖", "ag", "Diaz starts with D. D is in A to G."]
        ]
      }
    },
    {
      id: "tags",
      kind: "sort",
      title: "Match laundry tags",
      about: "Read the tag. Put each thing with its order.",
      scene: ["laundromat", "Player/basket", "Rosa"],
      track: "laundryjob",
      set: {
        title: "Laundry orders",
        bins: [
          ["t41", "Order 41", "🟥"],
          ["t42", "Order 42", "🟦"],
          ["ask", "No tag: ask Rosa", "🙋"]
        ],
        items: [
          ["s41", "Shirt · tag 41", "👕", "t41", "The tag says 41."],
          ["p42", "Pants · tag 42", "👖", "t42", "The tag says 42."],
          ["sock", "One sock · no tag", "🧦", "ask", "No tag? Don’t guess. Ask Rosa."],
          ["d42", "Dress · tag 42", "👗", "t42", "The tag says 42."],
          ["h41", "Hat · tag 41", "🧢", "t41", "The tag says 41."],
          ["scarf", "Scarf · tag 14", "🧣", "ask", "14 is not 41. Ask Rosa."]
        ]
      }
    },
    {
      id: "plants",
      kind: "sort",
      title: "Care for the plants",
      about: "Read the sign on each plant.",
      scene: ["garden", "Player", "Ray"],
      track: "gardenjob",
      set: {
        title: "Plant care",
        bins: [
          ["water", "Water it now", "💧"],
          ["dry", "No water today", "🌵"],
          ["shade", "Move it to the shade", "⛱️"]
        ],
        items: [
          ["fern", "Fern · “Keep me wet”", "🌿", "water", "The sign says to keep it wet."],
          ["cactus", "Cactus · “I like to be dry”", "🌵", "dry", "The sign says it likes to be dry."],
          ["hosta", "Hosta · “No sun, please”", "🪴", "shade", "The sign says no sun."],
          ["tomato", "Tomato · the soil is dry", "🍅", "water", "Dry soil means it needs water."],
          ["herb", "Mint · the soil is wet", "🌱", "dry", "It’s wet now. More water would hurt it."],
          ["lily", "Lily · “Shade only”", "🌸", "shade", "The sign says shade only."]
        ]
      }
    },
    {
      id: "tray",
      kind: "pack",
      title: "Fill a hospital tray",
      about: "Read the card. No milk for this person.",
      scene: ["kitchen", "Player", "Mei"],
      track: "hospitaljob",
      slip: "Room 12 · Walt · No milk",
      want: { soup: 1, roll: 1, juice: 1, fruit: 1 },
      shelf: [
        ["soup", "Bowl of soup", "🍲"],
        ["milk", "Cup of milk", "🥛"],
        ["roll", "Bread roll", "🥖"],
        ["juice", "Apple juice", "🧃"],
        ["fruit", "Fruit cup", "🍇"],
        ["yogurt", "Yogurt", "🥛‍🥄"]
      ],
      never: { milk: "The card says no milk.", yogurt: "Yogurt is made from milk. The card says no milk." }
    },
    {
      id: "recycle",
      kind: "sort",
      title: "Work the recycling line",
      about: "Sort each thing. Stop for anything sharp.",
      scene: ["sortline", "Player", "Kwame"],
      track: "recyclejob",
      set: {
        title: "Recycling line",
        bins: [
          ["metal", "Metal", "🥫"],
          ["paper", "Paper", "📰"],
          ["plastic", "Plastic", "🧴"],
          ["stop", "Stop and tell Kwame", "🛑"]
        ],
        items: [
          ["can", "Soda can", "🥫‍🥤", "metal", "Cans are metal."],
          ["news", "Newspaper", "📰", "paper", "Newspaper is paper."],
          ["bottle", "Water bottle", "💧‍🧴", "plastic", "This bottle is plastic."],
          ["glass", "Broken glass", "🔺", "stop", "Broken glass can cut you. Stop and tell Kwame."],
          ["card", "Cardboard box", "📦", "paper", "Cardboard goes with paper."],
          ["needle", "A needle", "💉", "stop", "Never touch a needle. Stop and tell Kwame."]
        ]
      }
    },
    {
      id: "bakerybox",
      kind: "pack",
      title: "Pack a bakery order",
      about: "Read the slip. This order has no nuts.",
      scene: ["kitchen", "Player/box", "Lena"],
      track: "bakeryjob",
      slip: "Order 7 · Rosa · No nuts",
      want: { roll: 4, muffin: 2, loaf: 1 },
      shelf: [
        ["roll", "Roll", "🥖"],
        ["muffin", "Banana muffin", "🧁"],
        ["loaf", "Loaf of bread", "🍞"],
        ["nutcookie", "Nut cookie", "🍪"],
        ["pretzel", "Pretzel", "🥨"]
      ],
      never: { nutcookie: "The slip says no nuts." }
    },
    {
      id: "cups",
      kind: "sort",
      title: "Read the cup",
      about: "Each cup has a sticker. Put it in the right place.",
      scene: ["cafe", "Player/cup", "Sofia"],
      track: "cafejob",
      set: {
        title: "Cups at the café",
        bins: [
          ["milk", "Make it with milk", "🥛"],
          ["oat", "Make it with oat milk", "🌾"],
          ["plain", "No milk at all", "☕"],
          ["ask", "Ask first", "🙋"]
        ],
        items: [
          ["nia", "Nia · Tea, no milk", "🍵", "plain", "The sticker says no milk."],
          ["walt", "Walt · Black coffee", "☕", "plain", "Black coffee means no milk."],
          ["omar", "Omar · Latte, oat", "🥤", "oat", "“Oat” means oat milk."],
          ["rosa", "Rosa · Latte, milk", "🥤", "milk", "The sticker says milk."],
          ["alex", "Alex · Latte", "🥤", "ask", "It doesn’t say which milk. Ask Alex."],
          ["mei", "Mei · Cocoa, oat, allergy", "🍫", "oat", "An allergy! Use a clean cup, a clean spoon and oat milk."]
        ]
      }
    },
    {
      id: "tickets",
      kind: "sort",
      title: "Check the tickets",
      about: "Today is May 10. Read the room and the day.",
      scene: ["theater", "Player", "Jordan"],
      track: "theaterjob",
      set: {
        title: "Tickets",
        bins: [
          ["one", "Room 1", "1️⃣"],
          ["two", "Room 2", "2️⃣"],
          ["jordan", "Ask Jordan", "🙋"]
        ],
        items: [
          ["a", "May 10 · Room 1 · Seat B4", "🎟️", "one", "Today, and Room 1."],
          ["b", "May 10 · Room 2 · Seat F12", "🎟️", "two", "Today, and Room 2."],
          ["c", "May 11 · Room 1 · Seat C2", "🎟️", "jordan", "That’s for tomorrow. Jordan can help them switch."],
          ["d", "May 10 · Room 2 · Space W1", "🎟️", "two", "Today, and Room 2. “W” is a space for a wheelchair. Check that it’s free."],
          ["e", "May 10 · The room is torn off", "🎟️", "jordan", "You can’t read the room. Don’t guess."],
          ["f", "May 10 · Room 1 · Seat A1", "🎟️", "one", "Today, and Room 1."]
        ]
      }
    },
    {
      id: "toys",
      kind: "sort",
      title: "After playtime",
      about: "Look at each thing before you put it away.",
      scene: ["classroom", "Player", "Amina"],
      track: "childjob",
      set: {
        title: "After playtime",
        bins: [
          ["shelf", "Back on the shelf", "🧸"],
          ["wash", "Wash it first", "🧼"],
          ["amina", "Give it to Amina", "🙋"]
        ],
        items: [
          ["blocks", "Clean blocks", "🧱", "shelf", "They’re clean and dry."],
          ["ring", "A ring that was in a baby’s mouth", "⭕", "wash", "Anything from a mouth gets washed first."],
          ["truck", "A truck with a broken, sharp wheel", "🚚", "amina", "A sharp part can cut someone. Amina takes it away."],
          ["book", "A picture book", "📖", "shelf", "It’s clean. Put it where children can reach it."],
          ["pill", "A small white pill on the floor", "💊‍⬜", "amina", "Pick it up right away and give it to Amina. Never leave it."],
          ["paint", "A brush with wet paint", "🖌️", "wash", "Wash it, or it gets hard."]
        ]
      }
    },
    {
      id: "van",
      kind: "sort",
      title: "Load the van",
      about: "The last stop goes in first, all the way in back.",
      scene: ["street", "Player/box", "Omar"],
      track: "deliveryjob",
      set: {
        title: "Load the van",
        bins: [
          ["back", "All the way in", "⬅️"],
          ["middle", "In the middle", "↔️"],
          ["door", "By the door", "🚪"]
        ],
        items: [
          ["s3a", "Stop 3 · Box of books", "📦", "back", "Stop 3 is last. It goes in first."],
          ["s1a", "Stop 1 · Flowers", "💐", "door", "Stop 1 is first. You need it right away."],
          ["s2a", "Stop 2 · Lamp", "💡", "middle", "Stop 2 comes in between."],
          ["s3b", "Stop 3 · Chair", "🪑", "back", "Stop 3 is last. It goes in first."],
          ["s1b", "Stop 1 · Eggs", "🥚", "door", "Stop 1 is first. Nothing goes on top of eggs."],
          ["s2b", "Stop 2 · Pillow", "🛏️", "middle", "Stop 2 comes in between."]
        ]
      }
    },
    {
      id: "scans",
      kind: "sort",
      title: "File the scans",
      about: "Look at the top of the page. You don’t have to read all of it.",
      scene: ["office", "Player", "Lee"],
      track: "computerjob",
      set: {
        title: "Papers to file",
        bins: [
          ["bills", "Bills", "🧾"],
          ["letters", "Letters", "✉️"],
          ["private", "Private: give it to Lee", "🔒"]
        ],
        items: [
          ["power", "Power bill · May", "🧾", "bills", "The top says it’s a bill."],
          ["thanks", "“Dear team, thank you!”", "✉️", "letters", "It starts with “Dear.” That’s a letter."],
          ["doctor", "Doctor’s note · Name on it", "📄", "private", "Health papers are private."],
          ["water", "Water bill · May", "🧾", "bills", "The top says it’s a bill."],
          ["pay", "Pay list · All names", "📄", "private", "What people earn is private."],
          ["invite", "“Dear Lee, please come to…”", "✉️", "letters", "It starts with “Dear.” That’s a letter."]
        ]
      }
    }
  ]);
  const find = id => tasks.find(t => t.id === id);

  /** Bagging: each bag is a list, first thing in at the bottom. Something heavier can't sit on something softer. */
  function canBag(task, bag, itemId) {
    const weight = id => task.items.find(x => x[0] === id)[3],
      name = id => task.items.find(x => x[0] === id)[1].toLowerCase();
    const soft = bag.find(id => weight(id) < weight(itemId));
    return soft
      ? { ok: false, message: "That would squash the " + name(soft) + ". Take it out first, or use the other bag." }
      : { ok: true, message: "" };
  }
  const BAG_MAX = 5;
  /** Only the towel was canceled. The original slip and the contents of the box stay separate. */
  function reviseOrder(task) {
    if (task.id !== "pack") return task;
    const want = { ...task.want };
    delete want.towel;
    return { ...task, want, slip: "Order 118 · No towel" };
  }
  /** A second envelope and an offer to help are optional. Neither changes a placement on the sorting board. */
  function aside(job, step = "start") {
    const scenes = {
      mail: {
        start: ["One more envelope", [["open", "Check a letter for Lee"]]],
        open: [
          "Two labels say Lee. One is in Sales and one is in Shipping.",
          [
            ["ask", "Ask which department"],
            ["wait", "Set this letter aside"]
          ]
        ],
        ask: [
          "Pat checks. “It’s for Lee in Shipping.”",
          [
            ["sales", "Lee in Sales"],
            ["shipping", "Lee in Shipping"],
            ["wait", "Set this letter aside"]
          ]
        ],
        sales: [
          "This desk is in Sales. You still have the letter for Shipping.",
          [
            ["shipping", "Lee in Shipping"],
            ["wait", "Set this letter aside"]
          ]
        ],
        shipping: ["Lee in Shipping has the letter.", []],
        wait: ["The envelope is still on your cart.", [["open", "Check the labels again"]]]
      },
      shelf: {
        start: ["Omar has two crates of milk.", [["offer", "Offer to help Omar"]]],
        offer: [
          "You ask, “Would you like help?” Try either reply from Omar.",
          [
            ["none", "Omar says no thanks"],
            ["one", "Omar asks for one crate"]
          ]
        ],
        none: ["You leave both crates with Omar.", [["offer", "Try the other reply"]]],
        one: [
          "Omar says, “Can you bring one crate to the shelf?”",
          [
            ["bring", "Bring one crate"],
            ["pass", "I can’t right now"]
          ]
        ],
        pass: ["Both crates stay with Omar.", [["offer", "Ask again"]]],
        bring: ["One crate is at the shelf. The other stays with Omar.", []]
      }
    };
    const [words, choices] = scenes[job][step];
    return { words, choices, next: id => (choices.some(([key]) => key === id) ? id : step) };
  }
  /** Compares a box with its slip. The first thing to fix is said in words. */
  function checkPack(task, box) {
    // Something that must never be packed (food the person can't have, say) is the first thing to fix.
    for (const [id, why] of Object.entries(task.never || {})) if (box[id]) return { ok: false, message: why + " Take it off." };
    // Compare each thing on the shelf with the slip: the first that is too many or too few is the thing to fix.
    for (const [id, name] of task.shelf) {
      const have = box[id] || 0,
        want = task.want[id] || 0;
      if (have > want)
        return {
          ok: false,
          message: want ? "Too many: " + name + ". The slip says " + want + "." : name + " isn’t on the slip. Take it out."
        };
      if (have < want) return { ok: false, message: "Look at the slip again: " + name + ". You need " + (want - have) + " more." };
    }
    return { ok: true, message: "It matches the slip. Ready to go!" };
  }
  const goods = Object.freeze([
    ["Bread", "🍞", 325],
    ["Milk", "🥛", 289],
    ["Apples", "🍎", 410],
    ["Soup", "🥫", 175],
    ["Soap", "🧼", 250],
    ["Eggs", "🥚", 365],
    ["Rice", "🍚", 240],
    ["Juice", "🧃", 315]
  ]);
  /** A sale: three items, what the customer pays and the change. Money is in cents. */
  function sale(random = Math.random) {
    const left = [...goods],
      items = Array.from({ length: 3 }, () => left.splice(Math.floor(random() * left.length), 1)[0]);
    const total = items.reduce((sum, x) => sum + x[2], 0),
      options = [Math.ceil(total / 100) * 100, 1000, 2000].filter(p => p >= total && p - total <= 1000);
    const paid = options[Math.floor(random() * options.length)];
    return { name: ["Rosa", "Omar", "Nia", "Walt"][Math.floor(random() * 4)], items, total, paid, change: paid - total };
  }
  /** What needed help, newest first. Only known tasks and short words are kept. */
  const clean = raw =>
    Array.isArray(raw)
      ? raw
          .filter(x => x && find(x.id) && /^\d{4}-\d{2}-\d{2}$/.test(x.date))
          /** Keeps only the known fields of an entry, with the help list cut to size. */
          .map(x => ({
            id: x.id,
            date: x.date,
            helped: (Array.isArray(x.helped) ? x.helped : [])
              .filter(h => typeof h === "string")
              .map(h => h.replace(/[<>]/g, "").slice(0, 60))
              .slice(0, 8)
          }))
          .slice(0, 40)
      : [];
  /** What needed help in finished tasks, read from this device and cleaned, or none. */
  const load = storage => {
    try {
      return clean(JSON.parse(storage.getItem(KEY) || "[]"));
    } catch {
      return [];
    }
  };
  /** Saves the task log after cleaning it. Returns false when the browser won't store it. */
  const save = (storage, list) => {
    try {
      storage.setItem(KEY, JSON.stringify(clean(list)));
    } catch {}
  };
  /** One task's story so far: times done, and which steps needed help most. */
  function summary(list, id) {
    const mine = list.filter(x => x.id === id),
      count = {};
    // Count how many times each kind of help was asked for.
    for (const x of mine) for (const h of x.helped) count[h] = (count[h] || 0) + 1;
    return {
      times: mine.length,
      alone: mine.filter(x => !x.helped.length).length,
      help: Object.entries(count)
        .sort((a, b) => b[1] - a[1])
        .map(([text, times]) => ({ text, times }))
    };
  }
  return { KEY, BAG_MAX, tasks, find, canBag, reviseOrder, aside, checkPack, goods, sale, clean, load, save, summary };
})();
if (typeof module === "object" && module.exports) module.exports = jobTasks;
