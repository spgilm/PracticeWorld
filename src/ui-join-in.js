/** ui-join-in.js — Join a group with the player's own character, touch targets and keyboard choices. */
/** @param {number} [round] Which situation to open with, from 0. */
function openJoinIn(round) {
  "use strict";
  const trip = joinInTrip,
    { stage, side, keys, tell, dialog } = hobbyPlay.open("Join a group", "join-in");
  const draw = hobbyPlay.travelPicture(stage, keys, act),
    title = el("h3"),
    /** Opens the story about someone who wants a hug, once the stories are loaded. */
    story = button("Someone wants a hug", () =>
      /** Closes this practice and opens the story. */
      practiceDoors.bring("stories", () => {
        dialog.close();
        openSkillsPractice("skill-space");
      })
    );
  story.dataset.scan = "true";
  side.append(title);
  let state = trip.start(round),
    began = false;
  const tap = (id, name, tag, x, w, y = 128) => ({ id, name, tag, x, w, y, h: 428 - y, ty: 388 });
  const person = hobbyPlay.person,
    ink = "#16344c",
    white = "#fffef7",
    gold = "#ffd060",
    teal = "#13685f";
  const rect = (x, y, w, h, c, r = 6) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
  /** Bold centered words at x, y. */
  const text = (x, y, t, s = 32, c = ink) =>
    `<text x="${x}" y="${y}" font-size="${s}" font-weight="700" text-anchor="middle" fill="${c}">${t}</text>`;
  const at = (x, y, art, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${art}</g>`;

  /** Each visible choice also has a complete phrase for a keyboard or switch. */
  function targets(last) {
    switch (state.step) {
      case "watch": {
        const over = tap("over", "Go over to the table", "Go over", 238, 464, 115);
        return state.watching
          ? [tap("stay", "Stay to watch the whole game", "Stay", 9, 207, 125), over]
          : [tap("watch", "Watch first", "Watch", 9, 207, 125), over];
      }
      case "goodbye":
        return [tap("bye", "Wave goodbye", "Wave", 10, 340, 247), tap("leave", "Leave quietly", "Leave", 370, 340, 247)];
      case "returnDeck":
        return [tap("handBack", "Hand the deck back to Ines", "Hand back", 195, 330, 224)];
      case "pair":
        return [
          tap("break", "Take a break alone", "Break", 7, 215, 255),
          tap("kwame", "Show Kwame the invitation", "Kwame", 229, 187, 98),
          tap("ines", "Show Ines the invitation", "Ines", 423, 159, 98)
        ];
      case "declined":
        return hobbyPlay.answerRow([
          ["break", "Break", "Take a break alone"],
          ["ok", "Plans", "Choose another plan"]
        ]);
      case "spots":
        return [
          tap("far", "Move my marker farther away", "Farther", 6, 226, 252),
          tap("near", "Move my marker closer", "Closer", 244, 228, 252),
          tap("next", "Keep this much space", "Keep", 486, 228, 252)
        ];
      case "newcomer":
        return [tap("point", "Point to Ines", "Point", 161, 298, 174), tap("tell", "Say whose turn it is", "Say it", 472, 227, 237)];
      case "table":
        return [
          tap("hi", "Say hi", "Hi", 4, 132, 250),
          tap("wave", "Wave", "Wave", 140, 153, 272),
          tap("card", "Show my card, “Can I join?”", "Show card", 297, 245, 265),
          tap("take", "Take a playing card", "Take", 546, 170, 204)
        ];
      case "invite":
        return [tap("drink", "Get a drink first", "Drink", 5, 162, 212), tap("wait", "Wait here", "Wait here", 254, 437, 230)];
      case "drink":
        return [tap("back", "Go back to the table", "Go back", 288, 357, 153)];
      case "deal":
        return [
          tap("play", "Play a card", "Play", 8, 224, 221),
          tap("once", "Offer to deal once", "Deal once", 239, 246, 246),
          tap("watch", "Just watch", "Watch", 492, 219, 246)
        ];
      case "busy":
        return [
          tap("ok", "OK, maybe later", "OK, later", 5, 240, 256),
          tap("quiet", "Ask for a quiet chat", "Quiet", 252, 216, 239),
          tap("when", "Ask when", "When?", 475, 239, 207)
        ];
      case "plans":
        return [
          tap("later", "Come back later", "Later", 6, 191, 268),
          tap("else", "Do something else, read a book", "Read", 229, 199, 262),
          tap("home", "Go home", "Home", 505, 191, 270)
        ];
      case "hug":
        return [
          tap("hug", "Hug", "Hug", 11, 182, 249),
          tap("wave", "Wave instead", "Wave", 232, 208, 198),
          tap("no", "No, thanks", "No, thanks", 451, 263, 251)
        ];
      case "reply":
        return [tap("space", "Try two distances", "Space", 41, 293, 267), tap("next", "Continue", "Next", 386, 293, 267)];
      case "address":
        return [
          tap("address", "Tell Kofi my address", "Address", 6, 215, 265),
          tap("private", "I keep that private", "Private", 238, 222, 193),
          tap("game", "Talk about the game", "Game", 482, 220, 265)
        ];
      case "done":
        if (state.ending === "play")
          return [
            tap("nia", "Welcome Nia", "Nia", 8, 217, 260),
            tap("sam", "Welcome Sam", "Sam", 244, 217, 260),
            tap("next", "Next round", "Next", 480, 230, 284)
          ];
        return [tap("next", last ? "Start again" : "Next round", last ? "Again" : "Next", 218, 284, 284)];
    }
  }
  const room =
    sceneWithPeople("centerhall", "group-hall", [], { phase: "day", season: "none" }).innerHTML +
    rect(0, 358, 720, 78, placeArt.front("centerhall"), 0);
  const bubble = hobbyPlay.bubble;
  const ellipse = (x, y, rx, ry, c) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}"/>`;
  const suit = '<path d="M0 16C-35 -5 -12 -24 0 -10C12 -24 35 -5 0 16" fill="#b8373b"/>';
  const card = rect(-24, -32, 48, 64, ink, 6) + rect(-21, -29, 42, 58, white, 4) + suit;
  const back =
    rect(-24, -32, 48, 64, ink, 6) +
    rect(-21, -29, 42, 58, white, 4) +
    rect(-17, -25, 34, 50, "#42639c", 3) +
    '<path d="M0 -17L11 0L0 17L-11 0Z" fill="#a8e3ec"/>';
  const fan =
    '<g transform="rotate(-22) translate(-30 0)">' +
    card +
    '</g><g transform="translate(0 -9)">' +
    back +
    '</g><g transform="rotate(22) translate(30 0)">' +
    card +
    "</g>";
  const cup =
    '<path d="M-38 -30L-25 47H25L38 -30Z" stroke="#17435c" stroke-width="6" fill="#fbfffe"/><path d="M-30 -8H30L21 43H-21Z" fill="#4da1bd"/>' +
    ellipse(0, -30, 38, 11, ink) +
    ellipse(0, -30, 32, 6, "#a4dbed");
  const book =
    '<path d="M0 -31Q-27 -46 -66 -35V37Q-33 27 0 44Q30 27 66 37V-35Q32 -46 0 -31Z" fill="#fffdf0" stroke="#694437" stroke-width="7"/><path d="M0 -28V41M-53 -13H-16M-53 5H-16M16 -13H53M16 5H53" stroke="#294960" stroke-width="6"/>';
  const lock =
    '<path d="M-25 0V-24A25 25 0 0 1 25 -24V0" stroke="#18364a" stroke-width="12" fill="none"/>' +
    rect(-44, -6, 88, 59, ink, 12) +
    rect(-38, 0, 76, 47, gold, 8) +
    ellipse(0, 19, 10, 10, ink) +
    rect(-5, 19, 10, 18, ink);
  const wave =
    '<path d="M-41 -42Q-68 -10 -43 26M-56 -53Q-91 -11 -59 37M40 -44Q69 -13 45 21M56 -56Q92 -17 61 32" stroke="#20425f" stroke-width="8" stroke-linecap="round" fill="none"/><path d="M-19 38L-44 0Q-47 -17 -30 -9L-19 2L-34 -36Q-34 -50 -21 -44L-9 -19L-17 -50Q-14 -65 -4 -55L6 -25L3 -51Q7 -63 16 -53L21 -20L23 -39Q34 -49 37 -34L40 2Q41 27 19 41Z" fill="#ffc763" stroke="#16344c" stroke-width="5" stroke-linejoin="round"/>';
  /** Faces stay above the table. Keep the deck separate from the message card. */
  function table(dealt, played) {
    let group =
      ellipse(460, 323, 193, 18, "#b9af9e") +
      person("Kwame", 334, 311, 216) +
      person("Ines", 463, 312, 216, false, state.step === "returnDeck" ? "out" : state.ending === "bye" ? "wave" : undefined) +
      person("Kofi", 612, 317, 222);
    group +=
      rect(341, 248, 30, 75, "#735038") +
      rect(532, 248, 30, 75, "#735038") +
      ellipse(454, 254, 187, 55, "#875637") +
      ellipse(454, 241, 187, 55, "#d99b5d") +
      ellipse(454, 239, 172, 45, "#19675e");
    group +=
      at(365, 219, back, 0.6) + at(440, 219, back, 0.66) + at(578, 243, back, 0.78) + at(571, 238, back, 0.78) + at(463, 251, card, 0.66);
    if (dealt) group += at(334, 251, played ? back : fan, 0.63);
    if (played) group += at(410, 247, '<g transform="rotate(-15)">' + card + "</g>", 0.75);
    return group;
  }
  /** A closer look at the current turn. The newcomer chooses what they would like to do. */
  function welcome() {
    const { guest, step, choice } = state;
    const line = step === "newcomer" ? "Whose turn?" : guest === "Nia" ? "I’ll watch." : "I’ll wait.";
    return (
      room +
      person("Player", 105, 340, 241, false, choice === "point" ? "point" : undefined, "right") +
      person("Ines", 352, 332, 229) +
      person(guest, 600, 340, 240, false, undefined, "left") +
      rect(350, 294, 24, 46, "#735038") +
      ellipse(362, 289, 108, 34, ink) +
      ellipse(362, 284, 103, 31, teal) +
      at(362, 278, fan, 0.75) +
      bubble(line, 404, 16, 300, 594, 103) +
      rect(252, 17, 142, 57, teal, 14) +
      text(323, 56, "Ines", 32, white)
    );
  }
  /** Everyone stays at the table unless they accept the invitation. */
  function cards() {
    const { step, ending, greeting, asked } = state;
    if (state.guest) return welcome();
    if (ending === "kwame" || ending === "break") {
      const windowView =
        rect(119, 20, 468, 236, ink, 14) +
        rect(128, 29, 450, 218, "#b7dfef") +
        ellipse(356, 233, 210, 35, "#a3ceaa") +
        rect(128, 208, 450, 40, "#a3ceaa") +
        rect(349, 28, 9, 220, white);
      return (
        room +
        windowView +
        person("Player", 213, 342, 258, false, undefined, "right") +
        (ending === "kwame" ? person("Kwame", 490, 342, 253, false, undefined, "left") + bubble("Yes.", 321, 45, 127, 451, 111) : "")
      );
    }
    const distant =
      ["goodbye", "pair", "declined"].includes(step) ||
      ["bye", "leave"].includes(ending) ||
      step === "watch" ||
      step === "drink" ||
      ["watch", "home", "else"].includes(ending);
    let art = room + table(step === "deal" || ending === "play", ending === "play");
    const visitor = person("Player", distant ? 88 : 206, 338, 240, false, ending === "bye" ? "wave" : undefined);
    art += visitor;
    if (step === "pair") art += bubble("Quiet chat?", 11, 14, 266, 94, 105);
    if (step === "declined") art += bubble("I’ll stay.", 339, 13, 237, 463, 97);
    if (step === "returnDeck") art += at(326, 244, back, 0.87) + bubble("Just once.", 329, 14, 261, 462, 94);
    if (ending === "handBack") art += at(443, 225, back, 0.79) + bubble("I’ve got it.", 320, 14, 271, 462, 94);
    if (ending === "bye") art += bubble("Bye!", 14, 14, 176, 91, 104) + bubble("Bye!", 359, 14, 174, 462, 94);
    if (step === "table") art += bubble("Can I join?", 290, 278, 258, 419, 354);
    if (step === "invite") {
      art += bubble("Next round!", 334, 16, 278, 461, 93) + at(78, 280, cup);
      art +=
        greeting === "wave"
          ? at(85, 110, wave, 0.72)
          : bubble(greeting === "hi" ? "Hi!" : "Can I join?", 15, 17, 246, 179, hobbyPlay.playerWheels() ? 154 : 94);
    }
    if (step === "drink") art += at(207, 271, cup, 1.25);
    if (step === "busy") art += bubble("We’re playing.", 279, 16, 323, 461, 93);
    if (step === "plans") art += bubble(asked ? "About 10 min." : "Maybe later.", 294, 16, 315, 461, 93) + at(327, 306, book, 0.75);
    if (ending === "home") art += rect(19, 14, 210, 70, teal, 14) + text(131, 61, "← Home", 34, white);
    if (ending === "else") art += at(204, 264, book, 0.89);
    if (ending === "later") art += bubble("Room for you!", 287, 16, 324, 461, 93);
    if (ending === "watch") art += bubble("I’ll watch.", 15, 17, 213, 91, hobbyPlay.playerWheels() ? 154 : 94);
    return art;
  }
  /** A short hug between two people who just met: side by side, each with an arm around the other. No hearts. */
  function hug() {
    const wheels = hobbyPlay.playerWheels(),
      x = wheels ? 296 : 326,
      shoulder = wheels ? 218 : 150,
      // A guide dog keeps its place beside the player, so Kofi stands a step further out (885).
      kofi = hobbyPlay.playerHas("guide-dog") ? 452 : 402;
    /** A sleeve along the path d, dark with color on top. */
    const sleeve = (d, color) =>
      `<path d="${d}" fill="none" stroke="#16344c" stroke-width="30" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${color}" stroke-width="23" stroke-linecap="round"/>`;
    return (
      sleeve(`M${kofi - 14} 152Q${kofi - 52} ${shoulder - 14} ${x - 30} ${shoulder + 12}`, "#526e8f") +
      person("Player", x, 340, 268) +
      person("Kofi", kofi, 340, 268) +
      bubble("Yes, please.", 40, 40, 240, x - 24, wheels ? 164 : 112) +
      bubble("Sure.", 470, 40, 132, kofi + 22, 112)
    );
  }
  /** Kofi waits for an answer. A wave and a no leave the same amount of room. */
  function space() {
    const { step, choice, ending } = state;
    if (step === "reply" && choice === "hug") return room + hug();
    const x = state.distance === "near" ? 358 : 108;
    let art = room;
    if (step === "spots") {
      // Each marker stays on the floor. The bright ring shows the player’s choice.
      for (const spot of [108, 358, 612])
        art += ellipse(spot, 338, 99, 20, ink) + ellipse(spot, 338, 91, 14, spot === x ? gold : spot === 612 ? teal : white);
    }
    art += person("Player", x, 340, 268) + person("Kofi", 612, 340, 268);
    if (step === "spots") return art;
    if (state.distance === "near") {
      if (step === "address") return art + bubble("Where do you live?", 63, 3, 403, 561, 111) + at(112, 240, lock);
      return art + bubble("No problem.", 160, 3, 294, 555, 111) + at(112, 240, ending === "private" ? lock : fan);
    }
    if (step === "hug") return art + bubble("A hug?", 254, 76, 237, 548, 119) + at(342, 265, wave, 0.9);
    if (step === "reply") {
      const answer = { wave: "A wave?", no: "No, thanks." }[choice];
      art += bubble(answer, 169, 42, 242, 149, hobbyPlay.playerWheels() ? 164 : 115) + bubble("Sure.", 438, 42, 132, 564, 113);
      if (choice === "wave") art += at(335, 231, wave);
      return art;
    }
    if (step === "address") return art + bubble("Where do you live?", 148, 54, 396, 564, 117) + at(352, 253, lock);
    return art + bubble("No problem.", 233, 64, 281, 557, 121) + at(349, 240, ending === "private" ? lock : fan, 1.12);
  }
  /** The picture for this round: the space round, or the card game. */
  function scene() {
    return state.round === 2 ? space() : cards();
  }

  /** Keep the spoken step, request card and picture together when switching rounds. */
  function show() {
    const v = trip.view(state);
    title.textContent = state.round + 1 + " of " + trip.rounds.length + " · " + trip.rounds[state.round];
    if (v.last && state.step === "done") side.append(story);
    else story.remove();
    draw(title.textContent + ". " + v.words, scene(), targets(v.last), v.message);
    tell(v.words);
  }
  /** Opening a round or reading a request is not a choice in the scene. */
  function act(id) {
    const next = trip.choose(state, id);
    if (next.note) return tell(next.note);
    if (!began) hobbyPlay.played("join-in");
    began = true;
    state = next.state;
    show();
  }
  /** Choosing a round in the list restarts the practice at that round. */
  hobbyPlay.pickRound(keys, trip.rounds, round => {
    state = trip.start(round);
    show();
  });
  show();
}
