/**
 * chapters.js — Story series with the same people each time. Chapters are stories in the engine's
 * format plus two optional fields: a choice can `sets` flags, and a node can show a `recall` line
 * when an earlier choice set a flag ("Last time you asked Pat for a checklist…"). Flags are kept per
 * series. Chapters open in order and can be replayed.
 */
const storyChapters = (() => {
  const n = (text, choices, extra = {}) => ({ text, choices, ...extra });
  const end = text => ({ text, end: true });
  const c = (label, next, feedback, sets) => (sets ? { label, next, feedback, sets } : { label, next, feedback });
  const node = typeof module === "object" && module.exports;
  const paths = node ? require("./story-paths.js") : storyPaths,
    branches = node ? require("./story-paths-chapters.js") : storyPathsChapters;
  /** Adds the branches in story-paths-chapters.js, and lists what each chapter reads from an earlier one (`carries`). */
  function withPaths(chapters) {
    const mine = Object.fromEntries(Object.entries(branches).filter(([id]) => chapters.some(ch => ch.id === id)));
    // For each chapter (with its branches added): the facts it reads that none of its own choices set come from an earlier chapter.
    for (const ch of paths.apply(chapters, mine)) {
      const steps = Object.values(ch.nodes),
        choices = steps.flatMap(step => step.choices || []),
        own = choices.flatMap(choice => [choice, ...(choice.or || [])]).flatMap(r => Object.keys(r.sets || {})),
        reads = [...steps.flatMap(step => (step.when || []).map(w => w.has)), ...choices.flatMap(choice => [choice.needs, choice.unless])];
      const carries = [...new Set(reads.filter(fact => fact && !own.includes(fact)))];
      if (carries.length) ch.carries = carries;
    }
    return chapters;
  }
  const arcs = Object.freeze(
    [
      {
        id: "first-job",
        title: "My first job",
        blurb: "Five chapters at Greenway Market with Pat, your supervisor, and Alex, a coworker.",
        setting: "store",
        cast: ["Pat", "Alex"],
        chapters: [
          {
            id: "fj-1",
            title: "The first morning",
            start: "start",
            nodes: {
              start: n(
                "It's your first morning at Greenway Market. Pat, your supervisor, shows you the stockroom. There's a lot to remember.",
                [
                  c("Ask Pat for a checklist", "list", "Pat smiles. “Good idea. I'll write one for you.”", { checklist: true }),
                  c("Try to remember it all", "memory", "You nod along. Some of it is already fuzzy.", { checklist: false })
                ]
              ),
              list: n("Pat hands you a short checklist. A coworker walks by with a cart.", [
                c("Say hi and tell them your name", "meet", "“I'm Alex,” they say. “Ask me if you get stuck.”", { metAlex: true }),
                c("Keep reading the checklist", "read", "You learn the first three jobs by heart.")
              ]),
              memory: n("Pat asks you to bring out the paper towels. You can't remember which shelf.", [
                c("Ask Pat which shelf", "asked", "Pat points to the right shelf. “Asking is always fine.”"),
                c("Look on every shelf", "looked", "It takes a while, but you find them.")
              ]),
              meet: end("You and Alex unload a box together. Your first morning went well."),
              read: end("You finish the checklist jobs early. Pat notices."),
              asked: end("You bring the paper towels out. Asking saved time."),
              looked: end("You find them in the end. Next time you might ask.")
            }
          },
          {
            id: "fj-2",
            title: "Learning the stockroom",
            start: "start",
            nodes: {
              start: n(
                "Your second week. You need to open boxes with a box cutter.",
                [
                  c("Ask how to use it safely", "safe", "Pat shows you: cut away from your body, blade closed when you're done.", {
                    askedHelp: true
                  }),
                  c("Start cutting right away", "rush", "The knife slips. You don't get hurt, but it was close.")
                ],
                {
                  recall: {
                    checklist: "Last time you asked Pat for a checklist. It's on the wall by the stockroom door now.",
                    metAlex: "Alex waves from across the stockroom."
                  }
                }
              ),
              safe: n("Boxes are open. The cans need to go on the shelf.", [
                c("Put old cans in front, new ones behind", "rotate", "That's called rotating stock. Older food sells first."),
                c("Put the new cans in front", "front", "Pat explains: older cans go in front so they sell first.")
              ]),
              rush: n("Pat saw it happen.", [
                c("Ask Pat to show you the safe way", "show", "Pat shows you. You feel better knowing how.", { askedHelp: true }),
                c("Say you're fine and keep going", "fine", "Pat says to come find them if anything feels unsafe.")
              ]),
              rotate: end("The shelf looks neat and the oldest cans are up front."),
              front: end("You fix the shelf. Now you know how rotating works."),
              show: end("You finish the boxes safely."),
              fine: end("You finish, a little more carefully this time.")
            }
          },
          {
            id: "fj-3",
            title: "A busy Saturday",
            start: "start",
            nodes: {
              start: n(
                "Saturday is busy. A customer asks you where the rice is. You don't know.",
                [
                  c("Say “Let me find out for you”", "find", "You ask a coworker and walk the customer to aisle 6."),
                  c("Say “I don't know” and keep stocking", "dunno", "The customer looks lost and walks away.")
                ],
                {
                  recall: {
                    metAlex: "Alex is on register 2 today. You could ask them.",
                    askedHelp: "You remember that asking Pat is always fine."
                  }
                }
              ),
              find: n("The rice shelf is almost empty.", [
                c("Tell Pat the shelf is low", "tell", "Pat thanks you and brings out more.", { toldPat: true }),
                c("Leave it for later", "later", "An hour later, the rice is gone.")
              ]),
              dunno: n("Pat saw the customer leave.", [
                c("Ask Pat what to say next time", "learn", "Pat says: “Let me find out for you” works every time."),
                c("Say nothing", "quiet", "You go back to stocking.")
              ]),
              tell: end("The shelf is full again before the lunch rush."),
              later: end("You learn to tell someone right away when a shelf is low."),
              learn: end("You have a new phrase ready for next time."),
              quiet: end("Your shift ends. Next time you'll try to help.")
            }
          },
          {
            id: "fj-4",
            title: "A mistake",
            start: "start",
            nodes: {
              start: n(
                "You put the wrong price tags on a whole row of cereal. A customer points it out.",
                [
                  c("Tell Pat what happened", "own", "Pat says thanks for telling them. Mistakes happen.", { owned: true }),
                  c("Quietly switch the tags and hope nobody noticed", "hide", "You switch most of them, but miss a few.", { owned: false })
                ],
                { recall: { toldPat: "Last week you told Pat the rice was low. Pat trusts you to speak up." } }
              ),
              own: n("Pat asks how it happened.", [
                c(
                  "Explain the two price tags looked the same",
                  "explain",
                  "Pat puts the tags in different colors so it won't happen again."
                ),
                c("Say “I'm not sure”", "unsure", "Pat helps you look. The tags were mixed up in the box.")
              ]),
              hide: n("Later, a customer is charged the wrong price.", [
                c("Tell Pat now", "late", "Pat fixes it and thanks you for telling them.", { owned: true }),
                c("Stay quiet", "still", "Pat finds out from the customer.")
              ]),
              explain: end("You and Pat fix the system together."),
              unsure: end("The problem is solved, and you learned to check the tags."),
              late: end("It's fixed. You know it's better to tell someone sooner."),
              still: end("Pat asks you to come tell them next time, right away.")
            }
          },
          {
            id: "fj-5",
            title: "The 30-day check-in",
            start: "start",
            nodes: {
              start: n(
                "You've worked here a month. Pat asks to meet for a check-in.",
                [
                  c("Bring a list of questions", "prep", "Pat likes that you came ready."),
                  c("Go in without a plan", "noprep", "You feel nervous, but Pat is friendly.")
                ],
                {
                  recall: {
                    checklist: "Your checklist from the first day is worn soft from use.",
                    owned: "Pat mentions the price tags: “You told me right away. That matters.”"
                  }
                }
              ),
              prep: n("Pat asks what you'd like to learn next.", [
                c("Say you'd like to try the register", "register", "Pat sets up training with Alex next week."),
                c("Say you like stocking and want more hours", "hours", "Pat adds a Thursday shift.")
              ]),
              noprep: n("Pat asks if anything is hard.", [
                c("Say Saturdays are loud and busy", "loud", "Pat says you can take a short break in the back when you need it."),
                c("Say everything is fine", "fine", "Pat says the door is always open.")
              ]),
              register: end("You're starting register training. A new chapter at work."),
              hours: end("More hours, doing work you're good at."),
              loud: end("You have a plan for loud days now."),
              fine: end("The check-in is done. You know you can come back with questions.")
            }
          }
        ]
      },
      {
        id: "apartment",
        title: "Moving into my apartment",
        blurb: "Five chapters with Rosa, your housing coordinator, and Ray, the landlord.",
        setting: "home",
        cast: ["Rosa", "Ray"],
        chapters: [
          {
            id: "ap-1",
            title: "Seeing the apartment",
            start: "start",
            nodes: {
              start: n("Rosa takes you to see a one-bedroom apartment. Ray, the landlord, opens the door.", [
                c("Ask where the laundry is", "laundry", "Ray says the machines are in the basement.", { askedLaundry: true }),
                c("Look around quietly", "look", "The kitchen is small but bright.")
              ]),
              laundry: n("Rosa asks if you have more questions.", [
                c("Ask how much rent is and when it's due", "rent", "Rent is due on the first of each month.", { knowsRent: true }),
                c("Say you've seen enough", "enough", "Rosa writes down what you liked.")
              ]),
              look: n("Ray asks what you think.", [
                c("Say you like it and ask about rent", "rent", "Rent is due on the first of each month.", { knowsRent: true }),
                c("Say you want to think about it", "think", "Rosa says that's a good idea.")
              ]),
              rent: end("You leave with the facts you need to decide."),
              enough: end("You liked the apartment. Rosa will call Ray."),
              think: end("You think it over at home and decide to say yes.")
            }
          },
          {
            id: "ap-2",
            title: "Signing the lease",
            start: "start",
            nodes: {
              start: n(
                "It's time to sign the lease. It's four pages long.",
                [
                  c("Read it with Rosa first", "read", "Rosa reads it with you and explains the hard words.", { readLease: true }),
                  c("Sign it right away", "sign", "You sign. You're not sure what it all said.")
                ],
                {
                  recall: {
                    askedLaundry: "You remember the laundry is in the basement. The lease says it's free.",
                    knowsRent: "You already know rent is due on the first."
                  }
                }
              ),
              read: n("One part says you need to tell Ray about repairs in writing.", [
                c("Ask Rosa to help you save his email", "email", "Now you have his email in your phone.", { hasEmail: true }),
                c("Make a note to remember", "note", "You write it on your fridge list.")
              ]),
              sign: n("Rosa asks if you want a copy.", [
                c("Yes, keep a copy", "copy", "You put the copy in a folder at home.", { readLease: true }),
                c("No thanks", "nocopy", "Rosa keeps a copy for you just in case.")
              ]),
              email: end("You're ready. The keys are yours on Saturday."),
              note: end("You signed, and you know what the lease asks of you."),
              copy: end("The lease is signed and in your folder."),
              nocopy: end("The lease is signed. Rosa has a copy if you need it.")
            }
          },
          {
            id: "ap-3",
            title: "Moving day",
            start: "start",
            nodes: {
              start: n("Moving day! Friends are helping carry boxes.", [
                c("Label each box with its room", "label", "Everyone knows where each box goes.", { labeledBoxes: true }),
                c("Just carry everything in", "pile", "Boxes pile up in the living room.")
              ]),
              label: n("The bed is in pieces.", [
                c("Ask a friend to help put it together", "bed", "Two people make it easy."),
                c("Sleep on the couch tonight", "couch", "You'll do the bed tomorrow.")
              ]),
              pile: n("It's late and you can't find your toothbrush.", [
                c("Open boxes until you find it", "search", "You find it in the sixth box."),
                c("Borrow a new one from the corner store", "store", "Good thinking. You'll unpack tomorrow.")
              ]),
              bed: end("Your first night in your own place."),
              couch: end("A tired, happy first night."),
              search: end("Found it. Next move, you'll label the boxes."),
              store: end("Problem solved. Unpacking can wait.")
            }
          },
          {
            id: "ap-4",
            title: "Something breaks",
            start: "start",
            nodes: {
              start: n(
                "The kitchen sink starts to drip. Drip, drip, drip.",
                [c("Tell Ray", "tell", "You let him know right away."), c("Ignore it", "ignore", "The drip gets worse over the week.")],
                {
                  recall: {
                    readLease: "The lease says to tell Ray about repairs in writing.",
                    hasEmail: "You have Ray's email saved in your phone."
                  }
                }
              ),
              tell: n("How do you tell him?", [
                c(
                  "Send an email that says what and where",
                  "write",
                  "“The kitchen sink drips. It started Monday.” Ray replies the same day.",
                  { reportedRepair: true }
                ),
                c("Mention it if you see him", "maybe", "You don't see him for a week.")
              ]),
              ignore: n("There's a puddle under the sink now.", [
                c("Call Rosa for advice", "rosa", "Rosa helps you write to Ray.", { reportedRepair: true }),
                c("Put a bowl under it", "bowl", "The bowl fills up every day.")
              ]),
              write: end("A plumber comes on Thursday. The drip is fixed."),
              maybe: end("You decide to email him after all, and it gets fixed."),
              rosa: end("It's fixed, and you know what to do next time."),
              bowl: end("You finally email Ray, and the plumber comes.")
            }
          },
          {
            id: "ap-5",
            title: "Meeting the neighbors",
            start: "start",
            nodes: {
              start: n(
                "You hear music next door. You haven't met your neighbors yet.",
                [
                  c("Knock and say hello", "hello", "“Hi, I'm your new neighbor.” They invite you to a building cookout."),
                  c("Wait until you see them in the hall", "hall", "A week later you meet in the hallway.")
                ],
                {
                  recall: {
                    labeledBoxes: "Your boxes are all unpacked now. The place feels like home.",
                    reportedRepair: "Ray fixed the sink. You know how to ask for help here."
                  }
                }
              ),
              hello: n("The cookout is Saturday.", [
                c("Bring something to share", "share", "You bring a bag of oranges. People say thanks."),
                c("Go and just say hi", "go", "You meet three neighbors.")
              ]),
              hall: n("The music is loud late at night.", [
                c("Kindly ask them to turn it down after 10", "ask", "“Sure, sorry about that!” It's quiet after 10 now."),
                c("Bang on the wall", "bang", "They don't know who it was. It's still loud.")
              ]),
              share: end("You know your neighbors now. Moving in is complete."),
              go: end("You have friends in the building."),
              ask: end("Kind words worked. You can sleep."),
              bang: end("Tomorrow you'll try asking kindly instead.")
            }
          }
        ]
      },
      ...(typeof module === "object" && module.exports ? require("./chapters-more.js") : moreChapters),
      ...(typeof module === "object" && module.exports ? require("./chapters-home.js") : homeChapters)
    ].map(arc =>
      Object.freeze({
        ...arc,
        chapters: withPaths(arc.chapters).map(ch => Object.freeze({ setting: arc.setting, cast: arc.cast, ...ch, group: "chapters" }))
      })
    )
  );
  const fresh = () => ({});
  /** Saved progress: {arcId:{done:[chapterIds], flags:{name:true|false}}}. Unknown parts are dropped. */
  function clean(raw) {
    const out = {};
    if (!raw || typeof raw !== "object") return out;
    // Keep each known series' progress: chapters done in order, and only yes-or-no flags with simple names.
    for (const arc of arcs) {
      const v = raw[arc.id];
      if (!v || typeof v !== "object") continue;
      const done = Array.isArray(v.done) ? arc.chapters.map(ch => ch.id).filter(id => v.done.includes(id)) : [];
      const flags = {};
      if (v.flags && typeof v.flags === "object")
        // Keep each flag that is true or false and has a simple name.
        for (const [k, x] of Object.entries(v.flags)) if (typeof x === "boolean" && /^[a-zA-Z]{1,30}$/.test(k)) flags[k] = x;
      out[arc.id] = { done, flags };
    }
    return out;
  }
  const arcOf = id => arcs.find(a => a.id === id);
  /** A chapter is open when it is the first, or the one before it is done. */
  function isOpen(progress, arcId, index) {
    const arc = arcOf(arcId);
    return index === 0 || !!progress[arcId]?.done.includes(arc.chapters[index - 1].id);
  }
  /** What each choice leaves behind, in words, for "What this series remembers". */
  const memories = {
    "first-job": {
      checklist: "You work with a list of the steps.",
      metAlex: "You and Alex know each other’s names.",
      lunchCrew: "You ate lunch with the team.",
      quietBench: "Alex knows that you like a quiet lunch sometimes.",
      askedHelp: "You ask how to use a tool before you start.",
      helpedAlex: "You helped Alex.",
      toldPat: "You told Pat that the shelf was low.",
      owned: "You told Pat about a mistake."
    },
    apartment: {
      askedLaundry: "You know where the laundry is.",
      knowsRent: "You know how much the rent is, and when it’s due.",
      readLease: "You know what your lease says.",
      hasEmail: "You have Ray’s email address.",
      labeledBoxes: "Your boxes have labels.",
      metNeighbor: "A neighbor helped you move in.",
      reportedRepair: "You told Ray about the sink."
    },
    "getting-around": {
      card: "The steps of your trip are on a card.",
      number: "You have Robin’s number with you.",
      picture: "You have a picture of the part you need.",
      askedDriver: "You asked the driver about your stop.",
      toldRobin: "Robin knows when you start your trip."
    },
    "new-friend": {
      shared: "You shared your pens.",
      slow: "You said that you like to take it slowly.",
      music: "You two talk about music.",
      noNight: "You don’t text after eight.",
      pond: "You picked a quiet place to meet.",
      told: "You said how you felt."
    },
    "health-say": {
      bodyMap: "You showed where it hurts on a picture.",
      notes: "You write down when it hurts.",
      longVisit: "You asked for more time.",
      exercises: "You are trying the exercises.",
      wrap: "You are trying the wrap."
    },
    "speaking-up": {
      lee: "Lee is helping you.",
      wrote: "You wrote down what’s wrong.",
      whoDecides: "You know who can change it.",
      names: "Other people are with you.",
      niaNote: "Nia wrote a note for you to read.",
      speakCard: "You have a card with your main point.",
      letter: "You wrote a letter.",
      oneNight: "You asked to try it one night a month.",
      board: "You asked who decides about the money."
    },
    "hospital-stay": { person: "You asked for someone to be with you.", pillow: "Your own pillow is coming with you." },
    "new-helper": {
      list: "Your list for the next person is on the fridge.",
      knock: "People knock and wait until you say come in.",
      time: "People give you time to answer.",
      records: "Nobody touches your records.",
      trip: "You went to the pond with Riley one more time.",
      trial: "You asked for a two-week try.",
      note: "A note on the fridge says to ask first.",
      slow: "Kwame does things at your speed.",
      told: "You told Kwame that you answer for yourself.",
      taps: "Two taps mean that you want help.",
      called: "You called Amina when something wasn’t right."
    },
    "share-home": {
      quiet: "It’s quiet after ten.",
      split: "You both know who pays for what.",
      rules: "Your four rules are on the wall.",
      askfirst: "You ask each other first.",
      chart: "There’s a chart for the dishes.",
      helped: "You were there for Andre on a hard day.",
      guests: "Guests come when you both say yes."
    }
  };
  /** The lines for what a series remembers now, in the order it happened. */
  const remembered = (progress, arcId) => {
    const flags = clean(progress)[arcId]?.flags || {};
    return Object.entries(memories[arcId] || {})
      .filter(([flag]) => flags[flag] === true)
      .map(([, line]) => line);
  };
  /** Forgets one series: which chapters are finished and what was chosen. The others stay. */
  function restart(progress, arcId) {
    const now = clean(progress);
    delete now[arcId];
    return now;
  }
  /** Goes back to one chapter: that one and the later ones are open to finish again, and what they left behind is forgotten. */
  function rewind(progress, arcId, index) {
    const now = clean(progress),
      arc = arcOf(arcId);
    if (!arc || !now[arcId] || !(index > 0)) return restart(progress, arcId);
    const gone = arc.chapters.slice(index),
      /** Every fact the gone chapters' choices can set, by any way they can go, is forgotten. */
      sets = gone.flatMap(ch =>
        Object.values(ch.nodes).flatMap(n => (n.choices || []).flatMap(c => [c, ...(c.or || [])].flatMap(r => Object.keys(r.sets || {}))))
      ),
      ids = gone.map(ch => ch.id);
    now[arcId] = {
      done: now[arcId].done.filter(id => !ids.includes(id)),
      flags: Object.fromEntries(Object.entries(now[arcId].flags).filter(([name]) => !sets.includes(name)))
    };
    return now;
  }
  /** The remembered line for a node: the first flag that is set wins. */
  function recall(node, flags) {
    // The first flag that is true picks the line.
    for (const [flag, line] of Object.entries(node.recall || {})) if (flags?.[flag] === true) return line;
    return null;
  }
  /** Flags set by the choices along a played path. `history` is the engine's list of {label, way}. */
  function flagsFrom(chapter, history) {
    const out = {};
    let at = chapter.start;
    // Follow the path from the start: find each choice taken, add what it set, and go to where it led.
    for (const step of history) {
      const choice = chapter.nodes[at]?.choices?.find(x => x.label === step.label);
      if (!choice) break;
      // The same choice can go more than one way (engine.js), and each way has its own flags and next step.
      const response = step.way ? choice.or[step.way - 1] : choice;
      Object.assign(out, response.sets || {});
      at = response.next;
    }
    return out;
  }
  /** Records a finished chapter; later choices replace earlier ones. */
  function finish(progress, arcId, chapterId, flags) {
    const now = clean(progress),
      arc = arcOf(arcId);
    const entry = now[arcId] || { done: [], flags: {} };
    const done = arc.chapters.map(ch => ch.id).filter(id => entry.done.includes(id) || id === chapterId);
    now[arcId] = { done, flags: { ...entry.flags, ...flags } };
    return now;
  }
  return { arcs, fresh, clean, isOpen, recall, memories, remembered, restart, rewind, flagsFrom, finish, arcOf };
})();
if (typeof module === "object" && module.exports) module.exports = storyChapters;
else globalThis.storyChapters = storyChapters;
