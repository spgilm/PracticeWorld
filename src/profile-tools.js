/**
 * profile-tools.js — The rules behind "Who's playing?" that only that window needs (roadmap items 942 to 945): telling two players apart,
 * changing a name or picture, a guest visit that leaves nothing behind, and what would close before a switch. Pure, so it can be tested.
 */
const profileTools = (() => {
  "use strict";
  const P = typeof playerProfiles === "undefined" ? require("./profiles.js") : playerProfiles;
  const NO_COUNT = "practiceworld.no-count.v1",
    // With an answer here, the welcome window doesn't ask who someone is (front-door.js).
    ROLE = "practiceworld.role.v1";
  const nameOf = p => p.name || "Player " + p.id.slice(1);
  const same = (a, b) => nameOf(a).toLowerCase() === nameOf(b).toLowerCase();
  /** Another player with the same name and the same picture, or nothing. */
  const twin = (players, who) => players.find(p => p.id !== who.id && p.picture === who.picture && same(p, who));
  /** What to call a player so nobody mixes them up. Two that look the same also get their number. */
  const plainName = (players, p) => nameOf(p) + (p.name && twin(players, p) ? ", player " + p.id.slice(1) : "");
  /** The first picture nobody has yet, or the first one when all are used. */
  const freePicture = players => P.pictures.find(pic => !players.some(p => p.picture === pic)) || P.pictures[0];
  /** Changes a player's name or picture and nothing else. Says false when that would make two players look the same. */
  function edit(storage, id, { name, picture }) {
    const state = P.list(storage),
      who = state.players.find(p => p.id === id);
    if (!who) return false;
    const next = { ...who, name: P.cleanName(name), picture: P.pictures.includes(picture) ? picture : who.picture };
    if (twin(state.players, next)) return false;
    P.write(storage, { ...state, players: state.players.map(p => (p.id === id ? next : p)) });
    return true;
  }
  /**
   * Puts the player's things away and starts with nothing. Not being counted is a privacy choice, so it goes along. Someone who is here
   * for a moment comes straight to Home, without the welcome questions.
   */
  function startVisit(storage) {
    if (P.visiting(storage)) return false;
    const uncounted = storage.getItem(NO_COUNT);
    P.putAway(storage, P.list(storage).active);
    storage.setItem(P.VISIT, "on");
    storage.setItem(ROLE, "player");
    if (uncounted !== null) storage.setItem(NO_COUNT, uncounted);
    return true;
  }
  /** Ends the visit: what the guest did is gone, and the player's things are back exactly as they were. */
  function endVisit(storage) {
    if (!P.visiting(storage)) return false;
    // Take out everything the guest saved.
    for (const k of P.liveKeys(storage)) storage.removeItem(k);
    P.bringOut(storage, P.list(storage).active);
    storage.removeItem(P.VISIT);
    return true;
  }
  /**
   * What would close without being saved when someone else starts to play (943). Only the kind of thing, never what is in it.
   * @param {{activity?: boolean, typed?: boolean, talk?: boolean, camera?: boolean}} now
   */
  const wouldClose = now =>
    [
      now.activity && "An activity that is still open",
      now.typed && "Words typed in a box, if they aren’t saved yet",
      now.talk && "A message on the talk board",
      now.camera && "A camera or a recording that is on"
    ].filter(Boolean);
  return { nameOf, twin, plainName, freePicture, edit, startVisit, endVisit, wouldClose };
})();
if (typeof module === "object" && module.exports) module.exports = profileTools;
