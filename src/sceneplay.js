/**
 * sceneplay.js — Contextual scene interactions and consent-sensitive actions. Reject invalid or out-of-scope object interactions.
 * See docs/ARCHITECTURE.md and docs/MODULE_REFERENCE.md for ownership.
 */
(() => {
  "use strict";
  // Scene interaction and inventory projections for the spatial room interface.
  const S = typeof module !== "undefined" ? require("./spatial.js") : globalThis.spatialKit;
  const G = typeof module !== "undefined" ? require("./roomplay.js") : globalThis.roomPlay;
  const C = typeof module !== "undefined" ? require("./contextplay.js") : globalThis.contextPlay;
  const symbols = { apples: "🍎", cereal: "🥣", book: "📖" },
    labels = { pick: "Pick up", place: "Place", retrieve: "Retrieve", return: "Return" };
  /** The thing or person with this id in the room, or null when paused or there is none. */
  function target(s, id) {
    if (!s || s.paused) return null;
    const r = S.current(s);
    if (id === "person") return r.npc ? { id, name: r.npc.name, kind: "person", x: r.npc.x, y: r.npc.y } : null;
    const o = r.props.find(o => o.id === id);
    return o ? { ...o, kind: "object", name: o.label } : null;
  }
  /** Chooses a thing or person: walks next to them and remembers the choice. Nothing to choose changes nothing. */
  function select(s, id) {
    const t = target(s, id);
    return t ? { spatial: S.approach(s, id), selection: { role: s.role, room: s.id, id } } : { spatial: s, selection: null };
  }
  /** What can be done with the chosen thing or person here, or null when nothing can. */
  function describe(g, s, selection) {
    if (!g || !s || !selection || s.paused || g.role !== s.role || selection.role !== s.role || selection.room !== s.id) return null;
    const t = target(s, selection.id);
    if (!t) return null;
    const near = S.near(s, t),
      actions = [];
    if (t.kind === "person") {
      if (near) {
        const e = C.candidate(g, s);
        if (e) actions.push({ type: "context", id: e.id, label: "Hear " + t.name + "'s request", symbol: "🔊" });
        actions.push({ type: "talk", id: "person", label: "Chat with " + t.name, symbol: "💬" });
        if (g.role === "staff" && s.id === "living") {
          actions.push({ type: "ask", id: "book", label: "Ask about a book", symbol: "📖" });
          if (g.permission) actions.push({ type: "withdraw", id: "book", label: "Check preference", symbol: "💬" });
        }
      }
    } else if (near) {
      actions.push({ type: "inspect", id: t.id, label: "Look at " + t.name, symbol: "👁️" });
      // For each task here, and each kind of action...
      for (const task of G.relevant(g, s))
        // ...offer it when this thing is where the task starts or ends and the action is allowed now.
        for (const type of Object.keys(labels)) {
          const source = type === "pick" || type === "return";
          if ((source ? task.source : task.dest) === s.id && (source ? task.from : task.to) === t.id && G.can(g, s, type, task.id))
            actions.push({ type, id: task.id, label: labels[type] + " " + task.label, symbol: symbols[task.id] });
        }
    }
    return { name: t.name, kind: t.kind, near, actions };
  }
  /** Does an action from the chosen thing's list. Anything not on the list changes nothing. */
  function dispatch(g, s, selection, type, id) {
    const view = describe(g, s, selection);
    if (!view || !view.actions.some(a => a.type === type && a.id === id)) return { game: g, spatial: s, accepted: false };
    if (type === "inspect") return { game: g, spatial: S.inspect(s, id), accepted: true };
    if (type === "talk" || type === "context")
      return { game: g, spatial: s, accepted: true, encounter: type === "context" ? id : null, conversation: true };
    return { game: G.transition(g, s, { type, id }), spatial: s, accepted: true };
  }
  /** What the player is holding, with its picture, or empty hands. */
  function inventory(g) {
    return g.held ? { symbol: symbols[g.held], label: G.task(g.role, g.held).label } : { symbol: "👐", label: "Nothing carried" };
  }
  const api = { target, select, describe, dispatch, inventory };
  if (typeof module !== "undefined") module.exports = api;
  else globalThis.scenePlay = api;
})();
