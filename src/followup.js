/**
 * followup.js — Optional post-activity folding and unpacking. Only eligible completed task inventory enters this state; preserve one-item-at-a-time transfers.
 * See docs/ARCHITECTURE.md and docs/MODULE_REFERENCE.md for ownership.
 */
(() => {
  "use strict";
  // Optional post-activity rooms; the daily session owns all state in memory.
  const daily = typeof module !== "undefined" ? require("./daily.js") : globalThis.dailyKit;
  const rooms = Object.freeze({
    laundry: Object.freeze({
      title: "Laundry folding room",
      person: "Jordan",
      stations: Object.freeze(["Clean laundry basket", "Folding table", "Clothes drawer"]),
      verbs: Object.freeze(["Fold", "Store"]),
      guidance: "Choose a clean item, fold it on the table, then move it to the drawer. You can leave any item where it is."
    }),
    shopping: Object.freeze({
      title: "Grocery unpacking room",
      person: "Casey",
      stations: Object.freeze(["Shopping basket", "Unpacking counter", "Food storage"]),
      verbs: Object.freeze(["Unpack", "Put away"]),
      guidance: "Choose a purchased item, unpack it on the counter, then put it in fictional storage. You may stop or leave items unpacked."
    })
  });

  /**
   * @param {object} session - Daily activity session.
   * @returns {object|null} Authored room, only when its prerequisite activity is complete.
   */
  function available(session) {
    return session?.stage === "done" && Object.hasOwn(rooms, session.id) && Array.isArray(session.chosen) && session.chosen.length
      ? rooms[session.id]
      : null;
  }

  /**
   * @param {object} session - Completed daily activity with selected items.
   * @returns {object} Fresh room state, with each selected item at its source.
   */
  function start(session) {
    if (!available(session)) throw Error("Follow-up room unavailable");
    const definition = daily.get(session.id);
    const ids = new Set(definition.items.map(item => item[0]));
    if (new Set(session.chosen).size !== session.chosen.length || session.chosen.some(id => !ids.has(id))) {
      throw Error("Invalid selected items");
    }
    return {
      id: session.id,
      open: true,
      held: null,
      items: session.chosen.map(id => ({ id, station: 0 })),
      notice: rooms[session.id].guidance
    };
  }

  /**
   * Project authored labels and artwork onto the current item locations.
   * @param {object} state - Follow-up state for one room.
   * @returns {object[]} Item descriptors, without modifying the state.
   */
  function items(state) {
    const definition = daily.get(state.id);
    const byId = new Map(definition.items.map(([id, label, art]) => [id, { label, art }]));
    return state.items.map(item => ({ ...item, ...byId.get(item.id) }));
  }

  /**
   * @param {object} session - Daily session owning an optional room.
   * @param {object} action - open, close, reset, pick, place or return.
   * @returns {{session:object,accepted:boolean,cue:string|null}} Immutable action result.
   * A carried item retains its source until placement commits. Closing is reversible.
   */
  function transition(session, action) {
    const room = available(session);
    const unchanged = { session, accepted: false, cue: null };
    if (!room || session.paused || !action || typeof action.type !== "string") return unchanged;
    const state = session.followup;
    /** An accepted action: the follow-up with its new state, and a cue for the picture. */
    const result = (next, cue = null) => ({
      session: { ...session, followup: next },
      accepted: true,
      cue
    });
    if (action.type === "open") return result(state ? { ...state, open: true } : start(session));
    if (!state?.open) return unchanged;
    if (action.type === "close") return result({ ...state, open: false });
    if (action.type === "reset") return result(start(session));
    const item = items(state).find(item => item.id === (action.type === "pick" ? action.id : state.held));
    if (action.type === "pick") {
      if (!item || item.station >= 2 || state.held) return unchanged;
      return result(
        { ...state, held: item.id, notice: "Carrying " + item.label + ". Choose " + room.stations[item.station + 1] + "." },
        "pick"
      );
    }
    if (!item || !state.held) return unchanged;
    if (action.type === "return") {
      return result({ ...state, held: null, notice: item.label + " returned to " + room.stations[item.station] + "." }, "return");
    }
    if (action.type === "place") {
      if (item.station >= 2 || action.station !== item.station + 1) return unchanged;
      const next = state.items.map(entry => (entry.id === item.id ? { ...entry, station: action.station } : entry));
      return result(
        {
          ...state,
          items: next,
          held: null,
          notice:
            item.label +
            " is at " +
            room.stations[action.station] +
            ". " +
            (next.every(entry => entry.station === 2)
              ? "All chosen items are put away. You can stay or leave."
              : "Choose another item or stop whenever you want.")
        },
        "place"
      );
    }
    return unchanged;
  }

  /**
   * @param {object} state - Current room state.
   * @returns {string} Authored inventory and context-sensitive guidance; no participant text.
   */
  function describe(state) {
    const room = rooms[state.id];
    const all = items(state);
    const held = all.find(item => item.id === state.held);
    const locations = room.stations.map(
      /** One station in words: its name and what is on it (not what is being held). */
      (station, index) =>
        station +
        ": " +
        (all
          .filter(item => item.station === index && item.id !== state.held)
          .map(item => item.label)
          .join(", ") || "empty")
    );
    return (
      locations.join(". ") +
      ". " +
      (held
        ? "Carrying " + held.label + ". Next: " + room.stations[held.station + 1] + "."
        : "Hands empty. You can choose an item or stop.")
    );
  }

  /**
   * @param {object} session - Active daily session.
   * @returns {string[][]} Additional authored AAC terms for an open follow-up room.
   */
  function vocabulary(session) {
    const room = available(session);
    return room && session.followup?.open ? [...room.stations.map(label => [label, "📍"]), ...room.verbs.map(label => [label, "✋"])] : [];
  }

  /**
   * Project an accepted action into a disposable visual transfer, never owning state.
   * @param {object} before - Follow-up state prior to the committed action.
   * @param {object} after - Follow-up state after the action.
   * @param {string|null} cue - Accepted action cue.
   * @returns {object|null} Artwork and source/destination slot IDs.
   */
  function transfer(before, after, cue) {
    if (!before || !after || before.id !== after.id || !["pick", "place", "return"].includes(cue)) return null;
    const item = items(before).find(item => item.id === (cue === "pick" ? after.held : before.held));
    if (!item) return null;
    const source = "station-" + item.station;
    if (cue === "pick") return { art: item.art, from: source, to: "inventory" };
    return { art: item.art, from: "inventory", to: cue === "return" ? source : "station-" + (item.station + 1) };
  }

  const api = { available, start, items, transition, describe, vocabulary, transfer };
  if (typeof module !== "undefined") module.exports = api;
  else globalThis.followupKit = api;
})();
