/** ui-ride-bus.js — A bus stop and interior with matching picture, keyboard and switch choices. */
function openRideBus() {
  "use strict";
  const R = rideBus,
    { stage, side, keys, tell, dialog } = hobbyPlay.open("Ride the bus", "ride-bus");
  const draw = hobbyPlay.travelPicture(stage, keys, act);
  const wheels = hobbyPlay.playerWheels();
  let state = R.start(0, wheels);
  const heading = el("h3"),
    location = el("p"),
    story = button("I missed my bus stop", () =>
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
  /** The large areas include the object itself and its label. */
  function targets(v) {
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
  /** Draw the actual route on the bus, the red bell and the stop the player has reached. */
  function scene(v) {
    const { step, position } = state;
    const street = kind => outdoorArt.draw(kind) + under("#d9cfc0");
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
    return (
      inside +
      (v.trip.taken ? hobbyPlay.person("Walt", 56, 292, 232, true) : "") +
      boarding +
      player +
      bell +
      (display ? sign(140, 6, 430, display) : "")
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
      stop: "Does bus " + v.trip.route + " stop here?",
      board: "Does this bus go to the " + v.goal + " stop?",
      ride: state.missed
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
  const routes = R.trips.map((trip, i) => {
    const v = R.view(R.start(i, wheels));
    return "Bus " + trip.route + " to " + v.goal;
  });
  hobbyPlay.pickRound(keys, routes, round => {
    state = R.start(round, wheels);
    show();
  });
  show();
}
