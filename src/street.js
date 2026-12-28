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
  const walk = (state, step) => ({ at: Math.max(0, Math.min(doors.length - 1, state.at + (step > 0 ? 1 : -1))) });
  /** Jumps to the door with this id. An unknown id changes nothing. */
  const goTo = (state, id) => {
    const i = doors.findIndex(x => x.id === id);
    return i < 0 ? state : { at: i };
  };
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
  return { PER, SPACE, BLOCK, doors, blocks, width, start, walk, goTo, xOf, camera, inView, clues, trail, shopsOf };
})();
if (typeof module === "object" && module.exports) module.exports = townStreet;
