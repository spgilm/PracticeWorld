/** town-map.js — A map of the town and ways to get around it (roadmap items 129 and 138). Main Street winds back and forth in four rows, with crossings between the rows. */
const townMap = (() => {
  "use strict";
  const PER = 5,
    STOPS = Object.freeze(["library", "bankbranch", "center", "rides"]);
  const doors = () => (typeof module === "object" && module.exports ? require("./street.js") : townStreet).doors;
  const index = id => doors().findIndex(d => d.id === id),
    nameOf = id => doors()[index(id)]?.name || "";
  /** Row and column on the map. Odd rows run the other way, so neighbors on the street are neighbors here. */
  const spot = i => {
    const row = Math.floor(i / PER),
      n = i % PER;
    return { row, col: row % 2 ? PER - 1 - n : n };
  };
  /** Percent across and down a 720 by 480 picture. */
  const place = i => {
    const { row, col } = spot(i);
    return { x: 12 + col * 19, y: 15 + row * 23.5 };
  };
  /** Doors next to this one: along the street, and over a crossing at the ends and the middle. */
  function next(i) {
    const out = [];
    if (i > 0) out.push(i - 1);
    if (i < doors().length - 1) out.push(i + 1);
    const { row, col } = spot(i);
    if (col % 2 === 0)
      /** A door straight across the street, one row up or down, can be reached by the crossing. */
      doors().forEach((_, j) => {
        const s = spot(j);
        if (s.col === col && Math.abs(s.row - row) === 1 && !out.includes(j)) out.push(j);
      });
    return out;
  }
  /** The shortest way, as a list of door ids. `not` leaves out one step, for finding a new way after a wrong turn. */
  function way(from, to) {
    const a = index(from),
      b = index(to);
    if (a < 0 || b < 0) return [];
    const came = new Map([[a, -1]]),
      line = [a];
    // A breadth-first search: take doors in the order found, so the first way to reach the goal is a shortest one.
    while (line.length) {
      const i = line.shift();
      if (i === b) break;
      // Every door next to this one that hasn't been reached yet remembers where it was reached from.
      for (const j of next(i))
        if (!came.has(j)) {
          came.set(j, i);
          line.push(j);
        }
    }
    const out = [];
    // Follow those links back from the goal to the start to get the way, in order.
    for (let i = b; i >= 0; i = came.get(i)) out.unshift(doors()[i].id);
    return out;
  }
  const crosses = (a, b) => spot(index(a)).row !== spot(index(b)).row && Math.abs(index(a) - index(b)) !== 1;
  /** Directions in words, one step at a time. Each has the door it ends at. */
  function directions(from, to) {
    const path = way(from, to),
      out = [];
    if (path.length < 2) return [{ text: "You’re already here: " + nameOf(to) + ".", at: to }];
    let run = 0;
    // Turn each step of the way into words, joining steps along the same side of the street.
    for (let i = 1; i < path.length; i++) {
      const here = path[i],
        last = i === path.length - 1;
      if (crosses(path[i - 1], here)) {
        if (run) out.push({ text: "Walk to " + the(path[i - 1]) + ".", at: path[i - 1] });
        out.push({ text: "Wait for the walk sign. Cross to " + the(here) + ".", at: here });
        run = 0;
      } else {
        run++;
        if (last || run === 3) {
          out.push({ text: (run > 1 ? "Walk past " + the(path[i - 1]) + " to " : "Walk next door to ") + the(here) + ".", at: here });
          run = 0;
        }
      }
    }
    out.push({ text: "You’re there: " + nameOf(to) + ".", at: to });
    return out;
  }
  /** "the café", "the ID office" or "my apartment". */
  const the = id => {
    const n = nameOf(id);
    return /^My /.test(n) ? "my " + n.slice(3) : "the " + (/^ID/.test(n) ? n : n[0].toLowerCase() + n.slice(1));
  };
  /**
   * The same way with a stop on it (746). The step at the stop names the place someone is really going to, so the stop
   * never becomes the end. A stop that is the start or the goal isn't a stop.
   */
  function withStop(from, stop, to) {
    if (index(stop) < 0 || stop === from || stop === to) return { path: way(from, to), steps: directions(from, to), stop: null };
    const first = directions(from, stop).slice(0, -1),
      then = directions(stop, to);
    return {
      path: [...way(from, stop), ...way(stop, to).slice(1)],
      steps: [
        ...first,
        { text: "This is your stop: " + nameOf(stop) + ". Next you go to " + the(to) + ".", at: stop, stop: true },
        ...then
      ],
      stop
    };
  }
  /** How many places away two places are, walking the shortest way (747). */
  const legs = (a, b) => Math.max(0, way(a, b).length - 1);
  /** Friends to meet, each with a made-up place they start from (747). */
  const friends = Object.freeze([
    ["Nia", "gym"],
    ["Walt", "bankbranch"],
    ["Amina", "station"]
  ]);
  /** The map key (748): kinds of places. Every place is in one of them, and the first one's sign stands for the kind. */
  const keys = Object.freeze([
    { id: "food", name: "Food and shops", places: ["store", "cafe", "restaurant", "thrift", "salon"] },
    { id: "health", name: "Health", places: ["urgentcare", "pharmacy", "gym"] },
    { id: "travel", name: "Getting around", places: ["bus", "station", "rides"] },
    { id: "papers", name: "Money and papers", places: ["bankbranch", "postoffice", "idoffice"] },
    { id: "fun", name: "Things to do", places: ["theater", "library", "communitycenter", "center"] },
    { id: "homes", name: "Homes", places: ["home", "apartmentoffice"] }
  ]);
  /** How much larger a part of the town is, and the parts (749): how far the picture moves left and up, in shares of the hidden part. */
  const ZOOM = 1.75;
  const parts = Object.freeze({
    all: ["Whole town", 0, 0],
    "top-left": ["Top left", 0, 0],
    "top-right": ["Top right", 1, 0],
    "bottom-left": ["Bottom left", 0, 1],
    "bottom-right": ["Bottom right", 1, 1]
  });
  /** Whether a place can be seen in this part of the town. */
  function inPart(i, part) {
    if (part === "all" || !Object.hasOwn(parts, part)) return true;
    const [, right, down] = parts[part],
      { x, y } = place(i),
      shown = 100 / ZOOM,
      from = 100 - shown;
    return x >= right * from && x <= right * from + shown && y >= down * from && y <= down * from + shown;
  }
  /** A door just off the line, to practice a wrong turn. Null when there is none. */
  function wrongTurn(from, to) {
    const path = way(from, to);
    if (path.length < 3) return null;
    const at = index(path[1]);
    const off = next(at)
      .map(i => doors()[i].id)
      .find(id => !path.includes(id));
    return off ? { after: path[1], at: off } : null;
  }
  const nearestStop = id => STOPS.map(s => [s, way(id, s).length - 1]).sort((a, b) => a[1] - b[1])[0];
  /** Three ways to go, with about how long each takes. */
  function options(from, to) {
    const walk = way(from, to).length - 1,
      [a, near] = nearestStop(from),
      [b, far] = nearestStop(to),
      ride = Math.abs(STOPS.indexOf(a) - STOPS.indexOf(b));
    return [
      { id: "walk", name: "On foot", minutes: walk * 3, text: "It’s free. You walk the whole way." },
      ...(ride
        ? [
            {
              id: "bus",
              name: "By bus",
              minutes: near * 3 + 8 + ride * 4 + far * 3,
              text: "Get on at " + the(a) + ". Get off at " + the(b) + "."
            }
          ]
        : []),
      { id: "ride", name: "Ride service", minutes: Math.max(6, walk * 1), text: "Door to door. Book it the day before." }
    ];
  }
  return {
    STOPS,
    ZOOM,
    index,
    nameOf,
    the,
    spot,
    place,
    next,
    way,
    directions,
    withStop,
    legs,
    friends,
    keys,
    parts,
    inPart,
    wrongTurn,
    options
  };
})();
if (typeof module === "object" && module.exports) module.exports = townMap;
