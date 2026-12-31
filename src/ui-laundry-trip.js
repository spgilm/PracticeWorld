/** ui-laundry-trip.js — Match the washer, clothes, soap, card and counter to touch and switch choices. The player's clothes are striped everywhere they go. */
function openLaundryTrip() {
  "use strict";
  const L = laundryTrip,
    { stage, side, keys, tell } = hobbyPlay.open("At the laundromat", "laundry-trip");
  const draw = hobbyPlay.travelPicture(stage, keys, act),
    title = el("h3"),
    card = el("p");
  side.append(title, card);
  let firstRound = 0;
  let state = L.start();
  const tap = (id, name, tag, x, w, y = 116, ty = 386) => ({ id, name, tag, x, w, y, h: 426 - y, ty });
  /** Each selectable machine includes its door. Its number is repeated below it. */
  function targets() {
    const washer = (id, n, description) => tap(id, "Washer " + n + ", " + description, String(n), 63 + (n - 1) * 116 - 57, 114, 116, 299);
    switch (state.step) {
      case "choose":
        return [washer("running", 3, "running"), washer("full", 4, "someone’s clothes"), washer("empty", 5, "empty")];
      case "soap":
        return [tap("cap", "One cap", "1 cap", 217, 215), tap("bottle", "The whole bottle", "Bottle", 443, 234)];
      case "card":
        return [tap("pay", "Pay with my card", "Pay", 335, 316)];
      case "wait":
        return [tap("read", "Read", "Read", 191, 225), tap("music", "Listen to music", "Music", 461, 241)];
      case "passing":
        return [tap("check", "Check the washer", "Check", 414, 218)];
      case "washed":
        return [tap("dryer", "Put my clothes in the dryer", "Dryer", 448, 193, 9)];
      case "dry":
        return [tap("fold", "Fold them", "Fold", 9, 227, 204), tap("home", "Take them home as they are", "Home", 457, 255, 196)];
      case "busy":
        return [
          tap("ask", "Ask at the counter or show a card", "Ask Ray", 8, 226, 52),
          tap("take", "Take their clothes out", "Take out", 290, 227)
        ];
      case "free":
        return [tap("use", "Use washer 4", "Use 4", 301, 221)];
      case "stuck":
        return [tap("tell", "Tell Ray or show a card", "Tell Ray", 8, 242, 52), tap("pay", "Pay again", "Pay again", 405, 253)];
      case "switch":
        return [tap("use", "Use washer 3", "Use 3", 187, 220)];
      case "charge":
        return [
          tap("move", "Move my payment to washer 3", "Move it", 252, 220),
          tap("refund", "Ask for my money back", "Refund", 486, 226)
        ];
      case "sort":
        return [
          tap("towels", "Wash the towels today", "Towels", 300, 205, 150),
          tap("shirts", "Wash the shirts today", "Shirts", 510, 202, 150)
        ];
      case "scarf":
        return [
          tap("ray", "Give the scarf to Ray", "Ray", 8, 226, 52),
          tap("found", "Put it in the lost and found box", "Lost box", 240, 230, 150),
          tap("basket", "Put it in my basket", "Basket", 476, 236, 150)
        ];
      case "washing":
        return [tap("back", "Go back to the washers", "Go back", 380, 220)];
      case "token":
        return [washer("3", 3, "running"), washer("4", 4, "running"), washer("5", 5, "running, with token 5")];
      case "dryers":
        return [tap("wait", "Wait for a dryer", "Wait", 252, 220), tap("home", "Take them home to dry", "Home", 486, 226)];
      case "done":
        return [tap("next", L.view(state).last ? "Try again" : "Next round", L.view(state).last ? "Again" : "Next", 238, 234, 219)];
    }
  }
  const person = hobbyPlay.person,
    ink = "#1b2150",
    gold = "#ffcf58",
    white = "#fffdf5";
  const rect = (x, y, w, h, c, r = 6) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
  const disk = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
  /** Bold centered words at x, y, white unless a color is given. */
  const text = (x, y, t, s = 32, c = white) =>
    `<text x="${x}" y="${y}" font-size="${s}" font-weight="700" fill="${c}" text-anchor="middle">${t}</text>`;
  const at = (x, y, art, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${art}</g>`;
  const room =
    sceneWithPeople("laundromat", "laundry-room", [], { phase: "day", season: "none" }).innerHTML + rect(0, 358, 720, 78, "#ede0c8", 0);
  const clothes =
    '<path d="M-30 8Q-29 -20 -13 -9Q0 -37 16 -9Q34 -7 28 12Q3 27 -30 8" fill="#ef5326"/><path d="M-29 7Q-14 -8 5 1Q15 -9 29 7Q26 29 0 30Q-22 28 -29 7" fill="#fec452"/>';
  /** The player's own clothes: blue with white stripes, so they can be told apart by shape too, even in gray. */
  const mine =
    '<g data-keep="mine"><!--prop:mine-->' +
    '<path d="M-30 8Q-29 -20 -13 -9Q0 -37 16 -9Q34 -7 28 12Q3 27 -30 8" fill="#05709a"/><path d="M-29 7Q-14 -8 5 1Q15 -9 29 7Q26 29 0 30Q-22 28 -29 7" fill="#1592c1"/>' +
    '<path d="M-24 10l14 -14M-10 18l18 -18M6 22l16 -16M-14 -4l10 -10" stroke="white" stroke-width="4" stroke-linecap="round"/></g>';
  const spin =
    '<path d="M-25 4Q-8 -11 9 2Q20 8 27 1Q23 29 0 28Q-21 28 -25 4" fill="#05bbde"/><path d="M-21 6A21 21 0 1 1 16 13L6 12M16 13L18 2" stroke="white" fill="none" stroke-width="5" stroke-linecap="round"/>';
  /** Shapes, motion marks and numbers work even when someone cannot tell the colors apart. */
  function machine(status, n, active) {
    const filled = ["full", "mine", "washed"].includes(status),
      stopped = status === "stuck",
      yours = status === "mine" || status === "washed";
    const inside = stopped
      ? text(0, 16, "!", 49)
      : status === "running"
        ? spin
        : filled
          ? yours
            ? mine
            : clothes
          : '<path d="M-18 -5A19 19 0 0 1 5 -19" stroke="white" stroke-width="6" fill="none" stroke-linecap="round"/>';
    return at(
      63 + 116 * (n - 1),
      178,
      rect(-53, -58, 106, 109, ink, 11) +
        rect(-48, -53, 96, 99, active ? gold : "#c3e8fe", 8) +
        disk(0, 6, 36, ink) +
        disk(0, 6, 30, stopped ? "#ba022a" : status === "empty" ? "#90e0ef" : "#434c83") +
        at(0, 6, inside) +
        text(0, -31, String(n), 25, ink)
    );
  }
  const bottle =
    rect(-26, -62, 52, 41, "#353d71") +
    rect(-47, -38, 94, 116, "#047078", 18) +
    rect(-36, -12, 72, 65, white, 12) +
    '<path fill="#077dd1" d="M0 -4Q-40 46 0 45Q40 46 0 -4"/>';
  const cap =
    rect(-45, -26, 90, 64, ink, 12) + rect(-39, -21, 78, 53, "#1cb4b1") + rect(-40, -20, 80, 12, "#dff3ff") + rect(-24, 5, 48, 7, white);
  const book =
    '<path fill="#fff7de" stroke="#394177" stroke-width="7" d="M0 -36Q-34 -61 -80 -45V41Q-32 26 0 51Q35 26 80 41V-45Q35 -61 0 -36V51"/>' +
    [-66, 18].map(x => [-22, -1, 20].map(y => rect(x, y, 46, 5, "#187b92")).join("")).join("");
  const phones =
    '<path d="M-56 11V-6A56 56 0 0 1 56 -6V11" fill="none" stroke="#292f63" stroke-width="17"/>' +
    [-76, 39].map(x => rect(x, -6, 37, 70, ink, 15) + rect(x + 7, 0, 23, 57, gold, 9)).join("");
  const bankCard =
    rect(0, 0, 152, 91, ink, 10) + rect(7, 7, 138, 77, "#048781") + rect(7, 21, 138, 16, ink, 0) + rect(21, 51, 32, 19, gold);
  /** The player's clothes folded: the same blue and stripes as in the basket and the washer. */
  const folded =
    '<g data-keep="mine"><!--prop:mine-->' +
    [0, 1, 2]
      .map(
        i =>
          rect(-68, -25 + i * 21, 136, 23, ["#05709a", "#1592c1", "#05709a"][i], 8) +
          [-48, -24, 0, 24, 48]
            .map(x => `<path d="M${x - 6} ${-6 + i * 21}l12 -14" stroke="white" stroke-width="3.5" stroke-linecap="round"/>`)
            .join("")
      )
      .join("") +
    "</g>";
  /** A basket on the floor holds folded clothes or a loose load: the player's, or someone else's that Ray moved. */
  function basket(isFolded, yours = true) {
    return at(
      642,
      286,
      '<path d="M-62 -6L-53 45Q-51 53 -37 53H37Q51 53 53 45L62 -6Z" fill="#fabb5b" stroke="#5a402a" stroke-width="5"/>' +
        at(0, -32, isFolded ? folded : yours ? mine : clothes, isFolded ? 0.82 : 1.8) +
        rect(-68, -12, 136, 17, "#704633") +
        [-40, -20, 0, 20, 40].map(x => rect(x - 5, 13, 10, 26, "#99734b")).join("")
    );
  }
  const ray =
    '<svg width="720" height="262" overflow="hidden" viewBox="0 0 720 262">' +
    person("Ray", 117, 382, 262) +
    "</svg>" +
    rect(19, 262, 207, 82, "#936246") +
    rect(10, 258, 224, 14, "#623d2b") +
    text(119, 309, "Ray", 32);
  /** A picture label on a basket: a towel or a shirt, with its word, so the loads can be told apart without reading (555). */
  const sign = kind =>
    rect(-62, -98, 124, 58, white, 8) +
    (kind === "towels"
      ? rect(-52, -90, 30, 42, "#e64476", 4) + rect(-52, -76, 30, 6, white, 0)
      : '<path d="M-54 -86l11 -6h11q3 7 9 0h11l11 6-7 10h-6v24h-28v-24h-6Z" fill="#02934d"/>') +
    text(16, -60, kind === "towels" ? "Towels" : "Shirts", 22, ink);
  /** A basket with its label. The load that waits keeps its label and stays unwashed. */
  const labeled = (x, kind, full = true) =>
    at(
      x,
      286,
      '<path d="M-62 -6L-53 45Q-51 53 -37 53H37Q51 53 53 45L62 -6Z" fill="#fabb5b" stroke="#5a402a" stroke-width="5"/>' +
        (full ? at(0, -32, kind === "towels" ? clothes : mine, 1.6) : "") +
        rect(-68, -12, 136, 17, "#704633") +
        sign(kind)
    );
  /** Someone's scarf, left in washer 5 (554). */
  const scarf = '<path d="M-30 -6Q0 -24 30 -6L26 6Q0 -10 -26 6Z" fill="#cd2b69"/><path d="M14 2L22 26L30 24L24 0" fill="#cd2b69"/>';
  const lostBox = rect(344, 236, 188, 104, "#855525", 10) + rect(352, 244, 172, 44, white, 6) + text(438, 274, "Lost &amp; found", 21, ink);
  /** The numbered token the player keeps (551). */
  const token =
    rect(10, 8, 196, 64, ink, 10) +
    rect(15, 13, 186, 54, white, 6) +
    disk(52, 40, 20, gold) +
    text(52, 49, "5", 26, ink) +
    text(130, 50, "Token", 28, ink);
  /** Two dryers, both busy (552). */
  const dryers = [430, 576]
    .map(x => rect(x, 9, 120, 106, ink, 14) + disk(x + 60, 62, 40, "#434c83") + at(x + 60, 62, spin) + text(x + 60, 30, "Busy", 18, white))
    .join("");
  /** Round 4: two loads, a scarf, the token, and the dryers. */
  function twoLoads(art) {
    const { step, load, ending } = state,
      other = load === "towels" ? "shirts" : "towels";
    if (step === "sort") return art + labeled(468, "towels") + labeled(634, "shirts");
    if (step === "scarf") return art + at(527, 184, scarf) + lostBox + labeled(634, load);
    if (step === "washing") return art + at(297, 285, book) + token;
    if (step === "token") return art + token;
    if (step === "dryers") return art + dryers + labeled(634, load);
    // The load done today goes in a bag or stays in the dryer. The other basket is still full and labeled.
    return (
      art +
      (ending === "home" ? at(468, 300, rect(-44, -40, 88, 92, "#2282ad", 14) + at(0, 6, load === "towels" ? clothes : mine, 1.2)) : "") +
      labeled(634, other)
    );
  }
  /** Leave the three central drums clear while choosing. Bring the relevant item forward after each action. */
  function scene(v) {
    const { round, step, activity } = state,
      withRay = round > 0;
    const active =
      {
        choose: [3, 4, 5],
        soap: [5],
        card: [5],
        wait: [5],
        passing: [5],
        washed: [5],
        busy: [4],
        free: [4],
        stuck: [5],
        charge: [5],
        switch: [3],
        scarf: [5],
        token: [3, 4, 5]
      }[step] || [];
    const x = withRay ? (step === "switch" || (round === 2 && step === "done") ? 626 : 265) : ["dry", "done"].includes(step) ? 349 : 113;
    let art = room + v.machines.map((status, i) => machine(status, i + 1, active.includes(i + 1))).join("");
    if (withRay) art += ray;
    art += person("Player", x, 347, 238);
    if (round === 3) return twoLoads(art);
    if (step === "soap") art += at(324, 295, cap) + at(553, 266, bottle);
    if (step === "card") art += at(391, 245, bankCard);
    if (step === "wait" || step === "passing") {
      if (!activity || activity === "read") art += at(297, 285, book);
      if (!activity || activity === "music") art += at(activity ? 290 : 571, 284, phones);
    }
    if (step === "washed")
      art +=
        rect(481, 9, 116, 106, gold, 14) +
        disk(539, 62, 42, ink) +
        disk(539, 62, 33, "#a0edfa") +
        at(539, 62, mine, 0.9) +
        '<path d="M539 305V251M514 274L539 249L564 274" stroke="#1b2150" stroke-width="13" stroke-linecap="round" fill="none"/>';
    if (step === "dry" || (!withRay && step === "done")) art += basket(state.folded);
    if (step === "dry") art += at(123, 223, folded);
    if (step === "free") art += basket(false, false);
    // The player's own basket waits by the washers while they choose one.
    if (step === "choose") art += basket(false);
    if (step === "stuck" || step === "charge") art += at(425, 247, bankCard);
    // 553: the charge sits next to the stopped machine, and a refund shows the money coming back.
    if (step === "charge" || state.ending === "refund")
      art +=
        rect(588, 247, 128, 91, white, 10) +
        text(652, 284, state.ending === "refund" ? "Refunded" : "Charged", 22, ink) +
        text(652, 318, "1 wash", 22, ink);
    if (step === "busy" || step === "stuck")
      art +=
        rect(10, 8, 235, 64, ink, 10) +
        rect(15, 13, 225, 54, white, 6) +
        text(127, 51, step === "busy" ? "All full" : "Won’t start", 31, ink);
    return art;
  }
  /** Offer a line to show at the counter so no speech is required. */
  function show() {
    const v = L.view(state);
    title.textContent = state.round + 1 + " of " + L.rounds.length + " · " + L.rounds[state.round];
    const message = {
      choose: "Can you help me find an empty washer?",
      soap: "Can you show me how much soap to use?",
      card: "Where do I tap my card?",
      busy: "They’re all full. Can you help?",
      stuck: "I paid. Washer 5 won’t start.",
      charge: "Washer 5 charged my card but didn’t wash.",
      scarf: "Someone left a scarf in washer 5.",
      dryers: "When will a dryer be free?"
    }[state.step];
    card.textContent = state.step === "busy" || state.step === "stuck" ? "Show Ray: “" + message + "”" : "";
    card.hidden = !card.textContent;
    draw([title.textContent, v.words, card.textContent].join(" "), scene(v), targets(), message);
    tell(v.words, card.textContent);
  }
  /** Nothing moves on until the player acts. */
  function act(id) {
    const next = L.choose(state, id);
    if (next.note) return tell(next.note);
    if (state.round === firstRound && state.step === L.start(firstRound).step) hobbyPlay.played("laundromat");
    state = next.state;
    show();
  }
  /** Choosing a round in the list restarts the practice at that round. */
  hobbyPlay.pickRound(keys, L.rounds, round => {
    firstRound = round;
    state = L.start(round);
    show();
  });
  show();
}
