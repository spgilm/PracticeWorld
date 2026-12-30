/** ui-plan-meeting.js — A meeting table, a plan with one line that matters, the same plan at home, the list for the meeting and what Jamie wrote down. */
/** @param {number} [round] Which situation to open with, from 0. */
function openPlanMeeting(round) {
  "use strict";
  const { person, playerWheels } = hobbyPlay;
  const { ink, paper, gold, teal, red, rect, circle, line, words, room, chair, sheet, card, says } = tripArt;
  /** The meeting room, with a clean whiteboard behind the table, so that faces and words stand out. */
  const hall = room("centerhall", "#cfc6b6") + rect(292, 34, 414, 208, ink, 10) + rect(300, 42, 398, 192, "#eef5f6", 5);
  /** The player's own chair, or the one they bring. */
  const seated = (x, doing) => (playerWheels() ? "" : chair(x)) + person("Player", x, playerWheels() ? 339 : 322, 246, true, doing);
  /** Someone on the far side of the table: head, shoulders and hands, never floating above it. */
  const across = (name, x, doing) =>
    `<svg width="720" height="246" viewBox="0 0 720 246">${chair(x)}${person(name, x, 322, 246, true, doing)}</svg>`;
  /** A wooden table from x to the right edge, with two legs. */
  const table = x =>
    rect(x + 22, 262, 16, 66, "#5f3d28", 4) +
    rect(690 - 16, 262, 16, 66, "#5f3d28", 4) +
    rect(x, 238, 712 - x, 28, "#5f3d28", 10) +
    rect(x, 238, 712 - x, 19, "#b07c50", 9);
  const pen = (x, y) => line(`M${x} ${y}l26 -40`, ink, 14) + line(`M${x + 3} ${y - 5}l20 -31`, gold, 7);
  /** A white bowling pin with a red stripe, at x, y. */
  const pin = (x, y) =>
    `<path d="M${x} ${y}c-10 0-11 12-7 20c5 11-12 20-12 39c0 13 6 21 10 25h18c4-4 10-12 10-25c0-19-17-28-12-39c4-8 3-20-7-20Z" fill="#fff" stroke="${ink}" stroke-width="5"/>` +
    line(`M${x - 6} ${y + 23}h12`, red, 6);
  /** Page four: a pin and a ball, a bigger 4 than any page has, and what happened to the line. */
  const pageFour = (x, y, mark) =>
    sheet(
      x,
      y,
      164,
      158,
      words(x + 36, y + 44, "4", 36, teal) +
        (mark === "no" ? words(x + 104, y + 48, "No", 46, red) : line(`M${x + 66} ${y + 32}h74`, "#9fb2bd", 8)) +
        pin(x + 54, y + 58) +
        circle(x + 110, y + 118, 26, "#385a93") +
        circle(x + 103, y + 109, 4, paper) +
        circle(x + 115, y + 107, 4, paper) +
        circle(x + 111, y + 119, 4, paper) +
        (mark === "out" ? line(`M${x + 24} ${y + 138}L${x + 142} ${y + 58}`, red, 13) : "")
    );
  /** The bus line on Jamie's page: written about someone, empty, or in that person's own words. */
  const busNote = (x, y, mark) =>
    sheet(
      x,
      y,
      150,
      126,
      rect(x + 22, y + 26, 74, 52, gold, 9) +
        rect(x + 29, y + 33, 17, 18, "#bfe3ea", 3) +
        rect(x + 51, y + 33, 17, 18, "#bfe3ea", 3) +
        rect(x + 73, y + 33, 17, 18, "#bfe3ea", 3) +
        circle(x + 40, y + 80, 9, ink) +
        circle(x + 78, y + 80, 9, ink) +
        (mark === "no" ? line(`M${x + 20} ${y + 86}L${x + 100} ${y + 22}`, red, 9) : "") +
        (mark === "yes" ? line(`M${x + 104} ${y + 58}l10 12 18-28`, teal, 9) : "") +
        (mark === "phones"
          ? line(`M${x + 106} ${y + 62}v-8a13 13 0 0 1 26 0v8`, teal, 6) +
            rect(x + 101, y + 56, 10, 20, teal, 4) +
            rect(x + 127, y + 56, 10, 20, teal, 4)
          : "") +
        (mark === "empty" ? words(x + 118, y + 72, "?", 48, teal) : "") +
        line(`M${x + 24} ${y + 104}h${mark === "empty" ? 34 : 100}`, mark === "empty" ? "#9fb2bd" : ink, 7)
    );
  /** What goes on the plan, as a picture: a screen, two friends, or a day that stays the same. */
  const wish = (x, y, id) =>
    sheet(
      x,
      y,
      176,
      150,
      id === "films"
        ? rect(x + 26, y + 26, 124, 76, ink, 8) +
            `<path d="M${x + 76} ${y + 44}l30 20-30 20Z" fill="${gold}"/>` +
            line(`M${x + 44} ${y + 124}h88`, teal, 9)
        : id === "friends"
          ? circle(x + 60, y + 52, 19, "#a8714f") +
            circle(x + 116, y + 52, 19, "#edc19e") +
            `<path d="M${x + 30} ${y + 112}q0-36 30-36t30 36ZM${x + 86} ${y + 112}q0-36 30-36t30 36Z" fill="${teal}"/>` +
            line(`M${x + 44} ${y + 126}h88`, teal, 7)
          : `<path d="M${x + 88} ${y + 36}l46 38h-12v40h-68v-40h-12Z" fill="${teal}"/>` +
            rect(x + 78, y + 84, 20, 30, gold, 3) +
            line(`M${x + 44} ${y + 126}h88`, ink, 7)
    );
  /** Jamie's drawing: a person, a way to go, and the town at the end of it. */
  const drawing = (x, y) =>
    sheet(
      x,
      y,
      196,
      134,
      circle(x + 40, y + 48, 14, "#c48d68") +
        `<path d="M${x + 19} ${y + 98}q0-30 21-30t21 30Z" fill="${teal}"/>` +
        line(`M${x + 72} ${y + 76}h34m-12-12l12 12-12 12`, ink, 7) +
        rect(x + 122, y + 52, 26, 48, "#385a93", 3) +
        rect(x + 150, y + 34, 28, 66, red, 3) +
        rect(x + 129, y + 60, 12, 10, gold) +
        rect(x + 158, y + 44, 12, 10, gold) +
        rect(x + 158, y + 64, 12, 10, gold)
    );

  /** Round 1: two people talk to each other. When Jamie hears it, she moves her chair across the picture. */
  function talkedAbout({ step, ending, how }) {
    if (ending === "after")
      return hall + across("Jamie", 560) + table(440) + seated(120) + busNote(250, 112, "empty") + says("Thank you.", 560);
    if (step !== "turned" && step !== "done")
      return (
        hall +
        across("Jamie", 482, "think") +
        across("Drew", 626, "point") +
        table(390) +
        seated(120) +
        busNote(222, 112, step === "listen" ? "no" : undefined) +
        says(step === "listen" ? "No bus." : "Too loud.", 626)
      );
    const page = { like: "yes", loud: "phones", unsure: "empty" }[ending];
    return (
      hall +
      across("Drew", 640, ending === "loud" ? "wave" : undefined) +
      table(520) +
      seated(120) +
      chair(432) +
      person("Jamie", 432, 322, 246, true) +
      (page ? busNote(208, 150, page) : how === "card" ? card(200, 172, 146, "Ask me") : "") +
      (ending === "loud" ? says("Headphones?", 640) : says({ like: "You like it.", unsure: "That’s fine." }[ending] || "How is it?", 428))
    );
  }
  /** Round 2: long words get a long bubble, and a drawing makes it short. */
  function hardWords({ step, ending, how }) {
    const puzzled = step === "hard" || step === "still";
    return (
      hall +
      across("Jamie", 482, step === "plain" ? "out" : undefined) +
      across("Drew", 626, step === "still" ? "shrug" : undefined) +
      table(390) +
      seated(120, puzzled ? "think" : undefined) +
      (step === "plain" && how === "draw" ? drawing(192, 126) : "") +
      (ending ? wish(204, 116, ending) : "") +
      says(
        { hard: "Functional outcomes…", still: "Assess your function?", plain: "What do you want?" }[step] || "Got it.",
        step === "still" ? 626 : 482
      )
    );
  }
  /** At home on the sofa, or beside it in their own chair. */
  function readAtHome(ending) {
    const friend = ending === "friend",
      x = friend ? 640 : 590;
    return (
      room("home", "#baa692") +
      (friend ? person("Nia", 528, 316, 243, true) : "") +
      person("Player", x, playerWheels() ? 337 : 316, 243, true) +
      pageFour(ending === "call" ? 210 : 262, 124, ending === "write" ? "no" : ending === "call" ? "out" : undefined) +
      (ending === "write" ? pen(436, 270) : "") +
      (ending === "call" ? hobbyPlay.caller("Jamie", 22, 20) : "") +
      (friend ? says("“Loves to cook.”", 528) : "")
    );
  }
  /** Round 3: the page is big, because the page is what this is about. */
  function toSign({ step, ending }) {
    if (step === "athome" || ["call", "write", "friend"].includes(ending)) return readAtHome(ending);
    const first = step === "sign",
      cover =
        words(316, 176, "My plan", 34, teal) +
        line("M262 200h108M262 222h108", "#9fb2bd", 7) +
        line("M290 254h80", ink, 5) +
        line("M262 242l13 13m0-13l-13 13", red, 6);
    return (
      hall +
      across("Jamie", 580, first ? "point" : undefined) +
      table(462) +
      seated(120) +
      (first ? sheet(250, 100, 164, 158, "") + sheet(242, 108, 164, 158, "") + sheet(234, 116, 164, 158, cover) + pen(388, 278) : "") +
      (first ? "" : pageFour(238, 116, ending === "change" ? "out" : undefined)) +
      says(first ? "Sign here?" : { change: "What instead?", notyet: "Friday?" }[ending] || "Page four.", 580)
    );
  }
  /**
   * The list for the meeting, 214 by 196: the van, money and friends. The player's own item is yellow.
   * @param {boolean} first Is it at the top?
   */
  const agenda = first => {
    const row = {
      van: y =>
        rect(26, y - 24, 40, 26, "#385a93", 5) +
        rect(31, y - 19, 14, 11, "#bfe3ea", 2) +
        circle(36, y + 4, 6, ink) +
        circle(56, y + 4, 6, ink),
      money: y => rect(24, y - 25, 44, 28, "#2b7a4b", 4) + circle(46, y - 11, 8, "#dff0ea"),
      friends: y =>
        circle(37, y - 18, 9, "#a8714f") +
        circle(57, y - 18, 9, "#edc19e") +
        `<path d="M23 ${y + 5}q0-16 14-16t14 16ZM43 ${y + 5}q0-16 14-16t14 16Z" fill="${teal}"/>`
    };
    const order = first ? ["friends", "van", "money"] : ["van", "money", "friends"];
    return (
      sheet(0, 0, 214, 196) +
      order
        .map((id, i) => {
          const y = 48 + i * 58;
          const mine = id === "friends" ? tripArt.symbol("Yellow: what I want to talk about", rect(12, y - 36, 190, 50, gold, 9)) : "";
          return mine + row[id](y) + tripArt.text(82, y, { van: "Van", money: "Money", friends: "Friends" }[id], 32);
        })
        .join("")
    );
  };
  /** Two goals beside each other: friends the player picks, or a crowd. The one that isn't chosen is not on the plan. */
  const goal = (id, tall = 1) =>
    `<g transform="scale(${tall})">` +
    sheet(0, 0, 216, 96) +
    (id === "mine"
      ? circle(38, 36, 12, "#a8714f") +
        circle(66, 36, 12, "#edc19e") +
        `<path d="M18 74q0-24 20-24t20 24ZM46 74q0-24 20-24t20 24Z" fill="${teal}"/>`
      : [22, 42, 62, 82].map((x, i) => circle(x, 40, 9, ["#a8714f", "#edc19e", "#6b4630", "#c48d68"][i])).join("") +
        `<path d="M12 74q0-22 40-22t40 22Z" fill="#385a93"/>`) +
    tripArt.text(100, 42, id === "mine" ? "My" : "Group", 29) +
    tripArt.text(100, 76, id === "mine" ? "friends" : "events", 29) +
    "</g>";
  const put = (x, y, size, art) => `<g transform="translate(${x} ${y}) scale(${size})">${art}</g>`;
  /** Round 4: the player's item moves up, and two goals that sound alike. */
  function myItem({ step, ending, how }) {
    const listed = step === "agenda" || step === "topic";
    return (
      hall +
      across("Jamie", 590, step === "agenda" ? "point" : step === "topic" ? "out" : "clipboard") +
      table(476) +
      seated(116, step === "alike" ? "think" : undefined) +
      (listed ? put(212, 78, 1, agenda(how === "first")) : "") +
      (step === "alike" || step === "explain" ? put(204, 76, 1, goal("mine")) + put(204, 178, 1, goal("group")) : "") +
      (ending ? put(196, 92, 1.1, goal(ending)) : "") +
      says(
        { agenda: "The van first?", topic: "And your friends?", alike: "Group events?", explain: "Which one?" }[step] ||
          (ending === "group" ? "Group events." : "Your words."),
        590
      )
    );
  }
  /**
   * What Jamie wrote, 330 by 262. The old word stays visible with a line through it, and Drew's note never becomes the player's.
   * @param {boolean} fixed Saturday stands where Sunday was.
   * @param {string} [note] What the player did about Drew's note.
   * @param {string} [who] Who asks about the times.
   */
  const page = (fixed, note, who) =>
    sheet(0, 0, 330, 262) +
    rect(20, 24, 44, 32, ink, 5) +
    `<path d="M37 32l14 8-14 8Z" fill="${gold}"/>` +
    (fixed
      ? tripArt.text(78, 50, "Sunday", 26, "#5b6b75") +
        tripArt.symbol("A line through it: the old word", line("M76 41h94", red, 4)) +
        tripArt.text(186, 50, "Saturday", 30)
      : tripArt.symbol("Yellow: check this word", rect(72, 18, 128, 44, gold, 8)) + tripArt.text(80, 50, "Sunday", 32)) +
    line("M20 74h290", "#9fb2bd", 4) +
    (fixed
      ? tripArt.text(20, 112, "Drew: help to cook", 30) +
        (note === "differ"
          ? tripArt.text(20, 152, "Me: I don’t agree", 30, teal)
          : note === "own"
            ? tripArt.text(20, 152, "Me: I cook alone", 30, teal)
            : "") +
        (who
          ? line("M20 176h290", "#9fb2bd", 4) +
            tripArt.text(20, 224, "Who asks? " + ({ jamie: "Jamie", me: "Me" }[who] || ""), 32) +
            (who === "nobody"
              ? tripArt.symbol("Question mark: nobody has the job yet", circle(212, 214, 25, gold) + words(212, 227, "?", 36))
              : "")
          : "")
      : line("M20 112h270M20 152h230", "#9fb2bd", 8));
  /** Round 5: the page is what matters, so it is large, and each correction can be seen on it. */
  function whatISaid({ step, ending, how, note }) {
    const first = step === "check",
      fixed = !first && step !== "heard";
    return (
      hall +
      across("Jamie", 606, first ? "clipboard" : undefined) +
      table(516) +
      seated(104, step === "heard" ? "point" : undefined) +
      (first ? "" : put(172, 74, 0.86, page(fixed, note, ending))) +
      says(
        first
          ? "Got it."
          : step === "heard"
            ? how === "read"
              ? "Sunday."
              : "Like this?"
            : step === "note"
              ? "Saturday."
              : step === "who"
                ? "Who?"
                : "All right.",
        606
      )
    );
  }
  /** The list, the two goals or the page up close. */
  function closeUp({ round, step, ending, how, note }) {
    const desk = rect(0, 0, 720, 436, "#cbb79c");
    if (step === "agenda" || step === "topic") return desk + put(188, 14, 1.6, agenda(how === "first"));
    if (step === "alike" || step === "explain") return desk + put(188, 12, 1.55, goal("mine")) + put(188, 178, 1.55, goal("group"));
    return round === 4 && step !== "check" ? desk + put(160, 12, 1.24, page(step !== "heard", note, ending)) : "";
  }
  hobbyPlay.conversation({
    id: "plan-meeting",
    title: "At my plan meeting",
    round,
    trip: planMeetingTrip,
    scene: state => [talkedAbout, hardWords, toSign, myItem, whatISaid][state.round](state),
    near: closeUp,
    // The story is about reading a plan before signing it, which is round 3.
    story: ["What’s in my plan?", "skill-st-plan"],
    storyRound: 2,
    source: ["The U.S. rule for Medicaid support plans", "https://www.law.cornell.edu/cfr/text/42/441.301"],
    /** A reminder for the round, such as that I choose who comes. */
    reminder: ({ round, step }) =>
      round === 0
        ? "You choose who comes to your meeting."
        : round === 1
          ? "Your plan should be in words you understand."
          : step === "sign"
            ? "You can ask for time before you sign."
            : round === 2
              ? "You can ask for a change, also after you sign."
              : round === 3
                ? "You can put your own things on the list."
                : "You can ask to see or hear what someone wrote."
  });
}
