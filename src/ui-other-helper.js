/** ui-other-helper.js — A page that shows who comes and when, with a face for each name, so that nobody has to read it. */
/** @param {number} [round] Which situation to open with, from 0. */
function openOtherHelper(round) {
  "use strict";
  const { person } = hobbyPlay,
    { ink, paper, gold, teal, red, rect, circle, line, words, room, sheet, card, says, text, bigPhone, message, reply } = tripArt,
    blue = "#21579d";
  const home = room("home", "#c6a37e"),
    kitchen = room("kitchen", "#d6b783"),
    office = room("office", "#c4a479");
  /** Someone's face in a frame, like a photo on a list. */
  const face = (name, x, y, s = 1) =>
    `<svg x="${x}" y="${y}" width="${92 * s}" height="${92 * s}" viewBox="0 0 190 190">${rect(0, 0, 190, 190, ink, 26)}${rect(9, 9, 172, 172, "#b0eafd", 19)}` +
    `<svg x="9" y="9" width="172" height="172" viewBox="9 9 172 172">${person(name, 95, 424, 400)}</svg></svg>`;
  /** Who comes today or tomorrow. The one the player asked for has a yellow row. */
  const list = (title, rows) =>
    sheet(
      380,
      12,
      328,
      76 + rows.length * 104,
      rect(388, 20, 312, 54, blue, 6) +
        text(406, 58, title, 31, "#fff") +
        rows
          /** One row of the schedule: a face, the name and the time. The picked helper is highlighted. */
          .map(([name, when, picked], i) => {
            const y = 82 + i * 104;
            return (
              rect(394, y, 300, 98, picked ? "#fee6aa" : "#c3f4f8", 8) +
              face(name, 398, y + 3) +
              text(502, y + 43, name, 30) +
              text(502, y + 79, when, 29)
            );
          })
          .join("")
    );
  const me = (x, doing, look) => person("Player", x, 339, 243, false, doing, look),
    drew = (x, doing) => person("Drew", x, 339, 243, false, doing);

  /** The getting-dressed round: Drew helping today, the schedule for Robin, and shoes tied or not at the end. */
  function dressing({ step, how, ending }) {
    /** Today's helpers on the schedule, with Robin's time (or a question mark) in bold. */
    const rows = robin => [
      ["Drew", "9 AM"],
      ["Robin", robin, true]
    ];
    if (step === "pause") return home + me(150, "think") + list("Today", rows("?"));
    if (step === "why")
      return (
        home + me(110) + drew(270) + (how === "note" ? card(396, 130, 206, "Robin, please") : "") + says("Do you want to say why?", 270, 98)
      );
    if (step === "call") return home + me(100) + drew(250, "phone") + list("Today", rows("11 AM"));
    if (ending === "wait") return home + me(170, "cup") + person("Robin", 340, 339, 243, false, "wave") + says("Good morning!", 340, 98);
    if (step === "first") return home + me(110) + drew(250) + oneToGo;
    if (ending === "drew") return home + me(110) + drew(250) + shoes;
    if (ending === "switch")
      return home + me(110) + person("Robin", 270, 339, 243, false, "point") + oneToGo + says("This one too?", 270, 98);
    if (ending) return home + me(300, "up");
    return home + me(100) + drew(250) + list("Today", rows("?"));
  }
  /** A pair of sneakers with the laces tied. */
  /** A sneaker. Untied, the laces hang loose instead of making a bow. */
  const shoe = (x, y, tied = true) =>
    `<g transform="translate(${x} ${y})"><path d="M-62 -6V-66Q-40 -52 -18 -66L10 -30Q44 -22 62 -8V12H-62Z" fill="${red}" stroke="${ink}" stroke-width="7" stroke-linejoin="round"/>` +
    rect(-68, 8, 136, 20, ink, 9) +
    rect(-62, 12, 124, 9, "#fff", 4) +
    [13, 6]
      /** One shoelace, tied or loose. */
      .map((w, i) =>
        line(
          tied
            ? "M-12 -46l20 -12M0 -34l20 -12M-6 -60q-22 -30 -30 -6t30 6q30-28 34-4t-34 4"
            : "M-12 -46l20 -12M0 -34l20 -12M-6 -58q-14 26 -34 40M2 -58q12 26 30 38",
          i ? "#fff" : ink,
          w
        )
      )
      .join("") +
    "</g>";
  const shoes = sheet(396, 76, 312, 176, shoe(476, 196) + shoe(628, 196)),
    oneToGo = sheet(396, 76, 312, 176, shoe(476, 196) + shoe(628, 196, false));

  const bowl =
    rect(400, 292, 300, 18, "#7b5237", 6) +
    rect(416, 310, 18, 34, "#5f3d28") +
    rect(666, 310, 18, 34, "#5f3d28") +
    `<ellipse cx="550" cy="198" rx="112" ry="26" fill="${ink}"/><ellipse cx="550" cy="198" rx="102" ry="18" fill="#eb8b06"/>` +
    `<path d="M438 200Q444 290 520 290H580Q656 290 662 200Q610 226 550 226T438 200Z" fill="${paper}" stroke="${ink}" stroke-width="7" stroke-linejoin="round"/>` +
    [516, 556, 590].map((x, i) => circle(x, 198 + (i % 2) * 5, 8, i % 2 ? "#34a236" : red)).join("") +
    line("M540 158q-14-18 0-34t0-34", "#82b7d4", 8);

  /** A busy day: asking the office for someone else (only Drew is free; Robin can come tomorrow) and asking Taylor what to change. */
  function busy({ step, ending }) {
    /** The player at home, on the phone with `name`, shown on a big phone screen. */
    const phone = (name, color, art) =>
      home + person("Player", 104, 339, 243, false, ending ? undefined : "phone") + bigPhone(name, color, art);
    if (step === "office")
      return phone("The office", "#445e97", reply(88, "Can someone else come?") + message(164, ["Sorry. Only Drew", "is free today."]));
    if (step === "when")
      return phone("The office", "#445e97", reply(88, "When, then?") + message(164, ["Robin can come", "tomorrow at 9 AM."]));
    if (step === "boss")
      return phone(
        "Taylor",
        teal,
        face("Taylor", 236, 90, 1.95) + text(440, 156, "What do you", 29) + text(440, 196, "want to change?", 29)
      );
    if (step === "part") return kitchen + me(110) + drew(280) + bowl + says("What should I do?", 280, 98);
    if (ending === "all") return home + me(170, "up") + list("Tomorrow", [["Robin", "9 AM", true]]);
    if (ending === "today") return home + me(170, "up") + list("Today", [["Robin", "4 PM", true]]);
    if (ending === "always")
      return (
        home +
        me(110) +
        person("Taylor", 270, 339, 243) +
        sheet(
          420,
          40,
          260,
          226,
          rect(428, 48, 244, 56, teal, 6) +
            words(550, 88, "My plan", 33, "#fff") +
            face("Drew", 446, 128, 0.9) +
            words(556, 184, "→", 42) +
            face("Robin", 578, 128, 0.9)
        )
      );
    if (ending === "lunch") return kitchen + me(280, "up") + drew(110, "wave") + bowl;
    if (ending === "show") return kitchen + me(280, "point") + drew(110) + bowl + says("Like this. Got it.", 110, 98);
    return kitchen + me(280) + drew(110) + bowl;
  }

  /** Two people on cards: a face, a name and two small pictures of what they like. */
  const likes = {
    Bea:
      rect(-40, -26, 40, 54, ink, 7) +
      rect(-35, -21, 30, 44, "#fff", 4) +
      circle(-20, 1, 9, red) +
      rect(-2, -26, 40, 54, ink, 7) +
      rect(3, -21, 30, 44, "#fff", 4) +
      words(18, 13, "A", 32),
    Kofi:
      `<path d="M-40 -14H40V14Q40 28 26 28H-26Q-40 28 -40 14Z" fill="#5470a6" stroke="${ink}" stroke-width="6" stroke-linejoin="round"/>` +
      line("M-44 -6h-12M44 -6h12M-34 -22h68M-6 -28h12", ink, 6)
  };
  /** A profile card for one helper: their name and what they do. */
  const profile = (name, x, what) =>
    sheet(
      x,
      14,
      240,
      280,
      face(name, x + 65, 28, 1.2) +
        words(x + 120, 174, name, 34) +
        `<g transform="translate(${x + 120} 222)">${likes[name]}</g>` +
        words(x + 120, 280, what, 28)
    );

  /** Picking a helper: Bea likes cards and Kofi likes cooking, and the one chosen. */
  function picking({ step, how, who, ending }) {
    const bea = x => person("Bea", x, 339, 243),
      kofi = (x, doing) => person("Kofi", x, 339, 243, false, doing);
    if (step === "cards")
      return (
        office +
        person("Player", 76, 339, 240) +
        person("Taylor", 172, 339, 223) +
        profile("Bea", 224, "Cards") +
        profile("Kofi", 470, "Cooking")
      );
    if (step === "meet" || step === "think") {
      const pair = who === "both" ? bea(430) + kofi(580) : who === "bea" ? bea(500) : kofi(500),
        x = who === "both" ? 430 : 500;
      const line = { no: "I stop.", fun: { bea: "Cards!", kofi: "Cooking!", both: "Cards!" }[who], days: "Fridays!" }[how];
      return (
        office +
        me(140, step === "meet" ? "think" : undefined) +
        person("Taylor", 270, 339, 243) +
        pair +
        says(step === "meet" ? "Nice to meet you!" : line, x, 98)
      );
    }
    // At the desk, the one who speaks and the player look at each other (881).
    if (step === "intro")
      return (
        home + me(170, "think", "right") + person("Robin", 340, 339, 243, false, undefined, "left") + says("What can I tell them?", 340, 98)
      );
    if (step === "trial") return home + me(170, "think") + (who === "bea" ? bea(330) : kofi(330)) + week(who === "bea" ? "Bea" : "Kofi");
    const taylor = person("Taylor", 340, 339, 243, false, undefined, "left");
    if (step === "stopped") return office + me(170, undefined, "right") + taylor + says("You don’t have to say why.", 340, 98);
    if (step === "later") return office + me(170, "think", "right") + taylor + says("It’s up to you.", 340, 98);
    if (ending === "try") return home + me(170, "up") + (who === "bea" ? bea(330) : kofi(330)) + week(who === "bea" ? "Bea" : "Kofi");
    return (
      office +
      me(170, undefined, "right") +
      taylor +
      says({ more: "Take your time.", unsure: "Tell me when you know." }[ending] || "We’ll keep looking.", 340, 98)
    );
  }
  /** One week, with a box for each day. Taylor asks at the end of it. */
  const week = name =>
    sheet(
      424,
      30,
      276,
      250,
      rect(432, 38, 260, 52, blue, 6) +
        words(562, 75, "One week", 31, "#fff") +
        face(name, 442, 102, 0.95) +
        text(542, 156, name, 34) +
        [0, 1, 2, 3, 4]
          .map(i => rect(442 + i * 49, 206, 42, 48, ink, 7) + rect(447 + i * 49, 211, 32, 38, i < 4 ? "#fff" : gold, 4))
          .join("") +
        words(659, 242, "?", 32)
    );

  hobbyPlay.conversation({
    id: "other-helper",
    title: "I need a different helper",
    round,
    trip: otherHelperTrip,
    scene: state => [dressing, busy, picking][state.round](state),
    story: ["I want someone else to help me", "skill-st-other"],
    source: [
      "The rule about choosing who helps you, for Medicaid services at home",
      "https://www.ecfr.gov/current/title-42/chapter-IV/subchapter-C/part-441/subpart-G/section-441.301"
    ],
    /** The safety note beside the scene, which changes with the round. */
    reminder: ({ round }) =>
      [
        "You don’t have to say why. If someone hurts or scares you, tell someone you trust right away.",
        "Practice only. You can ask again, and you can ask someone else.",
        "You can meet someone before they help you."
      ][round]
  });
}
