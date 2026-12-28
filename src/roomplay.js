/**
 * roomplay.js — Role-specific object tasks, carried inventory, placement and avatar outfit state. Withdrawal and proximity constraints remain authoritative.
 * See docs/ARCHITECTURE.md and docs/MODULE_REFERENCE.md for ownership.
 */
(() => {
  "use strict";
  // Role-scoped room tasks, proximity checks, object ownership and consent requirements.
  const S = typeof module !== "undefined" ? require("./spatial.js") : globalThis.spatialKit;
  const X = typeof module !== "undefined" ? require("./explore.js") : globalThis.exploreKit;
  const tasks = [
    {
      id: "apples",
      role: "learner",
      label: "Apples",
      source: "stock",
      from: "object-0",
      dest: "store",
      to: "object-0",
      title: "Stock the produce shelf"
    },
    {
      id: "cereal",
      role: "learner",
      label: "Cereal",
      source: "stock",
      from: "object-0",
      dest: "store",
      to: "object-1",
      title: "Stock the dry goods display"
    },
    {
      id: "book",
      role: "staff",
      label: "Book",
      source: "living",
      from: "object-1",
      dest: "living",
      to: "object-0",
      title: "Prepare a requested leisure activity",
      permission: true
    }
  ];
  const avatars = ["teal", "blue", "plum", "gold"];
  /** Room tasks at the start for a role: nothing held or placed, and no permission asked for yet. */
  function start(role) {
    X.map(role);
    return { role, held: null, placed: [], permission: false, avatar: "teal", notice: "Activities are optional." };
  }
  /** The task with this id for this role. Unknown tasks throw. */
  function task(role, id) {
    const t = tasks.find(t => t.id === id && t.role === role);
    if (!t) throw Error("Unknown activity for this role");
    return t;
  }
  /** Whether actions are possible: the room is the role's and it isn't paused. */
  function allowed(g, s) {
    return !!s && g.role === s.role && !s.paused;
  }
  /** Whether the player is in `room` and next to thing `id`. */
  function adjacent(s, room, id) {
    return (
      s.id === room &&
      S.near(
        s,
        S.current(s).props.find(o => o.id === id)
      )
    );
  }
  /** The game with some changes and a line to say. */
  function result(g, notice, changes = {}) {
    return { ...g, ...changes, notice };
  }
  // Check role, room position and consent before accepting an object action.
  function transition(g, s, a) {
    if (!a || typeof a.type !== "string") throw Error("Invalid action");
    if (!allowed(g, s)) return g;
    if (a.type === "avatar") {
      if (!avatars.includes(a.id)) throw Error("Unknown avatar");
      return result(g, "Avatar appearance changed.", { avatar: a.id });
    }
    if (a.type === "ask") {
      if (g.role !== "staff" || s.id !== "living" || !S.canTalk(s)) return result(g, "Approach Jordan to ask about a leisure activity.");
      return result(g, "Jordan: I'd like a book near the sofa, please. You can leave it there.", { permission: true });
    }
    if (a.type === "withdraw") {
      if (g.role !== "staff" || s.id !== "living" || !S.canTalk(s)) return result(g, "Approach Jordan to check their preference.");
      return result(g, "Jordan: I've changed my mind. Let's leave the book for another time.", { permission: false });
    }
    const t = task(g.role, a.id);
    if (a.type === "pick") {
      if (t.permission && !g.permission) return result(g, "Ask Jordan what they would like before preparing anything.");
      if (g.held || g.placed.includes(t.id) || !adjacent(s, t.source, t.from))
        return result(g, "Approach the source with empty hands, or choose another activity.");
      return result(g, "Carrying " + t.label + ". You may put it back or continue.", { held: t.id });
    }
    if (a.type === "place") {
      if (t.permission && !g.permission) return result(g, "Jordan's preference has changed. Return the book instead.");
      if (g.held !== t.id || !adjacent(s, t.dest, t.to)) return result(g, "Approach the intended destination with the item.");
      return result(g, t.label + " placed. You can leave it or retrieve it.", { held: null, placed: [...g.placed, t.id] });
    }
    if (a.type === "retrieve") {
      if (g.held || !g.placed.includes(t.id) || !adjacent(s, t.dest, t.to)) return result(g, "Approach the placed item with empty hands.");
      return result(g, "Retrieved " + t.label + ". You may return it.", { held: t.id, placed: g.placed.filter(id => id !== t.id) });
    }
    if (a.type === "return") {
      if (g.held !== t.id || !adjacent(s, t.source, t.from)) return result(g, "Approach the original source to return the item.");
      return result(g, "Returned " + t.label + ".", { held: null });
    }
    throw Error("Unknown activity action");
  }
  /** The tasks that start or end in this room. */
  function relevant(g, s) {
    return tasks.filter(t => t.role === g.role && (t.source === s.id || t.dest === s.id));
  }
  /** Whether an action is allowed now: picking up, putting down, getting back or returning a thing, with permission where needed. */
  function can(g, s, type, id) {
    if (!allowed(g, s)) return false;
    const t = task(g.role, id);
    if (type === "pick") return (!t.permission || g.permission) && !g.held && !g.placed.includes(id) && adjacent(s, t.source, t.from);
    if (type === "place") return (!t.permission || g.permission) && g.held === id && adjacent(s, t.dest, t.to);
    if (type === "retrieve") return !g.held && g.placed.includes(id) && adjacent(s, t.dest, t.to);
    if (type === "return") return g.held === id && adjacent(s, t.source, t.from);
    return false;
  }
  const api = { tasks, avatars, start, task, transition, relevant, can };
  if (typeof module !== "undefined") module.exports = api;
  else globalThis.roomPlay = api;
})();
