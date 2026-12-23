/** kit-areas.js — Every part of life with hands-on activities, in one list (kits-*.js). */
const kitAreas = (() => {
  "use strict";
  const areas =
    typeof module === "object" && module.exports
      ? ["home", "choice", "support", "town", "people", "health", "work", "phone"].map(name => require("./kits-" + name + ".js"))
      : [kitsHome, kitsChoice, kitsSupport, kitsTown, kitsPeople, kitsHealth, kitsWork, kitsPhone];
  const kits = areas.flatMap(area => area.kits);
  return { areas, kits, areaOf: id => areas.find(area => area.id === id || area.kits.some(kit => kit.id === id)) || null };
})();
if (typeof module === "object" && module.exports) module.exports = kitAreas;
