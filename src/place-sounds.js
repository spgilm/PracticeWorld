/** place-sounds.js — What each place sounds like, and how loud (roadmap item 130). Every sound is made by the browser
 * in sound-fx.js, so there is nothing to download. Always quieter than speech, and never started without a tap. */
const placeSounds = (() => {
  "use strict";
  // noise: [center Hz, width, gain]. swell: seconds for the room to rise and fall. extras: [tone, seconds between, chance].
  const kinds = Object.freeze({
    busyroom: {
      noise: [620, 0.6, 0.018],
      swell: 4,
      extras: [
        ["clatter", 2.6, 0.6],
        ["murmur", 1.7, 0.7]
      ],
      hear: "people talking, cups and plates"
    },
    shop: {
      noise: [320, 0.5, 0.015],
      swell: 6,
      extras: [
        ["beep", 2.4, 0.6],
        ["murmur", 2.8, 0.5]
      ],
      hear: "a fan, beeps at the register and people talking"
    },
    kitchen: {
      noise: [760, 0.6, 0.016],
      swell: 5,
      extras: [
        ["clatter", 1.5, 0.7],
        ["beep", 7, 0.6]
      ],
      hear: "pans, water and a timer"
    },
    quiet: { noise: [1200, 0.8, 0.005], extras: [["tick", 3.4, 0.6]], hear: "almost nothing. A page turns" },
    office: {
      noise: [420, 0.6, 0.009],
      extras: [
        ["tick", 1.4, 0.6],
        ["ring", 15, 0.4],
        ["murmur", 4.5, 0.4]
      ],
      hear: "typing, a phone far away and quiet talking"
    },
    engine: {
      noise: [150, 0.7, 0.024],
      swell: 7,
      extras: [
        ["ding", 9, 0.6],
        ["whoosh", 6, 0.6]
      ],
      hear: "the engine, the door and a stop bell"
    },
    station: {
      noise: [240, 0.5, 0.022],
      swell: 9,
      extras: [
        ["ding", 8, 0.7],
        ["murmur", 2, 0.6],
        ["whoosh", 5, 0.5]
      ],
      hear: "trains, bells and a crowd"
    },
    outside: { noise: [2200, 0.4, 0.008], swell: 8, extras: [["bird", 3.6, 0.7]], hear: "birds and wind" },
    street: {
      noise: [480, 0.4, 0.017],
      swell: 6,
      extras: [
        ["whoosh", 3.4, 0.7],
        ["murmur", 4, 0.4]
      ],
      hear: "cars going by and people walking"
    },
    machines: { noise: [200, 1.1, 0.024], swell: 2.4, extras: [["thud", 1.3, 0.8]], hear: "machines that hum and thump" },
    gym: {
      noise: [260, 0.6, 0.016],
      swell: 3,
      extras: [
        ["thud", 1.1, 0.7],
        ["murmur", 3.4, 0.5]
      ],
      hear: "music through a wall, feet and weights"
    },
    clinic: {
      noise: [380, 0.7, 0.008],
      extras: [
        ["beep", 6, 0.6],
        ["murmur", 4, 0.5]
      ],
      hear: "a machine that beeps and quiet voices"
    },
    home: {
      noise: [180, 0.8, 0.007],
      extras: [
        ["tick", 2.2, 0.6],
        ["bird", 12, 0.4]
      ],
      hear: "the refrigerator and a clock"
    },
    rain: { noise: [3200, 0.3, 0.014], swell: 5, extras: [["tick", 0.7, 0.7]], hear: "rain on the roof" },
    show: {
      noise: [300, 0.5, 0.02],
      swell: 5,
      extras: [
        ["murmur", 1.6, 0.7],
        ["thud", 2.2, 0.6]
      ],
      hear: "a crowd before the show"
    }
  });
  /** Every place and scene, with its kind of sound. */
  const at = Object.freeze({
    cafe: "busyroom",
    restaurant: "busyroom",
    kitchen: "kitchen",
    store: "shop",
    checkout: "shop",
    thrift: "shop",
    thriftstore: "shop",
    pharmacy: "shop",
    salon: "machines",
    laundromat: "machines",
    warehouse: "machines",
    sortline: "machines",
    library: "quiet",
    classroom: "quiet",
    postoffice: "office",
    bankbranch: "office",
    bank: "office",
    office: "office",
    leasing: "office",
    idoffice: "office",
    apartmentoffice: "office",
    townhall: "office",
    bus: "engine",
    rides: "engine",
    station: "station",
    trainstation: "station",
    street: "street",
    park: "outside",
    garden: "outside",
    yard: "outside",
    farm: "outside",
    gym: "gym",
    bowling: "gym",
    center: "busyroom",
    communitycenter: "busyroom",
    centerhall: "busyroom",
    urgentcare: "clinic",
    clinic: "clinic",
    eyeclinic: "clinic",
    ward: "clinic",
    theater: "show",
    home: "home",
    rain: "rain"
  });
  const recipe = place => kinds[at[place]] || null;
  /** Four steps of noise. The usual level is what the place sounds like on a normal day. */
  const levels = Object.freeze([
    ["quiet", "Quiet", 0.4],
    ["usual", "Usual", 1],
    ["busy", "Busy", 1.7],
    ["loud", "Very busy", 2.4]
  ]);
  /** The loudest background there can be, well under a voice or a tone at full volume. */
  const MOST = 0.07;
  /** Places to try, from a calm one to a loud one: [id, name, picture, scene, people]. */
  const tries = Object.freeze([
    ["library", "Library", "📚", "library", ["Player/book", "Jordan"]],
    ["park", "Park", "🌳", "park", ["Player", "Bea/wave"]],
    ["rain", "Rainy day", "🌧️", "home", ["Player/cup"]],
    ["cafe", "Café", "☕", "cafe", ["Morgan/cup", "Player"]],
    ["store", "Store", "🛒", "checkout", ["Player/basket", "Harjit"]],
    ["bus", "Bus", "🚌", "busride", ["Player", "Amina"]],
    ["kitchen", "Work kitchen", "🍳", "kitchen", ["Sam/bowl", "Player"]],
    ["station", "Train station", "🚉", "trainstation", ["Kofi", "Player/bag"]]
  ]);
  /**
   * Where each sound comes from in the picture (858): [what you hear, where it is, its tone, x, y, width, height]. The picture is 720 by
   * 360. "bed" is the steady sound of the place, without the others.
   */
  const spots = Object.freeze({
    library: [["A page turns", "in the book", "tick", 262, 176, 76, 58]],
    park: [
      ["Birds", "in the tree", "bird", 18, 34, 96, 112],
      ["Wind", "in the tree on the right", "bed", 604, 28, 112, 200]
    ],
    rain: [["Rain", "on the window", "bed", 44, 30, 192, 178]],
    cafe: [
      ["Cups and plates", "on the table", "clatter", 48, 184, 166, 62],
      ["People talking", "Morgan, and people behind you", "murmur", 254, 112, 96, 246]
    ],
    store: [
      ["Beeps", "at the register", "beep", 536, 96, 120, 104],
      ["People talking", "Harjit, and people in line", "murmur", 356, 112, 96, 246]
    ],
    bus: [
      ["The stop bell", "the red button on the pole", "ding", 190, 126, 48, 62],
      ["The door", "it opens with a whoosh", "whoosh", 580, 26, 136, 236],
      ["The engine", "under the floor", "bed", 60, 268, 500, 86]
    ],
    kitchen: [
      ["Pans", "on the stove", "clatter", 384, 150, 104, 156],
      ["A timer", "on the front of the stove", "beep", 374, 206, 114, 34],
      ["Water", "in the sink", "bed", 188, 150, 72, 66]
    ],
    station: [
      ["A train", "it comes in on the right", "whoosh", 296, 98, 420, 142],
      ["A bell", "at the sign with the trains", "ding", 138, 60, 158, 84],
      ["A crowd", "Kofi, and people around you", "murmur", 254, 112, 96, 246]
    ]
  });
  /** Things people say in each place: [who, words, what they said, two other answers]. */
  const lines = Object.freeze({
    library: ["Jordan", "The book is on the second shelf.", "The second shelf", ["The second floor", "The seventh shelf"]],
    park: ["Bea", "Let’s meet by the fountain.", "By the fountain", ["By the mountain", "By the front gate"]],
    rain: ["Dana", "The bus is ten minutes late.", "Ten minutes late", ["Two minutes late", "Ten minutes early"]],
    cafe: ["Morgan", "That will be four dollars.", "Four dollars", ["Fourteen dollars", "Five dollars"]],
    store: ["Harjit", "The rice is in aisle nine.", "Aisle nine", ["Aisle five", "Aisle one"]],
    bus: ["Kwame", "The next stop is Pine Street.", "Pine Street", ["Vine Street", "Main Street"]],
    kitchen: ["Sam", "Please wash the red bowls first.", "The red bowls", ["The bread bowls", "The red pots"]],
    station: ["Kofi", "The train leaves from track three.", "Track three", ["Track two", "Track thirteen"]]
  });
  /** What can help when a place is too loud. */
  const helps = Object.freeze([
    ["🎧", "Wear headphones or earplugs"],
    ["🚪", "Sit far from the door and the speakers"],
    ["🕘", "Go at a quieter time"],
    ["🌿", "Step outside for a minute"],
    ["🔉", "Ask to turn the music down"],
    ["👋", "Ask to talk somewhere quiet"]
  ]);
  const say = Object.freeze([
    "It’s loud in here. Can we sit somewhere quieter?",
    "I didn’t hear you. Can you say that again, please?",
    "I need a short break from the noise. I’ll be back."
  ]);
  return { kinds, at, recipe, levels, MOST, tries, spots, lines, helps, say };
})();
if (typeof module === "object" && module.exports) module.exports = placeSounds;
