/** ui-strange-call.js — A strange call with the player's own character, touch targets and keyboard choices. */
/** @param {number} [round] Which situation to open with, from 0. */
function openStrangeCall(round) {
  "use strict";
  const trip = strangeCallTrip,
    { stage, side, keys, tell, dialog } = hobbyPlay.open("A strange call", "strange-call");
  const draw = hobbyPlay.travelPicture(stage, keys, act),
    title = el("h3"),
    /** Opens the story about a message asking for a card number, once the stories are loaded. */
    story = button("A message asks for my card number", () =>
      /** Closes this practice and opens the story. */
      practiceDoors.bring("stories", () => {
        dialog.close();
        openSkillsPractice("skill-scam");
      })
    );
  story.dataset.scan = "true";
  side.append(title);
  const source = el("p", undefined, "kit-sources"),
    link = el("a", "FTC guide to avoiding scams");
  link.href = "https://consumer.ftc.gov/articles/how-avoid-scam";
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  source.append(link);
  side.append(source);
  let state = trip.start(round),
    began = false;
  const tap = (id, name, tag, x, w, y = 128) => ({ id, name, tag, x, w, y, h: 428 - y, ty: 388 });
  const person = hobbyPlay.person,
    ink = "#1b2150",
    white = "#fffef7",
    gold = "#ffd061",
    teal = "#08695f";
  const rect = (x, y, w, h, c, r = 6) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
  /** Bold centered words at x, y. */
  const text = (x, y, t, s = 32, c = ink) =>
    `<text x="${x}" y="${y}" font-size="${s}" font-weight="700" text-anchor="middle" fill="${c}">${t}</text>`;
  const at = (x, y, art, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${art}</g>`;

  /** A pretend phone has no working number pad, payment, call or text link. */
  function targets(last) {
    switch (state.step) {
      case "ring":
        return [tap("answer", "Answer", "Answer", 173, 222, 245), tap("let", "Let it ring", "Let it ring", 405, 261, 245)];
      case "pin":
        return [
          tap("tell", "Tell them my PIN", "Tell", 24, 173, 254),
          tap("hang", "Hang up", "Hang up", 219, 257, 241),
          tap("ask", "Ask someone I trust", "Ask", 502, 197, 253)
        ];
      case "verify":
        return [
          tap("stop", "Stop here", "Stop here", 5, 239, 258),
          tap("card", "Call the number on my card", "My card", 252, 206, 191),
          tap("back", "Call them back", "Call back", 471, 243, 227)
        ];
      case "prize":
        return [
          tap("buy", "Buy a gift card", "Buy", 11, 173, 264),
          tap("delete", "Delete the text", "Delete", 215, 218, 245),
          tap("show", "Show someone I trust", "Show", 489, 208, 248)
        ];
      case "repeat":
        return [tap("block", "Block the number", "Block", 175, 256, 185), tap("help", "Ask for help blocking it", "Help", 457, 215, 251)];
      case "shared":
        return [tap("bank", "Call my bank", "My bank", 196, 245, 194), tap("trust", "Tell someone I trust", "Tell", 485, 195, 260)];
      case "trust":
        return [tap("trust", "Tell someone I trust", "Tell", 111, 241, 267), tap("later", "Maybe later", "Later", 388, 239, 268)];
      case "bank":
        return [tap("bank", "Call the number on my card", "Call bank", 269, 278, 146)];
      case "mail":
        return [tap("wallet", "Put it in my wallet", "Wallet", 235, 354, 111)];
      case "done":
        return [tap("next", last ? "Start again" : "Next round", last ? "Again" : "Next", 265, 252, 269)];
    }
  }
  const home = sceneWithPeople("home", "call-home", [], { phase: "day", season: "none" }).innerHTML + rect(0, 358, 720, 78, "#d0a87a", 0);
  const red = "#bf0e30";
  const handset =
    '<path fill="#09695d" d="M-61 -45Q-52 -64 -32 -59L-13 -27L-25 -10Q-13 14 11 24L28 9L61 31Q66 52 42 60Q8 65 -31 24Q-69 -15 -61 -45"/>';
  const locked =
    '<path d="M-27 -5V-24A27 27 0 0 1 27 -24V-5" stroke="#292f62" stroke-width="13" fill="none"/>' +
    rect(-45, -7, 90, 58, teal, 12) +
    rect(-6, 10, 12, 25, white);
  const card =
    rect(-87, -50, 174, 100, ink, 13) + rect(-81, -44, 162, 88, teal, 9) + rect(-63, -23, 34, 23, gold) + text(17, 28, "Bank", 31, white);
  const barred =
    '<circle r="48" stroke="#b9002f" fill="none" stroke-width="13"/><path d="M-32 -32L32 32" stroke="#b9002f" stroke-width="13"/>';
  const tick =
    '<path d="M-46 0L-12 31L46 -36" stroke="#09695d" stroke-width="18" fill="none" stroke-linecap="round" stroke-linejoin="round"/>';
  const gift =
    rect(-74, -42, 148, 84, red, 11) + rect(-53, -42, 18, 84, gold, 0) + rect(-74, -19, 148, 13, gold, 0) + text(15, 27, "Gift", 29, white);
  /** The sender's claim stays inside the device. The trusted bank is only shown after the player seeks it out. */
  function phone(head, art, caption) {
    // Some devices have a wide font. A longer line gets a little smaller, so it stays on the screen of the phone.
    const size = (words, usual) => (words.length > 12 ? Math.round(usual * 0.86) : usual);
    return (
      rect(220, 12, 357, 328, ink, 38) +
      rect(232, 24, 333, 304, "#d8f9f7", 27) +
      rect(345, 32, 107, 11, ink) +
      text(398, 86, head, size(head, 36)) +
      art +
      text(398, 297, caption, size(caption, 32))
    );
  }
  /** The picture for the strange call at this step. */
  function display() {
    const { step, ending } = state;
    switch (step) {
      case "ring":
        return phone(
          "Unknown",
          at(395, 171, handset, 0.92) +
            '<path d="M414 132Q442 134 446 159M415 111Q465 116 468 157" stroke="#1b2150" stroke-width="9" stroke-linecap="round" fill="none"/>',
          "Incoming call"
        );
      case "pin":
        return phone("Unknown", hobbyPlay.bubble("Your PIN?", 276, 140, 244, 398, 229), "Caller says “Bank”");
      case "verify":
        return phone("Call ended", at(355, 205, card) + at(507, 207, handset, 0.63), "") + at(180, 292, locked, 0.8);
      case "prize":
        return phone("“You won $500!”", at(399, 175, gift), "“Buy a gift card”");
      case "repeat":
        return phone("Same text", at(398, 176, barred, 1.2), "Block number?");
      case "shared":
        return phone("Need help?", at(349, 174, card, 0.96) + at(485, 187, handset, 0.68), "Call my bank");
      case "bank":
        return phone("My bank", at(393, 178, card), "Use my card");
      case "trust":
        return phone("Card stopped", at(396, 175, locked), "My bank");
      case "mail":
        return at(
          402,
          193,
          rect(-159, -56, 318, 183, ink, 17) +
            rect(-151, -49, 302, 168, white, 12) +
            at(0, -67, card, 1.3) +
            '<path d="M-149 -42L0 55L149 -42V106H-149Z" fill="#86e8ff" stroke="#282f62" stroke-width="6"/>' +
            text(0, 95, "New card", 37)
        );
      case "done":
        if (ending === "message") return phone("Voicemail", at(398, 174, locked), "PIN stays private");
        if (ending === "silent") return phone("Call ended", at(398, 177, locked), "Nothing shared");
        if (ending === "checked") return phone("My bank", at(398, 177, tick), "Call checked");
        if (ending === "safe")
          return at(
            396,
            194,
            rect(-135, -70, 270, 177, "#673b2d", 21) +
              at(-6, -78, card, 1.17) +
              rect(-135, -29, 270, 142, "#ac4803", 16) +
              rect(58, 12, 89, 57, "#6d2812", 12) +
              rect(72, 28, 24, 24, gold, 12) +
              text(-30, 51, "Wallet", 35, white)
          );
        return phone("Blocked", at(398, 169, barred), "No payment");
    }
  }
  /**
   * Keep the player and the practice label in sight even on a direct round. The large phone is the one in the player's hand.
   * Someone who was asked for help is there from then on.
   */
  function scene() {
    const { step, ending, together } = state,
      calling = step !== "mail" && ending !== "safe";
    return (
      home +
      person("Player", step === "verify" ? 92 : 122, 336, 255, false, calling ? "phone" : undefined) +
      (together ? person("Nia", 645, 336, 255) : "") +
      rect(13, 16, 193, 56, ink, 12) +
      text(110, 55, "Practice", 33, white) +
      display()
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
    if (!began) hobbyPlay.played("strange-call");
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
