/**
 * demo-data.js — Demo mode: a fixed, fictional sample person so a visitor can see every feature
 * with something in it. Starting the demo sets the visitor's own saved data aside in one backup
 * key; leaving puts it back exactly as it was. Every sample value goes through the same save and
 * clean functions the real screens use, so the sample can't drift out of date.
 */
const demoMode = (() => {
  const PREFIX = "practiceworld.",
    FLAG = "practiceworld.demo.v1",
    BACKUP = "practiceworld.demo.backup";
  // Browser scripts share these names as globals; Node tests load the same files.
  const load = (have, file) => (have !== undefined ? have : require(file));
  /** The rules modules that make the sample, from the page in a browser or by require in Node. */
  const kits = () => ({
    D: load(typeof dayKit !== "undefined" ? dayKit : undefined, "./day.js"),
    T: load(typeof myToolsKit !== "undefined" ? myToolsKit : undefined, "./my-tools.js"),
    I: load(typeof interviewKit !== "undefined" ? interviewKit : undefined, "./interview.js"),
    M: load(typeof meetingKit !== "undefined" ? meetingKit : undefined, "./meeting.js"),
    A: load(typeof avatarKit !== "undefined" ? avatarKit : undefined, "./avatar.js")
  });
  const pad = n => String(n).padStart(2, "0");
  const day = date => date.getFullYear() + "-" + pad(date.getMonth() + 1) + "-" + pad(date.getDate());
  const daysAgo = (date, n) => day(new Date(date.getFullYear(), date.getMonth(), date.getDate() - n));

  /** The sample person: Avery, 27, works mornings at a grocery store and is learning the bus. */
  function entries(date = new Date()) {
    const { D, T, I, M, A } = kits();
    const rows = [
      ["wake-up", true],
      ["get-dressed", true],
      ["breakfast", true],
      ["bus", true],
      ["start-shift", true],
      ["stock-shelves", false],
      ["work-break", false],
      ["end-shift", false],
      ["grocery", false],
      ["call-friend", false],
      ["custom-1", false],
      ["dinner", false]
    ];
    const plan = D.savePlan(
      {
        view: "full",
        rows: rows.map(([id, completed]) => ({ id, completed })),
        custom: [
          {
            id: "custom-1",
            label: "Feed Biscuit",
            emoji: "🐾",
            steps: [
              { label: "Get the fish food", emoji: "📦" },
              { label: "Give one pinch", emoji: "🐾" },
              { label: "Put the lid back", emoji: "✅" }
            ]
          }
        ]
      },
      date
    );
    const tools = T.saveTools(
      {
        likes: "Music, the bus, cooking pasta, my fish Biscuit.",
        helps: "Pictures of the steps. A heads-up before something changes.",
        hard: "Loud rooms. Being rushed.",
        ask: "I say “Can you show me?”",
        breaks: "Headphones and a short walk.",
        people: "My sister Dana and my job coach Luis."
      },
      [
        { text: "Take the 7:40 bus on my own", done: true },
        { text: "Cook a new meal each week", done: false },
        { text: "Ask for help at work", done: false }
      ],
      ["Music", "Walk", "Puzzle", "Call Dana"]
    );
    const interview = I.cleanProfile({
      strengths: ["On time", "Careful", "Friendly", "Follows directions"],
      choice: { place: "Inside", pace: "Quiet", people: "Both", time: "Mornings" },
      jobs: "Stocking shelves, library helper, animal shelter"
    });
    const meeting = M.clean({
      about: "I am good at stocking shelves and I like being on time.",
      working: "I like my job at the grocery store.",
      hard: "It is hard when the store gets loud.",
      goals: ["Take the bus on my own", "Cook simple meals", "Make friends"],
      help: "I want help with planning meals. I would like my sister to come.",
      people: ["Family", "Job coach"]
    });
    const avatar = A.sanitize({
      ...A.start(),
      style: "locs",
      hair: "black",
      skin: "deep",
      glasses: "round",
      top: "hoodie",
      outfit: "work",
      accessory: "headphones"
    });
    // Course ids; tests/demo-mode.test.js checks that each one is real.
    const done = ["person-centered", "communication", "behavior", "documentation", "privacy", "trauma"];
    const dates = Object.fromEntries(done.map((id, i) => [id, daysAgo(date, 24 - i * 4)]));
    return [
      ["practiceworld.role.v1", "player"],
      ["practiceworld.myday.v2.Sun", plan],
      ["practiceworld.mytools.v1", tools],
      ["practiceworld.interview.v1", JSON.stringify(interview)],
      ["practiceworld.meeting.v1", JSON.stringify(meeting)],
      ["practiceworld.avatar.v1", JSON.stringify(avatar)],
      ["practiceworld.academy.v1", JSON.stringify(done)],
      ["practiceworld.academy-dates.v1", JSON.stringify(dates)],
      ["practiceworld.academy-shift.v1", JSON.stringify({ runs: 3, best: 7, total: 8, last: daysAgo(date, 2) })]
    ];
  }
  /** The keys in storage that the demo uses. */
  const keysOf = storage => {
    const out = [];
    // Go through every key in storage and keep PracticeWorld ones.
    for (let i = 0; i < storage.length; i++) {
      const k = storage.key(i);
      if (k && k.startsWith(PREFIX)) out.push(k);
    }
    return out;
  };
  /** Whether the demo is on. */
  const active = storage => {
    try {
      return storage.getItem(FLAG) === "on";
    } catch {
      return false;
    }
  };

  /** Sets the visitor's data aside in one backup key, then writes the sample. Safe to call twice. */
  function start(storage, date = new Date()) {
    if (active(storage)) return false;
    // Build the sample first, so nothing of the visitor's is moved if anything goes wrong.
    const sample = entries(date);
    const keep = {};
    // Copy every save of the visitor's into the backup, except the demo's own keys.
    for (const k of keysOf(storage)) if (k !== BACKUP && k !== FLAG) keep[k] = storage.getItem(k);
    storage.setItem(BACKUP, JSON.stringify(keep));
    // Take the visitor's saves out.
    for (const k of Object.keys(keep)) storage.removeItem(k);
    // Write the sample data.
    for (const [k, v] of sample) storage.setItem(k, v);
    storage.setItem(FLAG, "on");
    return true;
  }
  /** Removes every demo key and puts the visitor's own data back, exactly as it was. */
  function leave(storage) {
    if (!active(storage)) return false;
    let keep = {};
    try {
      const v = JSON.parse(storage.getItem(BACKUP) || "{}");
      if (v && typeof v === "object" && !Array.isArray(v)) keep = v;
    } catch {
      /* nothing to restore */
    }
    // Take out every demo key except the backup.
    for (const k of keysOf(storage)) if (k !== BACKUP) storage.removeItem(k);
    // Put back each of the visitor's saves, only PracticeWorld keys with text values.
    for (const [k, v] of Object.entries(keep)) if (k.startsWith(PREFIX) && typeof v === "string") storage.setItem(k, v);
    storage.removeItem(BACKUP);
    return true;
  }
  return { FLAG, BACKUP, entries, start, leave, active };
})();
if (typeof module === "object" && module.exports) module.exports = demoMode;
else globalThis.demoMode = demoMode;
