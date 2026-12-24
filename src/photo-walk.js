/** photo-walk.js — The fictional photography walk: named frames and an explicit permission decision before a portrait can be kept. */
const photoWalk = (() => {
  const places = Object.freeze({
    "Town square": { setting: "street", neighbor: "Morgan", agrees: false },
    Lakeside: { setting: "lake", neighbor: null, agrees: false },
    Garden: { setting: "garden", neighbor: "Mei", agrees: true },
    "Arts center": { setting: "gallery", neighbor: "Rosa", agrees: true }
  });
  const frames = Object.freeze(["left", "center", "right"]);
  /** The three equal parts of the illustrated 720 by 360 scene. */
  function frameAt(x) {
    return Number.isFinite(x) && x >= 0 && x <= 720 ? frames[Math.min(2, Math.floor(x / 240))] : null;
  }
  /** Describes the selected subject; only the middle frame contains a neighbor. */
  function target(place, frame) {
    if (typeof place !== "string" || !Object.hasOwn(places, place) || !frames.includes(frame)) return null;
    const { setting, neighbor, agrees } = places[place];
    return { setting, neighbor: frame === "center" ? neighbor : null, agrees, frame };
  }
  /** A descriptor can never be returned for a person who declined or was not asked. */
  function capture(place, frame, permission = false) {
    const t = target(place, frame);
    if (!t || (t.neighbor && (!t.agrees || permission !== true))) return null;
    return {
      key: "walk:" + t.setting + ":" + frame,
      setting: t.setting,
      cast: t.neighbor ? [t.neighbor] : [],
      caption: t.neighbor ? t.neighbor + " at " + place : place + " — " + frame + " view",
      frame
    };
  }
  return { places, frames, frameAt, target, capture };
})();
if (typeof module === "object" && module.exports) module.exports = photoWalk;
