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
    "when",
    "someone",
    "somebody",
    "something"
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
  /** The same word without its ending, so "covered" is found by "cover". Short words stay as they are. */
  const stem = word => (word.length > 5 ? word.replace(/(ing|ed|es|s)$/, "") : word);
  /** An everyday word as `also` knows it, also when it is misspelled. */
  const known = word => (also[word] ? word : Object.keys(also).find(k => k.length > 4 && near(word, k)) || word);
  /** The words someone asked for, without small ones such as "the", unless there is nothing else. */
  function asked(text) {
    const all = split(text),
      telling = all.filter(w => !small.has(w));
    return telling.length ? telling : all;
  }
  /** Prepares entries once: {type,id,title,words,...} plus their split words. */
  const prepare = entries => entries.map((e, at) => ({ entry: e, at, title: split(e.title), words: split(e.words) }));
  /**
   * How well one word matches an item: a whole title word scores most, then the start of one, then other words and their synonyms.
   * `loose` lets a word match one that looks like it. That is for slips, so not for a word that the lists have: "lift" isn't "life".
   */
  function worth(word, item, loose) {
    if (item.title.includes(word)) return 10;
    if (item.title.some(t => t.startsWith(word))) return word.length > 1 ? 7 : 3;
    let best = item.words.includes(word) ? 5 : 0;
    // Words that mean the same (from `also`) count too, a little less.
    for (const other of also[word] || [])
      if (item.title.some(t => t === other || t.startsWith(other))) best = Math.max(best, 6);
      else if (item.words.includes(other)) best = Math.max(best, 3);
    if (best) return best;
    if (item.words.some(t => word.length > 2 && t.startsWith(word))) return 3;
    if (!loose) return 0;
    return item.title.some(t => near(word, t)) ? 4 : item.words.some(t => near(word, t)) ? 2 : 0;
  }
  /** Matching entries, best first. Every word has to fit, apart from small ones such as "the". */
  function find(prepared, text) {
    const words = asked(text);
    if (!words.length) return [];
    // A misspelled everyday word still counts as that word.
    const meant = words.map(known),
      slip = words.map(w => !prepared.some(item => item.title.includes(w) || item.words.includes(w)));
    const hits = [];
    // Score every item for the words asked: an item that misses more than one word (or any, for short questions) is left out.
    for (const item of prepared) {
      let sum = 0,
        missed = 0;
      /** Each word asked scores on its own, or as the everyday word it was probably meant to be. */
      words.forEach((w, i) => {
        const v =
          Math.max(worth(w, item, slip[i]), meant[i] !== w ? worth(meant[i], item, slip[i]) - 1 : 0) ||
          (stem(w) !== w ? worth(stem(w), item) / 2 : 0);
        if (v) sum += v;
        else missed++;
      });
      if (missed > (words.length > 2 ? 1 : 0) || !sum) continue;
      // A whole place is a better first answer than one story in it, and a whole activity than one part of it.
      hits.push({
        entry: item.entry,
        score:
          sum -
          missed * 4 +
          (plain(item.entry.title) === plain(text) ? 20 : 0) -
          Math.min(2, item.title.length / 8) +
          (item.entry.type === "place" ? 3 : item.entry.type === "moment" ? -4 : 0),
        at: item.at
      });
    }
    return hits.sort((a, b) => b.score - a.score || a.at - b.at).map(h => h.entry);
  }
  /**
   * Why something matched, for the words that aren't in its name (825).
   * @returns {{typed: string, found: string}[]} What was typed and the word it goes with. They are the same for a hidden word.
   */
  function reasons(text, entry) {
    const [item] = prepare([entry]),
      out = [];
    // Look at each word asked. One that is in the name explains itself.
    for (const typed of asked(text)) {
      if (item.title.some(t => t.startsWith(typed))) continue;
      const word = known(typed),
        others = [word, ...(also[word] || []), stem(typed)],
        /** The first of these words that a list has, as that list writes it. */
        among = list => others.map(o => list.find(t => t === o || t.startsWith(o))).find(Boolean);
      const found = among(item.title) || item.title.find(t => near(typed, t)) || among(item.words) || item.words.find(t => near(typed, t));
      if (found) out.push({ typed, found });
    }
    return out;
  }
  return { also, near, plain, asked, prepare, find, reasons };
})();
if (typeof module === "object" && module.exports) module.exports = searchIndex;
