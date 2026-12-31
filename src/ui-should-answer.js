/** ui-should-answer.js — One big phone next to the player, with the messages, the page and the picture on it. */
/** @param {number} [round] Which situation to open with, from 0. */
function openShouldAnswer(round) {
  "use strict";
  const { person, bubble, playerWheels } = hobbyPlay,
    { ink, teal, red, rect, circle, line, words, room, text, bigPhone: phone, message: got, reply: sent } = tripArt,
    onWheels = playerWheels();
  const home = room("home", "#baa692"),
    me = doing => person("Player", 104, onWheels ? 338 : 339, 246, false, doing);
  /** A link is blue and underlined, as on a real phone. */
  const link = y => text(256, y, "parcel-pay.example", 28, "#1d5fa8") + line(`M256 ${y + 8}h272`, "#1d5fa8", 4);

  /** The parcel round: a text from an unknown number about a parcel, and the page it links to that asks for a card number. */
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
  /** The code round: a sign-in code arrives, a message asks for it, and Nia says not to share it. */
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
        ? got(84, ["Send the code?"]) + got(154, ["Please!! It’s urgent!", "I’m your friend."])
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
  /** The photo round: a photo about to be posted, who sees it, and asking Nia to take one down. */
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
  /** A heart at x, y with the number n under it, for likes on a post. */
  const heart = (x, y, n) =>
    `<path d="M${x} ${y + 26}C${x - 44} ${y - 4} ${x - 24} ${y - 32} ${x} ${y - 12}C${x + 24} ${y - 32} ${x + 44} ${y - 4} ${x} ${y + 26}Z" fill="${red}"/>` +
    words(x, y + 62, n, 30);

  /** The player's own picture of two friends, or of Nia alone after it was cut. */
  const friends = (x, y, s, alone) => {
    const w = alone ? 170 : 340;
    return (
      rect(x - 5, y - 5, w * s + 10, 200 * s + 10, ink, 10) +
      `<svg x="${x}" y="${y}" width="${w * s}" height="${200 * s}" viewBox="${alone ? 225 : 190} 90 ${w} 200">${room("park", "#8fbf7f")}` +
      person("Nia", 310, 352, 250, false, "wave") +
      (alone ? "" : person("Kwame", 430, 352, 256)) +
      "</svg>"
    );
  };
  /** Round 4: the picture, the two answers, and what is left when Kwame isn't in it. */
  function twoFriends({ step, ending }) {
    if (step === "answers") return phone("2 messages", "#4d5f86", got(88, ["Nia: Yes!"]) + got(166, ["Kwame: No, please.", "Not me."]));
    if (ending === "show") return phone("Kwame", "#c27a2c", sent(92, "Is this one OK?") + got(170, ["That’s fine.", "Thanks for asking!"]));
    if (step === "cut" || ending === "nia")
      return phone("My picture", "#4d5f86", friends(300, 84, 0.93, true) + (ending ? heart(590, 150, 4) : ""));
    return phone(
      "My picture",
      "#4d5f86",
      friends(236, 84, 0.93) + (ending ? lock(628, 150) : words(628, 160, "Post", 34) + words(628, 200, "it?", 34))
    );
  }
  /** A closed lock: the picture stays on the player's phone. */
  const lock = (x, y) =>
    line(`M${x - 18} ${y}v-20a18 18 0 0 1 36 0v20`, ink, 9) + rect(x - 30, y - 4, 60, 48, teal, 9) + circle(x, y + 20, 7, "#fff");
  /** An eye with a number under it: how many people can see it. */
  const eye = (x, y, n, note) =>
    `<path d="M${x - 40} ${y}q40-44 80 0q-40 44-80 0Z" fill="#fff" stroke="${ink}" stroke-width="6" stroke-linejoin="round"/>` +
    circle(x, y, 13, ink) +
    words(x, y + 66, n, 40) +
    words(x, y + 98, note, 26);
  /** Round 5: a post, and an eye that says how many people can see it now. */
  function audience({ step, ending }) {
    if (ending === "gone") return phone("The group", "#4d5f86", words(458, 176, "No picture", 36, "#5a6b77"));
    if (ending === "write") return phone("The group", "#4d5f86", sent(92, "Please don’t keep it.") + got(172, ["Mei: Sure!"]));
    const shown =
      rect(231, 79, 326, 196, ink, 10) +
      `<svg x="236" y="84" width="316" height="186" viewBox="0 60 510 300">${room("home", "#baa692")}</svg>`;
    if (step === "nine") return phone("Seen before", "#6d7f8c", shown + eye(628, 130, "9", "saw it"));
    const all = step === "posted" || ending === "same";
    return phone(all ? "The group" : "Three friends", "#4d5f86", shown + eye(628, 130, all ? "24" : "3", "see it"));
  }

  hobbyPlay.conversation({
    id: "should-answer",
    title: "Should I answer?",
    round,
    trip: shouldAnswerTrip,
    scene: state =>
      home +
      me(["code", "please", "answers", "posted"].includes(state.step) ? "think" : undefined) +
      [parcel, code, photo, twoFriends, audience][state.round](state),
    story: ["Your parcel is waiting", "skill-dg-parcel"],
    storyRound: 2,
    source: [
      "Spam messages, from the Federal Trade Commission",
      "https://consumer.ftc.gov/articles/how-recognize-and-report-spam-text-messages"
    ],
    /** The safety note beside the scene, which changes with the round and step. */
    reminder: ({ round }) =>
      [
        "If you didn’t expect it, don’t press the link.",
        "A code is like a key. Keep it to yourself.",
        "It’s your picture, too. You can change your mind.",
        "Everyone in a picture has a say.",
        "Practice only. Nothing is posted."
      ][round]
  });
}
