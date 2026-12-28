/** ui-order-counter.js — Order at the counter with the player's own character, touch targets and keyboard choices. */
function openOrder() {
  "use strict";
  const trip = orderTrip,
    { stage, side, keys, tell, dialog } = hobbyPlay.open("Order at the counter", "order-counter");
  const draw = hobbyPlay.travelPicture(stage, keys, act),
    title = el("h3"),
    /** Opens the story about an order that is wrong, once the stories are loaded. */
    story = button("My order is wrong", () =>
      /** Closes this practice and opens the story. */
      practiceDoors.bring("stories", () => {
        dialog.close();
        openSkillsPractice("skill-rest-wrong");
      })
    );
  story.dataset.scan = "true";
  side.append(title);
  const source = el("p", undefined, "kit-sources"),
    link = el("a", "CDC guide to food allergies at restaurants");
  link.href = "https://www.cdc.gov/restaurant-food-safety/php/practices/food-allergy-reactions.html";
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  source.append(link);
  side.append(source);
  let state = trip.start(),
    began = false;
  const tap = (id, name, tag, x, w, y = 128) => ({ id, name, tag, x, w, y, h: 428 - y, ty: 388 });
  const person = hobbyPlay.person,
    ink = "#16344c",
    white = "#fffef7",
    teal = "#13685f";
  const rect = (x, y, w, h, c, r = 6) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
  /** Bold centered words at x, y. */
  const text = (x, y, t, s = 32, c = ink) =>
    `<text x="${x}" y="${y}" font-size="${s}" font-weight="700" text-anchor="middle" fill="${c}">${t}</text>`;
  const at = (x, y, art, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${art}</g>`;
  /** Badges in the picture have a matching full sentence for keyboard and switch users. */
  function targets(last) {
    switch (state.step) {
      case "menu":
        return [
          tap("time", "I need more time", "More time", 7, 242, 290),
          tap("order", "I’m ready to order", "Order", 263, 196, 290),
          tap("ask", "Ask Morgan what’s good", "Ask", 485, 227, 290)
        ];
      case "wait":
        return [tap("ready", "I’m ready for my turn", "Ready", 234, 252, 180)];
      case "suggest":
      case "food":
        return [
          tap("soup", "Order soup", "Soup", 149, 154, 167),
          tap("sandwich", "Order a sandwich", "Sandwich", 307, 250, 167),
          tap("salad", "Order a salad", "Salad", 561, 154, 167)
        ];
      case "place":
        return [tap("here", "For here", "Here", 161, 221, 178), tap("go", "To go", "To go", 438, 238, 178)];
      case "allergy":
        return [
          tap("ask", "Tell Morgan about my allergy and ask if the soup has nuts", "Ask", 82, 239, 203),
          tap("hope", "Hope it’s fine", "Hope it’s OK", 365, 328, 170)
        ];
      case "unsure":
        return [
          tap("check", "Ask Morgan to check the ingredients and how it’s made", "Check", 135, 221, 166),
          tap("other", "Check a different dish", "Other", 405, 247, 172)
        ];
      case "mix":
        // The soup slip spans x136–312 and the salad plate starts at x325. A tap on the slip must never keep the salad.
        return [
          tap("tell", "Tell Morgan I ordered soup", "Tell", 120, 199, 128),
          tap("eat", "Keep the salad if it meets my needs and I want it", "Keep it", 322, 213, 160),
          tap("leave", "Leave", "Leave", 540, 175, 160)
        ];
      case "leave":
        return [
          tap("tell", "Ask for the soup I paid for", "Ask", 120, 199, 128),
          tap("leave", "I still want to leave", "Leave", 540, 175, 160)
        ];
      case "done":
        return [tap("next", last ? "Start again" : "Next round", last ? "Again" : "Next", state.ending === "here" ? 435 : 252, 216, 241)];
    }
  }
  const bubble = hobbyPlay.bubble;
  const room =
    sceneWithPeople("cafe", "counter-menu", [], { phase: "day", season: "none" }).innerHTML + rect(0, 358, 720, 78, "#b8a48e", 0);
  const cafe =
    room +
    '<svg width="720" height="157" viewBox="0 0 720 157" overflow="hidden"><defs><clipPath id="order-counter-edge"><rect width="720" height="157"/></clipPath></defs><g clip-path="url(#order-counter-edge)">' +
    person("Morgan", 552, 278, 260) +
    "</g></svg>";
  const shadow = '<ellipse cy="48" rx="82" ry="10" fill="#302016" opacity=".18"/>';
  const bowl =
    '<path d="M-80 -9Q-73 43 -32 47H32Q73 43 80 -9" fill="#117278" stroke="#123b52" stroke-width="5"/><path d="M-70 13Q0 38 70 13" fill="none" stroke="#f7ebbc" stroke-width="8"/><ellipse cy="-9" rx="80" ry="19" stroke="#123b52" stroke-width="5" fill="#fff7da"/>';
  const dishes = {
    soup:
      bowl +
      '<ellipse cy="-7" rx="68" ry="13" fill="#bc3f23"/><path d="M-41 -8C-34 -19 -10 -5 -21 -4S-9 -11 3 -3M19 -8l8 -4m4 7l10 -5" fill="none" stroke="#ffca66" stroke-width="6"/><path d="M-37 -38q-12 -13 0 -24t0 -23M5 -35q-12 -13 0 -24t0 -23M44 -38q-12 -13 0 -24t0 -23" stroke="#95502d" stroke-width="6" stroke-linecap="round" fill="none"/>',
    salad:
      bowl +
      '<path d="M-64 -10Q-86 -45 -52 -44Q-49 -83 -17 -56Q8 -94 26 -51Q75 -79 65 -38Q94 -31 62 -8Q0 15 -64 -10Z" fill="#65a541" stroke="#215635" stroke-width="5"/><path d="M-46 -31l21 16m9 -26l10 22m45 -17l-17 14" stroke="#d2ed76" stroke-width="9" stroke-linecap="round"/><g fill="#df4323" stroke="#99311d" stroke-width="4"><circle cx="-31" cy="-45" r="13"/><circle cx="13" cy="-25" r="13"/><circle cx="49" cy="-41" r="11"/></g>',
    sandwich:
      rect(-81, 12, 162, 31, "#874322", 13) +
      rect(-76, 16, 152, 20, "#efb464", 9) +
      '<path d="M-72 13Q-96 2 -69 -11H78Q97 14 61 15L30 11L-1 21L-28 10Z" fill="#5b9434" stroke="#326432" stroke-width="5"/>' +
      rect(-77, -23, 154, 22, "#c84229", 9) +
      '<path d="M-73 -29H69L37 -1L14 -13L-42 -3Z" fill="#ffc249"/><path d="M-80 -24Q-74 -71 -9 -68H19Q76 -67 81 -24Q82 -15 67 -15H-67Q-81 -15 -80 -24Z" fill="#efb464" stroke="#85472d" stroke-width="6"/><path d="M-40 -49l8 9m27 -13l8 10m24 -8l8 9" stroke="#fcdf98" stroke-width="7" stroke-linecap="round"/>'
  };
  const meal = (kind, x, y, s = 1) => at(x, y, shadow + dishes[kind], s);
  /** A plate with a meal of `kind` on it, at x, y. */
  const plate = (kind, x, y) =>
    at(x, y, '<ellipse rx="100" ry="31" fill="#fffdf1" stroke="#205669" stroke-width="5"/>' + meal(kind, 0, -49, 0.9));
  /** A paper takeout bag with a handle, and the meal of `kind` peeking out. */
  const bag = kind =>
    rect(-86, -60, 172, 152, "#874921", 9) +
    rect(-80, -56, 160, 141, "#f2c583", 7) +
    '<path d="M-37 -50V-65Q-37 -113 0 -113T37 -65V-50" stroke="#80401f" stroke-width="10" fill="none" stroke-linecap="round"/>' +
    rect(-91, -62, 182, 23, "#b96a32", 6) +
    rect(-61, -24, 122, 95, white, 12) +
    meal(kind, 0, 32, 0.55);
  /** Three picture cards. Keep each dish directly above its own touch label when choosing a meal. */
  function menu(names) {
    /** One picture card on the menu board, with its word under it. */
    const card = (kind, word, x, w) => {
      const height = names ? 126 : 170;
      return at(
        x,
        165,
        rect(-w / 2, 0, w, height, ink, 18) +
          rect(6 - w / 2, 6, w - 12, height - 12, white, 14) +
          meal(kind, 0, names ? 52 : 96, names ? 0.5 : 0.79) +
          (names ? text(0, 111, word, 31) : "")
      );
    };
    return card("soup", "Soup", 226, 150) + card("sandwich", "Sandwich", 432, 230) + card("salad", "Salad", 637, 150);
  }
  const label = at(
    260,
    240,
    rect(-97, -102, 194, 204, ink, 12) +
      rect(-91, -96, 182, 192, white, 8) +
      text(0, -48, "Label", 40) +
      rect(-67, -24, 134, 10, teal) +
      rect(-67, 1, 92, 10, teal) +
      rect(-67, 26, 126, 10, teal) +
      rect(-67, 51, 105, 10, teal)
  );
  const sign = (words, w = 253) => rect(12, 12, w, 63, ink, 15) + text(12 + w / 2, 57, words, 34, white);
  const player = person("Player", 69, 339, 238);
  /** Something to sit on at the table. Someone who uses a wheelchair keeps their own. */
  const chair =
    rect(273, 186, 84, 88, "#8a5a3c", 12) +
    rect(281, 194, 68, 46, "#a9714c", 8) +
    rect(273, 264, 84, 13, "#6f4630", 5) +
    rect(277, 272, 10, 38, "#6f4630", 3) +
    rect(343, 272, 10, 38, "#6f4630", 3);
  const reply = (words, w = 292) => bubble(words, 482 - w, 18, w, 549, 88);
  /** A receipt for the soup stays beside the salad as long as the order is mixed up. */
  function mixed() {
    return (
      cafe +
      player +
      sign("My order", 220) +
      at(
        224,
        240,
        rect(-88, -104, 176, 208, ink, 14) + rect(-82, -98, 164, 196, white, 10) + text(0, -50, "Soup", 40) + meal("soup", 0, 36, 0.85)
      ) +
      plate("salad", 428, 286) +
      at(
        621,
        253,
        rect(-77, -86, 154, 172, ink, 9) +
          rect(-69, -78, 138, 156, "#c4e6ed", 5) +
          text(0, -23, "Exit", 38) +
          rect(-69, 34, 138, 44, "#b0c6b0", 0) +
          '<circle cx="43" cy="12" r="10" fill="#16344c"/>'
      )
    );
  }
  /** The lower part of the counter, at the height of someone sitting. It is always there, for anyone who wants it (882). */
  const ledge = rect(326, 214, 150, 13, "#b7744c", 4) + rect(334, 227, 134, 33, "#0f5a52", 0) + rect(334, 227, 134, 5, "#0b4740", 0);
  /**
   * The right dish comes back (882). It waits where the player's hand is: on the counter top for someone standing, and on
   * the lower part for someone sitting. A player whose hands are on a walker or crutches gets it by their side all the same.
   */
  function handOver(kind) {
    const low = hobbyPlay.playerWheels(),
      holds = ["walker", "crutches"].includes(avatarKit.sanitize(globalThis.practiceAvatarProfile)?.mobility),
      dish = at(
        388,
        low ? 214 : 158,
        '<ellipse rx="100" ry="24" fill="#fffdf1" stroke="#205669" stroke-width="6"/>' + meal(kind, 0, -38, 0.86),
        0.5
      );
    return (
      cafe + ledge + dish + person("Player", 268, 339, 238, false, holds ? undefined : "rest|out", "right") + reply("My mistake.", 271)
    );
  }
  /** Each order and its package match what the player picked. The allergy round ends with a check, without eating. */
  function scene() {
    const { step, round, ending, meal: kind } = state;
    const base = cafe + player;
    if (step === "menu") return base + menu(true) + reply(state.returning ? "Your turn." : "Hi there!", 240);
    if (step === "wait") return base + person("Kofi", 375, 338, 244) + reply("Hi, Kofi!", 223);
    if (step === "suggest" || step === "food")
      return base + menu(false) + reply(step === "suggest" ? "I like the soup." : "What looks good?", step === "suggest" ? 303 : 375);
    if (step === "place") return base + reply("Here or to go?", 300) + plate(kind, 267, 293) + at(555, 244, bag(kind), 0.95);
    if (step === "allergy")
      return (
        base + sign("Nut allergy", 244) + bubble("Nuts?", 173, 149, 181, 88, hobbyPlay.playerWheels() ? 205 : 161) + plate("soup", 527, 284)
      );
    if (step === "unsure") return base + label + reply("I’m not sure.", 280) + plate("soup", 534, 280);
    if (step === "mix" || step === "leave") return mixed();
    if (round === 0) {
      if (ending === "go") return base + reply("Thank you!", 268) + at(389, 227, bag(kind), 1.15);
      return (
        cafe +
        (hobbyPlay.playerWheels() ? "" : chair) +
        person("Player", 315, 299, 263, true) +
        plate(kind, 139, 215) +
        sign("For here", 203)
      );
    }
    if (round === 1)
      return base + label + reply("Let’s check.", 270) + sign("Nuts?", 160) + (ending === "other" ? menuChoice() : plate("soup", 524, 282));
    if (ending === "left")
      return (
        cafe +
        rect(7, 10, 201, 341, ink, 10) +
        rect(18, 21, 179, 319, "#c4e6ed", 5) +
        rect(18, 241, 179, 99, "#b0c6b0", 0) +
        text(106, 66, "Exit", 38) +
        person("Player", 108, 339, 238) +
        plate("salad", 553, 275)
      );
    if (ending === "tell") return handOver("soup");
    return base + plate("salad", 377, 274) + bubble("I’ll keep it.", 128, 24, 258, 96, 143);
  }
  /** A different dish still needs its own check. */
  function menuChoice() {
    return at(
      527,
      251,
      rect(-116, -80, 232, 172, ink, 17) +
        rect(-110, -74, 220, 160, white, 12) +
        meal("sandwich", -50, -21, 0.56) +
        meal("salad", 52, 31, 0.6)
    );
  }

  /** Keep the spoken step, request card and picture together when switching rounds. */
  function show() {
    const v = trip.view(state);
    title.textContent = state.round + 1 + " of " + trip.rounds.length + " · " + trip.rounds[state.round];
    if (v.last && state.step === "done") side.append(story);
    else story.remove();
    draw(title.textContent + ". " + v.words, scene(), targets(v.last), v.message);
    tell(v.words);
  }
  /** Opening a round or reading a request is not a choice in the scene. */
  function act(id) {
    const next = trip.choose(state, id);
    if (next.note) return tell(next.note);
    if (!began) hobbyPlay.played("order-counter");
    began = true;
    state = next.state;
    show();
  }
  /** Choosing a round in the list restarts the practice at that round. */
  hobbyPlay.pickRound(keys, trip.rounds, round => {
    state = trip.start(round);
    show();
  });
  show();
}
