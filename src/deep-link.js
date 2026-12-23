/**
 * deep-link.js — Links that open the app straight to one screen, so a visitor can be pointed at
 * the best parts: #go=story:bus-late, #go=place:cafe, #go=game:garden, #go=course:seizure,
 * #go=page:staff, #go=open:paint, #go=demo, #go=tour, #go=visit. Only known ids are accepted; anything else goes Home.
 */
const deepLink = (() => {
  const kinds = ["story", "place", "game", "course", "page", "open"];
  const actions = ["demo", "tour", "visit", "about"];
  /** Parses a location hash. `known` maps each kind to its allowed ids. Returns {kind,id} or null. */
  function parse(hash, known = {}) {
    const m = /^#go=([a-z]+)(?::([a-z0-9-]{1,40}))?$/.exec(
      String(hash || "")
        .trim()
        .toLowerCase()
    );
    if (!m) return null;
    const [, kind, id] = m;
    if (actions.includes(kind)) return id ? null : { kind, id: null };
    if (!kinds.includes(kind) || !id) return null;
    const ids = known[kind] || [];
    if (kind === "story") {
      const full = ids.includes(id) ? id : ids.includes("skill-" + id) ? "skill-" + id : null;
      return full ? { kind, id: full } : null;
    }
    return ids.includes(id) ? { kind, id } : null;
  }
  /** Builds a link for one screen; used by the About page and "How it's built". */
  const href = (kind, id) => "#go=" + kind + (id ? ":" + String(id).replace(/^skill-/, "") : "");
  return { kinds, actions, parse, href };
})();
if (typeof module === "object" && module.exports) module.exports = deepLink;
else globalThis.deepLink = deepLink;

/** Opens the Staff academy, loading its files the first time (src/loader.js). Resolves once it is on screen. */
function openStaffAcademy(courseId, assignment, part) {
  return practiceLoader
    .busy(practiceLoader.loadGroup("academy"), "Opening the Staff academy…")
    .then(() => showStaffAcademy(courseId, assignment, part))
    .catch(error => {
      console.warn(error);
      announce("The Staff academy could not load. Check your internet and try again.");
    });
}
/** Screens that aren't tiles but have a link of their own. Every tile in the play corner can be linked, too: #go=open:paint. */
const linkedScreens = {
  "my-day": () => dayWorkspace.openMyDay(),
  academy: () => openStaffAcademy(),
  supporters: () => openSupporterCorner(),
  "staff-talks": () => openStaffAcademy().then(() => document.querySelector('dialog.staff-academy [data-tool="talks"]')?.click())
};
/** The ids each kind accepts on this page. */
function deepLinkKnown() {
  return {
    story: storyList.all.map(s => s.id),
    place: (globalThis.dayKit?.catalog || []).map(c => c[0]),
    game: (globalThis.dayKit?.games || []).map(g => g[0]),
    course: (typeof staffAcademy !== "undefined" ? staffAcademy.courses : []).map(c => c.id),
    page: ["home", "places", "play", "skills", "staff", "all"],
    open: [
      ...Object.keys(linkedScreens),
      ...(globalThis.playCorner || (typeof playCorner !== "undefined" ? playCorner : { tiles: [] })).tiles.map(t => t.id)
    ]
  };
}
/** Opens the screen a #go= link names. Returns true when it handled the link. */
function openDeepLink() {
  if (/^#setup=/.test(location.hash) && typeof openSharedSetup === "function") {
    openSharedSetup(location.hash);
    return true;
  }
  if (/^#story=/.test(location.hash)) {
    openSharedStory(location.hash);
    return true;
  }
  if (/^#comic=/.test(location.hash)) {
    openSharedComic(location.hash);
    return true;
  }
  // Course and assignment links are checked against the academy, so load it first.
  if (/^#(?:academy=|go=course:)/i.test(location.hash) && typeof staffAcademy === "undefined") {
    practiceLoader
      .busy(practiceLoader.loadGroup("academy"), "Opening the Staff academy…")
      .then(openDeepLink, () => announce("The Staff academy could not load. Check your internet and try again."));
    return true;
  }
  if (/^#academy=/.test(location.hash)) {
    const assignment = academyLink.decode(location.hash, academyLink.catalog());
    try {
      history.replaceState(null, "", location.pathname + location.search);
    } catch {}
    if (assignment) openStaffAcademy(undefined, assignment);
    else announce("That practice link has no available courses or state. Ask for a new link.");
    return true;
  }
  if (!/^#go=/.test(location.hash)) return false;
  const target = deepLink.parse(location.hash, deepLinkKnown());
  // Clear the hash so Back and reload behave normally.
  try {
    history.replaceState(null, "", location.pathname + location.search);
  } catch {}
  if (!target) {
    announce("That link didn't match a screen, so here is Home.");
    return true;
  }
  const { kind, id } = target;
  if (kind === "demo") startDemo();
  else if (kind === "tour") openTour();
  else if (kind === "visit") openVisit();
  else if (kind === "about") location.href = "about.html";
  else if (kind === "page") document.querySelector('#screen button[data-page="' + id + '"]')?.click();
  else if (kind === "place" || kind === "game") launchPractice(id);
  else if (kind === "story") openSkillsPractice(id);
  else if (kind === "course") openStaffAcademy(id);
  else if (kind === "open") (linkedScreens[id] || playCorner.tiles.find(t => t.id === id).open)();
  return true;
}
if (typeof window !== "undefined")
  window.addEventListener("hashchange", () => {
    if (!/^#(?:go|academy|story|comic)=/.test(location.hash)) return;
    // A link followed while a window is open replaces that window. It doesn't open behind or on top of it.
    for (const open of [...document.querySelectorAll("dialog[open]")].reverse()) open.close();
    openDeepLink();
  });
