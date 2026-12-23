/** Front door: who is visiting, and where they land. Pure. */
const frontDoor = (() => {
  "use strict";
  const KEY = "practiceworld.role.v1";
  const roles = [
    ["player", "I'm here to practice", "Play, explore the town and practice everyday skills."],
    ["supporter", "I'm a supporter or family member", "Set things up, see what was practiced and help."],
    ["staff", "I'm staff", "Short courses, state rules, a practice shift and a note coach."]
  ];
  /** The page a role starts on. Unknown roles go Home. */
  const landingFor = role => (role === "staff" ? "staff" : role === "supporter" ? "supporter" : "home");
  /** Show the front door on a first visit, never in automated test browsers unless asked with #welcome. */
  function shouldShow({ role, webdriver, hash }) {
    if (hash === "#welcome") return true;
    return !webdriver && !roles.some(([id]) => id === role);
  }
  const api = { KEY, roles, landingFor, shouldShow };
  if (typeof module !== "undefined") module.exports = api;
  globalThis.frontDoor = api;
  return api;
})();
