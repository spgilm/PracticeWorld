/** Account-free practice assignments. Only catalog ids and a known state may travel in the fragment. */
const academyLink = (() => {
  "use strict";
  /** A course selection made safe: a known state and known courses, each once, or null. */
  function normalize(ids, state, catalog) {
    if (!catalog.states.includes(state) || !Array.isArray(ids)) return null;
    const allowed = new Set(catalog.courses);
    const courses = [...new Set(ids.filter(id => allowed.has(id)))];
    return courses.length ? { courses, state } : null;
  }
  /** The link part for a list of courses and a state, or empty when the selection isn't valid. */
  function encode(ids, state, catalog) {
    const selection = normalize(ids, state, catalog);
    return selection ? "#academy=courses:" + selection.courses.join(",") + "&state=" + selection.state : "";
  }
  /** The link part for a learning path and a state, or empty when either is unknown. */
  function encodePath(id, state, catalog) {
    return Object.hasOwn(catalog.paths || {}, id) && catalog.states.includes(state) ? "#academy=path:" + id + "&state=" + state : "";
  }
  /** Reads a shared academy link back into a path or a list of courses and a state, or null when it is not valid. */
  function decode(hash, catalog) {
    if (typeof hash !== "string" || hash.length > 4096) return null;
    // A learning path travels as its id. Its courses come from this version of the academy.
    const path = /^#academy=path:([a-z0-9-]{1,30})&state=([A-Z]{2})$/.exec(hash);
    if (path) {
      const ids = Object.hasOwn(catalog.paths || {}, path[1]) ? catalog.paths[path[1]] : null,
        found = ids && normalize(ids, path[2], catalog);
      return found ? { ...found, path: path[1] } : null;
    }
    const match = /^#academy=courses:([a-z0-9,-]+)&state=([A-Z]{2})$/.exec(hash);
    return match ? normalize(match[1].split(","), match[2], catalog) : null;
  }
  /** The courses, states and paths this version of the academy has, to check links against. */
  function catalog() {
    return {
      courses: staffAcademy.courses.map(c => c.id),
      states: stateRules.list.map(s => s.code),
      paths: Object.fromEntries(learningPaths.paths.map(p => [p.id, learningPaths.courses(p)]))
    };
  }
  return { encode, encodePath, decode, catalog };
})();
if (typeof module === "object" && module.exports) module.exports = academyLink;
