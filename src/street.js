/** street.js — One long street of four blocks and twenty doors (roadmap item 121). You are always in front of a door; walking goes to the next one. */
const townStreet = (() => {
  "use strict";
  const PER = 5,
    SPACE = 144,
    BLOCK = 720;
  const d = (id, name, wall) => Object.freeze({ id, name });
  /** From left to right. Each id opens a real place (see doors in ui-street.js). */
  const doors = Object.freeze([
    d("home", "My apartment"),
    d("cafe", "Café"),
    d("library", "Library"),
    d("pharmacy", "Pharmacy"),
    d("postoffice", "Post office"),
    d("store", "Grocery store"),
    d("salon", "Hair salon and barber"),
    d("bankbranch", "Bank"),
    d("restaurant", "Restaurant"),
    d("thrift", "Thrift store"),
    d("communitycenter", "Community center"),
    d("gym", "Gym"),
    d("center", "Recreation center"),
    d("theater", "Movie theater"),
    d("idoffice", "ID office"),
    d("apartmentoffice", "Apartment office"),
    d("urgentcare", "Urgent care"),
    d("rides", "Ride service"),
    d("station", "Train station"),
    d("bus", "Bus stop")
  ]);
  const blocks = doors.length / PER,
    width = blocks * BLOCK;
  /** A walk on Main Street starting at the door with this id, or the first one. */
  const start = (id = "cafe") => ({
    at: Math.max(
      0,
      doors.findIndex(x => x.id === id)
    )
  });
  const last = doors.length - 1,
    indexOf = id => doors.findIndex(x => x.id === id);
  /** The corners: the start of each block, and the end of the street. They are the same from both directions. */
  const corners = Object.freeze([...Array.from({ length: blocks }, (_, b) => b * PER), last]);
  /**
   * Walks one door, or on to the next corner (743). Walking a way also means facing that way. `note` says why the walk
   * stopped: "end" at the end of the street, "closed" where the sidewalk is closed.
   * @param {{at:number, face?:number, mark?:string, goal?:string, closed?:number}} state
   * @param {number} step 1 is right, -1 is left.
   * @param {"door"|"corner"} [by]
   */
  function walk(state, step, by = "door") {
    const way = step > 0 ? 1 : -1,
      corner = way > 0 ? corners.find(c => c > state.at) : [...corners].reverse().find(c => c < state.at),
      wish = by === "corner" ? (corner ?? state.at) : Math.max(0, Math.min(last, state.at + way)),
      shut = isClosed(state) && Math.min(state.at, wish) <= state.closed && Math.max(state.at, wish) > state.closed,
      at = shut ? (way > 0 ? state.closed : state.closed + 1) : wish;
    return { ...state, at, face: way, note: shut ? "closed" : at === state.at ? "end" : "" };
  }
  /** Jumps to the door with this id. An unknown id changes nothing. */
  const goTo = (state, id) => {
    const i = indexOf(id);
    return i < 0 ? state : { ...state, at: i, face: Math.sign(i - state.at) || facing(state), note: "" };
  };
  /** Which way someone faces: 1 is right, toward the bus stop, and -1 is left, toward home. */
  const facing = state => (state.face === -1 ? -1 : 1);
  const turn = state => ({ ...state, face: -facing(state), note: "" });
  /**
   * What is around someone who faces this way (742). The buildings are all on one side of the street, so turning round
   * moves them from the left hand to the right hand. The next door has the sign to look for.
   */
  function around(state, by = "door") {
    const face = facing(state),
      next = walk({ ...state, closed: undefined }, face, by).at;
    return { side: face > 0 ? "left" : "right", way: face > 0 ? "right" : "left", ahead: next === state.at ? null : doors[next].id };
  }
  /**
   * How far it still is to a door (744): the doors on the way with the door itself last, the way to go, and whether it is
   * behind someone who walked past it. Null when there is nowhere to go.
   */
  function toGo(state) {
    const goal = indexOf(state.goal);
    if (goal < 0) return null;
    const way = Math.sign(goal - state.at),
      count = Math.abs(goal - state.at);
    return {
      count,
      way: way > 0 ? "right" : "left",
      behind: way !== 0 && way !== facing(state),
      doors: Array.from({ length: count }, (_, i) => doors[state.at + way * (i + 1)].id)
    };
  }
  const isClosed = state => Number.isInteger(state.closed);
  /** Closes the sidewalk after one door (745): halfway to where someone is going, or just ahead of them. */
  function close(state) {
    const goal = indexOf(state.goal),
      way = goal >= 0 && goal !== state.at ? Math.sign(goal - state.at) : facing(state),
      far = goal >= 0 && goal !== state.at ? Math.floor((Math.abs(goal - state.at) - 1) / 2) : 0,
      door = way > 0 ? state.at + far : state.at - far - 1;
    return { ...state, closed: Math.max(0, Math.min(last - 1, door)), note: "" };
  }
  /** Goes around the closed part on the other side of the street, to the first door after it. */
  function detour(state) {
    if (!isClosed(state)) return state;
    const right = state.at <= state.closed;
    return { ...state, at: right ? state.closed + 1 : state.closed, face: right ? 1 : -1, note: "around" };
  }
  /** Where a door is, in the same units as the scenes. */
  const xOf = i => Math.floor(i / PER) * BLOCK + 6 + (i % PER) * SPACE + 66;
  /** The left edge of the view, so the player stays in it and the view never runs past an end. */
  const camera = (state, view = BLOCK) => Math.max(0, Math.min(width - view, xOf(state.at) - view / 2));
  /** Only the blocks that can be seen are drawn. */
  const inView = (state, view = BLOCK) => {
    const c = camera(state, view);
    return Array.from({ length: blocks }, (_, i) => i).filter(i => i * BLOCK < c + view + SPACE && (i + 1) * BLOCK > c - SPACE);
  };
  /** Clues to follow, if someone wants to (item 419). Each one is about what you can do at a door: [door, clue, a landmark]. */
  const clues = Object.freeze([
    ["library", "You can borrow books here, and it’s free.", "It’s between the café and the pharmacy."],
    ["postoffice", "You bring a package here to send it.", "It’s next to the pharmacy."],
    ["bankbranch", "People keep their money here.", "It’s next to the hair salon."],
    ["thrift", "The clothes here had an owner before.", "It’s next to the restaurant."],
    ["communitycenter", "There are classes and club meetings here.", "It’s before the gym."],
    ["theater", "It gets dark, and then it starts. There’s popcorn, too.", "It’s after the recreation center."],
    ["urgentcare", "You go here when you’re hurt and it can’t wait until tomorrow.", "It’s next to the apartment office."],
    ["station", "Trains stop here.", "It’s one door before the end of the street."]
  ]);
  /** Four clues, in the order of the street from where you are, so the walk is short. */
  const trail = (state, seed = 0) =>
    Array.from({ length: 4 }, (_, i) => clues[(seed + i * 3) % clues.length])
      .map(([door, clue, near]) => ({ door, clue, near, at: doors.findIndex(x => x.id === door) }))
      .sort((a, b) => Math.abs(a.at - state.at) - Math.abs(b.at - state.at));
  const shopsOf = block => doors.slice(block * PER, (block + 1) * PER).map(x => x.id);
  /** The picture on each door's sign, in words. The pictures are in street-art.js and places-outdoors.js. */
  const signs = Object.freeze({
    home: "a house",
    cafe: "a cup",
    library: "a book",
    pharmacy: "a green cross",
    postoffice: "a letter",
    store: "red apples",
    salon: "scissors",
    bankbranch: "a building with columns",
    restaurant: "a fork and a knife",
    thrift: "a clothes hanger",
    communitycenter: "three people",
    gym: "a weight",
    center: "a basketball",
    theater: "a movie",
    idoffice: "an ID card",
    apartmentoffice: "a key",
    urgentcare: "a red cross",
    rides: "a blue van",
    station: "a train",
    bus: "a bus"
  });
  return {
    PER,
    SPACE,
    BLOCK,
    doors,
    blocks,
    width,
    corners,
    signs,
    start,
    walk,
    goTo,
    facing,
    turn,
    around,
    toGo,
    isClosed,
    close,
    detour,
    xOf,
    camera,
    inView,
    clues,
    trail,
    shopsOf
  };
})();
if (typeof module === "object" && module.exports) module.exports = townStreet;
