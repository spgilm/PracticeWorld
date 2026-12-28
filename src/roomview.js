/**
 * roomview.js — Project room geometry and objects into perspective layout; never mutate task state from a visual coordinate.
 * See docs/ARCHITECTURE.md and docs/MODULE_REFERENCE.md for ownership.
 */
(() => {
  "use strict";
  // A projection of existing grid positions; never grants access or changes custody.
  const S = typeof module !== "undefined" ? require("./spatial.js") : globalThis.spatialKit;
  const G = typeof module !== "undefined" ? require("./roomplay.js") : globalThis.roomPlay;
  const artIds = Object.freeze({ apples: "apple", cereal: "cereal", book: "book" });
  /** Position a tile in a perspective room; farther rows appear smaller. */
  function project(room, position) {
    if (
      !position ||
      !Number.isInteger(position.x) ||
      !Number.isInteger(position.y) ||
      position.x < 0 ||
      position.x >= room.width ||
      position.y < 0 ||
      position.y >= room.height
    )
      throw Error("Invalid room position");
    const depth = position.y / (room.height - 1);
    return {
      x: 50 + (position.x - (room.width - 1) / 2) * (8 + depth * 5),
      y: 47 + depth * 42,
      scale: 0.63 + depth * 0.37,
      z: 10 + position.y * 3
    };
  }
  /** Project the currently carried item without creating a second inventory. */
  function carried(game) {
    if (!game.held) return null;
    const task = G.task(game.role, game.held);
    return { id: task.id, label: task.label, art: artIds[task.id] };
  }
  /** A bounded list of interactive objects and characters in the current room. */
  function entities(spatial) {
    const room = S.current(spatial);
    return [
      ...room.props.map(o => ({ ...o, kind: "object" })),
      ...(room.npc ? [{ ...room.npc, id: "person", label: room.npc.name, kind: "person" }] : []),
      { ...spatial, id: "player", label: "Your avatar", kind: "player" }
      /** Keeps only what the picture of the room needs from each thing. */
    ].map(e => ({
      id: e.id,
      label: e.label,
      kind: e.kind,
      x: e.x,
      y: e.y,
      ...project(room, e)
    }));
  }
  /** Adjacent exits only; the domain map still authorizes each room change. */
  function exits(world) {
    const X = typeof module !== "undefined" ? require("./explore.js") : globalThis.exploreKit;
    if (world.paused) return [];
    const here = X.current(world);
    return X.map(world.role)
      .filter(n => here.links.includes(n.id))
      .map(n => ({ id: n.id, label: n.label }));
  }
  const api = { project, carried, entities, exits };
  if (typeof module !== "undefined") module.exports = api;
  else globalThis.roomViewKit = api;
})();
