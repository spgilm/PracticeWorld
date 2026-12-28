/**
 * search-index.js — Finds activities by everyday words. Forgives small spelling mistakes and knows words that
 * people use for a thing ("sick" for calling in sick, a doctor and urgent care). Nothing typed is saved or sent.
 */
const searchIndex = (() => {
  "use strict";
  const small = new Set([
    "a",
    "an",
    "the",
    "to",
    "i",
    "im",
    "my",
    "me",
    "how",
    "do",
    "does",
    "of",
    "in",
    "on",
    "for",
    "with",
    "and",
    "is",
    "are",
    "can",
    "want",
    "need",
    "go",
    "going",
    "get",
    "about",
    "at",
    "it",
    "what",
    "when"
  ]);
  /** Everyday word -> words that appear in titles. */
  const also = Object.freeze({
    sick: ["sick", "doctor", "urgent", "medicine", "hurts"],
    ill: ["sick", "doctor", "urgent"],
    hurt: ["hurts", "doctor", "urgent", "wrong"],
    pain: ["hurts", "doctor", "dentist"],
    doctor: ["doctor", "urgent", "visit"],
    hospital: ["urgent", "doctor"],
    pills: ["pill", "medicine", "prescription"],
    meds: ["pill", "medicine", "medication"],
    drugstore: ["pharmacy"],
    teeth: ["teeth", "dentist"],
    bus: ["bus", "transit", "travel"],
    ride: ["bus", "ride"],
    travel: ["travel", "bus", "lost"],
    directions: ["directions", "lost", "map"],
    train: ["bus", "travel"],
    car: ["car", "ride"],
    money: ["money", "pay", "paycheck", "budget", "bank", "bill"],
    cash: ["money", "pay"],
    bank: ["bank", "paycheck", "card"],
    pay: ["pay", "paycheck", "rent", "checkout"],
    save: ["money", "savings"],
    job: ["job", "work", "interview", "resume", "career"],
    jobs: ["job", "career", "work"],
    work: ["work", "job", "shift", "workday"],
    boss: ["boss", "supervisor", "feedback"],
    interview: ["interview"],
    hire: ["job", "interview", "resume"],
    cv: ["resume"],
    food: ["food", "cook", "recipe", "meal", "snack", "restaurant", "groceries"],
    eat: ["eat", "breakfast", "lunch", "dinner", "restaurant", "food"],
    cook: ["cook", "recipes", "kitchen"],
    hungry: ["snack", "lunch", "recipes"],
    shopping: ["shopping", "grocery", "store", "shopper"],
    store: ["store", "grocery", "shopping", "cashier"],
    friend: ["friend", "friends", "talk"],
    friends: ["friend", "friends", "invite"],
    date: ["date", "dating"],
    dating: ["date", "dating"],
    boyfriend: ["date", "dating"],
    girlfriend: ["date", "dating"],
    love: ["date", "dating"],
    talk: ["talk", "conversation", "conversations"],
    aac: ["talk", "board"],
    speak: ["talk", "speak", "board"],
    voice: ["talk", "tone"],
    sad: ["feel", "feelings", "upset"],
    angry: ["feel", "upset", "teasing"],
    mad: ["feel", "upset"],
    feelings: ["feel", "feelings"],
    scared: ["emergency", "unsafe", "feel"],
    calm: ["calm", "quiet", "break"],
    scam: ["scam", "gift", "prize", "number", "unknown"],
    internet: ["online", "social", "posting"],
    phone: ["phone", "call", "texting"],
    text: ["texting", "message"],
    bully: ["teased", "teasing", "mean"],
    fire: ["fire", "smoke", "alarm"],
    help: ["help", "ask", "emergency"],
    emergency: ["emergency", "911", "urgent"],
    police: ["emergency", "911", "lost"],
    clean: ["clean", "cleaning", "chore", "wash", "vacuum", "tidy"],
    chores: ["chore", "chores", "clean", "laundry"],
    clothes: ["dressed", "wardrobe", "laundry", "clothes"],
    shower: ["shower", "wash"],
    home: ["home", "apartment"],
    house: ["apartment", "home"],
    rent: ["rent", "apartment", "landlord"],
    neighbor: ["neighbor", "neighbors"],
    pet: ["pet", "pets", "animal", "kennel", "dog"],
    dog: ["dog", "pet", "kennel"],
    cat: ["pet", "pets"],
    game: ["game", "puzzle", "match", "play"],
    games: ["game", "puzzle", "match", "play", "find"],
    music: ["music"],
    art: ["art", "studio", "gallery", "artwork"],
    paint: ["art", "studio"],
    fun: ["play", "game", "bowling", "event"],
    movie: ["movie", "movies", "theater"],
    sport: ["gym", "bowling", "golf"],
    exercise: ["exercise", "gym", "walk"],
    haircut: ["haircut", "hair", "salon"],
    mail: ["mail", "post", "package"],
    time: ["time", "clock"],
    schedule: ["day", "schedule", "time"],
    voting: ["rights"],
    rights: ["rights"],
    staff: ["staff", "support"],
    abuse: ["abuse", "reporting"],
    dark: ["theme", "contrast"],
    bigger: ["larger", "text"],
    font: ["text", "font"]
  });
  /** Text for matching: lower case, without accents or punctuation. */
  const plain = text =>
    String(text ?? "")
      .normalize("NFD")
      .replace(/\p{M}/gu, "")
      .toLowerCase()
      .replace(/[’']/g, "")
      .replace(/[^a-z0-9]+/g, " ")
      .trim();
  const split = text => plain(text).split(" ").filter(Boolean);
  /** True when two words differ by one slip: a letter added, missing, changed or swapped with its neighbor. */
  function near(a, b) {
    if (a === b) return true;
    if (Math.min(a.length, b.length) < 4 || Math.abs(a.length - b.length) > 1) return false;
    let i = 0;
    // Skip the letters both words share at the start.
    while (i < a.length && a[i] === b[i]) i++;
    const x = a.slice(i),
      y = b.slice(i);
    return (
      x.slice(1) === y.slice(1) || x.slice(1) === y || x === y.slice(1) || (x[0] === y[1] && x[1] === y[0] && x.slice(2) === y.slice(2))
    );
  }
  /** Prepares entries once: {type,id,title,words,...} plus their split words. */
  const prepare = entries => entries.map((e, at) => ({ entry: e, at, title: split(e.title), words: split(e.words) }));
  /** How well one word matches an item: a whole title word scores most, then the start of one, then other words and their synonyms. */
  function worth(word, item) {
    if (item.title.includes(word)) return 10;
    if (item.title.some(t => t.startsWith(word))) return word.length > 1 ? 7 : 3;
    let best = item.words.includes(word) ? 5 : 0;
    // Words that mean the same (from `also`) count too, a little less.
    for (const other of also[word] || [])
      if (item.title.some(t => t === other || t.startsWith(other))) best = Math.max(best, 6);
      else if (item.words.includes(other)) best = Math.max(best, 3);
    if (best) return best;
    if (item.words.some(t => word.length > 2 && t.startsWith(word))) return 3;
    return item.title.some(t => near(word, t)) ? 4 : item.words.some(t => near(word, t)) ? 2 : 0;
  }
  /** Matching entries, best first. Every word has to fit, apart from small ones such as "the". */
  function find(prepared, text) {
    const all = split(text),
      asked = all.filter(w => !small.has(w)),
      words = asked.length ? asked : all;
    if (!words.length) return [];
    // A misspelled everyday word still counts as that word.
    const known = words.map(w => (also[w] ? w : Object.keys(also).find(k => k.length > 4 && near(w, k)) || w));
    const hits = [];
    // Score every item for the words asked: an item that misses more than one word (or any, for short questions) is left out.
    for (const item of prepared) {
      let sum = 0,
        missed = 0;
      /** Each word asked scores on its own, or as the everyday word it was probably meant to be. */
      words.forEach((w, i) => {
        const v = Math.max(worth(w, item), known[i] !== w ? worth(known[i], item) - 1 : 0);
        if (v) sum += v;
        else missed++;
      });
      if (missed > (words.length > 2 ? 1 : 0) || !sum) continue;
      // A whole place is a better first answer than one story in it.
      hits.push({
        entry: item.entry,
        score:
          sum -
          missed * 4 +
          (plain(item.entry.title) === plain(text) ? 20 : 0) -
          Math.min(2, item.title.length / 8) +
          (item.entry.type === "place" ? 3 : 0),
        at: item.at
      });
    }
    return hits.sort((a, b) => b.score - a.score || a.at - b.at).map(h => h.entry);
  }
  return { also, near, plain, prepare, find };
})();
if (typeof module === "object" && module.exports) module.exports = searchIndex;
