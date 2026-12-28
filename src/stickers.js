/**
 * stickers.js — The sticker book. Stickers reward trying, exploring and finishing: never a right
 * answer, never timed, never taken away. Each rule names an event and either an id or group to
 * match, or a count of different things done.
 */
const stickerBook = (() => {
  const pages = [
    ["places", "Places", "sky"],
    ["routines", "Routines", "mint"],
    ["stories", "Stories", "sun"],
    ["games", "Games", "lilac"],
    ["events", "Town events", "rose"],
    ["training", "Training", "sky"]
  ];
  const s = (id, title, page, icon, rule, hint) => Object.freeze({ id, title, page, icon, rule: Object.freeze(rule), hint });
  const catalog = Object.freeze([
    s("first-place", "First trip", "places", "town", { event: "place-visited" }, "Visit any place."),
    s("place-home", "Home base", "places", "home", { event: "place-visited", id: "home" }, "Explore the town from home."),
    s("place-street", "Town square", "places", "town", { event: "place-visited", id: "street" }, "Walk to the town square."),
    s("place-store", "Grocery run", "places", "shop", { event: "place-visited", id: "store" }, "Go into the grocery store."),
    s("place-stock", "Stockroom", "places", "box", { event: "place-visited", id: "stock" }, "Find the stockroom."),
    s("place-checkout", "Checkout", "places", "bag", { event: "place-visited", id: "checkout" }, "Visit the checkout."),
    s("place-bus", "Bus stop", "places", "bus", { event: "place-visited", id: "bus" }, "Wait at the bus stop."),
    s("place-cafe", "Café", "places", "cafe", { event: "place-visited", id: "cafe" }, "Visit the café."),
    s("place-bowling", "Bowling night", "places", "bowling", { event: "place-visited", id: "bowling" }, "Go bowling."),
    s("place-apartment", "My place", "places", "home", { event: "place-visited", id: "apartment" }, "Spend time in the apartment."),
    s("place-pharmacy", "Pharmacy", "places", "heart", { event: "place-visited", id: "pharmacy" }, "Visit the pharmacy on Main Street."),
    s("place-salon", "Fresh cut", "places", "adjust", { event: "place-visited", id: "salon" }, "Visit the hair salon."),
    s("place-gym", "Gym", "places", "play", { event: "place-visited", id: "gym" }, "Visit the gym."),
    s("place-postoffice", "Post office", "places", "note", { event: "place-visited", id: "postoffice" }, "Visit the post office."),
    s("place-restaurant", "Table for one", "places", "cafe", { event: "place-visited", id: "restaurant" }, "Visit the restaurant."),
    s("place-theater", "At the movies", "places", "sound", { event: "place-visited", id: "theater" }, "Visit the movie theater."),
    s(
      "place-communitycenter",
      "Community center",
      "places",
      "town",
      { event: "place-visited", id: "communitycenter" },
      "Visit the community center."
    ),
    s(
      "place-apartmentoffice",
      "Apartment office",
      "places",
      "home",
      { event: "place-visited", id: "apartmentoffice" },
      "Visit the apartment office."
    ),
    s("place-idoffice", "ID office", "places", "calendar", { event: "place-visited", id: "idoffice" }, "Visit the ID office."),
    s("place-urgentcare", "Urgent care", "places", "help", { event: "place-visited", id: "urgentcare" }, "Visit urgent care."),
    s("place-bankbranch", "At the bank", "places", "bank", { event: "place-visited", id: "bankbranch" }, "Visit the bank."),
    s("place-thrift", "Good find", "places", "bag", { event: "place-visited", id: "thrift" }, "Visit the thrift store."),
    s("place-station", "All aboard", "places", "bus", { event: "place-visited", id: "station" }, "Visit the train station."),
    s("place-rides", "Door to door", "places", "bus", { event: "place-visited", id: "rides" }, "Visit the ride service."),
    s("first-routine", "First routine", "routines", "yes", { event: "routine-done" }, "Finish the steps of any activity."),
    s("routine-morning", "Morning person", "routines", "day", { event: "routine-done", group: "morning" }, "Finish a morning activity."),
    s("routine-home", "Home keeper", "routines", "home", { event: "routine-done", group: "home" }, "Finish a chore."),
    s("routine-food", "Cook", "routines", "cafe", { event: "routine-done", group: "food" }, "Finish a meal activity."),
    s("routine-work", "At work", "routines", "bag", { event: "routine-done", group: "work" }, "Finish a work activity."),
    s(
      "routine-community",
      "Out and about",
      "routines",
      "town",
      { event: "routine-done", group: "community" },
      "Finish an activity in the community."
    ),
    s("routine-health", "Taking care", "routines", "heart", { event: "routine-done", group: "health" }, "Finish a health activity."),
    s(
      "routine-evening",
      "Evening wind-down",
      "routines",
      "calm",
      { event: "routine-done", group: "evening" },
      "Finish an evening activity."
    ),
    s("routine-mine", "My own way", "routines", "pen", { event: "routine-done", group: "mine" }, "Finish an activity you made yourself."),
    s("routines-5", "Five routines", "routines", "calendar", { event: "routine-done", count: 5 }, "Finish five different activities."),
    s(
      "routines-15",
      "Fifteen routines",
      "routines",
      "calendar",
      { event: "routine-done", count: 15 },
      "Finish fifteen different activities."
    ),
    s("first-story", "First story", "stories", "book", { event: "story-ended" }, "Reach any ending of a story."),
    s("story-job", "Job hunter", "stories", "bag", { event: "story-ended", group: "job" }, "Finish a job-finding story."),
    s("story-work", "On the job", "stories", "box", { event: "story-ended", group: "work" }, "Finish a work story."),
    s("story-money", "Money smart", "stories", "shop", { event: "story-ended", group: "money" }, "Finish a money story."),
    s("story-health", "Health helper", "stories", "heart", { event: "story-ended", group: "health" }, "Finish a health story."),
    s("story-travel", "Traveler", "stories", "bus", { event: "story-ended", group: "travel" }, "Finish a getting-around story."),
    s(
      "story-emergency",
      "Ready for anything",
      "stories",
      "help",
      { event: "story-ended", group: "emergency" },
      "Finish an emergency story."
    ),
    s("story-friends", "Good friend", "stories", "talk", { event: "story-ended", group: "friends" }, "Finish a friends story."),
    s("story-town", "Neighbor", "stories", "town", { event: "story-ended", group: "town" }, "Finish a town story."),
    s("story-rights", "Know my rights", "stories", "note", { event: "story-ended", group: "rights" }, "Finish a rights story."),
    s("story-coworkers", "Team player", "stories", "talk", { event: "story-ended", group: "coworkers" }, "Finish a coworkers story."),
    s("story-people", "People person", "stories", "heart", { event: "story-ended", group: "people" }, "Finish a people story."),
    s("stories-10", "Ten stories", "stories", "book", { event: "story-ended", count: 10 }, "Reach the end of ten different stories."),
    s(
      "stories-25",
      "Twenty-five stories",
      "stories",
      "book",
      { event: "story-ended", count: 25 },
      "Reach the end of twenty-five different stories."
    ),
    s("stories-50", "Fifty stories", "stories", "book", { event: "story-ended", count: 50 }, "Reach the end of fifty different stories."),
    s("first-chapter", "Chapter one", "stories", "note", { event: "chapter-done" }, "Finish any story chapter."),
    s(
      "arc-first-job",
      "My first job",
      "stories",
      "bag",
      { event: "chapter-done", group: "first-job", count: 5 },
      "Finish all five chapters of My first job."
    ),
    s(
      "arc-apartment",
      "Moving in",
      "stories",
      "home",
      { event: "chapter-done", group: "apartment", count: 5 },
      "Finish all five chapters of Moving into my apartment."
    ),
    s(
      "arc-around",
      "On my way",
      "stories",
      "bus",
      { event: "chapter-done", group: "getting-around", count: 5 },
      "Finish all five chapters of Getting around on my own."
    ),
    s(
      "arc-friend",
      "Good company",
      "stories",
      "heart",
      { event: "chapter-done", group: "new-friend", count: 5 },
      "Finish all five chapters of A new friendship."
    ),
    s(
      "arc-health",
      "My health, my say",
      "stories",
      "yes",
      { event: "chapter-done", group: "health-say", count: 5 },
      "Finish all five chapters of My health, my say."
    ),
    s(
      "arc-speak",
      "Change maker",
      "stories",
      "talk",
      { event: "chapter-done", group: "speaking-up", count: 5 },
      "Finish all five chapters of Speaking up."
    ),
    s(
      "arc-hospital",
      "Night on the ward",
      "stories",
      "calm",
      { event: "chapter-done", group: "hospital-stay", count: 3 },
      "Finish all three chapters of A night in the hospital."
    ),
    s(
      "arc-helper",
      "My team, my pick",
      "stories",
      "help",
      { event: "chapter-done", group: "new-helper", count: 5 },
      "Finish all five chapters of A new helper."
    ),
    s(
      "arc-share",
      "Two keys",
      "stories",
      "home",
      { event: "chapter-done", group: "share-home", count: 5 },
      "Finish all five chapters of Sharing a home."
    ),
    s("first-game", "Game on", "games", "play", { event: "game-tried" }, "Try any game."),
    s("game-snack", "Snack maker", "games", "cafe", { event: "game-tried", id: "snack" }, "Make a snack."),
    s("game-garden", "Green thumb", "games", "quiet", { event: "game-tried", id: "garden" }, "Plant something in a pot."),
    s("game-shop", "Shopper", "games", "shop", { event: "game-tried", id: "shop" }, "Shop at the market."),
    s("game-pet", "Pet pal", "games", "pet", { event: "game-tried", id: "pet" }, "Visit the pet shop."),
    s("game-memory", "Memory match", "games", "adjust", { event: "game-tried", id: "memory" }, "Play Memory match."),
    s("game-find", "Sharp eyes", "games", "help", { event: "game-tried", id: "find" }, "Play Find it."),
    s("game-route", "Route planner", "games", "bus", { event: "game-tried", id: "route" }, "Play the bus route puzzle."),
    s("game-sort", "Sorter", "games", "box", { event: "game-tried", id: "sort" }, "Play Sort it."),
    s("game-lemonade", "Lemonade stand", "games", "water", { event: "game-tried", id: "lemonade" }, "Run the lemonade stand."),
    s("game-fishing", "At the lake", "games", "water", { event: "game-tried", id: "fishing" }, "Catch something at the lake."),
    s("game-golf", "In the hole", "games", "play", { event: "game-tried", id: "golf" }, "Finish a hole of mini golf."),
    s("game-bowling", "Down the lane", "games", "bowling", { event: "game-tried", id: "bowling" }, "Roll a ball at the bowling lounge."),
    s("game-photo", "Good eye", "games", "note", { event: "game-tried", id: "photo" }, "Keep a photo from the photography walk."),
    s("game-mosaic", "Tile by tile", "games", "pen", { event: "game-tried", id: "art-studio" }, "Hang a mosaic in the gallery."),
    s("games-all", "Game sampler", "games", "play", { event: "game-tried", count: 9 }, "Try nine different games."),
    s("event-market", "Farmers market", "events", "shop", { event: "event-joined", id: "market" }, "Go to the farmers market week."),
    s("event-talent", "Talent show", "events", "sound", { event: "event-joined", id: "talent" }, "Go to the talent show week."),
    s("event-bowling", "Bowling night", "events", "bowling", { event: "event-joined", id: "bowling" }, "Go to bowling night week."),
    s("event-books", "Book sale", "events", "book", { event: "event-joined", id: "books" }, "Go to the library book sale."),
    s("event-garden", "Garden day", "events", "quiet", { event: "event-joined", id: "garden" }, "Go to community garden day."),
    s("event-fair", "Summer fair", "events", "play", { event: "event-joined", id: "fair" }, "Go to the summer fair."),
    s("event-snow", "Snow day", "events", "calm", { event: "event-joined", id: "snow" }, "Join a snow day in winter."),
    s("event-lights", "Holiday lights", "events", "day", { event: "event-joined", id: "lights" }, "See the holiday lights in December."),
    s("event-repair", "Fix it", "events", "adjust", { event: "event-joined", id: "repair" }, "Go to the repair fair."),
    s("event-movie", "Movie in the park", "events", "play", { event: "event-joined", id: "movie" }, "Go to the movie in the park."),
    s("event-chili", "Chili night", "events", "cafe", { event: "event-joined", id: "chili" }, "Go to the chili cook-off."),
    s("event-pets", "Pet parade", "events", "pet", { event: "event-joined", id: "pets" }, "Go to the pet parade."),
    s("event-artwalk", "Art walk", "events", "pen", { event: "event-joined", id: "artwalk" }, "Go on the art walk."),
    s("event-foodtruck", "Food truck night", "events", "shop", { event: "event-joined", id: "foodtruck" }, "Go to food truck night."),
    s("event-block", "Block party", "events", "heart", { event: "event-joined", id: "block" }, "Go to the block party."),
    s("event-cleanup", "Clean town", "events", "yes", { event: "event-joined", id: "cleanup" }, "Help on town clean-up day."),
    s("first-course", "First course", "training", "note", { event: "course-done" }, "Finish a staff course."),
    s("courses-5", "Five courses", "training", "note", { event: "course-done", count: 5 }, "Finish five staff courses."),
    s("courses-10", "Ten courses", "training", "note", { event: "course-done", count: 10 }, "Finish ten staff courses."),
    s("courses-15", "Fifteen courses", "training", "note", { event: "course-done", count: 15 }, "Finish fifteen staff courses.")
  ]);
  const fresh = () => ({ earned: [], seen: {} });
  /** Never throws: unknown ids and malformed parts are dropped. */
  function clean(raw) {
    const out = fresh();
    if (!raw || typeof raw !== "object") return out;
    if (Array.isArray(raw.earned)) out.earned = [...new Set(raw.earned.filter(id => catalog.some(st => st.id === id)))];
    if (raw.seen && typeof raw.seen === "object")
      // Keep the kinds of thing seen, each as a list of short ids, once each.
      for (const [type, ids] of Object.entries(raw.seen)) {
        if (Array.isArray(ids)) out.seen[type] = [...new Set(ids.filter(x => typeof x === "string" && x.length <= 60))].slice(0, 500);
      }
    return out;
  }
  /** Whether an event earns a sticker under this rule: the right event, id and group, and enough of them when the rule counts. */
  const matches = (rule, type, detail, seen) => {
    if (rule.event !== type) return false;
    if (rule.id && rule.id !== detail.id) return false;
    if (rule.group && rule.group !== detail.group) return false;
    if (rule.count) {
      const list = (seen[type] || []).filter(key => !rule.group || key.startsWith(rule.group + "/"));
      return list.length >= rule.count;
    }
    return true;
  };
  /** Records one event. Returns {state, fresh}: the new state and the ids of stickers earned now. */
  function award(state, type, detail = {}) {
    const now = clean(state);
    if (typeof detail.id === "string") {
      const key = (detail.group ? detail.group + "/" : "") + detail.id;
      now.seen[type] = [...new Set([...(now.seen[type] || []), key])];
    }
    const got = catalog.filter(st => !now.earned.includes(st.id) && matches(st.rule, type, detail, now.seen)).map(st => st.id);
    now.earned.push(...got);
    return { state: now, fresh: got };
  }
  const find = id => catalog.find(st => st.id === id) || null;
  return { pages, catalog, fresh, clean, award, find };
})();
if (typeof module === "object" && module.exports) module.exports = stickerBook;
else globalThis.stickerBook = stickerBook;
