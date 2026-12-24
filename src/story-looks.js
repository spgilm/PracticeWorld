/**
 * story-looks.js — What a story's pictures show when its place alone would say something else than the words. A late bus isn't
 * there yet, nobody mows a lawn in the snow, and the microwave is in the break room. Someone who reads by pictures gets the same
 * story. Applied by story-paths.js after everything else: "*" is the whole story, "step~" is one step and what follows it.
 * tests/story-looks.test.js reads every step of every story and holds its words against its picture.
 */
const storyLooks = (() => {
  "use strict";
  const me = ["Player"];
  const home = { at: "home", with: me };
  const at = (place, who, season) => ({ at: place, ...(who ? { with: who } : {}), ...(season ? { season } : {}) });
  const story = (setting, season) => ({ "*": { ...(setting ? { setting } : {}), ...(season ? { season } : {}) } });
  const looks = {
    // Waiting for a bus, and riding one.
    "bus-late": { ...story("stop"), "ride~": at("busride"), "next~": at("stop"), "late~": at("warehouse", me) },
    "missed-stop": { ...story("busride"), "new-stop~": at("stop", me) },
    "bully-bus": { ...story("busride"), "off~": at("stop"), "people~": at("street", me) },
    "out-missed": { ...story("stop"), "twelve~": at("busride", me), "nine~": home, "ride~": at("pickup", me) },
    "out-visit": story("stop"),
    "dg-answer": {
      ...story("stop"),
      "movie~": at("stop", me),
      "couch~": home,
      "early~": at("theater", me),
      "ride~": home
    },
    "dg-gone": story("stop"),
    "boss-schedule": { "talk2~": at("store", ["Pat"]), "ride~": at("pickup", ["Alex"]), "stuck~": { ...at("stop", me), hour: "night" } },
    "boss-dayoff": { "early~": at("store", ["Pat"]), "fixed~": { hour: "night" } },
    "wk-shift": {
      "sunday~": at("store", ["Pat"]),
      "costly~": at("store", ["Pat"]),
      "swap~": at("breakroom", ["Lee"]),
      "missed~": at("stop", me)
    },
    "mc-alone": {
      "*": { hour: "day" },
      "together~": { season: "summer", hour: "evening" },
      "going~": { season: "summer", hour: "evening" },
      "plan~": { season: "summer", hour: "evening" },
      "late~": at("stop", me, "summer"),
      "home~": home
    },
    // A car that has come for someone, or hasn't.
    rideshare: { ...story("pickup"), "outstore~": at("store", me) },
    "out-pickup": { "steps~": at("pickup") },
    "ride-noshow": { ...story("", "winter"), "wait~": at("pickup", me) },
    "ride-wait": {
      ...story("hallway"),
      "missed~": at("street", me),
      "made~": at("pickup", me),
      "back~": at("pickup", me),
      "wrongvan~": at("pickup", me)
    },
    // A corner with a crossing.
    "out-crossing": { ...story("crossing"), "fixed~": at("crossing", ["Nia"]) },
    "saw-crash": story("crossing"),
    "lost-officer": { ...story("street"), "ride~": at("pickup", me) },
    // Show who's speaking, and change the scene back when the conversation ends.
    "cust-checklist": { "blame~": at("hallway", ["Walt", "Lee"]) },
    "rights-disclose": { "sorry~": at("office", ["Pat"]) },
    "salon-pay": { "noshow~": at("salon", ["Andre"]) },
    "boss-feedback": { "good~": at("store", ["Pat"]), "seen~": at("store", ["Pat"]) },
    "moving-away": { "met~": at("home", ["Lena"]) },
    "out-library": { "desk~": at("library", ["Morgan"]), "audio~": home },
    "out-volunteer": { "empty~": at("centerhall", ["Sam"]) },
    "old-sweetie": { "manager~": at("cafe", ["Mei"]) },
    "lw-ask": { "how~": at("home", ["Jordan"]) },
    "hp-sick": { "bring~": at("home", ["Lena"]) },
    "st-money": { "taylor~": at("home", ["Taylor"]) },
    "ms-group": { "leftgroup~": at("centerhall", ["Lena"]) },
    "cf-rush": { "guess~": at("cafe", ["Walt"]) },
    "cf-walt": { "sit~": at("cafe", ["Walt", "Sofia"]), "sign~": at("cafe", ["Walt", "Sofia"]) },
    "dl-wrong": { "wave~": at("street", ["Priya"]), "path~": at("street", ["Priya"]) },
    "mc-faith": { "listened~": at("home", ["Casey"]), "nope~": at("home", ["Lena"]) },
    // Breaks at work.
    "co-lunch": story("breakroom"),
    "co-microwave": story("breakroom"),
    coworker: story("breakroom"),
    "um-tone": story("breakroom"),
    "first-day": {
      "tour~": at("breakroom", ["Walt"]),
      "morning~": at("store", ["Walt"]),
      "lunch~": at("breakroom", ["Lee"]),
      "after~": at("store", ["Walt"])
    },
    // Places that were close, but not it.
    pharmacy: { ...story("pharmacy"), "fix~": home },
    "home-tour": story("home"),
    "meet-roommate": story("home"),
    // "At home", "outside" and "in the park", in the middle of a story or at its end.
    "gym-locker": { "sweaty~": home },
    "id-number": { "home~": home },
    "uc-wait": {
      "leave~": home,
      "back~": at("urgentcare", ["Kwame"]),
      "morning~": at("urgentcare", ["Kwame"]),
      "snack~": at("street", me)
    },
    "uc-instructions": { "read~": home },
    "um-fast": { "record~": home },
    "hl-out": { "home~": home },
    "hl-dinner": { "togo~": at("home", ["Rosa"]) },
    "hl-receipt": {
      "start~": at("street", me),
      "sure~": at("street", me),
      "desk~": at("checkout", ["Mei"]),
      "phone~": home,
      "nextday~": at("checkout", ["Mei"])
    },
    "hv-notice": { "nexttime~": home },
    "lw-ending": { "tell~": at("home", ["Jordan"]), "safe~": at("home", ["Rosa"]) },
    "st-phone": { "home~": home, "looks~": at("park", ["Casey"]), "boss~": at("park", ["Casey"]) },
    "cp-private": { "scan~": at("home", ["Ray"]) },
    "hp-cat": { "day2~": home },
    "fw-party": { "quiet~": at("park", ["Alex", "Taylor"]) },
    "mc-sign": { "no~": at("street", me) },
    "old-words": { "told~": at("home", ["Rosa"]), "newpair~": at("restaurant", me) },
    "fire-alarm": { "stairs~": at("street", ["Pat"]) },
    "out-three": { "early~": { season: "rain" }, "quiet~": home },
    // The weather the words speak of.
    "land-gear": story("", "summer"),
    "land-heat": story("", "summer"),
    "land-bees": story("", "summer"),
    "gard-water": story("", "summer"),
    "gard-load": story("", "summer"),
    "gard-ask": story("", "summer"),
    "photo-ask": story("", "summer"),
    "dg-group": story("", "summer"),
    "out-concert": story("", "summer"),
    "hp-fall": story("", "fall"),
    "tg-holiday": story("", "winter"),
    "out-try": story("", "winter"),
    storm: story("", "rain"),
    "out-storm": { "*": { season: "rain", hour: "day" }, "inside~": at("centerhall"), "another~": at("park", null, "summer") }
  };
  return Object.freeze(Object.fromEntries(Object.entries(looks).map(([id, look]) => ["skill-" + id, look])));
})();
if (typeof module === "object" && module.exports) module.exports = storyLooks;
