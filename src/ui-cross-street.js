/** ui-cross-street.js — Touch the curb, pole, signal, traffic and crosswalk or use their matching buttons. */
function openCrossStreet() {
  "use strict";
  const C = crossStreet,
    { stage, side, keys, tell } = hobbyPlay.open("Cross the street", "cross-street");
  const draw = hobbyPlay.travelPicture(stage, keys, act);
  const title = el("h3"),
    source = el("p", undefined, "kit-sources"),
    link = el("a", "NHTSA pedestrian safety");
  link.href = "https://www.nhtsa.gov/road-safety/pedestrian-safety";
  link.target = "_blank";
  link.rel = "noopener";
  source.append(link);
  side.append(title, source);
  let firstRound = 0;
  let state = C.start();

  /** The crosswalk can be touched even while waiting, without a label, so an early tap can explain why to stay. */
  function targets(v) {
    const go = {
      id: "go",
      name: v.midway ? "Go to the other side" : "Cross",
      tag: v.action === "go" ? "Go" : "",
      x: 205,
      y: 130,
      w: 260,
      h: 180,
      tx: 335
    };
    const lane = (id, name, tag, x) => ({ id, name, tag, x: x + 8, y: 165, w: 184, h: 262, ty: 369 });
    switch (v.action) {
      case "stop":
        return [{ id: "stop", name: "Stop at the curb", tag: "Stop", x: 200, y: 310, w: 270, h: 124 }, go];
      case "press":
        return [{ id: "press", name: "Press the button", tag: "Press", x: 470, y: 170, w: 232, h: 212, tx: 556, ty: 310 }, go];
      case "wait":
        return [
          v.car === "turning"
            ? lane("wait", "Wait for the car", "Wait", 0)
            : { id: "wait", name: "Wait for the signal", tag: "Wait", x: 470, y: 8, w: 242, h: 318, tx: 556, ty: 286 },
          go
        ];
      case "left":
      case "right":
        return [lane("left", "Look left", "←", 0), lane("right", "Look right", "→", 520), go];
      case "check":
        return [lane("check", "Check for cars", "Look", 0), go];
      case "go":
        // The label is where the next steps lead: the stripes, then the other side.
        return [v.midway ? { ...go, y: 60, h: 250, ty: 98 } : { ...go, h: 298, ty: 391 }];
      case "next":
        return [{ id: "next", name: v.last ? "Try again" : "Next corner", tag: v.last ? "Again" : "Next", x: 200, y: 280, w: 270, h: 150 }];
    }
  }
  /** The player's own character comes along the sidewalk, waits at the curb and crosses. Farther away is smaller. */
  function player(v) {
    const [x, floor, tall] = v.across
      ? [335, 247, 104]
      : v.midway
        ? [335, 292, 144]
        : state.step === "curb"
          ? [130, 366, 200]
          : [335, 352, 186];
    return hobbyPlay.person("Player", x, floor, tall);
  }
  /** No clock moves anyone. */
  function show() {
    const v = C.view(state);
    const art =
      outdoorArt.draw("crossing", "day", "none", "", undefined, v) +
      '<rect y="360" width="720" height="76" fill="#e1ceb0"/>' +
      (v.crowd ? hobbyPlay.person("Drew", 252, 284, 138) + hobbyPlay.person("Casey", 420, 294, 144) : "") +
      player(v);
    title.textContent = state.round + 1 + " of " + C.rounds.length + " · " + C.rounds[state.round];
    source.hidden = !(v.across && v.last);
    const signal = v.walk ? "Walking person lit." : "Hand lit.";
    const traffic = v.car === "turning" ? "A car is turning." : v.car === "stopped" ? "The car has stopped." : "No cars.";
    const message = ["curb", "pole", "hand"].includes(state.step) ? "Can we cross together?" : "";
    draw([title.textContent, signal, traffic, v.words].join(" "), art, targets(v), message);
    tell(v.words);
  }
  /** Use the same rules for the picture and the buttons. */
  function act(id) {
    const next = C.choose(state, id);
    if (next.note) return tell(next.note);
    if (state.step === "curb" && state.round === firstRound) hobbyPlay.played("cross-street");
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
