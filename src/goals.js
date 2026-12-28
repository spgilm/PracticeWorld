/**
 * goals.js — Goals 2.0: 30 picture goals. Each links to the stories, routines and games that help,
 * and shows how many times you've practiced them (from the activity log). No percentages.
 */
const goalLibrary = (() => {
  const g = (id, title, pic, area, links) => Object.freeze({ id, title, pic, area, links: Object.freeze(links) });
  const goals = Object.freeze([
    g("order-food", "Order food by myself", "🍔", "community", { place: ["cafe"], story: ["skill-allergy"], event: ["ev-market-pay"] }),
    g("ride-bus", "Ride the bus", "🚌", "community", { routine: ["bus"], story: ["skill-bus-late", "skill-missed-stop"], game: ["route"] }),
    g("pay-checkout", "Pay at the checkout", "💵", "money", { story: ["skill-checkout"], game: ["lemonade", "shop"] }),
    g("count-change", "Count my change", "🪙", "money", { game: ["lemonade"], story: ["skill-checkout"] }),
    g("bank", "Deposit my paycheck", "🏦", "money", { story: ["skill-bank", "skill-paystub"], routine: ["bank"] }),
    g("find-job", "Find a job I like", "🔎", "work", {
      story: ["skill-find", "skill-application", "skill-interview"],
      chapter: ["first-job"]
    }),
    g("interview", "Do well in an interview", "🤝", "work", { story: ["skill-interview"] }),
    g("first-day", "Get ready for my first day", "🌅", "work", {
      story: ["skill-first-day"],
      chapter: ["first-job"],
      routine: ["ready-work", "start-shift"]
    }),
    g("friend-work", "Make a friend at work", "💬", "work", { story: ["skill-co-smalltalk", "skill-co-lunch", "skill-new-friend"] }),
    g("ask-help-work", "Ask for help at work", "🙋", "work", { story: ["skill-heavy-box", "skill-directions", "skill-high-shelf"] }),
    g("mistakes", "Handle a mistake calmly", "🧯", "work", { story: ["skill-mistake"], chapter: ["first-job"] }),
    g("feedback", "Take feedback", "📝", "work", { story: ["skill-co-feedback"] }),
    g("my-rights", "Know my rights at work", "⚖️", "work", {
      story: ["skill-rights-break", "skill-rights-paystub", "skill-rights-accommodation", "skill-rights-unfair", "skill-rights-disclose"]
    }),
    g("stay-safe-work", "Stay safe at work", "🦺", "work", {
      story: ["skill-safety", "skill-land-gear", "skill-cust-chemicals", "skill-food-hot"]
    }),
    g("call-sick", "Call in sick the right way", "🤒", "work", { story: ["skill-sick"] }),
    g("morning", "Get ready in the morning", "⏰", "home", { routine: ["wake-up", "get-dressed", "brush-teeth", "shower", "breakfast"] }),
    g("cook", "Cook simple meals", "🍳", "home", { routine: ["cook", "make-sandwich", "dinner"], game: ["snack"] }),
    g("laundry", "Do my own laundry", "🧺", "home", { routine: ["laundry", "fold-towels"], game: ["sort"], story: ["skill-laundromat"] }),
    g("clean", "Keep my place clean", "🧹", "home", { routine: ["dishes", "clean-table", "trash", "tidy"], game: ["sort"] }),
    g("live-own", "Live more on my own", "🔑", "home", { chapter: ["apartment"], routine: ["plan-tomorrow"] }),
    g("groceries", "Shop for groceries", "🛒", "community", { routine: ["grocery"], game: ["shop", "find", "sort"] }),
    g("library", "Use the library", "📚", "community", { story: ["skill-library-card"], event: ["ev-books-card", "ev-books-find"] }),
    g("make-friends", "Make friends", "😊", "people", { story: ["skill-new-friend", "skill-friend-upset"], event: ["ev-talent-cheer"] }),
    g("dating", "Go on a date", "💐", "people", { story: ["skill-ask-out", "skill-first-date"] }),
    g("online-safe", "Stay safe online", "🛡️", "people", { story: ["skill-scam", "skill-posting", "skill-online-friend"] }),
    g("doctor", "Talk to my doctor", "🩺", "health", {
      story: ["skill-doctor", "skill-show-pain", "skill-telehealth"],
      routine: ["doctor"]
    }),
    g("medicine", "Take care of my medicine", "💊", "health", { story: ["skill-pharmacy", "skill-refill"], routine: ["medication"] }),
    g("emergencies", "Know what to do in an emergency", "🚨", "health", {
      story: ["skill-call-911", "skill-fire-alarm", "skill-storm", "skill-lost-place", "skill-lost-phone"]
    }),
    g("calm", "Calm down when I'm upset", "🌬️", "health", { routine: ["breathe", "break"], game: ["memory"] }),
    g("pet", "Take care of a pet", "🐾", "home", { routine: ["pet-care"], game: ["pet"], story: ["pet-vet"] })
  ]);
  // Which activity-log entries count toward each link type.
  const match = {
    story: e => e.type === "story-ended",
    routine: e => e.type === "routine-done",
    game: e => e.type === "game-tried",
    place: e => e.type === "place-visited",
    event: e => e.type === "story-ended",
    chapter: e => e.type === "chapter-done"
  };
  /** How many times the linked things were practiced. Chapters count by series. */
  function practiceCount(goal, log) {
    let n = 0;
    // Count each practice in the log once, if it is one of the goal's links...
    for (const e of log)
      // ...of any kind (a routine, a place, a story or a chapter series).
      for (const [kind, ids] of Object.entries(goal.links))
        if (match[kind](e) && (kind === "chapter" ? ids.includes(e.group) : ids.includes(e.id))) {
          n++;
          break;
        }
    return n;
  }
  /** Few enough to look at in one go. */
  const MAX = 10;
  const clean = ids => [...new Set((Array.isArray(ids) ? ids : []).filter(id => goals.some(x => x.id === id)))].slice(0, MAX);
  const KEY = "practiceworld.goals.v2";
  /** My goals from this device, cleaned, or none. */
  const load = () => {
    try {
      return clean(JSON.parse(localStorage.getItem(KEY) || "null"));
    } catch {
      return [];
    }
  };
  /** Saves my goals after cleaning them. Returns false when the browser won't store them. */
  const save = ids => {
    try {
      localStorage.setItem(KEY, JSON.stringify(clean(ids)));
    } catch {}
  };
  return { MAX, goals, practiceCount, clean, KEY, load, save, find: id => goals.find(x => x.id === id) || null };
})();
if (typeof module === "object" && module.exports) module.exports = goalLibrary;
else globalThis.goalLibrary = goalLibrary;
