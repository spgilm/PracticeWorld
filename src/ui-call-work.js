/** ui-call-work.js — I can’t come in today with the player's own character, touch targets and keyboard choices. */
function openCallWork() {
  "use strict";
  const trip = callWorkTrip,
    { stage, side, keys, tell, dialog } = hobbyPlay.open("I can’t come in today", "call-work");
  const draw = hobbyPlay.travelPicture(stage, keys, act),
    title = el("h3"),
    story = button("Call in sick", () =>
      practiceDoors.bring("stories", () => {
        dialog.close();
        openSkillsPractice("skill-sick");
      })
    );
  story.dataset.scan = "true";
  side.append(title);
  side.append(el("p", "Practice only. Nothing is sent."));
  let state = trip.start(),
    began = false;
  const tap = (id, name, tag, x, w, y = 128) => ({ id, name, tag, x, w, y, h: 428 - y, ty: 388 });
  const person = hobbyPlay.person,
    ink = "#16344c",
    white = "#fffef7",
    gold = "#ffd060",
    teal = "#13685f";
  const rect = (x, y, w, h, c, r = 6) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
  const text = (x, y, t, s = 32, c = ink) =>
    `<text x="${x}" y="${y}" font-size="${s}" font-weight="700" text-anchor="middle" fill="${c}">${t}</text>`;
  const at = (x, y, art, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${art}</g>`;

  /** The short labels in the picture stay paired with the full answer in the button list. */
  function targets(last) {
    switch (state.step) {
      case "wake":
        return [
          tap("go", "Go to work", "Go in", 8, 185, 277),
          tap("tell", "Tell work", "Tell work", 212, 266, 101),
          tap("rest", "Go back to sleep", "Sleep", 502, 211, 201)
        ];
      case "method":
        return [
          tap("call", "Call Sofia", "Call", 9, 166, 265),
          tap("text", "Text Sofia", "Text", 208, 204, 238),
          tap("with", "Ask someone to call with me", "With help", 437, 274, 243)
        ];
      case "details":
        return [
          tap("sick", "I’m sick today", "I’m sick", 111, 265, 241),
          tap("all", "Tell her everything about it", "Everything", 388, 294, 260)
        ];
      case "stop":
        return [tap("wait", "Wait and say nothing", "Wait", 32, 248, 173), tap("text", "Text Sofia", "Text Sofia", 376, 313, 12)];
      case "arrive":
        return [
          tap("clock", "Clock in", "Clock in", 176, 238, 124),
          tap("sorry", "Say sorry again and again", "Sorry again", 420, 296, 259)
        ];
      case "wedding":
        return [
          tap("ask", "Ask now for Friday off", "Ask now", 192, 255, 112),
          tap("home", "Just stay home that day", "Stay home", 456, 258, 211)
        ];
      case "morning":
        return [
          tap("yes", "Yes, I can work in the morning", "Yes", 7, 159, 259),
          tap("again", "Ask for the whole day again", "All day", 226, 223, 250),
          tap("help", "Ask someone to help me ask", "Help", 503, 203, 256)
        ];
      case "done":
        return [tap("next", last ? "Start again" : "Next round", last ? "Again" : "Next", 247, 227, 269)];
    }
  }
  const room = (kind, c) =>
    sceneWithPeople(kind, "notify-" + kind, [], { phase: "day", season: "none" }).innerHTML + rect(0, 358, 720, 78, c, 0);
  const home = room("home", "#c3ac92"),
    work =
      room("breakroom", "#e6dfd1") +
      '<circle cx="414" cy="52" r="18" fill="#fffef7"/><path d="M429 52H414L405 46" stroke="#16344c" stroke-width="4" fill="none"/>',
    sign = (x, y, w, words) => rect(x, y, w, 65, ink, 12) + text(x + w / 2, y + 45, words, 34, white);
  const day =
    rect(-89, -80, 178, 160, ink, 14) +
    rect(-82, -73, 164, 146, white, 9) +
    rect(-82, -73, 164, 48, "#a23846", 7) +
    text(0, -39, "Friday", 34, white) +
    '<path d="M-10 21A24 24 0 1 1 -10 20M34 21A24 24 0 1 1 34 20" stroke="#a76a15" stroke-width="9" fill="none"/>';
  const clock =
    rect(-84, -76, 168, 152, ink, 17) +
    rect(-73, -64, 146, 57, "#dbfcf2") +
    text(0, -22, "10:15", 41) +
    rect(-58, 11, 116, 50, gold, 9) +
    text(0, 49, "IN", 37);
  const bubble = hobbyPlay.bubble;
  /** Sofia's picture is a contact on the practice phone. The player stays outside it. */
  function phone(x, label) {
    return at(
      x,
      10,
      rect(-139, 0, 278, 327, ink, 35) +
        rect(-128, 10, 256, 307, "#e3f6f5", 25) +
        rect(-33, 19, 66, 9, ink) +
        text(0, 72, "Sofia", 44) +
        person("Sofia", 0, 251, 233) +
        rect(-119, 261, 238, 49, teal, 12) +
        text(0, 297, label, 32, white)
    );
  }
  /** Home, the same stop as Ride the bus, then the time clock from Start my shift. */
  function scene() {
    const { step, round, how, answer } = state;
    if (step === "stop")
      return (
        outdoorArt.draw("stop") +
        rect(0, 358, 720, 78, "#d9cfc0", 0) +
        phone(536, "15 min late") +
        person("Player", 151, 339, 224, false, "phone") +
        sign(17, 7, 323, "Bus delayed")
      );
    if (round === 1)
      return (
        work +
        person("Player", 99, 339, 257) +
        person("Sofia", 559, 339, 268) +
        at(294, 227, clock) +
        (step === "done" ? bubble("Thanks!", 454, 37, 207, 544, 142) : "")
      );
    const helped = how === "with" || answer === "help";
    let art =
      home +
      person("Player", step === "details" ? 78 : 125, 339, 244, false, "phone") +
      (step === "details" ? "" : sign(11, 16, 208, "Practice"));
    if (helped) art += person("Nia", step === "details" ? 263 : 618, 339, 243);
    if (step === "wake")
      return (
        art +
        phone(360, "Work at 10") +
        at(592, 188, rect(-87, -58, 174, 116, ink, 17) + rect(-80, -50, 160, 100, white, 10) + text(0, 15, "8:00", 48))
      );
    if (step === "method") return art + phone(370, "Tell work");
    if (step === "details")
      return art + phone(526, { call: "Call", text: "Text", with: "With help" }[how]) + bubble("I’m sick.", 28, 12, 216, 92, 161);
    if (step === "wedding") return art + phone(352, "Day off") + at(603, 201, day);
    if (step === "morning") return art + phone(367, "Friday") + bubble("Morning?", 479, 52, 228, 413, 119);
    if (round === 0) return art + phone(373, "Reply") + bubble("Rest up.", 484, 12, 220, 416, 134);
    return (
      art + phone(360, answer === "yes" ? "Morning" : "Day off") + (helped ? "" : at(606, 214, day)) + bubble("OK.", 530, 13, 131, 405, 108)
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
    if (!began) hobbyPlay.played("call-work");
    began = true;
    state = next.state;
    show();
  }
  hobbyPlay.pickRound(keys, trip.rounds, round => {
    state = trip.start(round);
    show();
  });
  show();
}
