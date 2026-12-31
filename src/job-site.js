/** job-site.js — A pretend job site: search, read, apply and hear back (roadmap item 165). Every business is made up and nothing is sent. */
const jobSite = (() => {
  "use strict";
  /** One job listing, frozen: the title, place, distance, hours, type, pay, what it is, what it needs and what the employer asks and says. */
  const j = (id, title, place, miles, when, type, pay, about, needs, asks, reply) =>
    Object.freeze({
      id,
      title,
      place,
      miles,
      when: Object.freeze(when),
      type,
      pay,
      about,
      needs: Object.freeze(needs),
      asks: Object.freeze(asks),
      reply
    });
  const M = "Mornings",
    A = "Afternoons",
    E = "Evenings",
    W = "Weekends";
  // Reply: what comes back after a week. Silence is common in real life, so it happens here, too.
  const jobs = Object.freeze([
    j(
      "stocker",
      "Stocker",
      "Greenway Market",
      1,
      [M, A],
      "Part-time",
      16,
      "Put food on the shelves and help people find things.",
      ["Lift 25 pounds, or work with a partner", "Be on time"],
      ["Can you work on Mondays?", "Can you lift boxes, with help if you need it?"],
      "interview"
    ),
    j(
      "dish",
      "Dishwasher",
      "Sunrise Diner",
      2,
      [M, W],
      "Part-time",
      16,
      "Wash dishes and keep the kitchen clean.",
      ["Stand for a few hours. A stool is okay", "Work with hot water"],
      ["Can you start at 6 in the morning?"],
      "interview"
    ),
    j(
      "page",
      "Library page",
      "Town Library",
      1,
      [A, E],
      "Part-time",
      15,
      "Put books back in order.",
      ["Know the alphabet, or use a chart", "Work quietly"],
      ["Do you like quiet places?", "Can you work two evenings a week?"],
      "silence"
    ),
    j(
      "laundry",
      "Laundry attendant",
      "Bright Wash",
      3,
      [M, A, W],
      "Part-time",
      15,
      "Wash, dry and fold for customers.",
      ["Use the machines. We teach you", "Be friendly"],
      ["Can you work on Saturdays?"],
      "interview"
    ),
    j(
      "vet",
      "Kennel helper",
      "Paws Animal Clinic",
      4,
      [M, W],
      "Part-time",
      16,
      "Feed dogs and cats and clean their rooms.",
      ["Be calm with animals", "Follow a feeding card"],
      ["Have you taken care of an animal?"],
      "no"
    ),
    j(
      "mail",
      "Mailroom helper",
      "City Office Building",
      6,
      [M, A],
      "Full-time",
      18,
      "Sort the mail and bring it to each office.",
      ["Read names, or match them to a list", "Push a cart"],
      ["Can you work 40 hours a week?"],
      "silence"
    ),
    j(
      "garden",
      "Garden center helper",
      "Green Thumb Nursery",
      3,
      [M, A, W],
      "Seasonal",
      16,
      "Water plants and load cars.",
      ["Work outside in most weather", "Lift soil bags with a partner"],
      ["Can you work from April to October?"],
      "interview"
    ),
    j(
      "barista",
      "Café helper",
      "Corner Café",
      1,
      [M, W],
      "Part-time",
      15,
      "Make drinks, wipe tables and talk with people.",
      ["Remember orders, or write them down", "Like people"],
      ["Do you like a busy place?"],
      "no"
    ),
    j(
      "theater",
      "Ticket taker",
      "Star Theater",
      2,
      [E, W],
      "Part-time",
      15,
      "Check tickets and show people where to sit.",
      ["Work at night", "Stand or sit by the door"],
      ["Can you work until 11 at night?"],
      "silence"
    ),
    j(
      "tray",
      "Food service helper",
      "Valley Hospital",
      5,
      [M, A, E],
      "Full-time",
      19,
      "Fill food trays and match each one to the right person.",
      ["Wash your hands often", "Read a color card"],
      ["Can you work around sick people?", "Can you work 40 hours a week?"],
      "interview"
    ),
    j(
      "recycle",
      "Recycling sorter",
      "Clean City Center",
      7,
      [M],
      "Full-time",
      18,
      "Sort cans, bottles and paper on a moving line.",
      ["Wear safety gear", "Work in a loud room. You get ear protection"],
      ["Is a loud room okay for you?"],
      "interview"
    ),
    j(
      "office",
      "Office helper",
      "Harbor Dental",
      2,
      [A],
      "Part-time",
      17,
      "Answer the phone, make copies and greet people.",
      ["Use a phone or a talk device", "Be friendly"],
      ["Can you work from 1 to 5?"],
      "no"
    ),
    j(
      "bakery",
      "Bakery helper",
      "Morning Star Bakery",
      2,
      [M, W],
      "Part-time",
      17,
      "Take out hot trays, fold boxes and pack orders.",
      ["Start at 5 in the morning", "Wear mitts and an apron"],
      ["Can you get here before the first bus?", "Do you need to stay away from any foods, like nuts?"],
      "interview"
    ),
    j(
      "childcare",
      "Child care helper",
      "Maple Child Care",
      3,
      [M, A],
      "Part-time",
      16,
      "Play, read, hand out snacks and clean toys. A teacher is always with you.",
      ["A background check. The center pays for it", "Be calm when it gets loud"],
      ["Have you spent time with children before?"],
      "interview"
    ),
    j(
      "delivery",
      "Delivery helper",
      "Oak Street Delivery",
      4,
      [A, E],
      "Part-time",
      18,
      "Ride with a driver and bring boxes to the door. You don’t need to drive.",
      ["Lift 50 pounds with a partner", "Read addresses, or use a phone that reads them out loud"],
      ["Are you okay with stairs?", "Are you okay with dogs?"],
      "silence"
    ),
    j(
      "scan",
      "Scanning clerk",
      "City Records",
      3,
      [M, A],
      "Full-time",
      19,
      "Scan old papers and type names into a list.",
      ["Type with care. It doesn’t have to be fast", "Keep private things private"],
      ["Can you work at a screen? You can take breaks", "Do you use any tools to read or type?"],
      "no"
    )
  ]);
  /** Each listing is recognizable even before reading the title. */
  const pictures = Object.freeze({
    stocker: "📦",
    dish: "🍽️",
    page: "📚",
    laundry: "👕",
    vet: "🐕",
    mail: "✉️",
    garden: "🌱",
    barista: "☕",
    theater: "🎟️",
    tray: "🥣",
    recycle: "♻️",
    office: "☎️",
    bakery: "🍞",
    childcare: "🧩",
    delivery: "🚚",
    scan: "📄"
  });
  const find = id => jobs.find(x => x.id === id) || null;
  /** Text in lower case without spaces at the ends, for matching. */
  const text = v =>
    String(v || "")
      .toLowerCase()
      .trim();
  /** Jobs that match: words in the title, the place or what you do; how far; when; how many hours. Nearest first. */
  function search({ words = "", miles = 0, when = "", type = "" } = {}) {
    const all = text(words).split(/\s+/).filter(Boolean);
    return jobs
      .filter(
        /** A job fits when every word asked is in it, and it is close enough, at the right time and of the right type. */
        x =>
          all.every(w => text(x.title + " " + x.place + " " + x.about).includes(w)) &&
          (!miles || x.miles <= miles) &&
          (!when || x.when.includes(when)) &&
          (!type || x.type === type)
      )
      .sort((a, b) => a.miles - b.miles || a.title.localeCompare(b.title));
  }
  /** Preview one change. Keep the search and every other filter just as they were. */
  const relax = (look, key) =>
    ["words", "miles", "when", "type"].includes(key) ? search({ ...look, [key]: key === "miles" ? 0 : "" }) : [];
  /** A fictional invitation with a different shift. Only the posting has the corrected hours. */
  const invitation = x => [M, A, E, W].find(w => !x.when.includes(w));
  const KEY = "practiceworld.saved-jobs.v1";
  /** Only fictional job ids are kept. Answers and follow-ups stay out of this list. */
  const known = ids => jobs.filter(x => Array.isArray(ids) && ids.includes(x.id)).map(x => x.id);
  /** A missing or unreadable list still leaves every posting available. */
  function saved(storage) {
    try {
      return known(JSON.parse(storage.getItem(KEY)));
    } catch {
      return [];
    }
  }
  /** A failed write leaves the earlier list in place. */
  function save(storage, ids) {
    try {
      storage.setItem(KEY, JSON.stringify(known(ids)));
      return true;
    } catch {
      return false;
    }
  }
  /** What is missing from a form, by box: {name:"…"}. The words say how to fix it. */
  function missing(form, job) {
    const out = {};
    if (!text(form.name)) out.name = "Add your name, so they know who you are. A made-up name is fine here.";
    if (!text(form.contact)) out.contact = "Add a way to reach you: a phone number or an email. A made-up one is fine here.";
    if (!["mine", "short", "none"].includes(form.resume)) out.resume = "Pick one. A short note is okay if you don’t have a resume.";
    /** Each question the employer asks needs an answer: yes, no or I'd like to ask. */
    job.asks.forEach((q, i) => {
      if (!["yes", "no", "ask"].includes(form["ask" + i])) out["ask" + i] = "Pick an answer. “I’d like to talk about it” is okay, too.";
    });
    if (!["yes", "no", "skip"].includes(form.disability)) out.disability = "Pick one. “I don’t want to answer” is always okay.";
    return out;
  }
  /** From the saved resume: only the name, how to reach you, and whether there is one. */
  const prefill = resume => ({
    name: resume?.name || "",
    contact: resume?.contact || "",
    resume: resume && (resume.skills?.length || resume.experience?.length) ? "mine" : ""
  });
  const replies = Object.freeze({
    interview: {
      title: "They want to meet you",
      text: "“Thank you for applying. Can you come in on Tuesday at 10 or Thursday at 2?”",
      choices: [
        ["“Thursday at 2 works for me. Thank you!”", "Clear and friendly. You put it in your calendar."],
        ["“Can I have the questions before the interview?”", "Many jobs say yes. It’s a fair thing to ask for."],
        ["“I can’t come on those days. Is Friday okay?”", "“Friday at 11 is fine,” they write back."]
      ]
    },
    no: {
      title: "They said no this time",
      text: "“Thank you for applying. We picked someone else for this job.”",
      choices: [
        ["“Thank you. Please keep me in mind.”", "That’s kind, and they may call you later."],
        ["Take a break, then look for the next one", "A no can sting. It’s okay to feel sad, then try again."],
        ["Ask someone I trust to look at my application", "A second pair of eyes can help."]
      ]
    },
    silence: {
      title: "Nothing came back",
      text: "A week goes by. No email and no call. This happens a lot, and it isn’t about you.",
      choices: [
        ["Write: “Hi, I applied last week. Did you get my application?”", "One short message is a good way to follow up."],
        ["Apply for another job, too", "Most people apply for more than one."],
        ["Call the store and ask for the manager", "“Let me check,” they say. “Can I call you back?”"]
      ]
    }
  });
  return {
    jobs,
    pictures,
    KEY,
    relax,
    invitation,
    saved,
    save,
    find,
    search,
    missing,
    prefill,
    replies,
    whens: Object.freeze([M, A, E, W]),
    types: Object.freeze(["Part-time", "Full-time", "Seasonal"])
  };
})();
if (typeof module === "object" && module.exports) module.exports = jobSite;
