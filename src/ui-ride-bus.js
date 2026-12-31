/**
 * ui-ride-bus.js — A bus stop and interior with matching picture, keyboard and switch choices.
 * @param {"on"|"off"} [part] Starts at getting on or getting off, when someone comes from that step of My day.
 */
function openRideBus(part) {
  "use strict";
  const R = rideBus,
    { stage, side, keys, tell, dialog } = hobbyPlay.open("Ride the bus", "ride-bus");
  const draw = hobbyPlay.travelPicture(stage, keys, act);
  const wheels = hobbyPlay.playerWheels();
  let state = R.startAt(part, wheels);
  const heading = el("h3"),
    location = el("p"),
    /** Opens the story about missing a bus stop, once the stories are loaded. */
    story = button("I missed my bus stop", () =>
      /** Closes this practice and opens the story. */
      practiceDoors.bring("stories", () => {
        dialog.close();
        openSkillsPractice("skill-missed-stop");
      })
    );
  story.dataset.scan = "true";
  side.append(heading, location);
  const target = (id, name, tag, x, w, y = 95, h = 330, ty = 371) => ({ id, name, tag, x, y, w, h, ty });
  const pole = wheels ? target("pole", "The space by the pole", "By pole", 468, 200) : target("pole", "Hold a pole", "Pole", 468, 200);
  const next = target("ride", "Go to the next stop", "Go on", 5, 335, 232, 196);
  const ring = target("ring", "Ring the red button", "Ring", 454, 230, 87, 339);
  const ready = target("ready", "Get ready to get off", "Ready", 5, 335, 232, 196);
  /** The day things change (521–525): the same large areas, with the changed choices. */
  function changedTargets(v) {
    const follow = target("follow", "Follow the sign to the corner stop", "Corner", 16, 306);
    if (state.step === "moved")
      return state.asked ? [follow] : [follow, target("ask", "Ask the driver of bus 1", "Ask", 345, 370, 60, 372)];
    if (state.step === "board" && v.full)
      return [
        target("wait", "Wait for the next 7", "Wait", 16, 306),
        ...(state.asked ? [] : [target("ask", "Ask the driver about the next bus", "Ask", 345, 370, 60, 372)])
      ];
    if (state.step === "ride") return [ready, ring];
  }
  /** The large areas include the object itself and its label. */
  function targets(v) {
    if (v.trip.changes && changedTargets(v)) return changedTargets(v);
    switch (state.step) {
      case "stop":
        return [target("watch", "Look for my bus", "Look", 28, 420, 42, 381)];
      case "board":
        return [
          target("wait", "Let this bus go", "Wait", 16, 306),
          target("board", "Get on bus " + state.bus, "Get on", 345, 370, 60, 372)
        ];
      case "pay":
        return [target("pay", "Tap my card", "Tap", 184, 375, 32, 398)];
      case "settle":
        return [
          target(
            "usual",
            (v.trip.taken ? "Usual " : "My usual ") + (wheels ? "place" : "seat") + (v.trip.taken ? ", taken" : ""),
            v.trip.taken ? "Taken" : "Usual",
            6,
            180
          ),
          target("seat", wheels ? "The space by the window" : "A free seat", wheels ? "Window" : "Seat", 211, 213),
          pole
        ];
      case "ride":
        return state.missed ? [ring] : [next, ring];
      case "rang":
        return [next];
      case "door":
        return [target("off", "Get off at " + v.here, "Get off", 526, 192, 26, 407)];
      case "done":
        return [target("next", state.round ? "Ride again" : "Try the next ride", state.round ? "Again" : "Next", 212, 296, 215, 211)];
    }
  }

  // Only the fictional stops and numbers from travel.js are used on signs.
  const sign = (x, y, w, words, color = "#17344a", size = 36) =>
    `<rect x="${x}" y="${y}" width="${w}" height="72" rx="12" fill="${color}" stroke="white" stroke-width="4"/><text x="${x + w / 2}" y="${y + 36 + size * 0.34}" font-size="${size}" font-weight="700" fill="white" text-anchor="middle">${words}</text>`;
  const reader =
    '<rect x="298" y="52" width="148" height="210" rx="19" fill="#18344a" stroke="white" stroke-width="6"/><rect x="315" y="75" width="114" height="60" rx="9" fill="#9de2d3"/><path d="M353 112l14 -18 15 18m-15 -18v27" fill="none" stroke="#15394c" stroke-width="7"/><g transform="rotate(-13 347 210)"><rect x="222" y="151" width="191" height="112" rx="13" fill="#f6c65d" stroke="#18344a" stroke-width="6"/><path d="M224 184h187" stroke="#18344a" stroke-width="21"/><circle cx="373" cy="228" r="16" fill="#136d77"/></g>';
  // The picture is taller than the scenes, so the sidewalk and the floor go on under the labels.
  const under = color => `<rect y="358" width="720" height="78" fill="${color}"/>`;
  const inside = sceneWithPeople("busride", "ride-interior", [], { phase: "day", season: "none" }).innerHTML + under("#74848e");
  /** Where the player is on the bus: on a seat, by the pole, or in their own chair. */
  const onBoard = { usual: [56, 292, true], seat: [344, 292, true], pole: [486, 346, false] };
  /** A rounded card at x, y. */
  const card = (x, y, w, h, fill = "#fffaf0") =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="${fill}" stroke="#17344a" stroke-width="5"/>`;
  /** Bold centered words at x, y. */
  const words = (x, y, t, size = 26, fill = "#17344a") =>
    `<text x="${x}" y="${y}" font-size="${size}" font-weight="700" fill="${fill}" text-anchor="middle">${t}</text>`;
  const orange = "#e8762b";
  /** The usual stop sign on the pole, covered for today. */
  const covered =
    card(280, 76, 54, 50, orange) + `<path d="M292 88l30 26m0 -26l-30 26" stroke="#fff" stroke-width="6" stroke-linecap="round"/>`;
  /** The notice on the shelter (521). Read the sign shows its words large. */
  const notice = tripArt.sign(
    "Route 7 stops at the corner today.",
    card(58, 104, 204, 118, orange) +
      words(160, 144, "Route 7", 30, "#fff") +
      words(160, 176, "stops at the", 24, "#fff") +
      words(160, 206, "corner today →", 24, "#fff")
  );
  /** The temporary stop at the corner, where the 7 stops today. */
  const corner = tripArt.sign(
    "Temporary stop. Route 7.",
    `<rect x="622" y="128" width="10" height="216" fill="#4a5560"/>` +
      card(566, 44, 122, 96, orange) +
      words(627, 92, "7", 46, "#fff") +
      words(627, 126, "Temporary", 18, "#fff")
  );
  /** The rider's own card says which 7 is theirs, so the end sign can be compared with it (522). */
  const mine = card(24, 12, 300, 66) + words(174, 55, "My bus: 7 · Job Center", 24);
  /** Both chair spaces on this bus are taken (524). */
  const chair = (x, y) =>
    `<circle cx="${x}" cy="${y + 40}" r="22" fill="none" stroke="#17344a" stroke-width="6"/><path d="M${x - 8} ${y}v34h26" fill="none" stroke="#17344a" stroke-width="7" stroke-linecap="round"/><circle cx="${x - 8}" cy="${y - 12}" r="9" fill="#17344a"/>`;
  const spaces = tripArt.symbol(
    "Chairs: both spaces taken",
    card(24, 96, 300, 142) +
      words(174, 130, "Chair spaces", 26) +
      chair(102, 148) +
      chair(232, 148) +
      words(110, 226, "Taken", 22) +
      words(240, 226, "Taken", 22)
  );
  /** Inside on the changed day: the sign is dark, the driver's voice says the stop, and someone else has rung (523, 525). */
  function changedRide() {
    const dark =
      `<rect x="140" y="6" width="430" height="72" rx="12" fill="#0d1620" stroke="#fff" stroke-width="4"/>` +
      words(355, 52, "· · ·", 30, "#3c4d5c");
    const lit =
      `<rect x="580" y="6" width="132" height="72" rx="12" fill="#c62f2f" stroke="#fff" stroke-width="4"/>` +
      words(646, 36, "Stop", 22, "#fff") +
      words(646, 64, "requested", 20, "#fff");
    // The driver's voice comes from the speaker. The words say what it says.
    const speaker =
      card(8, 6, 126, 72) +
      `<path d="M30 30h14l18 -14v52l-18 -14H30z" fill="#17344a"/><path d="M74 30q10 12 0 24m12 -34q18 22 0 44m12 -54q26 32 0 64" fill="none" stroke="#17344a" stroke-width="5" stroke-linecap="round"/>`;
    // The rider's own picture strip shows the same next stop.
    const strip =
      card(20, 238, 300, 90) +
      card(32, 250, 116, 66, "#dfe6ea") +
      words(90, 290, "Square", 20) +
      `<path d="M156 283h24l-8 -8m8 8l-8 8" fill="none" stroke="#17344a" stroke-width="4" stroke-linecap="round"/>` +
      card(188, 250, 120, 66, "#ffdc76") +
      words(248, 290, "Grocery", 20);
    return dark + lit + speaker + strip + hobbyPlay.person("Kofi", 650, 346, 232, false, "up|rest");
  }
  /** Draw the actual route on the bus, the red bell and the stop the player has reached. */
  function scene(v) {
    const { step, position } = state;
    const street = kind => outdoorArt.draw(kind) + under("#d9cfc0");
    if (v.trip.changes) {
      if (step === "moved")
        return (
          street("bus") +
          covered +
          notice +
          hobbyPlay.person("Player", 330, 350, 196) +
          sign(397, 92, 222, "Bus 1", R.view({ ...state, bus: "1" }).number.color, 48) +
          (state.asked ? hobbyPlay.bubble("At the corner today.", 400, 8, 300, 420, 92) : "")
        );
      if (step === "stop" || step === "done")
        return (
          street("stop") + (step === "stop" ? covered + corner : "") + hobbyPlay.person("Player", 490, 350, 196) + sign(24, 12, 438, v.here)
        );
      if (step === "board")
        return (
          street("bus") +
          mine +
          (v.full ? spaces : "") +
          hobbyPlay.person("Player", 330, 350, 196) +
          sign(380, 92, 330, "7 · " + v.end, v.number.color, 34)
        );
    }
    if (step === "stop" || step === "done") return street("stop") + hobbyPlay.person("Player", 490, 350, 196) + sign(24, 12, 438, v.here);
    if (step === "board")
      return street("bus") + hobbyPlay.person("Player", 330, 350, 196) + sign(397, 92, 222, "Bus " + state.bus, v.number.color, 48);
    const boarding = step === "pay" || step === "settle" ? hobbyPlay.person("Player", 650, 334, 196) : "";
    if (step === "pay") return inside + reader + boarding;
    const display = step === "door" ? v.here : state.step === "rang" ? "Stop requested" : step === "ride" ? "Next: " + v.next : "";
    const [x, floor, sits] = onBoard[position] || [],
      player = position ? hobbyPlay.person("Player", x, wheels ? 346 : floor, 232, sits) : "";
    // Both poles have a red bell. Either one reaches the same action.
    const bell =
      step === "ride"
        ? [216, 570]
            .map(
              x =>
                `<g data-tap="ring" cursor="pointer"><rect x="${x - 65}" y="91" width="130" height="138" fill="transparent"/><circle cx="${x}" cy="165" r="43" fill="#b51f28" stroke="#fff" stroke-width="8"/><path d="M${x - 19} 180h38l-6 -12v-12a13 13 0 0 0 -26 0v12Z" fill="white"/><circle cx="${x}" cy="187" r="4" fill="white"/></g>`
            )
            .join("")
        : "";
    // On the changed day the display is dark during the ride, and another rider has already rung.
    const changedDay = v.trip.changes && step === "ride";
    return (
      inside +
      (v.trip.taken ? hobbyPlay.person("Walt", 56, 292, 232, true) : "") +
      boarding +
      player +
      (changedDay ? changedRide() + bell.replace(/<g data-tap="ring"[^]*?<\/g>/, "") : bell) +
      (display && !changedDay ? sign(140, 6, 430, display) : "")
    );
  }
  /** The destination stays visible even when the bus has gone too far. */
  function show() {
    const v = R.view(state);
    heading.textContent = v.route.name + " to " + v.goal;
    location.textContent = "At " + v.here;
    if (state.step === "done" && state.missed) side.append(story);
    else story.remove();
    const message = {
      moved: "Where does Route 7 stop today?",
      stop: "Does bus " + v.trip.route + " stop here?",
      board: v.full ? "When does the next bus with room for my chair come?" : "Does this bus go to the " + v.goal + " stop?",
      ride: v.trip.changes
        ? "Is the next stop " + v.goal + "?"
        : state.missed
          ? "I missed my stop. Can you help me get back to the " + v.goal + " stop?"
          : "Please let me know when we get to the " + v.goal + " stop."
    }[state.step];
    draw(heading.textContent + ". " + location.textContent + ". " + v.words, scene(v), targets(v), message);
    if (story.isConnected && keys.contains(document.activeElement)) story.focus();
    tell(v.words);
  }
  /** One rider action per turn. */
  function act(id) {
    const result = R.choose(state, id);
    if (result.note) return tell(result.note);
    if (state.step === "pay") hobbyPlay.played("ride-bus");
    state = result.state;
    show();
  }
  /** The name of each ride in the list, such as Bus 3 to the library. */
  const routes = R.trips.map((trip, i) => {
    const v = R.view(R.start(i, wheels));
    return trip.changes ? "Bus 7 when plans change" : "Bus " + trip.route + " to " + v.goal;
  });
  /** Choosing a round in the list restarts the practice at that round. */
  hobbyPlay.pickRound(keys, routes, round => {
    state = R.start(round, wheels);
    show();
  });
  show();
}
