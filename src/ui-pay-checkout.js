/** ui-pay-checkout.js — Join the line, pay, read a receipt, check a price and ask about a refund at Mei's checkout. Only what was paid for goes in the bag, and the receipt stays in Mei's hand until the player takes it. */
function openPayCheckout() {
  "use strict";
  const C = checkoutTrip,
    { stage, side, keys, tell, dialog } = hobbyPlay.open("At the checkout", "pay-checkout");
  const draw = hobbyPlay.travelPicture(stage, keys, act),
    title = el("h3"),
    items = el("p");
  /** Opens the story about paying at the checkout, once the stories are loaded. */
  const story = button("Pay at the checkout", () =>
    /** Closes this practice and opens the story. */
    practiceDoors.bring("stories", () => {
      dialog.close();
      openSkillsPractice("skill-checkout");
    })
  );
  story.dataset.scan = "true";
  side.append(title);
  let firstRound = 0;
  let state = C.start();
  const tap = (id, name, tag, x, w, y = 205, ty = 390) => ({ id, name, tag, x, w, y, h: 428 - y, ty });
  /** Match the controls to the line, belt, reader, products or receipt. */
  function targets(v) {
    switch (state.step) {
      case "line":
        return [tap("end", "The end of the line", "End", 4, 134, 100), tap("front", "The front", "Front", 242, 162, 100)];
      case "belt":
        return [tap("belt", "Put my things on the belt", "On belt", 320, 273, 118)];
      case "payment":
        return [tap("card", "Pay by card", "Card", 526, 186, 130), tap("cash", "Pay with " + C.money(C.cash), "Cash", 292, 226)];
      case "pin":
        return [tap("cover", "Cover my hand", "Cover", 492, 220, 108), tap("loud", "Say my PIN out loud", "Say it", 16, 215, 150)];
      case "change":
        return [tap("count", "Count it", "Count", 293, 179), tap("put", "Put it away", "Put away", 480, 232)];
      case "bag":
        return [tap("take", "Take my bag and receipt", "Take both", 335, 367, 136)];
      case "budget":
        return [tap("remove", "Take something off", "Take off", 273, 245, 128), tap("pay", "Pay", "Pay", 530, 180, 128)];
      case "remove":
        /** A button over each thing bought, with its price, to take it off. */
        return v.items.map((id, i) => {
          const name = id[0].toUpperCase() + id.slice(1);
          return tap(id, name + " " + C.money(C.prices[id]), C.money(C.prices[id]), 168 + i * 182, 180, 192);
        });
      case "pay":
        return [
          tap("pay", "Pay " + C.money(v.total), "Pay", 351, 356, 122),
          tap("swap", "Put the " + state.removed + " back and pick again", "Pick again", 10, 330, 122)
        ];
      case "receipt":
        return [tap("show", "Show Mei the receipt", "Show Mei", 10, 252, 45), tap("home", "Go home", "Go home", 436, 259)];
      case "refund":
        return [tap("take", "Take " + C.money(v.refund), "Take it", 338, 350)];
      case "tag":
        return [tap("ask", "Ask Mei to check the price", "Ask Mei", 10, 330, 80), tap("skip", "Leave the soup", "Leave it", 351, 356, 122)];
      case "checked":
        return [
          tap("keep", "Take the soup for " + C.money(C.shelfPrice), "Take it", 10, 330, 80),
          tap("skip", "Leave the soup", "Leave it", 351, 356, 122)
        ];
      case "sack":
        return [
          tap("paper", "A paper bag, " + C.money(C.bagPrice), C.money(C.bagPrice), 168, 180, 192),
          tap("box", "A used box, free", "Free", 350, 180, 192),
          tap("none", "No bag. I can carry my things", "None", 532, 180, 192)
        ];
      case "reader":
        return [tap("card", "Hold my card to the reader", "Card", 214, 262, 130)];
      case "stopped":
        return [
          tap("look", "Ask Mei what her screen says", "Ask Mei", 486, 226, 78),
          tap("again", "Pay again", "Pay again", 204, 272, 130)
        ];
      case "paid":
        return [tap("take", "Take my things and the receipt", "Take them", 335, 367, 136)];
      case "late":
        return [
          tap("ask", "Show Mei the receipt and ask", "Ask Mei", 10, 330, 45),
          tap("wait", "Wait and ask another day", "Wait", 351, 356, 122)
        ];
      case "status":
        return [
          tap("coffee", "Buy coffee, " + C.money(C.prices.coffee), C.money(C.prices.coffee), 168, 180, 192),
          tap(
            "both",
            "Buy coffee and chicken, " + C.money(C.prices.coffee + C.prices.chicken),
            C.money(C.prices.coffee + C.prices.chicken),
            350,
            180,
            192
          ),
          tap("home", "Go home", "Home", 532, 180, 192)
        ];
      case "done":
        return [tap("next", v.last ? "Try again" : "Next round", v.last ? "Again" : "Next", 323, 326)];
    }
  }
  const ink = "#18364a",
    person = hobbyPlay.person;
  const rect = (x, y, w, h, fill, r = 6) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/>`;
  /** Bold centered words at x, y. */
  const text = (x, y, s, t, c = ink) =>
    `<text x="${x}" y="${y}" font-size="${s}" fill="${c}" font-weight="700" text-anchor="middle">${t}</text>`;
  const shop = sceneWithPeople("checkout", "checkout-room", [], { phase: "day", season: "none" }).innerHTML;
  // The counter hides Mei's lower half. Its top stays clear for the groceries.
  const cashier =
    rect(344, 141, 167, 35, "#efefe9", 0) +
    '<svg width="720" height="193" overflow="hidden" viewBox="0 0 720 193">' +
    person("Mei", 539, 271, 201) +
    "</svg>" +
    rect(331, 193, 389, 87, "#335e68", 0) +
    rect(325, 193, 395, 15, "#18434e", 3) +
    rect(336, 176, 240, 17, "#313c43", 3) +
    rect(336, 179, 240, 3, "#6b8088", 0);
  /** The same goods are on the belt and on the three large product choices. */
  function product(id, x, y, scale = 1) {
    const art = {
      bread:
        '<path d="M-31 0V-17a31 24 0 0 1 62 0V0Z" fill="#efa74d"/><path d="M-13 -37l-6 13M4 -40l-6 13M21 -35l-6 13" stroke="#ffe7a8" stroke-width="6"/>',
      milk:
        '<path d="M-19 0V-47L-8 -63H11L20 -47V0Z" fill="#fff"/>' + rect(-19, -45, 39, 32, "#3483ae", 0) + text(0, -20, 24, "M", "white"),
      soup: rect(-21, -49, 42, 49, "#cbdce3") + rect(-21, -41, 42, 34, "#af392a", 0) + rect(-12, -28, 24, 9, "#fff1c8"),
      chicken: rect(-34, -44, 68, 44, "#fff4d3") + '<path fill="#d68961" d="M-23 -19Q-32 -38 -9 -36L14 -35Q32 -30 19 -13Q8 -1 -23 -19"/>',
      coffee:
        rect(-23, -57, 46, 57, "#7a4227") +
        rect(-23, -55, 46, 9, "#eeb458", 2) +
        '<ellipse cy="-24" rx="12" ry="15" fill="#f8cf93"/><path d="M0 -37Q9 -25 -2 -11" stroke="#754222" stroke-width="4" fill="none"/>',
      shampoo: rect(-11, -68, 22, 20, "#464269") + rect(-20, -57, 40, 57, "#7764ad", 12) + rect(-13, -42, 26, 25, "#d9edff")
    };
    return `<g data-keep="item" transform="translate(${x} ${y}) scale(${scale})" stroke="${ink}" stroke-width="1.4"><!--item:${id}-->${art[id]}</g>`;
  }
  /** Paper with each charge on its own line, including both copies of the milk. */
  function slip(lines) {
    return (
      rect(14, 38, 198, 254, ink) +
      rect(18, 42, 190, 246, "#fffaf0") +
      text(113, 82, 29, "Receipt") +
      lines.map((id, i) => text(113, 126 + i * 44, 27, id + "  " + C.money(C.prices[id]))).join("") +
      rect(35, 228, 155, 4, ink) +
      text(114, 270, 33, C.money(C.sum(lines)))
    );
  }
  /** A paper bill at x, y for `amount`. */
  const bill = (x, y, amount) =>
    rect(x, y, 110, 64, "#144d41") + rect(x + 5, y + 5, 100, 54, "#c4e6c2") + text(x + 55, y + 44, 33, C.money(amount));
  /** Show the change as one five, two ones and two quarters. */
  function change() {
    return (
      bill(343, 207, 500) +
      bill(466, 207, 100) +
      bill(589, 207, 100) +
      [481, 553]
        .map(x => `<circle cx="${x}" cy="310" r="32" fill="#ebf2f6" stroke="${ink}" stroke-width="4"/>` + text(x, 320, 25, "25¢"))
        .join("")
    );
  }
  /** A place in line that is still free. */
  const spot = x => `<ellipse cx="${x}" cy="332" rx="42" ry="12" fill="#fff6d8" stroke="${ink}" stroke-width="4" stroke-dasharray="10 7"/>`;
  /** What the player came to buy, in a basket on the floor. */
  const basket = (x, y) =>
    ["bread", "milk", "soup"].map((id, i) => product(id, x - 36 + i * 38, y - 26, 0.72)).join("") +
    `<path d="M${x - 66} ${y - 38}H${x + 66}L${x + 54} ${y + 12}Q${x} ${y + 18} ${x - 54} ${y + 12}Z" fill="#b8433a" stroke="${ink}" stroke-width="4"/>` +
    [-30, 0, 30].map(d => rect(x + d - 5, y - 26, 10, 28, "#8c2f28", 3)).join("") +
    `<path d="M${x - 52} ${y - 38}Q${x} ${y - 122} ${x + 52} ${y - 38}" fill="none" stroke="${ink}" stroke-width="7"/>`;
  /** What things go home in, standing on y 0 and 144 wide: a paper bag with a handle, a used box with tape, or nothing. */
  const holder = kind =>
    kind === "none"
      ? ""
      : kind === "box"
        ? rect(-78, -92, 156, 92, ink, 4) + rect(-73, -87, 146, 82, "#c99a5f", 2) + rect(-73, -52, 146, 12, "#e4c391", 0)
        : rect(-72, -125, 144, 125, "#f7ca82") +
          '<path d="M-40 -106v-25a40 37 0 0 1 80 0v25" fill="none" stroke="#724629" stroke-width="9"/>';
  /** How far up things stand in the bag, in the lower box or on the floor. */
  const inside = { box: -84, none: 0 };
  /** The packed bag in the player's hand: only what they paid for, and the receipt they took. */
  const carried = (items, kind = "paper") =>
    '<g data-keep="bag" transform="translate(338 345) scale(.62)">' +
    "<!--receipt:taken-->" +
    items.map((id, i) => product(id, -44 + i * 40, inside[kind] ?? -116, 0.95)).join("") +
    rect(50, -176, 50, 70, "#fffaf0", 3) +
    [-160, -146, -132].map(y => rect(58, y, 34, 5, ink, 2)).join("") +
    holder(kind) +
    "</g>";
  /** The receipt in Mei's hand, until the player takes it. */
  const offered = total =>
    '<g data-keep="receipt"><!--receipt:offered-->' +
    rect(572, 92, 62, 96, ink, 4) +
    rect(575, 95, 56, 90, "#fffaf0", 3) +
    [0, 1, 2].map(i => rect(583, 108 + i * 15, 40, 4, ink, 2)).join("") +
    text(603, 175, 15, C.money(total)) +
    "</g>";
  /** A dark sign with yellow words, as wide as `w`, that ends at the right side like Mei's total. */
  const wideSign = (words, w, size = 36) => rect(710 - w, 6, w, 63, ink, 10) + text(710 - w / 2, 51, size, words, "#fdde80");
  /** The tag that was on the shelf under the soup. */
  const shelfTag = () =>
    rect(14, 92, 206, 176, ink, 12) +
    rect(20, 98, 194, 164, "#fffaf0", 8) +
    text(117, 130, 25, "On the shelf") +
    product("soup", 62, 218, 1.1) +
    text(148, 210, 36, C.money(C.shelfPrice)) +
    rect(30, 236, 174, 14, "#b8433a", 4);
  /** Three things to pick from in front of the counter, each over its own answer. */
  const threeCards = cards =>
    cards
      /** One card: what it is, with its name under it. */
      .map(([art, name], i) => {
        const x = 258 + 182 * i;
        return (
          rect(x - 87, 199, 174, 144, ink, 14) +
          rect(x - 82, 204, 164, 134, "#fff6d8", 10) +
          `<g transform="translate(${x} 298)">${art}</g>` +
          text(x, 329, 25, name)
        );
      })
      .join("");
  const small = (art, s) => `<g transform="scale(${s})">${art}</g>`;
  /** The card reader in front of the counter, with what its little screen says. */
  const reader = (words, light) =>
    rect(236, 190, 208, 146, ink, 14) +
    rect(252, 206, 176, 56, light, 6) +
    text(340, 246, 34, words) +
    [0, 1, 2]
      .map(i => `<path d="M${318 + i * 16} 278q12 20 0 40" fill="none" stroke="#ffc95f" stroke-width="7" stroke-linecap="round"/>`)
      .join("");
  /** What the player has on the card today. A refund on its way is never in this number. */
  const have = cents =>
    rect(12, 10, 184, 74, ink, 12) + rect(18, 16, 172, 62, "#c4e6c2", 8) + text(104, 58, 30, "I have " + C.money(cents));
  /** The slip from when the shampoo went back. */
  const refundSlip = () =>
    rect(14, 92, 206, 200, ink) +
    rect(18, 96, 198, 192, "#fffaf0") +
    text(117, 130, 28, "Refund") +
    product("shampoo", 62, 222, 1.05) +
    text(148, 196, 38, C.money(C.pending)) +
    text(117, 268, 27, "Monday");
  /** Round 4: the two prices, the bag, and a reader that stops before it says Paid. */
  function priceScene(v) {
    const { step, sack, fixed } = state;
    const back = shop + rect(0, 358, 720, 78, "#cec2ae", 0) + cashier,
      goods = v.items.map((id, i) => product(id, 365 + i * 65, 175, 0.88)).join("");
    if (step === "tag" || step === "checked")
      return (
        back +
        person("Player", 286, 348, 244) +
        shelfTag() +
        goods +
        priceTag(495, C.money(fixed ? C.shelfPrice : C.prices.soup), 66) +
        wideSign("Soup " + C.money(fixed ? C.shelfPrice : C.prices.soup), 262)
      );
    if (step === "sack")
      return (
        back +
        person("Player", 100, 348, 244) +
        goods +
        totalSign(v.total) +
        threeCards([
          [small(holder("paper"), 0.6), "Paper bag"],
          [small(holder("box"), 0.8), "Used box"],
          [v.items.map((id, i) => product(id, (i - (v.items.length - 1) / 2) * 44, 0, 0.85)).join(""), "No bag"]
        ])
      );
    if (step === "reader" || step === "stopped")
      return (
        back +
        person("Player", 100, 348, 244) +
        goods +
        totalSign(v.total) +
        (step === "reader" ? reader(C.money(v.total), "#bfe9db") : reader("· · ·", "#cfd6da"))
      );
    if (step === "paid")
      return (
        back +
        person("Player", 268, 348, 244) +
        `<g transform="translate(470 342)">${v.items.map((id, i) => product(id, -46 + i * 44, inside[sack] ?? -116, 0.85)).join("")}${holder(sack)}</g>` +
        offered(v.total) +
        wideSign("Paid " + C.money(v.total), 286)
      );
    return back + person("Player", 268, 348, 244) + carried(v.items, sack);
  }
  /** Round 5: the refund that is on its way, and what the player can spend without it. */
  function refundScene(v) {
    const { step, bought } = state,
      onItsWay = wideSign(C.money(C.pending) + " on its way", 300, 34);
    if (step === "done" && !bought)
      return (
        sceneWithPeople("home", "checkout-home", [], { phase: "day", season: "none" }).innerHTML +
        rect(0, 358, 720, 78, "#c8ad8c", 0) +
        person("Player", 336, 350, 260) +
        have(v.have) +
        refundSlip() +
        onItsWay
      );
    const back = shop + rect(0, 358, 720, 78, "#cec2ae", 0) + cashier;
    if (step === "late") return back + person("Player", 286, 348, 244) + have(v.have) + refundSlip();
    if (step === "status")
      return (
        back +
        person("Player", 100, 348, 244) +
        have(v.have) +
        onItsWay +
        threeCards([
          [product("coffee", 0, 0, 1.2), "Coffee"],
          [product("coffee", -34, 0, 1.05) + product("chicken", 32, 0, 0.95), "Both"],
          [
            '<path d="M-46 -36L0 -76L46 -36V0H-46Z" fill="#b8433a" stroke="#18364a" stroke-width="5"/><rect x="-13" y="-32" width="26" height="32" fill="#fff6d8"/>',
            "Home"
          ]
        ])
      );
    return back + person("Player", 268, 348, 244) + have(v.have) + onItsWay + carried(v.items);
  }
  const totalSign = amount => rect(493, 6, 217, 63, ink, 10) + text(602, 53, 43, C.money(amount), "#fdde80");
  /** The steps where what each thing costs decides what happens: the budget round until it is paid. */
  const pricing = () => state.round === 1 && ["budget", "remove", "pay"].includes(state.step);
  /** A small price card on the front of the counter, under the thing it belongs to. */
  const priceTag = (x, words, w = 54) => rect(x - w / 2, 198, w, 26, "#fffaf0", 7) + text(x, 218, 18, words);
  /** Something taken off: it stays in sight, but it isn't one of the things being bought. */
  const aside = (id, x, y, scale) => product(id, x, y, scale).replace("<!--item:", "<!--aside:");
  const named = id => id[0].toUpperCase() + id.slice(1);
  /**
   * The counter up close (895). The same things, prices and total as the room view, big enough to read, lined up with the
   * same answers. Something taken off stays in sight with its price.
   */
  function closeUp(v) {
    const { step, removed } = state;
    const counter = rect(0, 0, 720, 436, "#e7eef0", 0) + rect(0, 246, 720, 190, "#1d5c5a", 0) + rect(0, 232, 720, 16, "#2b3a44", 0);
    /** A card for one thing, with its name and price. */
    const card = (x, id, top, price = C.money(C.prices[id])) =>
      rect(x - 64, top, 128, 80, "#fffaf0", 12) + text(x, top + 31, 24, named(id)) + text(x, top + 68, 30, price);
    if (step === "remove")
      return (
        counter +
        v.items
          /** One item on the counter, ready to take off the order. */
          .map((id, i) => {
            const x = 258 + 182 * i;
            return (
              rect(x - 87, 96, 174, 248, ink, 14) +
              rect(x - 82, 101, 164, 238, "#fff6d8", 10) +
              product(id, x, 248, 1.6) +
              text(x, 290, 28, named(id)) +
              text(x, 328, 30, C.money(C.prices[id]))
            );
          })
          .join("") +
        totalSign(v.total)
      );
    // Paying: what is left goes under Pay, and what was taken off waits on the left. Mei is behind the counter.
    const xs = step === "pay" ? [430, 640] : [110, 250, 390];
    return (
      counter +
      '<svg width="720" height="246" overflow="hidden" viewBox="0 0 720 246">' +
      person("Mei", step === "pay" ? 535 : 560, 520, 420) +
      "</svg>" +
      v.items.map((id, i) => product(id, xs[i], 230, 1.7) + card(xs[i], id, 258)).join("") +
      (removed
        ? `<rect x="24" y="92" width="300" height="256" rx="16" fill="none" stroke="${ink}" stroke-width="5" stroke-dasharray="16 10"/>` +
          text(174, 134, 28, "Taken off") +
          aside(removed, 174, 230, 1.5) +
          card(174, removed, 258)
        : "") +
      totalSign(v.total)
    );
  }
  /** Whoever waits with the player. The people who were in front are gone when it is the player's turn. */
  function scene(v) {
    const { step, round, home } = state;
    if (round > 2) return round === 3 ? priceScene(v) : refundScene(v);
    if (home)
      return (
        sceneWithPeople("home", "checkout-home", [], { phase: "day", season: "none" }).innerHTML +
        rect(0, 358, 720, 78, "#c8ad8c", 0) +
        person("Player", 336, 350, 260) +
        slip(C.receipt)
      );
    const inLine = step === "line",
      paper = round === 2,
      choosing = step === "remove";
    const back = shop + rect(0, 358, 720, 78, "#cec2ae", 0) + cashier;
    const queue = inLine
      ? spot(62) + spot(324) + person("Omar", 142, 324, 207) + person("Nia", 232, 334, 213)
      : paper || choosing
        ? ""
        : person("Harjit", 57, 318, 213) + person("Riley", 153, 334, 207);
    const player = person("Player", inLine ? 428 : choosing ? 100 : 268, inLine ? 356 : 348, 244);
    const total = step === "receipt" ? C.sum(C.receipt) : v.total;
    const sign = inLine || step === "belt" ? "" : totalSign(total);
    let front = "";
    if (choosing) {
      front = v.items
        /** One item to choose, in a row on the counter. */
        .map((id, i) => {
          const x = 258 + 182 * i;
          return (
            rect(x - 87, 199, 174, 144, ink, 14) +
            rect(x - 82, 204, 164, 134, "#fff6d8", 10) +
            product(id, x, 288, 1.1) +
            text(x, 326, 29, id[0].toUpperCase() + id.slice(1))
          );
        })
        .join("");
    } else if (paper) {
      front = slip(step === "receipt" ? C.receipt : v.items);
      if (step === "refund") front += [0, 1, 2, 3].map(i => bill(398 + (i % 2) * 120, 208 + Math.floor(i / 2) * 72, 100)).join("");
    } else if (step === "belt") {
      front =
        basket(400, 330) +
        '<path d="M500 318V214M476 238L500 212L524 238" fill="none" stroke="#18364a" stroke-width="20" stroke-linecap="round" stroke-linejoin="round"/><path d="M500 318V214M476 238L500 212L524 238" fill="none" stroke="#ffdc76" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>';
    } else if (inLine) front = basket(524, 342);
    else {
      if (!["bag", "done"].includes(step)) front = v.items.map((id, i) => product(id, 365 + i * 65, 175, 0.88)).join("");
      // When the money is short, each thing has its price, and what was taken off waits beside Mei (895).
      if (pricing())
        front +=
          v.items.map((id, i) => priceTag(365 + i * 65, C.money(C.prices[id]))).join("") +
          (state.removed ? aside(state.removed, 530, 175, 0.88) + priceTag(530, "Off " + C.money(C.prices[state.removed]), 72) : "");
      if (step === "payment")
        front +=
          bill(343, 247, C.cash) +
          rect(550, 233, 132, 83, ink, 9) +
          rect(550, 250, 132, 14, "#92c4ce", 0) +
          rect(565, 277, 36, 24, "#ffc95f");
      if (step === "change") front += change();
      if (step === "pin")
        front +=
          rect(477, 190, 215, 146, ink, 14) +
          rect(495, 206, 179, 50, "#bfe9db") +
          text(584, 248, 43, "••••") +
          '<path d="M532 271V302Q532 330 583 344Q634 330 634 302V271L583 260Z" fill="#f6c459" stroke="#18364a" stroke-width="5"/><path d="M562 300l14 13 28-33" fill="none" stroke="#18364a" stroke-width="9"/>';
      if (step === "done") front = carried(v.items);
      // Mei packs only what was paid for, and holds out the receipt until the player takes it.
      if (step === "bag")
        front =
          v.items.map((id, i) => product(id, 430 + i * 45, 226, 0.8)).join("") +
          rect(403, 217, 144, 125, "#f7ca82") +
          '<path d="M435 236v-25a40 37 0 0 1 80 0v25" fill="none" stroke="#724629" stroke-width="9"/>' +
          offered(v.total);
    }
    return back + queue + player + sign + front;
  }
  /** Show the total and item names in ordinary text as well as in the picture. */
  function show() {
    const v = C.view(state);
    title.textContent = state.round + 1 + " of " + C.rounds.length + " · " + C.rounds[state.round];
    items.remove();
    story.remove();
    if (state.round === 1 && state.step !== "done") {
      items.textContent =
        v.items.map(id => id + " " + C.money(C.prices[id])).join(" · ") +
        (state.removed ? " · Taken off: " + state.removed + " " + C.money(C.prices[state.removed]) : "");
      side.append(items);
    }
    // The bill in words, with a corrected price and a paper bag on it once.
    if (state.round === 3) {
      items.textContent = v.lines.map(([id, cents]) => id + " " + C.money(cents)).join(" · ");
      side.append(items);
    }
    if ((state.round === 2 || v.last) && state.step === "done") side.append(story);
    const message = {
      line: "Is this the end of the line?",
      payment: "Could you tell me the total again?",
      pin: "Please give me a little space.",
      change: "Could you count the change with me?",
      budget: "Can I take something off?",
      tag: "The tag on the shelf says $4.50. Can you check?",
      checked: "Yes, please. I’ll take it for $4.50.",
      sack: "Do you have a box I can use?",
      stopped: "It stopped. Did my card work?",
      late: "I took back the shampoo on Monday. Where is my $7?",
      status: "When will the $7 be on my card?",
      receipt: "I think the milk is on here twice. Can we check?"
    }[state.step];
    draw(title.textContent + ". " + v.words, scene(v), targets(v), message, pricing() ? closeUp(v) : undefined);
    tell(v.words);
  }
  /** Share one set of rules between the picture and the keyboard. */
  function act(id) {
    const next = C.choose(state, id);
    if (next.note) return tell(next.note);
    if (state.round === firstRound && ["belt", "budget", "receipt", "tag", "late"].includes(state.step)) hobbyPlay.played("pay-checkout");
    state = next.state;
    show();
  }
  /** Choosing a round in the list restarts the practice at that round. */
  hobbyPlay.pickRound(keys, C.rounds, round => {
    firstRound = round;
    state = C.start(round);
    show();
  });
  show();
}
