/**
 * topics.js — What is on each page of the main menu. Pure data, so a test can check it.
 *
 * Practice is sorted by part of life and Play by kind of fun. Each one opens a page of its own. A page shows `SHOWN` pictures: what
 * someone uses most, or the first ones written here when nothing is a habit yet. The rest waits under "See more", in the order
 * written here. An activity is on one page only.
 * An entry is the id of a tile (src/doors.js) or of a door in src/ui-pages.js. ["my-home", "Try it yourself"] shows its own words.
 */
const pageTopics = (() => {
  "use strict";
  const SHOWN = 4;
  /** The first two pictures are the same in every part of life: read a story, or do it with your hands. */
  const STORIES = "Stories",
    TRY = "Try it yourself";
  const practice = [
    {
      id: "at-home",
      title: "At home",
      scene: "my-home",
      icon: "home",
      tiles: [
        ["stories-home", STORIES],
        ["my-home", TRY],
        "cook-along",
        "daily-routine",
        "recipes",
        "daily-laundry",
        "chores",
        "daily-tidy",
        "washer",
        "smoke-alarm"
      ]
    },
    {
      id: "people",
      title: "People",
      scene: "people-feelings",
      icon: "talk",
      tiles: [
        ["stories-people", STORIES],
        ["people-feelings", TRY],
        "situations",
        "conversations",
        "feelings",
        "tone",
        "ai-partner",
        "join-in",
        "my-people",
        "my-door"
      ]
    },
    {
      id: "health",
      title: "Health and safety",
      scene: "health-visits",
      icon: "heart",
      tiles: [
        ["stories-health", STORIES],
        ["health-visits", TRY],
        "body-map",
        "calm-plan",
        "stories-safe",
        "health-cards",
        "meds",
        "wind-down",
        "food-labels",
        "check-in"
      ]
    },
    {
      id: "at-work",
      title: "At work",
      scene: "skills",
      icon: "bag",
      tiles: [
        ["stories-work", STORIES],
        ["work-hands-on", "Payslips, hours and forms"],
        ["job-tasks", "Try a job task"],
        "workday",
        "work-week",
        "work-supports",
        "small-business",
        "first-shift",
        "call-work",
        "loud-work"
      ]
    },
    {
      id: "out",
      title: "Out and about",
      scene: "out-in-town",
      icon: "bus",
      tiles: [
        ["stories-out", STORIES],
        ["out-in-town", TRY],
        "cross-street",
        "travel-training",
        "ride-bus",
        "elevator",
        "my-ride",
        "time",
        "place-sounds",
        "laundromat"
      ]
    },
    {
      id: "money",
      title: "Money",
      scene: "pay-basics",
      icon: "bank",
      tiles: [
        ["stories-money", STORIES],
        "money2",
        "money-practice",
        "pay-basics",
        "benefits",
        "pay-checkout",
        "order-counter",
        "strange-call",
        "grocery-trip",
        "lend-money"
      ]
    },
    {
      id: "find-job",
      title: "Find a job",
      scene: "openInterviewStudio",
      icon: "note",
      tiles: [
        ["stories-job", STORIES],
        "careers",
        "resume",
        "interview",
        "job-shadow",
        "job-site",
        "application",
        "skills-tried",
        "interview-day",
        "interview-ride"
      ]
    },
    {
      id: "phone",
      title: "Phone and online",
      scene: "phone-safety",
      icon: "phone",
      tiles: [
        ["stories-phone", STORIES],
        ["phone-safety", TRY],
        "practice-phone",
        "texting",
        "phone",
        "video",
        "social",
        "should-answer",
        "lost-phone",
        "share-screen"
      ]
    },
    {
      id: "rights",
      title: "My rights",
      scene: "advocacy",
      icon: "yes",
      tiles: [
        ["stories-rights", STORIES],
        ["my-choice", TRY],
        "decide",
        "meeting",
        "advocacy",
        "letters",
        "voting",
        "home-choice",
        "haircut",
        "plan-meeting"
      ]
    },
    // The newest page. New activities about asking for help go here. Nothing moved from another page.
    {
      id: "getting-help",
      title: "Getting help",
      scene: "broken-talker",
      icon: "help",
      tiles: [
        ["stories-help", STORIES],
        "broken-talker",
        "let-me-try",
        "other-helper",
        "find-group",
        "power-out",
        "lost-keys",
        "stories-staff",
        "stories-emergency",
        "stories-helpers"
      ]
    }
  ];
  const play = [
    {
      id: "games",
      title: "Games",
      scene: "together",
      icon: "play",
      tiles: ["memory", "find", "jigsaw", "together", "sort", "route", "words", "lemonade", "cafe-snack", "grocery-game"]
    },
    {
      id: "hobbies",
      title: "Hobbies",
      scene: "fishing",
      icon: "bowling",
      // Two ways to make music: boxes that go round and round, and notes one at a time.
      tiles: ["fishing", "bowling", "music-maker", "golf", "photo", "gallery", "music", "movement"]
    },
    {
      id: "make",
      title: "Make things",
      scene: "paint",
      icon: "pen",
      tiles: ["paint", "comic", "make-story", "scene-maker", "album", "stickers", "art-studio"]
    },
    {
      id: "pets",
      title: "Pets and garden",
      scene: "pet-school",
      icon: "pet",
      tiles: ["my-garden", "pet-school", "pet-play", "pet-room", "garden-beds", "dog-walk"]
    },
    {
      id: "tales",
      title: "Adventures",
      scene: ["library", "Kofi/book", "Player/wave"],
      icon: "book",
      tiles: [
        "chapters",
        "adventure-picnic",
        "adventure-market",
        "adventure-library",
        "adventure-concert",
        "fair-day",
        "camping",
        "karaoke",
        "fly-kite",
        "pool-day"
      ]
    }
  ];
  /** The town has a page of its own. It opens from Home and from Play. */
  const town = {
    id: "town",
    title: "Town",
    tiles: [
      "street-walk",
      ["main-street", "Places to visit"],
      "town-map",
      "my-apartment",
      "event",
      "explore-town",
      "downtown",
      "recreation-center",
      "celebrate"
    ]
  };
  /** Small buttons at the end of See more. */
  const quick = { practice: ["lessons"], play: ["pick-for-me", "surprise"] };
  /** Tiles with their own place in the menu, so they are on no page. */
  const elsewhere = { "talk-board": "Talk, in the main menu" };
  const idOf = entry => (Array.isArray(entry) ? entry[0] : entry);
  const all = [...practice, ...play, town];
  const find = id => all.find(t => t.id === id) || null;
  /** Which page an activity is on. */
  const pageOf = id => all.find(t => t.tiles.some(e => idOf(e) === id))?.id || null;
  const parentOf = id => (practice.some(t => t.id === id) ? "practice" : play.some(t => t.id === id) ? "play" : null);
  return { SHOWN, STORIES, TRY, practice, play, town, quick, elsewhere, all, idOf, find, pageOf, parentOf };
})();
if (typeof module === "object" && module.exports) module.exports = pageTopics;
