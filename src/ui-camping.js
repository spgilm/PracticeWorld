/** ui-camping.js — A bag to pack at home, and a campsite at night with a tent, a fire and a raccoon. */
/** @param {number} [round] Which situation to open with, from 0. */
function openCamping(round) {
  "use strict";
  const { person, playerWheels } = hobbyPlay,
    { ink, paper, gold, teal, red, rect, circle, line, words, room, chair, says } = tripArt,
    onWheels = playerWheels();
  const shape = (d, fill, edge = 5) => `<path d="${d}" fill="${fill}" stroke="${ink}" stroke-width="${edge}" stroke-linejoin="round"/>`;
  const place = (x, y, s, art) => `<g transform="translate(${x} ${y}) scale(${s})">${art}</g>`;
  /** The nine things, each about 100 wide around 0,0. */
  const items = {
    light:
      shape("M-52 -16H14L34 -30H50V30H34L14 16H-52Z", "#3f6fa8") +
      shape("M50 -26L92 -44V44L50 26Z", "#ffe9a8", 0) +
      circle(-14, -4, 7, red),
    pillow:
      shape("M-54 -26Q0 -40 54 -26Q64 0 54 28Q0 40 -54 28Q-64 0 -54 -26Z", "#dfe8f5") +
      line("M-34 -8Q0 -16 34 -8M-34 10Q0 18 34 10", "#9fb2d0", 5),
    cards:
      `<g transform="rotate(-14)">${rect(-44, -44, 56, 80, ink, 9)}${rect(-39, -39, 46, 70, paper, 6)}${circle(-16, -4, 13, red)}</g>` +
      `<g transform="rotate(12)">${rect(-8, -42, 56, 80, ink, 9)}${rect(-3, -37, 46, 70, paper, 6)}${words(20, 12, "A", 40, teal)}</g>`,
    jacket:
      shape("M-28 -46L-58 -28L-64 30H-44L-34 -4ZM28 -46L58 -28L64 30H44L34 -4Z", "#b5632f") +
      shape("M-30 -46H30L38 48H-38Z", "#d07f45") +
      line("M0 -44V46", ink, 5) +
      shape("M-24 -48Q0 -30 24 -48L16 -60H-16Z", "#f4ead8"),
    plugs: [-24, 24]
      .map(x => shape(`M${x - 14} 26V-4Q${x - 14} -34 ${x} -34T${x + 14} -4V26Z`, "#e8843c") + rect(x - 18, 22, 36, 12, ink, 5))
      .join(""),
    book:
      shape("M-46 -44H34Q46 -44 46 -32V44H-34Q-46 44 -46 32Z", teal) + line("M-30 -44V42", ink, 5) + line("M-8 -20h34M-8 -2h24", gold, 6),
    snack:
      shape("M-38 -48H38L32 50H-32Z", red) + line("M-38 -36H38", ink, 5) + circle(0, 6, 21, gold) + line("M-9 2h1M8 -2h1M0 14h1", ink, 7),
    bear:
      circle(-24, -36, 13, "#a3704a") +
      circle(24, -36, 13, "#a3704a") +
      `<ellipse cx="0" cy="30" rx="30" ry="26" fill="#a3704a"/>` +
      circle(-30, 20, 12, "#a3704a") +
      circle(30, 20, 12, "#a3704a") +
      circle(0, -14, 31, "#a3704a") +
      circle(0, -5, 13, "#d9b088") +
      circle(-12, -20, 4, ink) +
      circle(12, -20, 4, ink) +
      circle(0, -9, 5, ink) +
      rect(-3, 22, 24, 20, "#d9b088", 4),
    radio:
      line("M26 -34L44 -62", ink, 6) +
      rect(-54, -36, 108, 76, ink, 12) +
      rect(-47, -29, 94, 62, "#8ec3c0", 8) +
      circle(-20, 2, 21, ink) +
      circle(-20, 2, 13, "#dfe8ec") +
      rect(10, -14, 28, 13, paper, 3) +
      circle(24, 16, 7, gold)
  };
  const columns = [220, 420, 621];
  /** Round 1, at home: three things to choose from, and what is in the bag already. */
  function packing({ bag }) {
    const things = campingTrip.things[bag.length];
    return (
      room("home", "#baa692") +
      rect(124, 150, 588, 178, paper, 18) +
      person("Player", 62, 339, 236, false, "think") +
      things.map(([id], i) => place(columns[i], 240, 0.98, items[id])).join("") +
      shape("M402 30Q402 6 434 6T466 30", "none", 10) +
      rect(290, 26, 288, 106, ink, 24) +
      rect(298, 34, 272, 90, "#5f7f4f", 18) +
      [0, 1, 2]
        .map(i =>
          bag[i]
            ? place(346 + i * 88, 80, 0.56, items[bag[i]])
            : `<circle cx="${346 + i * 88}" cy="80" r="27" fill="none" stroke="#dfe8d0" stroke-width="5" stroke-dasharray="9 9"/>`
        )
        .join("")
    );
  }

  /** n stars across the sky, as high as `tall`. */
  const stars = (n, tall) =>
    [...Array(n)].map((_, i) => circle((i * 197 + 41) % 716, 12 + ((i * 83) % tall), i % 4 ? 2.5 : 4, "#fff")).join("");
  /** A pine tree. */
  const pine = (x, y, s) =>
    place(
      x,
      y,
      s,
      rect(-9, 0, 18, 44, "#3b2a20") +
        [0, -46, -88]
          .map(
            (d, i) =>
              `<path d="M${-62 + i * 12} ${d + 6}L0 ${d - 72}L${62 - i * 12} ${d + 6}Z" fill="${["#1f4038", "#24493f", "#2a5448"][i]}"/>`
          )
          .join("")
    );
  const woods =
    rect(0, 0, 720, 300, "#17233f") +
    stars(34, 150) +
    circle(640, 54, 30, "#fff1c4") +
    circle(628, 46, 28, "#17233f") +
    [40, 130, 236, 330, 440, 548, 668].map((x, i) => pine(x, 232 + (i % 3) * 8, 0.92 + (i % 2) * 0.22)).join("") +
    rect(0, 262, 720, 174, "#4c5a3f") +
    `<ellipse cx="360" cy="352" rx="320" ry="62" fill="#5d6b4a"/>`;
  /** A tent. */
  const tent = (x, y, s = 1) =>
    place(
      x,
      y,
      s,
      shape("M-120 90L0 -84L120 90Z", "#d9773a", 7) +
        shape("M-34 90L0 -84L34 90Z", "#2a2f3d", 5) +
        shape("M0 -84L-34 90H-62Z", "#e89a5e", 4) +
        line("M-120 90l-26 12M120 90l26 12", ink, 6)
    );
  /** `hot` is 2 for flames, 1 for red coals, and 0 when it's out. */
  const fire = (x, y, hot, steam) =>
    (hot === 2 ? `<circle cx="${x}" cy="${y - 20}" r="94" fill="#ffb84d" opacity=".18"/>` : "") +
    line(`M${x - 42} ${y + 12}L${x + 36} ${y - 8}M${x + 42} ${y + 12}L${x - 36} ${y - 8}`, "#3b2a20", 17) +
    (hot === 2
      ? shape(
          `M${x} ${y - 92}Q${x + 44} ${y - 44} ${x + 32} ${y - 8}Q${x} ${y + 14} ${x - 32} ${y - 8}Q${x - 42} ${y - 40} ${x - 14} ${y - 58}Q${x - 10} ${y - 70} ${x} ${y - 92}Z`,
          "#f0803c"
        ) +
        `<path d="M${x} ${y - 52}Q${x + 22} ${y - 24} ${x + 13} ${y - 4}Q${x} ${y + 4} ${x - 13} ${y - 4}Q${x - 20} ${y - 24} ${x} ${y - 52}Z" fill="${gold}"/>`
      : "") +
    (hot === 1 ? [-24, -6, 12, 28].map((d, i) => circle(x + d, y - 6 - (i % 2) * 7, 10, i % 2 ? "#ff8a4d" : "#e2492f")).join("") : "") +
    (steam ? [-26, 0, 26].map(d => line(`M${x + d} ${y - 28}q-14 -16 0 -32t0 -32`, "#e6edf0", 8)).join("") : "") +
    [-58, -34, -8, 18, 44, 62]
      .map(
        (d, i) =>
          `<ellipse cx="${x + d}" cy="${y + 20 - (i === 0 || i === 5 ? 8 : 0)}" rx="16" ry="11" fill="#8d979c" stroke="${ink}" stroke-width="4"/>`
      )
      .join("");
  /** Someone sitting by the fire. On wheels, the player needs no camp chair. */
  const seat = (name, x, doing) =>
    (name === "Player" && onWheels ? "" : chair(x)) + person(name, x, name === "Player" && onWheels ? 339 : 322, 236, true, doing);
  /** A purple blanket at x, with a gold stripe. */
  const blanket = x =>
    shape(`M${x - 44} 262Q${x} 246 ${x + 44} 262L${x + 50} 312Q${x} 326 ${x - 50} 312Z`, "#85476d", 4) +
    line(`M${x - 40} 280Q${x} 268 ${x + 40} 280`, gold, 5);

  /** The first camping round: packing the bag at home, then the campsite with what was packed. */
  function first({ step, bag, ending }) {
    if (step === "pack") return packing({ bag });
    const has = id => bag.includes(id);
    if (ending === "path")
      return (
        woods +
        `<path d="M150 436Q300 330 560 300L590 312Q400 350 330 436Z" fill="#b9a98a"/>` +
        rect(560, 176, 124, 134, ink, 6) +
        rect(567, 183, 110, 120, "#a3704a", 4) +
        shape("M546 180L622 128L698 180Z", "#5f3d28") +
        rect(604, 226, 40, 77, "#e9ddc8", 3) +
        circle(622, 166, 10, gold) +
        `<path d="M${onWheels ? "296 286" : "300 250"}L520 226V322Z" fill="#ffe9a8" opacity=".55"/>` +
        person("Player", 260, 339, 236, false, has("light") ? undefined : "point") +
        (has("light") ? place(302, onWheels ? 286 : 250, 0.36, items.light) : person("Nia", 150, 339, 230))
      );
    if (ending === "tent") {
      const extra = has("pillow") ? "pillow" : has("bear") ? "bear" : "";
      return (
        rect(0, 0, 720, 436, "#b9602d") +
        [0, 144, 288, 432, 576].map(x => `<path d="M${x} 0H${x + 72}L${x + 40} 300H${x + 20}Z" fill="#cf7038"/>`).join("") +
        rect(0, 288, 720, 148, "#4f6a78") +
        circle(600, 66, 24, "#ffe9a8") +
        line("M600 0V42", ink, 5) +
        person("Player", 250, onWheels ? 339 : 326, 246, true) +
        (onWheels ? "" : shape("M176 276Q250 254 324 276L336 334H164Z", "#3f6fa8")) +
        (extra ? place(410, 270, 1.05, items[extra]) : place(410, 282, 0.95, items.jacket)) +
        (has("plugs") ? place(540, 280, 0.8, items.plugs) : has("book") ? place(540, 280, 0.9, items.book) : says("Zzz…", 600, 214, 120))
      );
    }
    const shown = ending === "sit" ? ["cards", "snack", "radio"].find(has) : "";
    return (
      woods +
      tent(590, 214, 0.98) +
      seat("Player", 130) +
      (has("jacket") ? "" : blanket(130)) +
      fire(290, 318, 2) +
      seat("Nia", 432, ending ? "up" : undefined) +
      person("Omar", 540, 339, 236, false, ending && !shown ? "out" : undefined) +
      (shown ? place(212, 226, 0.62, items[shown]) : "")
    );
  }
  /** The raccoon, sitting, about 110 wide. */
  const raccoon = (x, y, s = 1, flip = 1) =>
    `<g transform="translate(${x} ${y}) scale(${s * flip} ${s})">` +
    shape("M-34 30Q-84 34 -86 -4Q-84 -26 -64 -20Q-58 6 -30 8Z", "#8d979c") +
    line("M-80 -10l18 -4M-74 14l14 -12", ink, 9) +
    shape("M-38 42Q-44 -16 0 -18T38 42Z", "#8d979c") +
    `<ellipse cx="4" cy="22" rx="18" ry="19" fill="#cfd6da"/>` +
    shape("M-32 -62L-28 -88L-8 -72ZM32 -62L28 -88L8 -72Z", "#6d7880") +
    shape("M-38 -42Q-34 -76 0 -76T38 -42Q26 -14 0 -12T-38 -42Z", "#a9b3b8") +
    `<path d="M-36 -46Q-18 -60 -4 -44Q-12 -26 -30 -30ZM36 -46Q18 -60 4 -44Q12 -26 30 -30Z" fill="#2a2f3d"/>` +
    circle(-17, -42, 6, "#fff") +
    circle(17, -42, 6, "#fff") +
    circle(-16, -42, 3, ink) +
    circle(18, -42, 3, ink) +
    circle(0, -24, 7, ink) +
    "</g>";
  /** A loaf of bread at x, y. */
  const bread = (x, y) =>
    shape(`M${x - 34} ${y}Q${x - 40} ${y - 32} ${x} ${y - 34}T${x + 34} ${y}Z`, "#d9a15c") +
    line(`M${x - 14} ${y - 24}l6 14M${x + 8} ${y - 26}l6 14`, "#a8703a", 5);
  const table = line("M452 262L432 334M654 262L674 334", "#5f3d28", 15) + rect(420, 246, 268, 20, "#7b5237", 6);
  /** Someone who looks out of the tent: the open door in front, and the night outside. */
  const peeking = (doing, who) =>
    woods +
    shape("M-30 380L150 -20L330 380Z", "#d9773a", 8) +
    shape("M58 380L150 20L242 380Z", "#2a2f3d", 6) +
    (who ? person("Omar", 116, 366, 222, true) : "") +
    person("Player", who ? 186 : 150, onWheels ? 372 : 366, 236, true, doing);
  /** Round 2: first a sound, then two bright eyes, then an empty spot on the table. */
  function noise({ step, how, ending }) {
    if (step === "noise" || step === "listen")
      return (
        peeking(step === "listen" ? "think" : undefined) +
        table +
        circle(540, 208, 9, "#fff6c8") +
        circle(572, 208, 9, "#fff6c8") +
        says(step === "listen" ? "Crunch…" : "Crunch, crunch!", 556, 190, 104)
      );
    if (step === "raccoon") return peeking(undefined, how === "wake") + table + bread(478, 246) + raccoon(588, 204);
    if (step === "gone")
      return peeking("point", false) + table + bread(478, 246) + rect(540, 210, 58, 38, ink, 6) + rect(546, 216, 46, 26, red, 3);
    const car =
      shape("M330 250Q334 226 362 222L402 170Q412 158 430 158H566Q584 158 594 172L626 222Q672 226 678 256V300H330Z", "#3f6fa8", 7) +
      shape("M420 218L444 178H496V218ZM510 178H562L590 218H510Z", ending === "car" ? "#e6edf0" : "#d2f5ff") +
      circle(410, 302, 30, ink) +
      circle(410, 302, 12, "#c9d3da") +
      circle(596, 302, 30, ink) +
      circle(596, 302, 12, "#c9d3da");
    if (ending === "car")
      return woods + car + person("Player", 200, 339, 243) + says("Good night!", 200, onWheels ? 160 : 98, onWheels ? 56 : 6);
    const locker =
      rect(355, 137, 318, 193, ink, 12) +
      rect(364, 146, 300, 174, "#80b1a3", 8) +
      rect(380, 166, 268, 70, paper, 6) +
      words(514, 212, "Food locker", 37) +
      rect(473, 249, 82, 44, ink, 6) +
      rect(503, 243, 22, 54, gold, 4);
    return (
      woods +
      locker +
      person("Player", 140, 339, 243) +
      (ending === "omar" ? person("Omar", 262, 339, 236) + place(294, 239, 0.54, items.light) : "")
    );
  }
  /** A bucket of water, tipped when pouring. */
  const bucket = (x, y, pour) =>
    `<g transform="translate(${x} ${y}) rotate(${pour ? 58 : 0})">${shape("M-26 -24H26L18 28H-18Z", "#8ec3c0")}${line("M-26 -24Q0 -56 26 -24", ink, 5)}</g>` +
    (pour
      ? shape(
          `M${x + 26} ${y + 4}Q${x + 62} ${y + 14} ${x + 66} ${y + 74}L${x + 46} ${y + 76}Q${x + 44} ${y + 34} ${x + 14} ${y + 24}Z`,
          "#8fd0ee",
          0
        )
      : "");
  /** Round 3: red, then steam, then nothing but stars. */
  function goodNight({ step, how, ending, warm }) {
    if (ending === "stars")
      return (
        rect(0, 0, 720, 436, "#0f1931") +
        stars(90, 280) +
        line("M84 60L230 128", "#fff", 4) +
        circle(230, 128, 6, "#fff") +
        [60, 660].map(x => pine(x, 320, 1.5)).join("") +
        rect(0, 356, 720, 80, "#2d3a2c") +
        person("Player", 280, 368, 226, false, "point") +
        person("Nia", 390, 368, 226)
      );
    if (ending === "sleep")
      return (
        woods +
        tent(400, 226, 1.12) +
        fire(170, 330, 0) +
        person("Player", 582, 339, 236) +
        says("Good night!", 582, onWheels ? 164 : 100, onWheels ? 60 : 8)
      );
    if (ending === "home")
      return (
        woods +
        tent(600, 214, 0.9) +
        person("Nia", 330, 339, 236, false, "wave") +
        person("Player", 210, 339, 243) +
        says("Let’s go!", 330, 100)
      );
    const cold = step === "out";
    return (
      woods +
      tent(608, 214, 0.9) +
      fire(330, 318, step === "fire" ? 1 : 0, step === "hiss" && !warm) +
      (step === "still" ? line("M310 268q-10 -12 0 -24M350 268q-10 -12 0 -24", "#ff8a4d", 7) : "") +
      person("Player", 180, 339, 243, false, step === "still" ? "out" : cold ? "up" : undefined) +
      person("Omar", 470, 339, 236, false, how === "ask" ? "point" : undefined) +
      (step === "hiss" ? bucket(260, 216, true) : step === "fire" ? bucket(96, 310) : "")
    );
  }

  hobbyPlay.conversation({
    id: "camping",
    title: "A night of camping",
    round,
    trip: campingTrip,
    scene: state => [first, noise, goodNight][state.round](state),
    /** The things themselves are the choice, so their names stand under them. */
    inScene: ({ step }, v) =>
      step === "pack" &&
      v.choices.map(([id, tag, name], i) => ({ id, tag, name, x: [130, 312, 528][i], y: 146, w: [180, 214, 186][i], h: 282, ty: 388 })),
    source: ["How to put out a campfire, from Smokey Bear", "https://smokeybear.com/campfire-safety"],
    /** The safety note beside the scene, which changes with the round. */
    reminder: ({ round }) =>
      [
        "There’s no bad choice. Friends can share.",
        "Follow the camp’s food rules. Put food away before bed.",
        "If it’s too hot to touch, it’s too hot to leave."
      ][round]
  });
}
