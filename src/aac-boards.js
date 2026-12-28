/**
 * aac-boards.js — The words on the Talk board: about 60 core words colored by word type (a modified Fitzgerald key),
 * quick words, feelings, senses, whole phrases, phrases for places, and boards people make themselves.
 * People learn where a word is. Add new words at the end of a list and don't move the ones that are there.
 */
const aacBoards = (() => {
  const types = Object.freeze({
    people: ["People", "#fff0b8"],
    action: ["Actions", "#d2f6d9"],
    describe: ["Describing", "#d3efff"],
    thing: ["Things and places", "#ffe2c6"],
    social: ["Social", "#ffdee4"],
    little: ["Little words", "#f1f3f7"]
  });
  const w = (word, pic, type) => Object.freeze({ word, pic, type });
  const core = Object.freeze([
    w("I", "🙋", "people"),
    w("you", "👉", "people"),
    w("we", "👥", "people"),
    w("he", "👨", "people"),
    w("she", "👩", "people"),
    w("they", "🧑‍🤝‍🧑", "people"),
    w("want", "🤲", "action"),
    w("need", "❗", "action"),
    w("go", "🚶", "action"),
    w("stop", "🛑", "action"),
    w("like", "👍", "action"),
    w("help", "🆘", "action"),
    w("eat", "🍽️", "action"),
    w("drink", "🥤", "action"),
    w("play", "🎲", "action"),
    w("work", "💼", "action"),
    w("feel", "💓", "action"),
    w("have", "🫴", "action"),
    w("see", "👀", "action"),
    w("make", "🛠️", "action"),
    w("get", "✋", "action"),
    w("put", "📥", "action"),
    w("open", "📂", "action"),
    w("turn", "🔄", "action"),
    w("good", "😊", "describe"),
    w("bad", "😞", "describe"),
    w("big", "🐘", "describe"),
    w("little", "🐭", "describe"),
    w("hot", "🔥", "describe"),
    w("cold", "🧊", "describe"),
    w("more", "➕", "describe"),
    w("all done", "✅", "describe"),
    w("different", "🔀", "describe"),
    w("same", "🟰", "describe"),
    w("tired", "😴", "describe"),
    w("hurt", "🤕", "describe"),
    w("water", "💧", "thing"),
    w("food", "🍞", "thing"),
    w("bathroom", "🚻", "thing"),
    w("home", "🏠", "thing"),
    w("bus", "🚌", "thing"),
    w("phone", "📱", "thing"),
    w("music", "🎵", "thing"),
    w("break", "⏸️", "thing"),
    w("money", "💵", "thing"),
    w("time", "⏰", "thing"),
    w("yes", "✔️", "social"),
    w("no", "✖️", "social"),
    w("please", "🙏", "social"),
    w("thank you", "💐", "social"),
    w("hi", "👋", "social"),
    w("bye", "🫡", "social"),
    w("sorry", "😔", "social"),
    w("wait", "⌛", "social"),
    w("the", "▫️", "little"),
    w("a", "▪️", "little"),
    w("to", "➡️", "little"),
    w("in", "📦", "little"),
    w("on", "🔛", "little"),
    w("not", "🚫", "little"),
    w("and", "➕", "little"),
    w("is", "🟢", "little")
  ]);
  const p = (text, pic) => Object.freeze({ text, pic });
  const phrases = Object.freeze({
    cafe: {
      title: "Café",
      items: [
        p("A coffee, please.", "☕"),
        p("Can I see the menu?", "📋"),
        p("How much is it?", "💵"),
        p("For here, please.", "🪑"),
        p("To go, please.", "🥡"),
        p("No ice, please.", "🧊")
      ]
    },
    store: {
      title: "Store",
      items: [
        p("Where is the milk?", "🥛"),
        p("Can you help me find this?", "🔍"),
        p("I'd like a bag, please.", "🛍️"),
        p("Card, please.", "💳"),
        p("Can I have a receipt?", "🧾"),
        p("Thank you!", "💐")
      ]
    },
    bus: {
      title: "Bus",
      items: [
        p("Does this bus go downtown?", "🚌"),
        p("Please tell me when we get to Main Street.", "📍"),
        p("Is this seat free?", "🪑"),
        p("Next stop, please.", "🔔"),
        p("I'm lost.", "🧭"),
        p("Thank you, driver.", "👋")
      ]
    },
    work: {
      title: "Work",
      items: [
        p("Can you show me how?", "👀"),
        p("I finished my task.", "✅"),
        p("I need a break.", "⏸️"),
        p("Please say that slower.", "🐢"),
        p("What should I do next?", "📋"),
        p("Good morning!", "🌅")
      ]
    },
    doctor: {
      title: "Doctor",
      items: [
        p("It hurts here.", "🤕"),
        p("I feel sick.", "🤒"),
        p("I take this medicine.", "💊"),
        p("Can you write it down?", "✍️"),
        p("I'm nervous.", "😟"),
        p("Please explain again.", "🔁")
      ]
    },
    home: {
      title: "Home",
      items: [
        p("Not now, please.", "✋"),
        p("Can we talk later?", "🕒"),
        p("I want to do it myself.", "💪"),
        p("Something is broken.", "🔧"),
        p("Can you turn it down?", "🔉"),
        p("Please knock first.", "🚪")
      ]
    },
    desk: {
      title: "Bank or office",
      items: [
        p("I have an appointment.", "📅"),
        p("Can you help me with this form?", "📝"),
        p("What does this mean?", "❓"),
        p("Can I read it at home first?", "🏠"),
        p("Please talk to me, not to them.", "🙋"),
        p("Can we go somewhere private?", "🔒")
      ]
    },
    center: {
      title: "Library or center",
      items: [
        p("Can I join?", "🙋"),
        p("When does it start?", "🕒"),
        p("I'd like to sign up.", "📝"),
        p("I just want to watch.", "👀"),
        p("Can I borrow this?", "📚"),
        p("Where is a quiet spot?", "🤫")
      ]
    },
    salon: {
      title: "Hair salon",
      items: [
        p("Just a little shorter, please.", "✂️"),
        p("Please stop for a minute.", "✋"),
        p("That's too hot.", "🥵"),
        p("Can I see a mirror?", "🪞"),
        p("Leave this part long.", "💇"),
        p("I love it!", "😍")
      ]
    },
    gym: {
      title: "Gym",
      items: [
        p("How does this work?", "❓"),
        p("Is anyone using this?", "👀"),
        p("I'm taking a break.", "⏸️"),
        p("I want to go slower.", "🐢"),
        p("Where is the locker room?", "🚪"),
        p("That's enough for today.", "✅")
      ]
    },
    theater: {
      title: "Theater",
      items: [
        p("One ticket, please.", "🎟️"),
        p("I need a seat with more space.", "💺"),
        p("Where is my seat?", "🔍"),
        p("Is it very loud?", "🔊"),
        p("I need to step out.", "🚪"),
        p("Popcorn, please.", "🍿")
      ]
    },
    outside: {
      title: "Outside",
      items: [
        p("Do you want to walk?", "🚶"),
        p("Can I pet your dog?", "🐕"),
        p("Let's sit down.", "🪑"),
        p("I need some shade.", "🌳"),
        p("I need some water.", "💧"),
        p("I want to go home.", "🏠")
      ]
    }
  });
  const quick = Object.freeze([
    p("yes", "✔️"),
    p("no", "✖️"),
    p("help", "🆘"),
    p("stop", "🛑"),
    p("a break", "⏸️"),
    p("more time", "⏳"),
    p("water", "💧"),
    p("bathroom", "🚻"),
    p("not now", "✋"),
    p("again", "🔁"),
    p("hello", "👋"),
    p("thank you", "💐")
  ]);
  const feelings = Object.freeze([
    p("happy", "🙂"),
    p("sad", "😢"),
    p("mad", "😠"),
    p("worried", "😟"),
    p("confused", "😕"),
    p("tired", "😴"),
    p("sick", "🤒"),
    p("excited", "🤩"),
    p("scared", "😨"),
    p("lonely", "🫂"),
    p("proud", "🏅"),
    p("calm", "😌")
  ]);
  const senses = Object.freeze([
    p("I need quiet", "🤫"),
    p("It is too loud", "🔇"),
    p("I want headphones", "🎧"),
    p("I need a walk", "🚶"),
    p("I want music", "🎵"),
    p("I need space", "↔️"),
    p("Please dim the lights", "💡"),
    p("Somewhere quiet", "🪑"),
    p("Please don't touch me", "🙅"),
    p("I am too hot", "🥵"),
    p("I am too cold", "🥶"),
    p("This smells bad", "👃")
  ]);
  const sayings = Object.freeze([
    p("I want that", "🤲"),
    p("I need help", "🙋"),
    p("I need a break", "🧘"),
    p("I don't understand", "❓"),
    p("Say it again", "🔁"),
    p("Show me", "👀"),
    p("This is too much", "🧱"),
    p("I'm finished", "✅"),
    p("I need more time", "⏳"),
    p("Something hurts", "⚠️"),
    p("That's not what I meant", "↩️"),
    p("You misunderstood", "🙃"),
    p("Something else", "🔀"),
    p("I want to be alone", "🚪"),
    p("Stay with me", "🤝"),
    p("Let me try", "💪")
  ]);
  /** The board's pages, in order. "places" holds one short list for each place. */
  const pages = Object.freeze([
    ["core", "Core words"],
    ["quick", "Quick words"],
    ["feelings", "Feelings"],
    ["senses", "Senses"],
    ["phrases", "Phrases"],
    ["places", "Places"],
    ["mine", "My words"]
  ]);
  /** A page that a supporter or friend can use, only when someone turns it on. The person's own pages stay the same (item 257). */
  const partner = Object.freeze([
    p("Do you want help?", "🙋"),
    p("Take your time", "⏳"),
    p("Show me", "👉"),
    p("Did I get that right?", "✅"),
    p("Yes, no or not sure?", "🤷"),
    p("I’m listening", "👂"),
    p("Do you want a break?", "⏸️"),
    p("Where do you want to go?", "🚪"),
    p("I don’t understand yet", "🔁"),
    p("Can I show you?", "👐"),
    p("Thank you for telling me", "🙏"),
    p("We can stop", "🛑")
  ]);
  /** Names for boards that go with something people do. */
  const activities = Object.freeze(["At work", "At the doctor", "Out in town", "At home", "With friends"]);
  const BYE = "I want to stop talking now. See you later.";
  const near = {
    cafe: ["cafe", "restaurant", "cafeteria"],
    store: ["store", "checkout", "thrift", "thriftstore", "laundromat"],
    bus: ["bus", "stop", "busride", "street", "crossing", "pickup", "station", "trainstation"],
    work: ["office", "breakroom", "warehouse", "stock", "kitchen", "carwash", "mailroom", "hotelroom", "kennel", "sortline"],
    doctor: ["doctor", "dentist", "pharmacy", "urgentcare", "hospital", "clinic", "eyeclinic", "ward"],
    home: ["home", "hallway"],
    desk: ["bank", "idoffice", "leasing", "postoffice", "townhall"],
    center: ["library", "centerhall", "classroom", "music"],
    salon: ["salon"],
    gym: ["gym", "bowling"],
    theater: ["theater"],
    outside: ["park", "yard", "garden", "blockparty"]
  };
  /** The place list that fits a scene, such as "cafe" for a restaurant, or null when no list fits. */
  const placeFor = setting => Object.keys(near).find(k => near[k].includes(setting)) || null;
  /** What someone chose for their board: the first page, tile size, and whether a word is spoken when tapped. */
  const cleanChoices = raw => ({
    start: pages.some(([id]) => id === raw?.start) ? raw.start : "core",
    large: raw?.large === true,
    say: raw?.say !== false,
    partner: raw?.partner === true,
    bye:
      typeof raw?.bye === "string" && raw.bye.trim()
        ? raw.bye
            .replace(/[<>\u0000-\u001f]/g, "")
            .trim()
            .slice(0, 80)
        : BYE
  });
  const KEY = "practiceworld.aac-boards.v1";
  /** Custom boards made safe: up to 6 boards of up to 24 cells, each board with a short name without angle brackets; each cell is a short phrase and an emoji or own photo slot. */
  function clean(raw) {
    if (!Array.isArray(raw)) return [];
    return raw
      .slice(0, 6)
      .map(b => ({
        name: typeof b?.name === "string" ? b.name.replace(/[<>]/g, "").slice(0, 30).trim() : "",
        cells: (Array.isArray(b?.cells) ? b.cells : [])
          .slice(0, 24)
          .map(c => ({
            text: typeof c?.text === "string" ? c.text.replace(/[<>]/g, "").slice(0, 40).trim() : "",
            pic: typeof c?.pic === "string" && [...c.pic].length <= 4 ? c.pic : "⭐"
          }))
          .filter(c => c.text)
      }))
      .filter(b => b.name && b.cells.length);
  }
  /** My own boards from this device, cleaned, or none. */
  const load = () => {
    try {
      return clean(JSON.parse(localStorage.getItem(KEY) || "null"));
    } catch {
      return [];
    }
  };
  /** Saves my boards after cleaning them. Returns false when the browser won't store them. */
  const save = boards => {
    try {
      localStorage.setItem(KEY, JSON.stringify(clean(boards)));
    } catch {}
  };
  /** Edit by position, even when two tiles have the same words. A saved phrase is always one tile.
   * Return the original array for a blocked or unchanged edit so it never consumes an Undo. */
  function edit(words, action, first, last = first, text) {
    if (!Number.isInteger(first) || !Number.isInteger(last) || first < 0 || first > last || last >= words.length) return words;
    const next = words.slice();
    if (action === "earlier" && first > 0) next.splice(last, 0, ...next.splice(first - 1, 1));
    else if (action === "later" && last + 1 < words.length) next.splice(first, 0, ...next.splice(last + 1, 1));
    else if (action === "replace" || action === "insert") {
      if (typeof text !== "string" || !text.trim() || (action === "insert" && words.length >= 24)) return words;
      next.splice(first, action === "replace" ? last - first + 1 : 0, text);
    } else return words;
    return next.length === words.length && next.every((word, i) => word === words[i]) ? words : next;
  }
  /** Joins a message bar's words into a sentence: first letter capital, a period at the end. */
  function sentence(words) {
    const t = words.join(" ").replace(/\s+/g, " ").trim();
    if (!t) return "";
    const s = t.charAt(0).toUpperCase() + t.slice(1);
    return /[.!?]$/.test(s) ? s : s + ".";
  }
  return {
    types,
    core,
    phrases,
    quick,
    feelings,
    senses,
    sayings,
    partner,
    activities,
    BYE,
    pages,
    placeFor,
    cleanChoices,
    KEY,
    clean,
    load,
    save,
    edit,
    sentence
  };
})();
if (typeof module === "object" && module.exports) module.exports = aacBoards;
else globalThis.aacBoards = aacBoards;
