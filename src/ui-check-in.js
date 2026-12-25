/** ui-check-in.js — A clinic desk and waiting room with private, non-speaking ways to take a turn. */
function openCheckIn() {
  "use strict";
  const C = checkInTrip,
    { stage, side, keys, tell } = hobbyPlay.open("Check in for a visit", "check-in");
  const draw = hobbyPlay.travelPicture(stage, keys, act),
    title = el("h3"),
    note = el("p");
  side.append(title, note);
  let firstRound = 0;
  let state = C.start(0, hobbyPlay.playerWheels());
  const tap = (id, name, tag, x, w, y = 108) => ({ id, name, tag, x, y, w, h: 428 - y, ty: 390 });
  /** Both ways to communicate lead to the same next question. */
  function targets(v) {
    const chair = tap("chair", v.wheels ? "Wait by the chairs" : "Take a chair", v.wheels ? "By chairs" : "Chair", 8, 275);
    const enter = tap("go", "Go in", "Go in", 411, 294, 40);
    switch (state.step) {
      case "arrive":
        return [tap("desk", "Go to the desk", "Desk", 412, 300, 66), chair];
      case "name":
        return [tap("say", "Say my name", "Say it", 8, 291), tap("card", "Show my card", "Card", 413, 299)];
      case "birth":
        return [tap("say", "Say my birthday", "Say it", 8, 291), tap("write", "Write it down", "Write", 413, 299)];
      case "where":
        return [chair, tap("plant", v.wheels ? "Wait by the plant" : "Stand by the plant", "Plant", 284, 226)];
      case "rosa":
        return [tap("wait", "Wait for my turn", "Wait", 8, 391), enter];
      case "called":
        return [enter];
      case "long":
        return [tap("ask", "Ask how long or show a card", "Ask", 412, 300, 58), tap("wait", "Keep waiting", "Wait", 8, 313)];
      case "time":
        return [
          tap("here", "Wait here", "Here", 8, 210),
          tap("quiet", "Wait somewhere quiet", "Quiet", 222, 220),
          tap("day", "Come another day", "New date", 448, 264)
        ];
      case "form":
        return [tap("ask", "Ask what it says or show a card", "Ask", 395, 317, 32), tap("sign", "Sign it", "Sign", 8, 296, 24)];
      case "decide":
        return [
          tap("sign", "Sign it", "Sign", 8, 220, 40),
          tap("trust", "Ask someone I trust", "Get help", 237, 226),
          tap("no", "Not today", "Not today", 472, 240)
        ];
      case "done":
        return [tap("next", v.last ? "Try again" : "Next round", v.last ? "Again" : "Next", 205, 307)];
    }
  }
  const person = hobbyPlay.person,
    ink = "#18364a";
  const box = (x, y, w, h, c, r = 8) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
  const text = (x, y, t, s = 32, c = ink) =>
    `<text x="${x}" y="${y}" font-size="${s}" fill="${c}" font-weight="700" text-anchor="middle">${t}</text>`;
  const room =
    sceneWithPeople("clinic", "check-in-room", [], { phase: "day", season: "none" }).innerHTML + box(0, 358, 720, 78, "#c5af96", 0);
  const desk =
    '<svg width="720" height="160" overflow="hidden" viewBox="0 0 720 160">' +
    person("Dana", 520, 234, 215) +
    "</svg>" +
    box(429, 162, 276, 82, "#916141", 2) +
    box(422, 160, 290, 16, "#67472e", 4) +
    box(466, 184, 133, 48, "#fff8df") +
    text(532, 219, "Dana");
  const pen =
    '<path d="M0 0L60 -60" stroke="#18364a" stroke-width="16"/><path d="M2 -2L50 -50" stroke="#e9a32f" stroke-width="10"/><path d="M-10 10L-4 -6L6 4Z" fill="#18364a"/>';
  /** A card with only a symbol and a paper with a line. Neither can show private information. */
  function card(write) {
    return (
      box(469, 245, 179, 100, ink, 12) +
      box(474, 250, 169, 90, "#fffaf0", 9) +
      (write
        ? box(489, 318, 133, 4, ink) + '<g transform="translate(559 312)">' + pen + "</g>"
        : '<circle cx="517" cy="280" r="17" fill="#347471"/>' +
          box(490, 299, 54, 28, "#347471", 13) +
          box(556, 273, 69, 8, ink) +
          box(556, 291, 49, 8, ink))
    );
  }
  const talk =
    box(56, 243, 161, 88, ink, 23) +
    '<path d="M89 314L76 347L125 320Z" fill="#18364a"/>' +
    [100, 138, 176].map(x => `<circle cx="${x}" cy="288" r="10" fill="white"/>`).join("");
  /** The mark appears only after the player gives permission. */
  function form(signed) {
    return (
      box(24, 31, 188, 253, ink) +
      box(31, 38, 174, 239, "#fffaf0") +
      box(80, 17, 83, 33, "#357a78") +
      text(118, 94, "Form", 34) +
      [0, 1, 2].map(i => box(47, 117 + i * 23, i === 2 ? 92 : 138, 8, "#8fa9b3")).join("") +
      box(48, 246, 138, 4, ink) +
      (signed
        ? '<path d="M76 207L106 231L159 179" fill="none" stroke="#247260" stroke-width="13" stroke-linecap="round"/>'
        : '<g transform="translate(108 233)">' + pen + "</g>")
    );
  }
  const message = (words, x = 145, y = 23, w = 260) => box(x - w / 2, y, w, 68, ink, 18) + text(x, y + 46, words, 32, "white");
  /** Leave a clear space beside the chairs for either kind of wheelchair. */
  function scene(v) {
    const { step, ending } = state,
      byPlant = v.place === "plant",
      waiting = ["rosa", "long", "called"].includes(step);
    const quiet = step === "called" && v.place === "quiet";
    const isForm = step === "form" || step === "decide" || ["sign", "no", "trust"].includes(ending);
    const player =
      waiting && !byPlant
        ? v.wheels
          ? person("Player", 363, 337, 237)
          : person("Player", 145, 286, 220, true)
        : person("Player", byPlant && waiting ? 356 : 378, 346, 228);
    let art = room + (quiet ? "" : desk);
    if (quiet)
      art +=
        box(0, 0, 720, 253, "#dcece7", 0) +
        box(0, 241, 720, 14, "#86aaab", 0) +
        box(36, 152, 213, 119, "#347471", 22) +
        box(39, 254, 210, 29, "#24506a") +
        message("Quiet spot") +
        person("Dana", 645, 323, 212);
    if (step === "rosa") art += person("Rosa", 67, 286, 215, true) + message("Rosa?", 489, 261, 214);
    if (step === "called") art += message("Your turn", quiet ? 465 : 540, quiet ? 67 : 262, 246);
    if (step === "name" || step === "birth") art += talk + card(step === "birth");
    if (step === "long") art += message("How long?", 556, 266, 252);
    if (step === "time") art += message("20 minutes", 156, 44, 285);
    if (isForm) art += form(ending === "sign");
    if (step === "form") art += message("What is it?", 548, 266, 258);
    if (ending === "trust") art += person("Lena", 248, 331, 216);
    if (ending === "day") art += message("New date", 158, 44, 265);
    return art + player;
  }
  /** Keep short communication prompts visible without suggesting that anyone should type their details. */
  function show() {
    const v = C.view(state);
    title.textContent = state.round + 1 + " of 3 · " + C.rounds[state.round];
    note.textContent =
      {
        name: "Use a pretend name.",
        birth: "No real date is needed.",
        long: "You can show “How long?”",
        form: "You can show “What does it say?”"
      }[state.step] || "";
    note.hidden = !note.textContent;
    const message = {
      arrive: "I’m here for my appointment.",
      name: "I’d like to show you my card.",
      birth: "Can I write that down?",
      long: "How much longer will it be?",
      time: "Is there somewhere quieter I can wait?",
      form: "Can you explain this form, please?",
      decide: "I’d like more time to think before I sign."
    }[state.step];
    draw([title.textContent, v.words, note.textContent].join(" "), scene(v), targets(v), message);
    tell(v.words, note.textContent);
  }
  /** The same choices work by picture, button or switch. */
  function act(id) {
    const next = C.choose(state, id);
    if (next.note) return tell(next.note);
    if (state.round === firstRound && !state.waited && ["arrive", "long", "form"].includes(state.step)) hobbyPlay.played("check-in");
    state = next.state;
    show();
  }
  hobbyPlay.pickRound(keys, C.rounds, round => {
    firstRound = round;
    state = C.start(round, hobbyPlay.playerWheels());
    show();
  });
  show();
}
