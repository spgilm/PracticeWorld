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
  const start = (id = "cafe") => ({
    at: Math.max(
      0,
      doors.findIndex(x => x.id === id)
    )
  });
  const walk = (state, step) => ({ at: Math.max(0, Math.min(doors.length - 1, state.at + (step > 0 ? 1 : -1))) });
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
  const shopsOf = block => doors.slice(block * PER, (block + 1) * PER).map(x => x.id);
  return { PER, SPACE, BLOCK, doors, blocks, width, start, walk, goTo, xOf, camera, inView, shopsOf };
})();
if (typeof module === "object" && module.exports) module.exports = townStreet;
