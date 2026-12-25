/** ui-should-answer.js — One big phone next to the player, with the messages, the page and the picture on it. */
/** @param {number} [round] Which situation to open with, from 0. */
function openShouldAnswer(round) {
  "use strict";
  const { person, bubble, playerWheels } = hobbyPlay,
    { ink, teal, red, rect, circle, line, words, room } = tripArt,
    onWheels = playerWheels();
  /** Text that starts at x, for messages. */
  const text = (x, y, t, size = 29, c = ink) => `<text x="${x}" y="${y}" font-size="${size}" font-weight="700" fill="${c}">${t}</text>`;
  const home = room("home", "#baa692"),
    me = doing => person("Player", 104, onWheels ? 338 : 339, 246, false, doing);
  /** The phone lies on its side, so that a message fits in large letters. */
  const phone = (who, color, art) =>
    rect(206, 8, 504, 288, ink, 30) +
    rect(218, 20, 480, 264, "#eef4f5", 20) +
    `<path d="M218 40Q218 20 238 20H678Q698 20 698 40V72H218Z" fill="${color}"/>` +
    text(240, 57, who, 30, "#fff") +
    art;
  /** A message that came in, with one or two lines. */
  const got = (y, lines, c = "#fff") =>
    rect(236, y, 404, 26 + 36 * lines.length, "#9fb2bd", 18) +
    rect(239, y + 3, 398, 20 + 36 * lines.length, c, 16) +
    lines.map((t, i) => text(256, y + 41 + 36 * i, t, 28)).join("");
  /** What the player wrote, on the other side. */
  const sent = (y, t) => {
    const w = 48 + 18 * t.length;
    return rect(682 - w, y, w, 56, teal, 18) + words(682 - w / 2, y + 38, t, 28, "#fff");
  };
  /** A link is blue and underlined, as on a real phone. */
  const link = y => text(256, y, "parcel-pay.example", 28, "#1d5fa8") + line(`M256 ${y + 8}h272`, "#1d5fa8", 4);

  function parcel({ step, how, ending }) {
    if (step === "page")
      return phone(
        "parcel-pay.example",
        "#6d7f8c",
        words(458, 112, "Pay $1.99 now!", 34, red) +
          rect(262, 132, 392, 56, ink, 10) +
          rect(266, 136, 384, 48, "#fff", 8) +
          text(280, 170, "Card number", 28, "#5a6b77") +
          rect(338, 208, 240, 58, red, 14) +
          words(458, 247, "Pay", 32, "#fff")
      );
    if (step === "trick" && how === "look")
      return phone(
        "My shop",
        teal,
        circle(458, 144, 44, "#d5ebe5") +
          `<path d="M434 128l24-12 24 12v30l-24 12-24-12Z" fill="#c98f5c" stroke="${ink}" stroke-width="5" stroke-linejoin="round"/>` +
          line("M434 128l24 12 24-12M458 140v30", ink, 5) +
          words(458, 238, "0 parcels", 38)
      );
    if (ending)
      return phone(
        ending === "report" ? "7726" : "Messages",
        "#4d5f86",
        ending === "report" ? sent(92, "Your parcel is…") + got(176, ["Thank you!"]) : words(458, 176, "No messages", 34, "#5a6b77")
      );
    return phone("Unknown number", "#6d7f8c", got(90, ["Your parcel is waiting.", "Pay $1.99 today:", ""]) + link(203));
  }
  function code({ step, ending }) {
    if (step === "called" || ending === "done")
      return (
        phone(
          "Kwame",
          "#c27a2c",
          `<svg x="232" y="84" width="196" height="190" viewBox="0 0 196 190">${rect(0, 0, 196, 190, "#cfe3ea", 16)}${person("Kwame", 98, 424, 400)}</svg>`
        ) + bubble(ending ? "Thanks!" : "Not me!", 440, 118, 212, 400, 152)
      );
    if (ending === "warn") return phone("Nia", "#9a6a10", sent(92, "Don’t send a code!") + got(170, ["Thank you!", "I almost did."]));
    if (ending === "quiet") return phone("", "#22313d", rect(218, 20, 480, 264, "#22313d", 20) + words(458, 172, "3:15", 72, "#dfe8ec"));
    const key = got(78, ["Code: 4028", "Don’t share it."], "#fff3cf");
    return phone(
      step === "please" ? "Kwame?" : "2 messages",
      "#4d5f86",
      step === "please"
        ? sent(84, "No, sorry.") + got(154, ["Please!! It’s urgent!", "I’m your friend."])
        : key + got(180, ["Kwame: Send me", "the code?"])
    );
  }
  /** The picnic, as it looks in Nia's picture. In the other one, everybody waves. */
  const picture = (x, y, s, other) =>
    rect(x - 5, y - 5, 340 * s + 10, 200 * s + 10, ink, 10) +
    `<svg x="${x}" y="${y}" width="${340 * s}" height="${200 * s}" viewBox="190 90 340 200">${room("park", "#8fbf7f")}` +
    person("Player", 310, onWheels ? 318 : 352, 260, false, other ? "wave" : "shrug") +
    person("Nia", 430, 352, 250, false, other ? "wave" : "up") +
    "</svg>";
  function photo({ step, other, who, ending }) {
    const shown = picture(236, 84, 0.93, other);
    if (step === "photo") return phone("Nia", "#9a6a10", shown + words(628, 160, "Post", 34) + words(628, 200, "it?", 34));
    if (step === "who") return phone("Nia", "#9a6a10", shown + words(626, 160, "Who", 34) + words(626, 200, "sees it?", 30));
    if (step === "later" || ending === "leave")
      return phone(
        who === "all" ? "Everyone" : "Friends",
        "#4d5f86",
        shown +
          heart(628, 128, who === "all" ? 312 : 6) +
          (who === "all" && !ending ? rect(572, 206, 112, 52, "#fff", 14) + words(628, 242, "Ugh.", 30, red) : "")
      );
    return phone(
      "Nia",
      "#9a6a10",
      sent(92, ending === "down" ? "Take it down?" : "No, please.") +
        got(172, [ending === "down" ? "Done! Thanks for" : "OK! I won’t.", ...(ending === "down" ? ["telling me."] : [])])
    );
  }
  const heart = (x, y, n) =>
    `<path d="M${x} ${y + 26}C${x - 44} ${y - 4} ${x - 24} ${y - 32} ${x} ${y - 12}C${x + 24} ${y - 32} ${x + 44} ${y - 4} ${x} ${y + 26}Z" fill="${red}"/>` +
    words(x, y + 62, n, 30);

  hobbyPlay.conversation({
    id: "should-answer",
    title: "Should I answer?",
    round,
    trip: shouldAnswerTrip,
    scene: state => home + me(["code", "please"].includes(state.step) ? "think" : undefined) + [parcel, code, photo][state.round](state),
    story: ["Your parcel is waiting", "skill-dg-parcel"],
    source: [
      "Spam messages, from the Federal Trade Commission",
      "https://consumer.ftc.gov/articles/how-recognize-and-report-spam-text-messages"
    ],
    reminder: ({ round }) =>
      [
        "If you didn’t expect it, don’t press the link.",
        "A code is like a key. Keep it to yourself.",
        "It’s your picture, too. You can change your mind."
      ][round]
  });
}
