/** ui-lend-money.js — Sam’s bus, the cash left for a movie, a practice call where the player keeps the card, lunch money for Omar and a cost to share. */
/** @param {number} [round] Which situation to open first, from 0. */
function openLendMoney(round) {
  "use strict";
  const { person, playerWheels } = hobbyPlay;
  const { ink, paper, teal, gold, rect, circle, line, sheet, words, room, says } = tripArt;
  const home = room("home", "#c6a37e");
  const player = doing => person("Player", 136, 335, 235, false, doing);
  /** What the player says starts close to their head, also when they sit in their own chair. */
  const mine = text => (playerWheels() ? says(text, 136, 150, 44) : says(text, 136));
  const friend = name => person(name, 590, 315, 250, true);

  /** The bus fare moves toward Sam only on a yes. Friday appears only after a yes with a day agreed. */
  function bus({ step, ending, how }) {
    const x = ending === "bus" ? 390 : 210;
    const fare = rect(x, 187, 122, 84, ink, 12) + rect(x + 6, 193, 110, 72, "#9deda9", 8) + words(x + 61, 246, "$3", 48);
    const ride =
      rect(294, 92, 136, 83, ink, 15) +
      rect(300, 98, 124, 69, gold, 11) +
      [306, 340, 374].map(a => rect(a, 106, 28, 30, ink, 4) + rect(a + 4, 110, 20, 22, "#d2f5ff", 2)).join("") +
      circle(318, 171, 13, ink) +
      circle(402, 171, 13, ink) +
      circle(416, 151, 7, paper);
    const note = how === "when" && ending === "bus" ? sheet(218, 194, 158, 70, words(297, 240, "Friday", 32)) : "";
    const reply = step === "fare" ? "Bus fare?" : step === "friday" ? "Friday." : ending === "bus" ? "Thanks!" : "OK.";
    return home + player() + friend("Sam") + ride + fare + note + says(reply, 590, 140, 48);
  }
  /** The ticket stays beside the wallet at the same price, whatever the player decides. */
  function movie(state) {
    const { step, ending } = state;
    const cash =
      rect(215, 120, 156, 141, ink, 17) +
      rect(222, 127, 142, 127, "#ab3c0f", 12) +
      rect(231, 105, 124, 88, ink, 9) +
      rect(237, 111, 112, 76, "#9deda9", 6) +
      words(293, 164, "$" + lendMoneyTrip.balance(state), 46) +
      rect(222, 179, 142, 16, ink, 6) +
      rect(318, 201, 57, 38, ink, 10) +
      circle(339, 220, 8, gold);
    const ticket = sheet(
      382,
      104,
      126,
      156,
      rect(398, 130, 94, 55, teal, 6) +
        line("M402 134h86M402 127l83-10", ink, 8) +
        line("M418 132l7-8m20 8l7-11m20 10l7-13", paper, 6) +
        line("M415 154h60M415 169h32", paper, 5) +
        words(445, 235, "$10", 42)
    );
    const reply = step === "again" ? "$20?" : step === "push" ? "Friends?" : ending === "lent" ? "Thanks!" : "Still no.";
    const talk = ending === "time" ? mine("A minute.") : ending === "firm" ? mine(reply) : says(reply, 590, 139, 36);
    return home + player() + (ending === "time" ? "" : friend("Alex")) + cash + ticket + talk;
  }
  /** There are no card numbers or working calls. Lee is there only if invited. */
  function card({ step, ending, how }) {
    const shopping = step === "card" || step === "kept";
    const withLee = step === "help" || ending === "bank" || ending === "trust";
    const debit =
      rect(212, 151, 168, 108, ink, 14) +
      rect(218, 157, 156, 96, teal, 10) +
      rect(230, 173, 39, 27, gold, 5) +
      line("M232 186h35M249 175v22", ink, 3) +
      words(296, 235, "My card", 30, paper);
    const phone =
      rect(391, 84, 130, 198, ink, 22) +
      rect(399, 100, 114, 154, paper, 11) +
      circle(456, 267, 7, paper) +
      '<path d="M410 142l46-29 46 29Z" fill="#016a69"/>' +
      line("M426 152v26m30-26v26m30-26v26M416 186h80", teal, 9) +
      words(456, 235, "−$12", 38);
    if (step === "kept" && how === "together")
      return room("store", "#ccc4a7") + player() + person("Casey", 590, 335, 235, false, "bag") + debit + mine("I’ll pay.");
    const speech =
      step === "card"
        ? says("Your PIN?", 590, 140, 42)
        : step === "kept"
          ? says("OK.", 590, 140, 42)
          : step === "help" || ending === "trust"
            ? says("I’m here.", 600, 160, 56)
            : step === "missing"
              ? ""
              : mine("Not mine.");
    return (
      home +
      player(shopping || step === "missing" ? undefined : "phone") +
      (shopping ? friend("Casey") : withLee ? person("Lee", 597, 334, 258) : "") +
      debit +
      (shopping ? "" : phone) +
      speech
    );
  }
  /** A bill with an amount on it, at x, y. A longer amount gets smaller letters. */
  const bill = (x, y, t, w = 122) =>
    rect(x, y, w, 84, ink, 12) + rect(x + 6, y + 6, w - 12, 72, "#9deda9", 8) + words(x + w / 2, y + 57, t, t.length > 3 ? 36 : 44);
  /** A small paper with a word and an amount under it. What came back and what is left each have their own. */
  const slip = (x, name, amount) => sheet(x, 170, 128, 118, words(x + 64, 216, name, 28) + words(x + 64, 265, amount, 42));
  /** A small table with two plates, and a chair for each person who doesn't bring their own. */
  const lunchTable =
    rect(244, 240, 228, 14, "#7b5237", 5) +
    rect(350, 254, 16, 72, "#5f3d28") +
    rect(318, 322, 80, 10, "#5f3d28", 4) +
    [296, 420]
      .map(
        x =>
          `<ellipse cx="${x}" cy="236" rx="38" ry="9" fill="#fffdf1" stroke="${ink}" stroke-width="4"/>` +
          rect(x - 24, 216, 48, 17, "#ffad25", 8)
      )
      .join("");
  /** Omar's lunch. A gift has a bow and nothing left to pay; a loan keeps what came back apart from what is left. */
  function lunch(state) {
    const { step, ending, how } = state,
      { back, left } = lendMoneyTrip.loan(state),
      cafe = room("cafe", "#c4a179");
    if (ending === "sit")
      return (
        cafe +
        (playerWheels() ? "" : tripArt.chair(150)) +
        tripArt.chair(576) +
        person("Player", 150, playerWheels() ? 335 : 322, 245, true) +
        person("Omar", 576, 322, 245, true) +
        lunchTable +
        says("Good lunch!", 576, 150, 50)
      );
    const both = cafe + player() + person("Omar", 590, 335, 245);
    if (step === "lunch" || ending === "nolunch")
      return both + bill(ending ? 206 : 300, 187, "$" + lendMoneyTrip.LUNCH) + says(ending ? "OK." : "Lunch money?", 590);
    if (how === "gift")
      return (
        both +
        rect(300, 176, 122, 96, ink, 12) +
        rect(306, 182, 110, 84, "#9deda9", 8) +
        `<path d="M361 176q-44 -40 -48 -8t48 8q44 -40 48 -8t-48 8" fill="${tripArt.red}" stroke="${ink}" stroke-width="4"/>` +
        rect(355, 176, 12, 96, tripArt.red) +
        sheet(296, 282, 130, 50, words(361, 316, "A gift", 28)) +
        (ending ? mine("Any time!") : says("Thank you!", 590))
      );
    return (
      both +
      slip(204, "Back", "$" + back) +
      slip(346, "Left", "$" + left) +
      says(ending === "when" ? "Tuesday." : ending ? "Thanks!" : "Here’s $" + back + ".", 590)
    );
  }
  /** Three friends or two, the price for all of them, and one share for each. The shares always add up to the price. */
  function bowling(state) {
    const { ending } = state,
      { price, people, share } = lendMoneyTrip.plan(state),
      money = lendMoneyTrip.dollars,
      w = people === 3 ? 90 : 118;
    const pin = x =>
      `<path d="M${x} 118q-12 0 -9 20q3 12 -4 24q-8 18 -3 34h32q5 -16 -3 -34q-7 -12 -4 -24q3 -20 -9 -20Z" fill="#fff" stroke="${ink}" stroke-width="4"/>` +
      rect(x - 8, 141, 16, 6, tripArt.red);
    const lane = pin(236) + pin(272) + pin(308) + circle(362, 172, 25, "#4d2d9d") + circle(354, 164, 4, paper) + circle(366, 162, 4, paper);
    const total = sheet(206, 14, 192, 78, words(302, 66, (state.cheap ? "Game " : "Lane ") + money(price), 32));
    const shares = Array.from({ length: people }, (_, i) => bill(206 + i * (w + 8), 214, money(share), w)).join("");
    return (
      room("centerhall", "#c4a479") +
      player() +
      person("Nia", 566, 330, 238) +
      (people === 3 ? person("Alex", 656, 336, 246) : "") +
      lane +
      total +
      (ending === "out" || ending === "later" ? "" : shares) +
      (ending ? says(ending === "bowl" ? "Let’s bowl!" : "OK!", 566) : "")
    );
  }
  hobbyPlay.conversation({
    id: "lend-money",
    title: "Can I borrow some money?",
    round,
    trip: lendMoneyTrip,
    scene: state => [bus, movie, card, lunch, bowling][state.round](state),
    story: ["I lost my bank card", "skill-bank-lost"],
    storyRound: 2,
    source: [
      "Lending money to friends and family",
      "https://www.consumerfinance.gov/consumer-tools/educator-tools/adult-financial-education/tips-for-managing-family-lending-and-borrowing/"
    ],
    /** The note beside the scene. In round 3, a reminder that no call is made and to keep card and PIN private. */
    reminder: ({ round }) =>
      round === 2
        ? "Practice only. No call is made. Keep your card and PIN private."
        : "It’s your money. You can say yes, say no or take time to think."
  });
}
