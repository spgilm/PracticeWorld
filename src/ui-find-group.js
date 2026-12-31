/** ui-find-group.js — A museum with a hanging whale, a gold clock and signs that match the player’s own reminder. */
/** @param {number} [round] The first round to open, from 0. */
function openFindGroup(round) {
  "use strict";
  const { person } = hobbyPlay;
  const { ink, paper, teal, gold, red, rect, circle, line, words, sheet, says } = tripArt;
  const me = (doing, x = 84) => person("Player", x, 336, 235, false, doing);
  const friends = () => person("Nia", 518, 336, 233, false, "wave") + person("Omar", 637, 336, 240);
  const at = (x, y, s, art) => `<g transform="translate(${x} ${y}) scale(${s})">${art}</g>`;
  const shape = (d, fill) => `<path d="${d}" fill="${fill}" stroke="${ink}" stroke-width="5" stroke-linejoin="round"/>`;
  // Sunlit high windows, wainscoting and a continuous level floor.
  const gallery =
    rect(0, 0, 720, 436, "#d3ac78") +
    rect(0, 0, 720, 275, "#fee2b9") +
    [14, 154, 294, 434, 574]
      .map(
        x =>
          rect(x, 12, 132, 220, "#ac7450", 64) +
          rect(x + 8, 20, 116, 208, "#a0f2fa", 58) +
          rect(x + 61, 20, 10, 190, "#fff8ec") +
          rect(x + 6, 91, 120, 9, "#fff8ec")
      )
      .join("") +
    rect(0, 192, 720, 91, "#2496a1") +
    rect(0, 190, 720, 10, ink) +
    rect(0, 274, 720, 9, "#2f515c");
  /** A whale and a clock differ in outline as well as color. Each fits a 200 by 164 frame. */
  const whale =
    shape(
      "M-94 7Q-92-49-27-46Q18-45 50 3Q68 23 77-15Q41-13 44-50Q68-53 82-33Q87-64 105-59Q113-30 91-14Q98 55 30 57Q-79 72-94 7Z",
      "#008edd"
    ) +
    '<path d="M-88 18Q-32 50 41 33Q76 29 86 10Q75 49 32 54Q-70 70-88 18" fill="#cafcff"/>' +
    shape("M-28 21Q-5 10 11 28L23 45Q-5 52-28 21Z", "#036aaa") +
    circle(-60, -5, 6, ink) +
    line("M-94 8q16 8 31 6", ink, 5);
  const clock =
    circle(0, 0, 80, ink) +
    circle(0, 0, 74, gold) +
    circle(0, 0, 62, paper) +
    [0, 90, 180, 270].map(a => `<g transform="rotate(${a})">` + line("M0 -53v7", ink, 6) + "</g>").join("") +
    line("M-29 -16L0 0L27 -32", ink, 9) +
    circle(0, 0, 8, teal);
  const mark = (spot, x, y, s = 1) => at(x, y, s, spot === "whale" ? whale : clock);
  /** The picture card and the phone have different borders. No reminder leaves the player’s hands empty. */
  function reminder(spot, cue, x, y, scale) {
    if (cue === "none") return "";
    const photo = cue === "photo";
    return at(
      x,
      y,
      scale,
      rect(-125, -96, 250, 192, photo ? ink : teal, photo ? 26 : 8) +
        rect(-115, -85, photo ? 202 : 230, 170, paper, 7) +
        (photo ? circle(106, 0, 11, "#95dded") : "") +
        tripArt.symbol(
          `${photo ? "Photo" : "Card"}: meet at the ${spot === "whale" ? "blue whale" : "big clock"}`,
          mark(spot, photo ? -14 : 0, 0, 0.89)
        )
    );
  }
  /** Two panels double as real targets. The third target is Nia at first and the information desk later. */
  function choices({ step, spot, cue }) {
    const signs = step === "signs",
      compare = step === "compare";
    const panels = ["whale", "clock"]
      /** One group's sign in the picture, side by side when comparing. */
      .map((key, i) => {
        const x = (compare ? 266 : 231) + i * 187;
        return sheet(
          x - 88,
          86,
          176,
          211,
          mark(key, x, 163, 0.73) +
            (signs
              ? at(x, 258, i ? 1 : -1, line("M-42 0H42M24-17L42 0 24 17", teal, 11))
              : words(x, 271, key === "whale" ? "Whale" : "Clock", 35))
        );
      })
      .join("");
    return (
      gallery +
      panels +
      me(signs && cue === "photo" ? "phone" : "think", 69) +
      (signs
        ? reminder(spot, cue, 69, 54, 0.51) + desk(614, 0.78)
        : person("Nia", 615, 332, 243, false, compare ? "point" : "wave") + (compare ? says("You pick.", 615, 88) : ""))
    );
  }
  /** The lower half of Rosa is behind a blue information counter. */
  function desk(x, scale = 1) {
    return at(
      x,
      329,
      scale,
      '<svg x="-110" y="-320" width="220" height="168" viewBox="-110 -320 220 168">' +
        person("Rosa", 0, -42, 261, false, "wave") +
        "</svg>" +
        rect(-118, -158, 236, 158, ink, 9) +
        rect(-110, -151, 220, 142, teal, 6) +
        rect(-118, -158, 236, 15, gold, 5) +
        circle(0, -76, 51, paper) +
        circle(0, -102, 9, ink) +
        line("M-6-78H3V-47M-7-47H13", ink, 11)
    );
  }
  /** A coiled fossil on a stand, or a piece of the moon in its case. */
  function exhibit(moon = false) {
    return (
      rect(221, 228, 226, 98, "#8d5b33", 7) +
      sheet(
        183,
        30,
        302,
        220,
        moon
          ? shape("M225 175L263 101L348 62L416 111L441 180L352 211L264 201Z", "#5790c0") +
              circle(285, 156, 23, ink) +
              circle(364, 119, 12, ink) +
              circle(389, 171, 19, ink)
          : circle(334, 135, 88, ink) +
              circle(334, 135, 81, "#ffa63e") +
              line("M332 137c-10-16 12-29 27-12c23 28-8 65-45 44c-49-28-19-99 38-86c60 14 70 104-1 129", ink, 10) +
              line("M269 101l26 15m-33 42 31-12m16-88 10 29m65-18-9 25m21 42 17-3", ink, 6)
      )
    );
  }
  /** The same object appears above the visitors when they meet. */
  const hanging = spot => line("M306 0V103M374 0V103", ink, 5) + mark(spot, 340, 139, 1.25);
  /** The reminder, gallery and people change with the route the player chose. */
  function outing({ step, round, spot, cue, ending, how }) {
    if (step === "plan" || step === "compare" || step === "signs") return choices({ step, spot, cue });
    if (round === 0)
      return (
        gallery +
        me(ending === "photo" ? "phone" : undefined) +
        friends() +
        (step === "remember"
          ? hanging(spot) + says("Meet here.", 632, 92)
          : ending === "none"
            ? hanging(spot)
            : reminder(spot, cue, 318, 154, 1.17))
      );
    if (step === "apart" || step === "text")
      return (
        gallery +
        me(step === "text" ? "phone" : "think") +
        exhibit() +
        (step === "text"
          ? says("Nia?", 84, hobbyPlay.playerWheels() ? 160 : 90, hobbyPlay.playerWheels() ? 52 : 6)
          : reminder(spot, cue, 595, 132, 0.8))
      );
    if (step === "desk")
      return (
        gallery +
        me("think") +
        sheet(171, 71, 282, 196, mark("whale", 247, 154, 0.59) + mark("clock", 379, 148, 0.66) + line("M215 236H409", teal, 7)) +
        desk(580)
      );
    // Nia's reply names the other place. A text that didn't send says so, and nobody answers it.
    if (step === "mixup")
      return (
        gallery +
        me("phone") +
        exhibit() +
        sheet(
          484,
          30,
          228,
          240,
          words(598, 72, "Nia", 26, teal) +
            words(598, 106, "I thought we said", 21) +
            mark(spot === "whale" ? "clock" : "whale", 556, 200, 0.5)
        )
      );
    if (step === "failed")
      return (
        gallery +
        me("phone") +
        exhibit() +
        sheet(484, 60, 228, 130, words(598, 116, "Not sent", 36, red) + words(598, 158, "No signal here", 22))
      );
    if (step === "handover")
      return gallery + me("think") + person("Lee", 330, 336, 230) + desk(580) + says("Lee will go with you.", 580, 92);
    if (step === "found" && how === "walk") return gallery + me("wave") + person("Rosa", 190, 336, 230) + friends() + hanging(spot);
    if (step === "found" && (how === "tell" || how === "rosa"))
      return gallery + me("wave") + person("Lee", 200, 336, 230) + friends() + hanging(spot);
    if (step === "found")
      return (
        gallery +
        me("wave") +
        friends() +
        (how === "here" ? desk(313, 0.88) : how === "fossils" || how === "retry" ? exhibit() : hanging(spot))
      );
    if (step === "again") return gallery + me("point") + friends() + exhibit(true);
    if (round === 1) {
      if (ending === "together") return gallery + me("point") + friends() + exhibit(true);
      if (ending === "cue")
        return gallery + me("wave") + friends() + sheet(196, 40, 252, 200, words(322, 84, "At 3", 40, teal) + mark(spot, 262, 170, 0.62));
      if (ending === "leave") return gallery + me("wave") + friends() + sheet(195, 48, 255, 105, words(321, 119, "Exit →", 55, teal));
      return gallery + me() + friends() + sheet(196, 74, 252, 102, words(322, 139, "Quiet room", 35));
    }
    return closed(step, spot, ending);
  }
  /** A rope closes the hall. Sound marks are drawn only after the player approves the announcement. */
  function closed(step, spot, ending) {
    if (step === "closed")
      return (
        gallery +
        me("think") +
        desk(589, 0.9) +
        mark(spot, 304, 107, 1.04) +
        line("M171 199Q296 289 432 199", red, 13) +
        [171, 432].map(x => rect(x - 8, 198, 16, 127, ink) + circle(x, 193, 15, ink) + rect(x - 23, 318, 46, 11, ink, 4)).join("") +
        sheet(209, 203, 184, 78, words(301, 256, "Closed", 40, red))
      );
    if (step === "preview")
      return (
        gallery +
        me() +
        sheet(162, 37, 390, 243, findGroupTrip.announcement.map((t, i) => words(357, 98 + i * 48, t, 31)).join("")) +
        person("Rosa", 634, 336, 244)
      );
    if (step === "hold")
      return (
        gallery +
        me("think") +
        person("Rosa", 600, 336, 244) +
        line("M530 336V206", ink, 6) +
        rect(512, 326, 36, 10, ink, 4) +
        rect(518, 170, 24, 40, ink, 11) +
        says("Ready?", 600, 92)
      );
    const speaker = shape("M207 93H242L303 56V192L242 155H207Z", gold) + line("M331 93q20 31 0 62m28-87q39 55 0 109", teal, 10);
    return (
      gallery +
      me("wave") +
      friends() +
      (ending === "send"
        ? speaker
        : ending === "quiet" || ending === "cancel"
          ? person("Rosa", 269, 336, 232) + person("Alex", 388, 336, 225)
          : desk(310, 0.83))
    );
  }
  hobbyPlay.conversation({
    id: "find-group",
    title: "I can’t find my group",
    round,
    trip: findGroupTrip,
    scene: outing,
    /** The choices drawn on the signs as places to tap, while planning, reading the signs or comparing. */
    inScene: ({ step }, v) =>
      ["plan", "signs", "compare"].includes(step) &&
      v.choices.map(([id, tag, name], i) => ({
        id,
        tag,
        name,
        x: [139, 326, 514][i] + (step === "compare" ? 35 : 0),
        y: 76,
        w: [183, 183, 198][i],
        h: 352,
        ty: 388
      })),
    story: ["I’m lost", "skill-lost-place"],
    reminder: () => "Practice only. No photo, text or announcement leaves this activity."
  });
}
