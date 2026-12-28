/** ui-broken-talker.js — One big talker, or a paper board with the same kind of squares, so that it is clear the words don't go away with the screen. */
/** @param {number} [round] Which situation to open with, from 0. */
function openBrokenTalker(round) {
  "use strict";
  const { person } = hobbyPlay,
    { ink, paper, gold, teal, red, rect, circle, line, words, room, sheet, card, says, bigPhone, message, reply } = tripArt,
    green = "#2d7a4b",
    purple = "#6a4f9c";
  const shape = (d, c) => `<path d="${d}" fill="${c}" stroke="${ink}" stroke-width="4" stroke-linejoin="round"/>`;
  /** An ear, about 50 high around 0,0. The player's own drawing uses it, too. */
  const ear = c =>
    shape("M-14 -8Q-14 -27 4 -27T20 -8Q20 4 11 11Q7 25 -3 25T-13 13Z", c) + line("M-4 -7Q-3 -17 5 -16T10 -4Q4 1 3 8", ink, 4);
  /** One small picture for each word, about 50 wide around 0,0. */
  const icons = {
    Talker: rect(-27, -20, 54, 40, ink, 7) + rect(-21, -14, 42, 28, "#8ec3c0", 3) + line("M-12 -4h24M-12 5h14", ink, 4),
    Broken: rect(-27, -20, 54, 40, ink, 7) + rect(-21, -14, 42, 28, "#dfe5e8", 3) + line("M-10 -14L2 -3 -5 4 8 14", red, 5),
    Help: circle(0, 0, 23, red) + circle(0, 0, 10, paper) + line("M-15 -15l7 7M15 -15l-7 7M-15 15l7-7M15 15l-7-7", paper, 7),
    Yes: line("M-18 2L-5 15 19 -15", green, 11),
    No: line("M-15 -15L15 15M15 -15L-15 15", red, 11),
    Wait: circle(0, 0, 23, ink) + circle(0, 0, 17, "#fff") + line("M0 -10V1L8 6", ink, 5),
    Head: circle(0, 0, 22, "#d9a173") + circle(-8, -3, 3, ink) + circle(8, -3, 3, ink) + line("M-8 9q8 6 16 0", ink, 4),
    Ear: ear("#d9a173"),
    Tooth: shape("M-20 -12Q-18 -25 0 -18Q18 -25 20 -12Q20 0 13 8L9 24 0 6 -9 24 -13 8Q-20 0 -20 -12Z", "#fff"),
    Me: circle(0, -12, 11, "#d9a173") + shape("M-20 24Q-20 3 0 3T20 24Z", teal),
    You: circle(0, -12, 11, "#8a5a3c") + shape("M-20 24Q-20 3 0 3T20 24Z", gold),
    Stop: shape("M-10 -23H10L23 -10V10L10 23H-10L-23 10V-10Z", red) + line("M-9 0H9", "#fff", 7),
    Hello: shape("M-24 -20H24V10H2L-10 23V10H-24Z", "#fff") + line("M-12 -5h24", teal, 5),
    Lunch: shape("M-24 -2H24Q22 20 0 20T-24 -2Z", gold) + line("M-9 -11q-5-6 0-12M8 -11q-5-6 0-12", ink, 4),
    Joke: circle(0, 0, 23, gold) + circle(-8, -6, 3, ink) + circle(8, -6, 3, ink) + shape("M-13 4H13Q10 17 0 17T-13 4Z", "#fff"),
    Name: rect(-26, -17, 52, 34, ink, 6) + rect(-21, -12, 42, 24, "#fff", 3) + line("M-13 0h26", teal, 6),
    Golf: line("M-6 22V-22", ink, 5) + shape("M-4 -22L18 -13 -4 -4Z", red),
    Nana: circle(0, -12, 11, "#e6bd98") + shape("M-20 24Q-20 3 0 3T20 24Z", purple) + circle(0, -25, 6, "#c9d0d6"),
    Tuba: shape("M-20 -22H8L-3 -6V12Q-3 20 6 20T15 12V-6H22V14Q20 27 5 27T-10 14V-6Z", gold)
  };
  /** Six squares, three in a row. A word that someone points to gets a thick edge. An empty square has no word yet. */
  const squares = (x, y, w, h, list, on = []) =>
    list
      .map((word, i) => {
        const cw = w / 3,
          ch = h / 2,
          left = x + (i % 3) * cw + 5,
          top = y + (i > 2 ? ch : 0) + 5,
          picked = on.includes(word);
        return (
          rect(left, top, cw - 10, ch - 10, picked ? ink : "#9fb2bd", 12) +
          rect(
            left + (picked ? 7 : 3),
            top + (picked ? 7 : 3),
            cw - (picked ? 24 : 16),
            ch - (picked ? 24 : 16),
            picked ? "#ffe6a8" : "#fff",
            8
          ) +
          (word
            ? `<g transform="translate(${left + cw / 2 - 5} ${top + 39})">${icons[word]}</g>` +
              words(left + cw / 2 - 5, top + ch - 25, word, 27)
            : "")
        );
      })
      .join("");
  const pages = {
    home: ["Talker", "Broken", "Help", "Yes", "No", "Wait"],
    body: ["Head", "Ear", "Tooth", "Yes", "No", "Me"],
    work: ["You", "Lunch", "Me", "Yes", "No", "Wait"],
    own: ["Hello", "Yes", "No", "Name", "Help", "Joke"]
  };
  /** Paper has a ring to hang it from and no screen. */
  const boardOf = (page, on) => sheet(218, 12, 490, 284, squares(230, 24, 466, 260, pages[page], on));
  /** The talker: a tablet with a thick case and a round button. */
  const talker = (art, screen = "#dcebf0", color = teal) =>
    rect(212, 8, 500, 290, ink, 30) +
    rect(219, 15, 486, 276, color, 24) +
    rect(236, 30, 426, 246, ink, 12) +
    rect(242, 36, 414, 234, screen, 8) +
    circle(684, 153, 13, ink) +
    circle(684, 153, 8, "#dfe5e8") +
    art;
  const black = "#141c28",
    shine = `<path d="M262 256L352 50H398L308 256Z" fill="#fff" opacity=".07"/>`;
  const dark = art => talker(shine + (art || ""), black);
  const lit = (list, color, on) => talker(squares(244, 38, 410, 230, list, on), undefined, color);
  /** The cable goes behind the talker, and its small light is on the case. */
  const charging = big =>
    line("M449 298V322Q449 344 480 344H720", ink, 14) +
    rect(434, 286, 30, 32, "#eef4f5", 5) +
    big +
    circle(684, 90, 13, ink) +
    circle(684, 90, 9, gold);
  const cracks = line(
    "M430 36L452 96 416 140 470 176 440 270M452 96L540 74 656 118M470 176L584 200 610 270M416 140L320 118 242 150",
    "#dfe5e8",
    5
  );

  /** The player is on the left, and whoever is there stands next to them. The big thing is what this is about. */
  const pair = (place, other, big, mine, theirs) =>
    place + person("Player", other ? 76 : 104, 339, 240, false, mine) + (other ? person(other, 175, 339, 223, false, theirs) : "") + big;
  const home = room("home", "#baa692"),
    clinic = room("clinic", "#aebfbd"),
    office = room("office", "#b9a78f");

  /** The morning round: the board at home, charging the talker, and leaving with the paper board. */
  function morning({ step, ending, medium }) {
    // The same two words stay selected whether the last word is on paper or on the screen.
    if (step === "more" || medium) {
      const on = ["Talker", "Broken"];
      if (ending) on.push(ending === "help" ? "Help" : "Wait");
      return pair(home, "Nia", medium === "paper" ? boardOf("home", on) : lit(pages.home, teal, on), "point");
    }
    if (step === "board" || ending === "eat") return pair(home, "Nia", boardOf("home", ending ? ["Wait"] : ["Talker", "Broken"]));
    if (step === "plug") return pair(home, "Nia", charging(dark()));
    if (ending === "leave") return pair(home, "Nia", boardOf("home"), "bag");
    if (ending) return pair(home, "Nia", charging(lit(pages.own, teal, ["Hello"])));
    return pair(
      home,
      step === "hold" ? "" : "Nia",
      dark(step === "hold" ? `<circle cx="684" cy="153" r="25" fill="none" stroke="${gold}" stroke-width="8"/>` : "")
    );
  }
  /** The clinic round: Casey asks what hurts today, with Nia there, and who answers. */
  function visit({ step, how, ending }) {
    /** The clinic with Nia, the player and Casey with a clipboard. `mine` is what the player is doing. */
    const people = mine =>
      clinic +
      person("Nia", 236, 339, 243) +
      person("Player", 112, 339, 243, false, mine) +
      person("Casey", 560, 339, 243, false, "clipboard");
    if (step === "desk") return people() + says("What hurts today?", 560, 98);
    if (step === "turn")
      return (
        people(how === "me" ? "point" : undefined) +
        (how === "card" ? card(306, 160, 150, "Ask me") : "") +
        says("How can you show me?", 560, 98)
      );
    if (step === "time") return people("think");
    if (ending)
      return people(ending === "unsure" ? "shrug" : undefined) + says(ending === "unsure" ? "That’s OK." : "Three days.", 560, 98);
    if (how === "draw")
      return pair(
        clinic,
        "Casey",
        sheet(268, 22, 400, 264, `<g transform="translate(460 158) scale(3.8)">${ear(step === "ear" ? "#ffe6a8" : "#fff")}</g>`)
      );
    if (step === "guess") return pair(clinic, "Casey", boardOf("body", ["Ear"]), "point");
    if (step === "ear") return pair(clinic, "Casey", boardOf("body", ["Ear", "Yes"]));
    /** One row of the paper board: a body part and Yes or No. */
    const row = (y, word, mark) =>
      rect(256, y, 420, 112, "#deedee", 12) +
      `<g transform="translate(318 ${y + 56}) scale(1.6)">${icons[word]}</g>` +
      words(462, y + 70, word + "?", 42) +
      `<g transform="translate(612 ${y + 56}) scale(1.7)">${icons[mark]}</g>`;
    return pair(clinic, "Casey", sheet(236, 14, 460, 280, row(32, "Head", "No") + row(160, "Ear", "Yes")));
  }
  /** A loaner's sample layout, a paper clue at work, and checking the returned device alone. */
  function away({ step, how, ending, layout, clue }) {
    const helper = how === "nia" ? "Nia" : "";
    if (step === "fell") return pair(home, "", dark(cracks), "shrug");
    if (step === "answer")
      return pair(
        home,
        helper,
        bigPhone("The company", "#4d5f86", reply(88, "It’s broken.") + message(164, ["We can fix it", "in two weeks."]))
      );
    if (step === "private")
      return pair(
        home,
        helper,
        bigPhone("The company", "#4d5f86", reply(88, "Please don’t read it.") + message(164, ["We’ll write", "that down."]))
      );
    if (step === "loan" || step === "layout")
      return pair(home, "Nia", lit(["Nana", "Golf", "Tuba", "Yes", "No", "Hello"], purple, step === "layout" ? ["Yes"] : []));
    if (step === "plan") return pair(home, "Nia", layout === "paper" ? boardOf("work") : lit(pages.own, purple, ["Yes"]));
    if (step === "date" || step === "renew" || ending === "pending")
      return pair(
        home,
        "",
        bigPhone("Repair update", ink, message(88, ["More time", "No date yet"]) + (step === "date" ? "" : reply(194, "Longer loan?")))
      );
    if (ending === "keep") return pair(home, "", boardOf("work"));
    if (step === "back" || step === "check" || ending === "repaired" || ending === "borrowed")
      return pair(
        home,
        "",
        lit(pages.own, ending === "borrowed" ? purple : teal, step === "check" || ending === "repaired" ? ["Hello", "Help"] : [])
      );
    if (step === "clue")
      return pair(office, "Gus", sheet(240, 20, 244, 270, `<g transform="translate(362 151) scale(3.5)">${icons[clue]}</g>`));
    if (step === "missing" || step === "confirm" || ending === "rest" || ending === "open")
      return pair(office, "Gus", boardOf("work", ending === "rest" ? [clue, "Yes"] : clue ? [clue] : []));
    if (step === "first") return pair(home, "Nia", lit(["", "", "", "", "", ""], purple), "think");
    if (step === "work" || ending === "teach" || ending === "copy")
      return pair(
        office,
        "Gus",
        boardOf("work", ending === "copy" ? ["You", "Lunch", "Me"] : ending ? ["Lunch"] : []),
        ending === "teach" ? "point" : undefined
      );
    if (ending === "mine") return pair(home, "Nia", lit(pages.own, purple, ["Hello"]), "up");
    const word = { name: "Name", stop: "Stop", joke: "Joke" }[ending];
    return pair(home, "Nia", lit([word, "", "", "", "", ""], purple, [word]));
  }

  hobbyPlay.conversation({
    id: "broken-talker",
    title: "My talker is broken",
    round,
    trip: brokenTalkerTrip,
    scene: state => [morning, visit, away][state.round](state),
    // The picture itself and its label are one touch target, with the same words on the keyboard button.
    inScene: ({ step }, v) =>
      step === "clue" &&
      v.choices.map(([id, tag, name], i) => ({
        id,
        tag,
        name,
        x: i ? 500 : 240,
        y: i ? 304 : 20,
        w: i ? 212 : 244,
        h: i ? 124 : 408,
        ty: 388
      })),
    story: ["My talk app won’t open", "skill-ms-talker"],
    source: ["Places that lend devices, from the AT3 Center", "https://at3center.net/state-at-programs/"],
    /** The safety note beside the scene, which changes with the round. */
    reminder: ({ round }) =>
      ["Paper doesn’t need a battery.", "It’s your visit. People can ask you and wait.", "Practice only. No messages are sent."][round]
  });
}
