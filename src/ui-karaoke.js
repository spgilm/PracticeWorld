/** ui-karaoke.js — The same night from the café table, the stage or the quiet side of the glass. */
/** @param {number} [round] Which situation to open with, from 0. */
function openKaraoke(round) {
  "use strict";
  const { person, playerWheels } = hobbyPlay,
    { ink, paper, gold, teal, red, rect, circle, line, words, room, sheet, says, text, chair } = tripArt,
    onWheels = playerWheels();
  const shape = (d, c, edge = 5) => `<path d="${d}" fill="${c}" stroke="${ink}" stroke-width="${edge}" stroke-linejoin="round"/>`;
  const at = (x, y, art, s = 1, turn = 0) => `<g transform="translate(${x} ${y}) scale(${s}) rotate(${turn})">${art}</g>`;
  const cafe = room("cafe", "#c39a72");

  /** The pictures on the song covers, about 130 wide around 0,0. */
  const covers = {
    slow:
      rect(-70, -70, 140, 140, "#31387d", 8) +
      circle(38, -38, 17, "#fff1c5") +
      [-48, -20, 6].map((x, i) => circle(x, -50 + (i % 2) * 16, 3, "#fff")).join("") +
      rect(-54, -14, 108, 54, ink, 10) +
      rect(-49, -9, 98, 44, gold, 7) +
      [-40, -15, 10].map(x => rect(x, -2, 19, 17, "#c0f0ff", 3)).join("") +
      circle(-28, 40, 12, ink) +
      circle(28, 40, 12, ink) +
      circle(-28, 40, 5, "#dfe5e8") +
      circle(28, 40, 5, "#dfe5e8"),
    fast:
      rect(-70, -70, 140, 140, "#e6472b", 8) +
      shape("M8 -56L-34 10H-4L-14 54L36 -16H4L22 -56Z", gold, 6) +
      line("M-56 -30h16M-60 0h14M-56 30h18M46 -34h14M44 26h16", "#fff", 7),
    funny:
      rect(-70, -70, 140, 140, "#59bfa1", 8) +
      shape("M-38 -14L-34 -42L-12 -28H12L34 -42L38 -14Q44 40 0 42T-38 -14Z", "#f98603") +
      shape("M-24 -34L-28 -62L-12 -50L0 -66L12 -50L28 -62L24 -34Z", gold, 4) +
      circle(-15, -2, 5, ink) +
      circle(15, -2, 5, ink) +
      line("M-6 12L0 17L6 12M0 17V22M-26 12L-52 6M-26 18L-52 22M26 12L52 6M26 18L52 22", ink, 4)
  };
  /** One music note. */
  const note = (x, y, c, turn = 0, s = 1) =>
    at(x, y, `<ellipse cx="0" cy="0" rx="12" ry="9" fill="${c}"/>` + line("M10 -2V-44Q24 -38 24 -24", c, 6), s, turn);
  /** A jingling ring. */
  const tambourine =
    circle(0, 0, 58, ink) +
    circle(0, 0, 52, "#c98f5c") +
    circle(0, 0, 40, ink) +
    circle(0, 0, 35, paper) +
    [0, 60, 120, 180, 240, 300]
      .map(
        a =>
          `<g transform="rotate(${a}) translate(0 -46)"><ellipse cx="0" cy="0" rx="12" ry="6" fill="${gold}" stroke="${ink}" stroke-width="3"/></g>`
      )
      .join("");

  const bulbs = [0, 1, 2, 3, 4, 5, 6, 7, 8]
    .map(i => circle(30 + i * 83, 20 + (i % 2 ? 12 : 0), 15, "#ffd97b55") + circle(30 + i * 83, 20 + (i % 2 ? 12 : 0), 7, "#fee29d"))
    .join("");
  const wall = rect(0, 0, 720, 436, "#3d246c") + line("M-10 8Q30 26 72 14T196 24T320 14T444 24T568 14T730 22", "#1e1041", 4) + bulbs;
  /** The stage takes the whole width, with a ramp on the left. */
  const stage =
    wall +
    `<path d="M0 372L74 324H720V376H0Z" fill="#8a5a3c"/>` +
    `<path d="M74 324H720V338H54Z" fill="#a8744c"/>` +
    rect(0, 376, 720, 60, "#261549");
  const light = x => `<path d="M${x - 24} 0H${x + 24}L${x + 92} 338H${x - 92}Z" fill="#fff3c6" opacity=".16"/>`;
  /** A microphone on a stand, at the height of whoever uses it. */
  const mic = (x, sits) => {
    const y = sits ? 204 : 136;
    return (
      line(`M${x} ${y + 8}V334M${x - 24} 336h48`, "#b5d7ee", 7) +
      line(`M${x} ${y + 10}L${x - 10} ${y - 4}`, ink, 13) +
      circle(x - 13, y - 9, 13, ink) +
      circle(x - 13, y - 9, 9, "#97c0dc")
    );
  };
  /** The big screen. The line that is being sung is yellow. */
  const screen = (song, sung) => {
    const { title, lines } = karaokeTrip.songs[song];
    return (
      rect(326, 50, 386, 196, "#0e0d3e", 14) +
      rect(334, 58, 370, 180, "#2b3079", 9) +
      text(352, 96, title, 23, "#c5e1ff") +
      (sung === "hey" ? words(519, 192, "Hey!", 78, gold) : words(519, 154, lines[0], 29, gold) + words(519, 204, lines[1], 29, "#fff"))
    );
  };
  const me = (x, doing) => person("Player", x, 339, 243, false, doing),
    friend = (name, x, doing) => person(name, x, 339, 243, false, doing);

  /** The sign above the door is the same on either side. The window looks back into the café. */
  const hallSign = x => rect(x - 67, 16, 134, 54, teal, 9) + words(x, 54, "Hall", 34, "#fff");
  const doorway =
    rect(520, 72, 174, 268, ink, 8) +
    rect(528, 80, 158, 260, "#aee4de", 5) +
    rect(546, 96, 122, 108, paper, 5) +
    circle(666, 246, 10, ink) +
    hallSign(607);

  /** The player can stay by the window alone or invite Nia out. Only Wave back raises the player's hand. */
  function inHall({ round, place, ending }) {
    const together = place === "together" || ending === "together",
      singer = together || (round === 2 && ending !== "door") ? "Kwame" : "Nia",
      other = together ? "Omar" : singer === "Nia" ? "Kwame" : "Nia";
    return (
      room("hallway", "#a7b0ae") +
      hallSign(208) +
      me(130, ending === "wave" ? "wave" : undefined) +
      (together ? friend("Nia", 270) : "") +
      rect(392, 24, 304, 282, ink, 10) +
      rect(402, 34, 284, 262, "#3d246c", 5) +
      `<svg x="402" y="34" width="284" height="262" viewBox="402 34 284 262">${friend(singer, 478, "wave")}${friend(other, 612)}</svg>` +
      line("M424 90l32 -34M456 90l32 -34M612 268l40 -40", "#a2aeda", 7)
    );
  }
  /** A chair for a seated player unless they brought their own. */
  const atTable = (x, doing) => (onWheels ? "" : chair(x)) + person("Player", x, 322, 243, true, doing);
  /** Omar has fries at the table. The door is in view, too. */
  function table() {
    return (
      cafe +
      doorway +
      atTable(92) +
      friend("Omar", 322) +
      friend("Nia", 444) +
      rect(166, 260, 162, 24, ink, 8) +
      rect(230, 282, 34, 60, "#865535") +
      [0, 1, 2, 3, 4].map(i => rect(211 + i * 15, 192 + (i % 2) * 8, 12, 52, gold, 4)).join("") +
      shape("M196 220Q246 248 296 220L284 258H208Z", red, 4)
    );
  }

  /** Before the list, while waiting or after taking a name off it. */
  function picking({ step, song, how, ending }) {
    if (step === "welcome")
      return (
        cafe +
        doorway +
        me(90) +
        friend("Nia", 210, "wave") +
        friend("Omar", 320) +
        friend("Kwame", 438) +
        ["slow", "fast", "funny"].map((id, i) => at(102 + i * 123, 52, covers[id], 0.58)).join("")
      );
    if (step === "book")
      return (
        cafe +
        rect(124, 126, 588, 178, ink, 20) +
        rect(130, 132, 576, 166, paper, 15) +
        me(62, "think") +
        ["slow", "fast", "funny"].map((id, i) => at([224, 420, 616][i], 215, covers[id], 1.08)).join("")
      );
    if (step === "way")
      return (
        cafe +
        me(80) +
        friend("Nia", 190, "wave") +
        friend("Omar", 312) +
        sheet(412, 18, 288, 268, at(556, 124, covers[song], 1.24) + words(556, 256, karaokeTrip.songs[song].title, 26))
      );
    if (step === "list" || ending === "off") {
      const mine = { alone: "Me", nia: "Me and Nia", shake: "Me and Omar" }[how],
        rows = ["Walt", "Rosa", "Ines", mine];
      const other = { nia: "Nia", shake: "Omar" }[how];
      return (
        cafe +
        me(110) +
        (other ? friend(other, 240) : "") +
        sheet(
          390,
          12,
          310,
          284,
          rect(398, 20, 294, 52, teal, 6) +
            text(416, 56, "Tonight", 31, "#fff") +
            rows
              /** One name on tonight's list. */
              .map((name, i) => {
                const y = 80 + i * 52;
                return (
                  rect(404, y, 282, 47, i === 3 ? "#fee6aa" : "#eef2f0", 7) +
                  text(420, y + 34, i + 1 + ".  " + name, 28) +
                  (ending && i === 3 ? line(`M416 ${y + 25}H${456 + 17 * name.length}`, red, 7) : "")
                );
              })
              .join("")
        )
      );
    }
    if (ending === "watch")
      return (
        fromTable +
        watching() +
        raised(light(560) + friend("Walt", 560, "shrug") + mic(598)) +
        hobbyPlay.bubble("La, la… um…", 232, 8, 280, 524, 96)
      );
    return (
      cafe +
      me(150, "cup") +
      friend("Omar", 300, "tray") +
      (how === "shake" ? at(560, 190, tambourine, 1.5, -14) : at(560, 176, covers[song], 1.5, 5))
    );
  }

  /** The people in front of the stage, seen from behind, with their hands in the air. */
  const crowd = [62, 176, 548, 662]
    /** One person in the crowd. */
    .map((x, i) => {
      const c = ["#180b34", "#221046"][i % 2];
      return (
        line(`M${x - 34} 436Q${x - 52} 400 ${x - 44} 366M${x + 34} 436Q${x + 52} 400 ${x + 44} 366`, c, 17) +
        `<path d="M${x - 46} 440Q${x - 44} 402 ${x} 402T${x + 46} 440Z" fill="${c}"/>` +
        circle(x, 384, 25, c)
      );
    })
    .join("");
  /** The stage from the tables: only the right side, and higher than the floor. */
  const fromTable =
    wall +
    rect(0, 316, 720, 120, "#2c1a52") +
    rect(372, 288, 348, 70, "#8a5a3c") +
    rect(364, 280, 356, 16, "#a8744c", 4) +
    `<path d="M372 282L300 340H372Z" fill="#7a4f34"/>`;
  /** Whoever is up there, on the higher floor. */
  const raised = art => at(0, -42, art);
  /** The player and a friend at the left, below the stage. */
  const watching = () => atTable(76) + friend("Nia", 204);

  /** Lena calls someone on the list. The player stays below the ramp until they choose to go up. */
  function singing({ step, song, how, ending, ...state }) {
    const duo = state.with,
      nia = duo ? friend("Nia", ending === "mic" ? 286 : 262, step === "sing" ? undefined : "wave") : "";
    if (step === "call" || step === "ready" || step === "minute")
      return (
        fromTable +
        me(78, step === "minute" ? "bottle" : "think") +
        screen(song) +
        (step === "ready"
          ? friend(state.band ? "Omar" : "Nia", 216)
          : friend("Lena", 216) + says(step === "call" ? "You’re next!" : "Take your time.", 216, 98, 2))
      );
    if (how === "band")
      return (
        stage +
        light(240) +
        me(78, "out") +
        at(146, onWheels ? 268 : 232, tambourine, 0.6) +
        friend("Omar", 248) +
        mic(286) +
        screen(song) +
        (ending ? crowd : "")
      );
    const doing = how === "dance" && step === "middle" ? "shrug" : ending === "mic" ? "point" : undefined;
    return (
      stage +
      light(150) +
      me(150, doing) +
      (ending === "mic" || (how === "dance" && step === "middle") ? "" : mic(188, onWheels)) +
      nia +
      screen(song, how === "hey" && step === "middle" ? "hey" : undefined) +
      (step === "middle" ? note(60, 150, gold, -10) + note(300, 296, "#69cac6", 8) : "") +
      (ending === "mic"
        ? at(
            onWheels ? 236 : 246,
            onWheels ? 226 : 172,
            line("M-22 6L8 -4", ink, 13) + circle(14, -6, 14, ink) + circle(14, -6, 10, "#97c0dc")
          )
        : "") +
      (ending ? crowd : "")
    );
  }

  /** Notes that lean every way, because none of them is right. */
  const crooked = [
    [474, 96, red, -34],
    [520, 60, gold, 26],
    [678, 84, "#69cac6", 40],
    [632, 52, "#fd9bb3", -20],
    [690, 168, gold, -46],
    [452, 178, "#69cac6", 52]
  ]
    .map(([x, y, c, turn]) => note(x, y, c, turn, 1.15))
    .join("");

  /** Watching quietly skips the question about Kwame's performance. */
  function cheering({ step, how, ending }) {
    if (step === "kwame" || step === "cheer")
      return fromTable + watching() + raised(light(560) + friend("Kwame", 560, "shrug") + mic(598) + (step === "cheer" ? crooked : ""));
    if (step === "ask")
      return (
        cafe + me(130) + friend("Kwame", 290, "shrug") + friend("Nia", 470, "wave") + friend("Omar", 610) + says("So, how was I?", 290, 98)
      );
    if (step === "last")
      return (
        cafe +
        atTable(130) +
        friend("Kwame", 290, "wave") +
        sheet(
          400,
          40,
          300,
          236,
          words(550, 104, "Last song", 38) +
            words(550, 150, "Loud", 34, red) +
            note(470, 236, teal, -8, 1.3) +
            note(545, 236, gold, 8, 1.3) +
            note(620, 236, red, -4, 1.3)
        ) +
        (how === "listen" ? "" : says({ fun: "I know!", notes: "All of them?", loud: "It’s quieter in the hall." }[how], 290, 98))
      );
    if (ending === "stage")
      return (
        stage +
        light(200) +
        light(480) +
        friend("Kwame", 110, "wave") +
        friend("Omar", 330) +
        friend("Nia", 440, "wave") +
        friend("Rosa", 550) +
        friend("Walt", 650) +
        me(222) +
        mic(262, onWheels) +
        mic(482) +
        note(60, 96, gold, -10) +
        note(390, 82, "#69cac6", 8)
      );
    return (
      fromTable +
      atTable(110, "cup") +
      raised(light(470) + light(610) + friend("Omar", 440) + friend("Kwame", 545, "wave") + friend("Rosa", 660) + mic(484)) +
      note(300, 120, gold, 8) +
      note(240, 190, "#69cac6", -12)
    );
  }

  /** The table and the hall can both be reached in more than one round. */
  function scene(state) {
    const { step, ending } = state;
    if (step === "company" || step === "quiet" || ["hall", "together", "stay", "wave", "door"].includes(ending)) return inHall(state);
    if (step === "audience" || ["skip", "table", "stop"].includes(ending)) return table();
    return [picking, singing, cheering][state.round](state);
  }

  hobbyPlay.conversation({
    id: "karaoke",
    title: "Karaoke night",
    round,
    trip: karaokeTrip,
    scene,
    /** The safety note beside the scene, which changes with the round and step. */
    reminder: ({ step }) =>
      step === "cheer"
        ? "Many Deaf people clap by waving both hands in the air."
        : step === "sing"
          ? "Nobody has to know all the words."
          : "You can just watch. You can change your mind."
  });
}
