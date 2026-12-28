/** ui-lend-money.js — Sam’s bus, the cash left for a movie, and a practice call where the player keeps the card. */
/** @param {number} [round] Which situation to open first, from 0. */
function openLendMoney(round) {
  "use strict";
  const { person, playerWheels } = hobbyPlay;
  const { ink, paper, teal, gold, rect, circle, line, sheet, words, room, says } = tripArt;
  const home = room("home", "#baa692");
  const player = doing => person("Player", 136, 335, 235, false, doing);
  /** What the player says starts close to their head, also when they sit in their own chair. */
  const mine = text => (playerWheels() ? says(text, 136, 150, 44) : says(text, 136));
  const friend = name => person(name, 590, 315, 250, true);

  /** The bus fare moves toward Sam only on a yes. Friday appears only after a yes with a day agreed. */
  function bus({ step, ending, how }) {
    const x = ending === "bus" ? 390 : 210;
    const fare = rect(x, 187, 122, 84, ink, 12) + rect(x + 6, 193, 110, 72, "#b5e5bb", 8) + words(x + 61, 246, "$3", 48);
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
      rect(222, 127, 142, 127, "#984e35", 12) +
      rect(231, 105, 124, 88, ink, 9) +
      rect(237, 111, 112, 76, "#b5e5bb", 6) +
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
      '<path d="M410 142l46-29 46 29Z" fill="#176968"/>' +
      line("M426 152v26m30-26v26m30-26v26M416 186h80", teal, 9) +
      words(456, 235, "−$12", 38);
    if (step === "kept" && how === "together")
      return room("store", "#c8c4b6") + player() + person("Casey", 590, 335, 235, false, "bag") + debit + mine("I’ll pay.");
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
  hobbyPlay.conversation({
    id: "lend-money",
    title: "Can I borrow some money?",
    round,
    trip: lendMoneyTrip,
    scene: state => [bus, movie, card][state.round](state),
    story: ["I lost my bank card", "skill-bank-lost"],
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
