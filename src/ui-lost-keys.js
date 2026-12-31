/** ui-lost-keys.js — The front of a small apartment building in the evening, at night and by day: the player's door with its mat, Omar's door next to it, a street lamp, and inside, the entry with a key hook and a sign on the door. */
/** @param {number} [round] Which situation to open with, from 0. */
function openLostKeys(round) {
  "use strict";
  const { person, caller, playerWheels } = hobbyPlay,
    onWheels = playerWheels(),
    { ink, paper, gold, teal, rect, circle, line, words, room, sheet, says, bigPhone, sign } = tripArt;
  const me = (x, doing) => person("Player", x, 339, 243, false, doing),
    friend = (name, x, doing) => person(name, x, 339, 243, false, doing),
    handY = onWheels ? 268 : 232;
  const green = "#0c7078";

  /** A key lying flat, pointing right, with its round top at x, y. */
  const key = (x, y, c = gold) =>
    '<g data-keep="key"><!--prop:key-->' +
    circle(x, y, 13, ink) +
    circle(x, y, 10, c) +
    circle(x, y, 4, ink) +
    rect(x + 10, y - 4, 40, 8, c, 3) +
    rect(x + 36, y + 3, 6, 9, c, 2) +
    rect(x + 46, y + 3, 4, 7, c, 2) +
    "</g>";
  /** A door from the outside: shut with a number above it and a mat below, or open to a lit hall. */
  const door = (x, number, open = false) =>
    rect(x - 8, 92, 136, 250, ink, 8) +
    (open
      ? rect(x, 100, 120, 240, "#fee3a5", 4) + rect(x, 100, 26, 240, green, 4)
      : rect(x, 100, 120, 240, green, 4) + rect(x + 16, 120, 88, 90, "#03838d", 4) + circle(x + 100, 230, 7, gold)) +
    rect(x + 40, 64, 40, 24, paper, 4) +
    words(x + 60, 83, number, 20) +
    rect(x - 12, 336, 144, 10, "#845626", 4);
  /** The street side: a brick wall, a dark window, two doors and a lamp that glows after dark. */
  function outside({ time = "evening", mine = false, omars = false, box = false } = {}) {
    const sky = { day: "#bfe6fe", evening: "#f1c49a", night: "#444d85" }[time],
      wall = time === "night" ? "#884f39" : "#b5765b";
    return (
      rect(0, 0, 720, 436, sky) +
      rect(0, 30, 720, 312, wall) +
      [80, 140, 200, 260, 320].map(y => line(`M0 ${y}H720`, "rgba(0,0,0,.09)", 3)).join("") +
      rect(36, 118, 150, 110, ink, 6) +
      rect(44, 126, 134, 94, time === "night" ? "#262c5f" : "#62cbfa", 3) +
      line("M111 126V220", ink, 5) +
      door(250, "4", mine) +
      door(560, "5", omars) +
      (box ? rect(392, 196, 34, 46, "#476885", 6) + [206, 218, 230].map(y => line(`M401 ${y}h16`, "#c2eaf1", 3)).join("") : "") +
      (time === "night" ? circle(470, 64, 60, "rgba(255,214,120,.28)") : "") +
      line("M470 342V70", "#373f74", 9) +
      rect(452, 46, 36, 26, time === "night" ? "#ffe08b" : "#e8eef0", 8) +
      rect(0, 338, 720, 98, "#d1c0a8")
    );
  }
  /** A small bag at the player's hand. */
  const bag = x => line(`M${x + 26} ${handY + 10}q14 -22 28 0`, ink, 4) + rect(x + 18, handY + 8, 46, 38, "#8a5a3c", 8);
  /** Inside, by the front door: a plain wall, a hook rail and the back of the door, with or without its sign. */
  const entry = (sign = false, keysOnHook = false) =>
    rect(0, 0, 720, 436, "#f7e5c5") +
    rect(0, 340, 720, 96, "#c6a37e") +
    rect(0, 330, 720, 12, "#e1c99f") +
    rect(482, 92, 146, 250, ink, 8) +
    rect(490, 100, 130, 240, green, 4) +
    circle(504, 230, 7, gold) +
    (sign ? rect(510, 130, 90, 54, paper, 6) + words(555, 165, "Keys?", 22) : "") +
    rect(398, 150, 64, 14, "#845626", 5) +
    line("M412 164v14M448 164v14", ink, 4) +
    (keysOnHook ? key(414, 196) : "");

  /** Round 1: no keys, a stranger's offer, and somewhere warm to wait. */
  function atTheDoor({ step, how, ending }) {
    if (step === "bag") return outside() + me(170, "think") + bag(170);
    if (step === "who") return outside() + me(170, "think") + friend("Kofi", 560) + says("I can open that!", 560, 100);
    if (step === "waiting")
      return (
        outside() +
        sign("Café, that way", rect(596, 32, 112, 28, paper, 8) + words(652, 53, "Café →", 20)) +
        me(170, "think") +
        bag(170) +
        caller(how === "walt" ? "Walt" : "Robin", 392, 10)
      );
    if (ending === "omar") return room("kitchen", "#b3c896") + me(200, "cup") + friend("Omar", 440, "cup");
    if (ending === "cafe")
      return (
        room("cafe", "#c79869") +
        me(220, "cup") +
        sheet(500, 10, 200, 90, words(600, 48, how === "walt" ? "Walt" : "Robin", 22) + words(600, 82, "Here!", 28))
      );
    // The key goes from the helper's hand to the player: Robin hands over the spare, Walt holds the building key.
    return how === "walt"
      ? outside({ mine: true }) + me(170, "wave") + friend("Walt", 450) + key(470, 236)
      : outside({ mine: true }) + me(170, "wave") + friend("Robin", 300) + key(248, 232);
  }

  /** Round 2: finding a locksmith, the price on the phone, and ID both ways. */
  /** Andre's text, in the corner once he has sent it. */
  const quoteCard = quote => (quote ? sheet(8, 6, 176, 78, words(96, 36, "Andre’s text", 16) + words(96, 66, "$95 in all", 24)) : "");
  /** Andre holding up his card with his photo. */
  const card = x => rect(x, 150, 74, 50, paper, 6) + circle(x + 18, 170, 9, "#8a6a52") + line(`M${x + 34} 166h30M${x + 34} 182h24`, ink, 4);

  /** The locksmith round: calling, hearing the price first, waiting and the ending. */
  function aLocksmith({ step, ending, omar, quote }) {
    if (step === "call") return outside({ time: "night", omars: true }) + me(170, "think") + friend("Omar", 500);
    if (step === "price")
      return (
        outside({ time: "night" }) +
        me(104, "think") +
        bigPhone(
          "Call",
          teal,
          words(458, 150, "Main Street Locks", 34) + words(458, 200, "555-0142", 30) + words(458, 250, "Andre answered", 26)
        )
      );
    if (step === "quote")
      return (
        outside({ time: "night" }) +
        me(104, "think") +
        bigPhone(
          "Call",
          teal,
          words(458, 150, "Main Street Locks", 34) + words(458, 210, "$95 in all", 40) + words(458, 256, "at night", 26)
        )
      );
    if (step === "written")
      return (
        outside({ time: "night" }) +
        me(104, "think") +
        bigPhone(
          "Andre",
          teal,
          words(458, 130, "Main Street Locks", 28) + words(458, 180, "Open a door at night:", 26) + words(458, 236, "$95 in all", 40)
        )
      );
    if (step === "wait")
      return (
        outside({ time: "night" }) + quoteCard(quote) + me(170, "think") + rect(586, 128, 68, 52, "#ffe08b", 4) + caller("Andre", 392, 10)
      );
    const toolbox = rect(476, 300, 66, 40, "#c41c1e", 6) + line("M492 300v-10h34v10", ink, 4),
      neighbor = omar ? friend("Omar", 615) : "";
    if (step === "door")
      return (
        outside({ time: "night" }) +
        quoteCard(quote) +
        me(170) +
        friend("Andre", 430) +
        toolbox +
        neighbor +
        says("Can I see your ID?", 430, 100)
      );
    if (step === "his")
      return outside({ time: "night" }) + quoteCard(quote) + me(170, "think") + friend("Andre", 430) + toolbox + neighbor + card(452);
    if (step === "change")
      return (
        outside({ time: "night" }) +
        quoteCard(quote) +
        me(170, "think") +
        friend("Andre", 430) +
        toolbox +
        neighbor +
        says("It’ll be $150.", 430, 100)
      );
    if (ending === "no") return outside({ time: "night", omars: true }) + me(380) + friend("Omar", 520, "wave");
    if (ending === "keep" || ending === "stop")
      return outside({ time: "night" }) + me(170) + friend("Andre", 600) + (omar ? friend("Omar", 470) : "");
    return (
      outside({ time: "night", mine: true }) +
      quoteCard(quote) +
      me(170, "wave") +
      friend("Andre", 440) +
      neighbor +
      sheet(584, 6, 128, 84, words(648, 60, ending === "agree" ? "$150" : "$95", 32))
    );
  }

  /** Round 3: a lock changed, a spare with someone you trust, and a way to remember. */
  function newKeys({ step, how, ending }) {
    if (step === "tell")
      return (
        outside({ time: "day" }) +
        me(170, "think") +
        friend("Walt", 470) +
        sheet(548, 6, 164, 84, key(580, 48) + rect(636, 34, 60, 30, paper, 6) + words(666, 56, "Apt 4", 16))
      );
    if (step === "spare")
      return outside({ time: "day", box: true }) + me(170) + key(206, handY + 16) + key(214, handY + 34) + friend("Robin", 560);
    // On the key-box path, a card shows where the box is. It shows no code.
    if (step === "remember")
      return (
        entry() +
        me(220, "think") +
        bag(220) +
        (how === "box"
          ? sheet(
              20,
              20,
              190,
              120,
              rect(44, 40, 40, 56, "#476885", 6) +
                [52, 66, 80].map(y => line(`M54 ${y}h20`, "#c2eaf1", 3)).join("") +
                words(146, 64, "By the", 18) +
                words(146, 88, "front door", 18)
            )
          : friend("Robin", 334))
      );
    if (ending === "hook") return entry(false, true) + me(220, "wave");
    if (ending === "clip") return entry() + me(220, "wave") + bag(220) + key(238, handY + 30);
    return entry(true) + me(220, "wave") + bag(220);
  }

  hobbyPlay.conversation({
    id: "lost-keys",
    title: "I lost my keys",
    round,
    trip: lostKeysTrip,
    scene: state => [atTheDoor, aLocksmith, newKeys][state.round](state),
    source: ["Hiring a locksmith, from Wisconsin consumer protection", "https://datcp.wi.gov/Pages/Publications/HiringALocksmith470.aspx"],
    /** The safety note beside the scene, which changes with the round and step. */
    reminder: ({ round }) =>
      [
        "If you’re locked out, call someone who has a spare key, or the people who run your building. Wait somewhere warm and safe.",
        "Ask a locksmith the price before they come. Ask for their ID, and expect them to ask for yours.",
        "If lost keys had your address on them, tell the building so the lock can be changed. Give a spare to someone you trust."
      ][round]
  });
}
