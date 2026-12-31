/** ui-fair-day.js — The fairground by day and by night: a big wheel, a carousel, a booth with cans and a quiet tent. */
/** @param {number} [round] Which situation to open with, from 0. */
function openFairDay(round) {
  "use strict";
  const { person, playerWheels } = hobbyPlay,
    { ink, paper, gold, teal, red, rect, circle, line, words, card, says } = tripArt,
    onWheels = playerWheels();
  const path = (d, fill, edge = 6) => `<path d="${d}" fill="${fill}" stroke="${ink}" stroke-width="${edge}" stroke-linejoin="round"/>`;
  const place = (x, y, s, art) => `<g transform="translate(${x} ${y}) scale(${s})">${art}</g>`;
  const colors = [red, gold, "#1d6dc2", "#69cac6", "#933773", "#f08016", teal, "#fed779"];
  /** Little flags on a string, from side to side. */
  const flags = y =>
    line(`M0 ${y}Q360 ${y + 40} 720 ${y}`, ink, 4) +
    [...Array(12)]
      .map((_, i) => {
        const x = 30 + i * 60,
          drop = y + 40 * (1 - ((x - 360) / 360) ** 2) * 0.5;
        return path(`M${x - 13} ${drop}H${x + 13}L${x} ${drop + 25}Z`, colors[i % 4], 3);
      })
      .join("");
  const day =
    rect(0, 0, 720, 300, "#8dedfe") +
    `<ellipse cx="200" cy="300" rx="380" ry="86" fill="#79c75d"/><ellipse cx="600" cy="300" rx="300" ry="64" fill="#68b554"/>` +
    rect(0, 268, 720, 168, "#e6bd62");
  const stars = [40, 130, 236, 318, 410, 520, 604, 690].map((x, i) => circle(x, 20 + ((i * 37) % 90), 3, "#fff")).join("");
  const night =
    rect(0, 0, 720, 300, "#1f2356") +
    stars +
    `<ellipse cx="200" cy="300" rx="380" ry="70" fill="#1c4c4d"/><ellipse cx="600" cy="300" rx="300" ry="54" fill="#174344"/>` +
    rect(0, 268, 720, 168, "#947954");

  /** The big wheel around 0,0, 100 wide on each side, with its legs down to 150. */
  const wheel =
    line("M0 0L-58 150M0 0L58 150", ink, 13) +
    [0, 45, 90, 135].map(a => `<path d="M-100 0H100" stroke="${ink}" stroke-width="4" transform="rotate(${a})"/>`).join("") +
    `<circle r="100" fill="none" stroke="${ink}" stroke-width="12"/><circle r="100" fill="none" stroke="${red}" stroke-width="5"/>` +
    circle(0, 0, 14, gold) +
    colors
      .map((c, i) => {
        const a = (i * Math.PI) / 4,
          x = Math.round(100 * Math.cos(a)),
          y = Math.round(100 * Math.sin(a));
        return path(`M${x - 17} ${y}H${x + 17}V${y + 12}Q${x} ${y + 30} ${x - 17} ${y + 12}Z`, c, 4);
      })
      .join("");
  /** A horse on its pole, about 150 wide, with the saddle near 0,0. The dragon is the same size and stands the same way. */
  const pole = line("M0 -150V96", ink, 12) + line("M0 -150V96", gold, 5);
  const horse =
    pole +
    path("M-62 -6Q-92 4 -88 44Q-74 40 -58 14Z", "#7b5237") +
    path("M-58 20L-66 78H-48L-34 34ZM34 32L48 78H66L56 18Z", "#f2dcb4") +
    path("M-64 4Q-64 -18 -40 -18H36L62 -70L58 -88L78 -78Q98 -66 108 -40L92 -30L76 -42L66 10Q58 40 24 40H-36Q-64 38 -64 4Z", "#fce9c6") +
    path("M36 -18L60 -72Q46 -78 34 -58Q22 -36 22 -18Z", "#7b5237") +
    circle(82, -58, 5, ink) +
    path("M-24 -20H22V4Q0 16 -24 4Z", red);
  const dragon =
    pole +
    path("M-58 10Q-100 10 -98 -34L-112 -30L-96 -58L-80 -34L-88 -34Q-86 -8 -54 -10Z", "#22b064") +
    path("M-52 24L-60 78H-38L-28 34ZM30 34L40 78H62L52 20Z", "#22b064") +
    path("M-64 6Q-64 -18 -40 -18H34L52 -72Q60 -92 84 -86L112 -66Q116 -52 104 -46L80 -46L68 8Q58 40 24 40H-36Q-64 38 -64 6Z", "#3eca79") +
    path("M58 -86L62 -106 74 -88ZM40 -62L24 -70 34 -46ZM32 -36L16 -42 26 -22Z", gold, 4) +
    path("M-20 -18Q-60 -36 -70 -84Q-32 -76 -4 -20Z", "#f08016") +
    circle(84, -68, 5, ink) +
    path("M-24 -20H22V4Q0 16 -24 4Z", "#933773");
  const animals = { horse, dragon };
  /** A striped roof, w wide, with its lower edge at y. */
  const roof = (x, y, w, h, a = red) =>
    path(`M${x} ${y}L${x + w * 0.16} ${y - h}H${x + w * 0.84}L${x + w} ${y}Z`, paper) +
    [0, 2, 4]
      .map(
        i =>
          `<path d="M${x + (w * i) / 5 + (i ? 0 : 3)} ${y}L${x + w * (0.16 + 0.136 * i)} ${y - h}h${w * 0.136}L${x + (w * (i + 1)) / 5 - (i === 4 ? 3 : 0)} ${y}Z" fill="${a}"/>`
      )
      .join("") +
    [0, 1, 2, 3, 4]
      .map(i => path(`M${x + (w * i) / 5} ${y}h${w / 5}q0 ${w / 9} ${-w / 10} ${w / 9}t${-w / 10} ${-w / 9}Z`, i % 2 ? paper : a, 4))
      .join("");
  const carousel = place(
    0,
    0,
    1,
    rect(268, 262, 196, 26, ink, 8) +
      rect(274, 267, 184, 15, gold, 5) +
      place(322, 214, 0.52, horse) +
      place(412, 214, 0.52, dragon) +
      roof(258, 132, 216, 62)
  );

  /** Round 1: two rides to pick from, or the place where people watch. */
  function rides({ step, ending, animal }) {
    if (step === "rides")
      return (
        day +
        place(124, 128, 1.02, wheel) +
        carousel +
        flags(4) +
        person("Kwame", 548, 339, 236, false, "wave") +
        person("Player", 648, 339, 236)
      );
    if (step === "watching" || ["wave", "photo"].includes(ending))
      return (
        day +
        place(500, 150, 1.28, wheel) +
        `<svg width="720" height="130" viewBox="0 0 720 130">${person("Kwame", 590, 150, 170, true, ending === "wave" ? "up" : undefined)}</svg>` +
        path("M546 92H634V122Q590 164 546 122Z", red, 5) +
        flags(2) +
        person("Player", 190, 339, 243, false, ending === "wave" ? "wave" : ending === "photo" ? "phone" : undefined)
      );
    if (step === "top" || ["look", "hold", "down"].includes(ending)) return ending === "down" ? landed : high(ending);
    const mine = animal || "horse",
      his = mine === "horse" ? "dragon" : "horse",
      inside =
        rect(0, 0, 720, 300, "#fddd93") +
        [60, 180, 300, 420, 540, 660].map(x => rect(x - 26, 40, 52, 110, "#c5f0e5", 26)).join("") +
        rect(0, 262, 720, 40, "#b07c50") +
        rect(0, 296, 720, 140, "#8a5a3c") +
        roof(-60, 34, 840, 60);
    if (step === "animals") return inside + place(196, 200, 1.05, horse) + place(424, 200, 1.05, dragon) + person("Player", 640, 339, 236);
    if (ending === "off")
      return (
        day +
        place(560, 150, 1, wheel) +
        flags(4) +
        person("Player", 220, 339, 243, false, "out") +
        person("Kwame", 350, 339, 243, false, "up")
      );
    /** Someone on the carousel. On wheels, the player sits beside the animal instead. */
    const rider = (name, x, animalKind, wheelsHere) =>
      wheelsHere
        ? place(x + 70, 210, 1, animals[animalKind]) + person(name, x - 76, 339, 236)
        : place(x, 214, 1.12, animals[animalKind]) +
          `<svg x="0" y="0" width="720" height="194" viewBox="0 0 720 194">${person(name, x - 2, 266, 240, true, name === "Kwame" ? "wave" : undefined)}</svg>`;
    return inside + rider("Kwame", 540, his) + rider("Player", 200, mine, onWheels);
  }
  /** Round 1, up high: the town below, and one car big enough for two. */
  const town = [30, 96, 150, 214, 470, 540, 600, 668]
    .map(
      (x, i) =>
        rect(x, 250 - ((i * 23) % 50), 46, 120, colors[(i + 2) % 8], 3) +
        rect(x + 10, 264 - ((i * 23) % 50), 10, 12, paper) +
        rect(x + 26, 264 - ((i * 23) % 50), 10, 12, paper)
    )
    .join("");
  /** The view from the top of the Ferris wheel: sky, town and the person's ending there. */
  const high = ending =>
    rect(0, 0, 720, 436, "#8dedfe") +
    circle(630, 64, 34, "#fff1c5") +
    `<ellipse cx="80" cy="96" rx="70" ry="18" fill="#fff"/><ellipse cx="610" cy="150" rx="80" ry="18" fill="#fff"/>` +
    rect(0, 286, 720, 150, "#79c75d") +
    `<ellipse cx="600" cy="340" rx="110" ry="20" fill="#4cbce5"/>` +
    town +
    line("M180 22Q360 -26 540 22", ink, 14) +
    line("M360 0V44M236 210V58L360 34L484 58V210", ink, 10) +
    person("Player", 306, onWheels ? 298 : 292, 246, true, ending === "look" ? "point" : undefined) +
    person("Kwame", 420, 292, 246, true, ending === "look" ? "up" : undefined) +
    path("M222 206H498V262Q498 300 460 300H260Q222 300 222 262Z", red) +
    rect(214, 196, 292, 20, ink, 10) +
    rect(220, 201, 280, 9, gold, 5) +
    (ending === "hold" ? "" : line("M196 232q-14 22 0 44M524 232q14 22 0 44", ink, 8));
  const landed =
    day +
    place(560, 150, 1, wheel) +
    flags(4) +
    person("Ines", 440, 339, 236, false, "wave") +
    person("Player", 200, 339, 243) +
    person("Kwame", 300, 339, 243) +
    says("Thanks for telling me.", 440, 104);

  /** One gold ticket at x, y, a little tilted. */
  const ticket = (x, y) =>
    `<g transform="rotate(-6 ${x + 33} ${y + 24})">${rect(x, y, 66, 46, ink, 8)}${rect(x + 5, y + 5, 56, 36, gold, 5)}${words(x + 33, y + 34, "1", 30)}</g>`;
  /** The player's tickets, one by one, so that they can be counted. */
  const tickets = n => [...Array(n)].map((_, i) => ticket(8 + i * 74, 10)).join("");
  /** A can to knock down at x, y, tilted `tilt` degrees. */
  const can = (x, y, tilt = 0) =>
    `<g transform="rotate(${tilt} ${x + 19} ${y + 24})">${rect(x, y, 38, 48, ink, 6)}${rect(x + 4, y + 4, 30, 40, "#b5d7ee", 4)}${rect(x + 4, y + 16, 30, 15, red)}</g>`;
  /** A teddy bear prize. */
  const bear = (x, y, s) =>
    place(
      x,
      y,
      s,
      circle(-24, -44, 14, "#a3704a") +
        circle(24, -44, 14, "#a3704a") +
        `<ellipse cx="0" cy="34" rx="34" ry="38" fill="#a3704a"/><ellipse cx="0" cy="38" rx="20" ry="24" fill="#d9b088"/>` +
        circle(-32, 20, 13, "#a3704a") +
        circle(32, 20, 13, "#a3704a") +
        circle(-20, 70, 14, "#8a5a3c") +
        circle(20, 70, 14, "#8a5a3c") +
        circle(0, -22, 32, "#a3704a") +
        circle(0, -12, 14, "#d9b088") +
        circle(-12, -28, 4, ink) +
        circle(12, -28, 4, ink) +
        circle(0, -16, 5, ink)
    );
  /** A kite prize. */
  const kite = (x, y, s) =>
    place(
      x,
      y,
      s,
      path("M0 -60L40 0L0 60L-40 0Z", red) +
        line("M0 -56V56M-36 0H36", paper, 5) +
        line("M0 62q-18 14 0 28t0 28", ink, 5) +
        path("M-14 84l14 8 14-8v16l-14-8-14 8Z", gold, 3)
    );
  /** A cup of lemonade. */
  const lemonade = (x, y, s) =>
    place(
      x,
      y,
      s,
      line("M10 -70L22 -20", red, 9) +
        path("M-32 -40H32L24 56H-24Z", "#fff8d0") +
        `<path d="M-27 -18H27L22 50H-22Z" fill="#ffdf6c"/>` +
        circle(-6, 4, 13, paper) +
        circle(-6, 4, 9, gold)
    );
  /** A bag of popcorn. */
  const popcorn = (x, y, s) =>
    place(
      x,
      y,
      s,
      [-24, -8, 10, 26, -16, 2, 18].map((a, i) => circle(a, -42 - (i > 3 ? 14 : 0), 14, i % 2 ? "#fff3c6" : "#ffe08b")).join("") +
        path("M-36 -38H36L26 56H-26Z", paper) +
        `<path d="M-22 -34h14l4 86h-14ZM8 -34h14l-6 86h-14Z" fill="${red}"/>`
    );
  /** The booth with its shelf. What stands on the shelf depends on the step. */
  const booth = art =>
    day +
    rect(330, 70, 370, 256, ink, 8) +
    rect(340, 78, 350, 240, "#18608c", 5) +
    art +
    rect(318, 262, 394, 80, ink, 8) +
    rect(326, 270, 378, 64, "#b07c50", 5) +
    roof(312, 64, 406, 56);
  /** Six cans in a pile. After the first ball three stand, and which ones depends on where it went. */
  function pile(cans, aim) {
    if (!cans) return can(420, 214, 82) + can(500, 214, -70) + can(560, 214, 95);
    const low = [can(454, 212), can(496, 212), can(538, 212)].join("");
    if (cans === 6) return low + can(475, 162) + can(517, 162) + can(496, 112);
    return aim === "low"
      ? can(496, 212) + can(538, 212) + can(517, 162) + can(410, 214, 76) + can(364, 216, 96)
      : low + can(604, 214, 80) + can(646, 214, 96) + can(394, 214, -76);
  }
  /** Round 2: tickets on the left, and what they buy on the right. */
  function game({ step, ending, tickets: left, cans, aim, how }) {
    const me = doing => person("Player", 250, 339, 240, false, doing);
    if (step === "snacks" || ["lemonade", "popcorn", "keep"].includes(ending))
      return (
        booth(ending === "popcorn" ? "" : lemonade(440, 190, 0.98)) +
        (ending === "lemonade" ? "" : popcorn(580, 196, 0.98)) +
        tickets(left) +
        me() +
        (ending === "popcorn" ? person("Nia", 120, 339, 236, false, "up") : "")
      );
    if (ending)
      return (
        day +
        place(600, 150, 1, wheel) +
        flags(4) +
        (ending === "bear" ? bear(430, 200, 1.35) : kite(430, 170, 1.3)) +
        tickets(left) +
        person("Player", 280, 339, 243, false, "up") +
        (how === "nia" ? person("Nia", 150, 339, 236) : "")
      );
    if (step === "prize")
      return (
        booth(bear(446, 196, 0.86) + kite(580, 180, 0.86)) +
        tickets(left) +
        me("up") +
        (how === "nia" ? person("Nia", 130, 339, 236, false, "up") : "")
      );
    return (
      booth(pile(cans, aim) + (step === "booth" ? bear(388, 200, 0.5) + kite(652, 196, 0.5) : "")) +
      tickets(left) +
      me(step === "throw" ? "out" : undefined) +
      (step === "throw" ? circle(322, 190, 15, ink) + circle(322, 190, 11, paper) : "") +
      (step === "booth" ? person("Nia", 130, 339, 236) : "")
    );
  }
  /** One firework: rays and dots around x, y. */
  const burst = (x, y, r, c) =>
    [...Array(12)]
      .map((_, i) => {
        const a = (i * Math.PI) / 6,
          at = d => `${Math.round(x + d * Math.cos(a))} ${Math.round(y + d * Math.sin(a))}`;
        return (
          line(`M${at(r * 0.35)}L${at(r * 0.8)}`, c, 6) +
          `<circle cx="${at(r).split(" ")[0]}" cy="${at(r).split(" ")[1]}" r="5" fill="${c}"/>`
        );
      })
      .join("");
  /** Three fireworks over the fair, size s, moved down by y. */
  const sky = (s = 1, y = 0) =>
    burst(150, 96 + y, 78 * s, "#fe8f7b") + burst(600, 92 + y, 82 * s, "#5aeaa0") + burst(380, 74 + y, 66 * s, gold);
  /** Round 3: the same place after dark. Whoever goes home leaves a friend who is having a good time. */
  function evening({ step, ending }) {
    const lit = place(580, 150, 1, wheel);
    if (step === "tent" || ending === "quiet")
      return (
        rect(0, 0, 720, 300, "#eedbb2") +
        [0, 160, 320, 480, 640].map(x => path(`M${x} 0H${x + 80}L${x + 60} 300H${x + 20}Z`, "#c2e4d5", 0)).join("") +
        rect(0, 290, 720, 146, "#b68b4e") +
        rect(470, 170, 14, 140, ink) +
        path("M440 172L456 116H498L514 172Z", gold) +
        `<ellipse cx="300" cy="318" rx="130" ry="26" fill="#69cac6"/>` +
        (onWheels ? "" : rect(236, 210, 128, 88, "#059590", 26) + rect(224, 262, 152, 50, "#016a69", 20)) +
        person("Player", 300, onWheels ? 339 : 322, 246, true)
      );
    if (step === "boom" || ending === "ears")
      return (
        night +
        sky() +
        person("Player", 300, 339, 243, false, ending ? "ears" : undefined) +
        person("Kwame", 420, 339, 243, false, "up") +
        (ending ? "" : card(10, 250, 146, "BOOM!"))
      );
    if (ending === "back")
      return (
        night +
        sky(0.45, 70) +
        rect(420, 150, 18, 196, ink) +
        rect(640, 150, 18, 196, ink) +
        rect(404, 128, 270, 50, ink, 8) +
        rect(411, 135, 256, 36, gold, 5) +
        words(539, 164, "THE FAIR", 32) +
        person("Player", 200, 339, 243) +
        person("Kwame", 310, 339, 243)
      );
    if (ending === "bus")
      return (
        night +
        burst(110, 90, 50, gold) +
        path("M330 110H690Q704 110 704 126V300H316V126Q316 110 330 110Z", gold) +
        [336, 426, 516].map(x => rect(x, 134, 78, 66, ink, 8) + rect(x + 6, 140, 66, 54, "#d2f5ff", 5)).join("") +
        rect(612, 132, 72, 162, ink, 6) +
        rect(620, 140, 56, 146, "#d2f5ff", 4) +
        circle(390, 304, 28, ink) +
        circle(390, 304, 12, "#b5d7ee") +
        circle(572, 304, 28, ink) +
        circle(572, 304, 12, "#b5d7ee") +
        person("Player", 210, 339, 243, false, "phone")
      );
    if (ending === "nia") return night + sky(0.4, 40) + person("Player", 300, 339, 243) + person("Nia", 420, 339, 236);
    if (ending === "wait") return night + lit + person("Player", 260, 339, 243) + person("Kwame", 380, 339, 243, false, "out");
    return (
      night +
      lit +
      person("Player", 220, 339, 243, false, step === "evening" ? "think" : undefined) +
      person("Kwame", 380, 339, 243, false, step === "evening" ? "up" : undefined) +
      says(step === "leaving" ? "Is that OK?" : "Let’s stay!", 380, 98)
    );
  }

  hobbyPlay.conversation({
    id: "fair-day",
    title: "A day at the fair",
    round,
    trip: { ...fairDayTrip, view: state => fairDayTrip.view(state, onWheels) },
    scene: state => [rides, game, evening][state.round](state),
    /** The rides and the animals are the choice, so their names stand under them. */
    inScene: ({ step }, v) => {
      const at = {
        rides: [
          [8, 232],
          [248, 232],
          [488, 224]
        ],
        animals: [
          [70, 238],
          [312, 238]
        ]
      }[step];
      return at && v.choices.map(([id, tag, name], i) => ({ id, tag, name, x: at[i][0], y: 40, w: at[i][1], h: 388, ty: 388 }));
    },
    /** The safety note beside the scene, which changes with the round. */
    reminder: ({ round }) =>
      ["You can get off, or only watch.", "No real money. The tickets are pretend.", "You can leave when you want. Your friend can stay."][
        round
      ]
  });
}
