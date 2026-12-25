/** ui-elevator.js — Take the elevator: the hall with its buttons, and the inside with its door and panel, by touch or by button. */
/** @param {number} [round] Which ride to open with, from 0. */
function openElevator(round) {
  "use strict";
  const E = elevatorRides,
    { stage, side, keys, tell, dialog } = hobbyPlay.open("Take the elevator", "elevator");
  const draw = hobbyPlay.travelPicture(stage, keys, act);
  const title = el("h3"),
    help = el("p", "Stay inside. Ring the alarm, call 911 and wait for professional help."),
    source = el("p", undefined, "kit-sources"),
    link = el("a", "New York City elevator safety (PDF)"),
    story = button("The elevator is out of order", () =>
      practiceDoors.bring("stories", () => {
        dialog.close();
        openSkillsPractice("skill-elevator");
      })
    );
  link.href = "https://www.nyc.gov/assets/nycha/downloads/pdf/elevator_safety_8.5x11.pdf";
  link.target = "_blank";
  link.rel = "noopener";
  source.append(link);
  story.dataset.scan = "true";
  side.append(title);
  let firstRound = round || 0;
  let state = E.start(round);

  /** What can be touched. The door is on the left or in the middle, and an area takes in the thing and its label. */
  function targets(v) {
    const out = { id: "off", name: "Get out on floor " + v.floor, tag: "Get out", x: 30, y: 60, w: 250, h: 370, ty: 392 },
      into = { id: "in", name: "Get in", tag: "Get in", x: 246, y: 60, w: 230, h: 370, ty: 392 };
    const floor = (id, x, y) => ({ id, name: "Floor " + id + ", " + E.floors[id], tag: id, x, y, w: 129, h: 104 });
    switch (state.step) {
      case "call":
        return [
          { id: "up", name: "Press Up", tag: "▲", x: 500, y: 92, w: 210, h: 126, tx: 560 },
          { id: "down", name: "Press Down", tag: "▼", x: 500, y: 222, w: 210, h: 126, tx: 560 }
        ];
      case "door":
        return [
          {
            id: "wait",
            name: v.ride.door === "full" ? "Wait for the next one" : "Let them out first",
            tag: "Wait",
            x: 6,
            y: 190,
            w: 236,
            h: 240,
            tx: 177,
            ty: 392
          },
          into
        ];
      case "room":
        return [into, { id: "wait", name: "Wait here", tag: "Wait", x: 8, y: 190, w: 230, h: 240, tx: 173, ty: 392 }];
      case "panel":
        return [floor("P", 446, 196), floor("1", 575, 196), floor("2", 446, 92), floor("3", 575, 92)];
      case "stop":
        return [{ id: "stay", name: "Stay in", tag: "Stay", x: 285, y: 90, w: 150, h: 340, ty: 392 }, out];
      case "stuck":
        // The red button is drawn with its own word.
        return [
          { id: "help", name: "Press the help button", tag: "", x: 446, y: 304, w: 258, h: 112 },
          { ...out, id: "pull", name: "Try the door", tag: "Door" }
        ];
      case "alarm":
        return [{ id: "practice", name: "Practice calling 911", tag: "Practice call", x: 10, y: 92, w: 419, h: 338, ty: 392 }];
      case "answer":
        return [
          { id: "say", name: "Say where I am", tag: "Say it", x: 16, y: 100, w: 160, h: 330, ty: 392 },
          { id: "board", name: "Say it with my talk board", tag: "Talk board", x: 181, y: 100, w: 259, h: 330, ty: 392 }
        ];
      case "help":
        return [{ id: "wait", name: "Wait inside", tag: "Wait", x: 16, y: 100, w: 424, h: 330, ty: 392 }];
      case "arrive":
        return [out];
      case "done":
        return [{ ...into, id: "next", name: v.last ? "Ride again" : "Try the next ride", tag: v.last ? "Again" : "Next" }];
    }
  }

  const box = (x, y, w, h, fill, more = "") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" ${more}/>`,
    text = (x, y, size, words, fill = "#17344a", more = 'text-anchor="middle"') =>
      `<text x="${x}" y="${y}" font-size="${size}" font-weight="700" fill="${fill}" ${more}>${words}</text>`;
  const LINE = 'stroke="#17344a" stroke-width="5"';
  /** Every floor has a wall of its own color, so it looks like another place when the door opens. */
  const WALL = { P: "#cfd3d6", 1: "#eadfc9", 2: "#d3e6e2", 3: "#dcdcf0" };
  const people = list => list.map(([name, x, floor, tall]) => hobbyPlay.person(name, x, floor, tall)).join("");
  /** The two halves of a closed door, or their edges when it is open. */
  function halves(x, y, w, h, open) {
    const part = open ? 16 : w / 2;
    return [x, x + w - part]
      .map(
        at =>
          box(at, y, part, h, "#bccad3", 'stroke="#5b7080" stroke-width="3"') +
          box(at + part * 0.22, y + 12, part * 0.16, h - 24, "#dbe5ea")
      )
      .join("");
  }
  /** The number of the floor and the way it is going. */
  const display = (x, y, words) => box(x, y, 124, 48, "#15222c", 'rx="10"') + text(x + 62, y + 37, 36, words, "#ffc65c");

  /** In front of the elevator. The sign says what is on each floor, and where the player wants to go is yellow. */
  function hall(v) {
    const open = state.step === "door" || state.step === "room",
      here = v.floor;
    const sign =
      box(18, 14, 220, 172, "#fff", 'rx="12" ' + LINE) +
      ["3", "2", "1", "P"]
        .map(
          (id, i) =>
            (id === v.ride.to ? box(24, 20 + i * 40, 208, 40, "#ffdc76", 'rx="8"') : "") +
            text(44, 51 + i * 40, 30, id, "#17344a", "") +
            text(78, 51 + i * 40, 30, E.floors[id][0].toUpperCase() + E.floors[id].slice(1), "#17344a", "")
        )
        .join("");
    const car =
      box(250, 66, 220, 276, "#8b9daa") +
      box(250, 66, 220, 22, "#f7f2df") +
      box(262, 222, 196, 9, "#5b6e7b", 'rx="4"') +
      '<path fill="#5f6d78" d="M250 342L272 312H448L470 342Z"/>';
    const crowd =
      state.step !== "door"
        ? ""
        : v.ride.door === "full"
          ? people([
              ["Omar", 292, 326, 188],
              ["Kwame", 360, 326, 192],
              ["Rosa", 428, 326, 180],
              ["Lee", 322, 341, 192],
              ["Nia", 398, 341, 184]
            ])
          : people([
              ["Harjit", 312, 354, 214],
              ["Ines", 408, 360, 206]
            ]);
    const plate =
      box(500, 98, 208, 246, "#f3f5f6", 'rx="18" ' + LINE) +
      [true, false]
        .map(way => {
          const y = way ? 155 : 285,
            lit = way === v.up && open;
          return (
            (state.step === "call"
              ? ""
              : `<circle cx="560" cy="${y}" r="38" fill="${lit ? "#ffdc76" : "#d3dbe0"}" ${LINE}/><path fill="#17344a" d="M540 ${way ? y + 12 : y - 12}h40l-20 ${way ? -28 : 28}Z"/>`) +
            text(660, y + 11, 28, way ? "Up" : "Down")
          );
        })
        .join("");
    return (
      box(0, 0, 720, 350, WALL[v.floor]) +
      box(0, 340, 720, 12, "#8a7a66") +
      box(0, 350, 720, 86, "#b9a58c") +
      box(236, 52, 248, 292, "#566a79", 'rx="6"') +
      display(298, 3, (open ? (v.up ? "▲ " : "▼ ") : "") + here) +
      car +
      crowd +
      halves(250, 66, 220, 276, open) +
      sign +
      plate +
      hobbyPlay.person("Player", 78, 412, 222)
    );
  }
  /** Inside, facing the player: the door on the left and the panel on the right. The help button is always there. */
  function inside(v) {
    const { step } = state,
      open = step === "stop" || step === "arrive",
      asking = step === "stuck",
      // The floor's number stands next to whoever is in the doorway.
      at = step === "stop" || v.ride.stuck ? 206 : 156;
    const number = (id, x, y) =>
      step === "panel"
        ? ""
        : `<circle cx="${x}" cy="${y}" r="40" fill="${id === v.ride.to ? "#ffdc76" : "#fff"}" ${LINE}/>` + text(x, y + 13, 38, id);
    const panel =
      box(440, 14, 270, 410, "#e6ecef", 'rx="20" ' + LINE) +
      display(513, 30, v.between ? "– –" : (v.up ? "▲ " : "▼ ") + v.floor) +
      number("2", 510, 144) +
      number("3", 640, 144) +
      number("P", 510, 248) +
      number("1", 640, 248) +
      box(462, 316, 226, 88, "#b51f28", `rx="22" stroke="${asking ? "#ffdc76" : "#7d141b"}" stroke-width="${asking ? 9 : 5}"`) +
      '<path fill="#fff" d="M489 376h40l-7-13v-14a13 13 0 0 0-26 0v14ZM503 380a6 6 0 0 0 12 0Z"/>' +
      text(606, 374, 40, "Help", "#fff");
    const outside = open
      ? box(36, 64, 240, 288, WALL[v.floor]) +
        box(36, 330, 240, 22, "#b9a58c") +
        text(at, 190, 96, v.floor) +
        text(at, 232, 30, E.floors[v.floor])
      : "";
    // Whoever got in on the way is still there on the player's floor. After a stop, a worker has opened the door.
    const visitor =
      step === "stop"
        ? hobbyPlay.person("Amina", 100, 364, 214)
        : step !== "arrive"
          ? ""
          : v.ride.stuck
            ? hobbyPlay.person("Gus", 100, 358, 214)
            : v.ride.stop
              ? hobbyPlay.person("Amina", 277, 384, 212)
              : "";
    const says = step === "alarm" ? "Practice only" : step === "answer" ? "Where are you?" : step === "help" ? "Help is coming." : "";
    const bubble = says
      ? '<path fill="#fff" stroke="#17344a" stroke-width="5" d="M42 14H402Q420 14 420 32V40L452 52L420 62V70Q420 88 402 88H42Q24 88 24 70V32Q24 14 42 14Z"/>' +
        text(222, 64, 38, says)
      : "";
    return (
      box(0, 0, 720, 356, "#a4b4bf") +
      box(0, 0, 720, 12, "#f7f2df") +
      box(296, 40, 128, 300, "#b1c0c9", 'rx="6"') +
      box(0, 356, 720, 80, "#5f6d78") +
      box(24, 52, 264, 304, "#566a79", 'rx="6"') +
      outside +
      halves(36, 64, 240, 288, open) +
      box(296, 236, 128, 11, "#5b6e7b", 'rx="5"') +
      panel +
      visitor +
      hobbyPlay.person("Player", 365, 355, 232) +
      bubble
    );
  }
  /** The picture, the words and the buttons for where the player is now. */
  function show() {
    const v = E.view(state),
      outside = ["call", "door", "room", "done"].includes(state.step);
    title.textContent = state.round + 1 + " of " + E.rides.length + " · " + v.ride.title;
    if (v.last && ["stuck", "alarm", "answer", "help", "arrive", "done"].includes(state.step)) side.append(help, source);
    else [help, source].forEach(x => x.remove());
    if (v.last && state.step === "done") side.append(story);
    else story.remove();
    const message = {
      call: "Can you show me how to get to the " + v.goal + "?",
      room: "I need a little more time, please.",
      panel: "Can you press " + v.ride.to + " for me, please?"
    }[state.step];
    draw(title.textContent + ". " + v.words, outside ? hall(v) : inside(v), targets(v), message);
    tell(v.words);
  }
  /** Use the same rules for the picture and the buttons. */
  function act(id) {
    const next = E.choose(state, id);
    if (next.note) return tell(next.note);
    if (state.step === "panel" && state.round === firstRound && !state.fromStop) hobbyPlay.played("elevator");
    state = next.state;
    show();
  }
  hobbyPlay.pickRound(
    keys,
    E.rides.map(ride => ride.title),
    round => {
      firstRound = round;
      state = E.start(round);
      show();
    }
  );
  show();
}
