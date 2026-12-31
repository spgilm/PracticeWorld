/**
 * way-finder.js — The way through the menu to an activity's picture (roadmap items 830 and 840): which menu button, which page and
 * which picture, and what to press next from wherever someone is. Pure rules. The screen is in ui-way-finder.js.
 */
const wayFinder = (() => {
  "use strict";
  const topics = () => (typeof pageTopics === "undefined" ? require("./topics.js") : pageTopics);
  /**
   * Where a picture is.
   * @param {string} id A tile of topics.js.
   * @returns {{menu: string, page: string, id: string} | null} The button in the menu, the page behind it, and the picture. Null
   *   when it is on no page.
   */
  function pathOf(id) {
    const page = topics().pageOf(id);
    // Town has no part of life or kind of fun. Its picture is on Play.
    return page ? { menu: topics().parentOf(page) || "play", page, id } : null;
  }
  /**
   * The one thing to press now. It is worked out from the screen every time, so a wrong press or Back never breaks it.
   * @param {{menu: string, page: string, id: string}} path From pathOf.
   * @param {{page: string, home: boolean, shown: string[]}} here The page, whether no activity is open, and the pictures that can be seen.
   * @returns {{kind: "menu"|"tile"|"more", id: string}}
   */
  function next(path, here) {
    /** The picture itself when it can be seen, and See more when it can't. */
    const picture = id => (here.shown.includes(id) ? { kind: "tile", id } : { kind: "more", id });
    if (here.home && here.page === path.page) return picture(path.id);
    if (here.home && here.page === path.menu) return picture(path.page);
    return { kind: "menu", id: path.menu };
  }
  return { pathOf, next };
})();
if (typeof module === "object" && module.exports) module.exports = wayFinder;
