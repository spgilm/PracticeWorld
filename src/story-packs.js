/**
 * story-packs.js — Opens a practice story without downloading all of them. On the published site, `jobCommunity` holds a small
 * index: names, pictures, lengths and endings. The words of a story come with its group, from src/bundles/stories/<group>.js,
 * when someone opens it. scripts/story-packs.js makes both. Where the site runs from its source files, every story is here already.
 */
const storyPacks = (() => {
  "use strict";
  const node = typeof module === "object" && module.exports;
  const E = node ? require("./engine.js") : practiceEngine,
    X = node ? require("./story-extras.js") : storyExtras;
  /** Stories that arrived with their group, by id. */
  const whole = new Map();
  /** What a list shows about a story, without its words. `ends` are the endings someone can reach. */
  const brief = story =>
    story.ends
      ? story
      : {
          id: story.id,
          group: story.group,
          title: story.title,
          setting: story.setting,
          cast: story.cast,
          ends: E.endings(story, E.begin(story)),
          size: X.length(story)
        };
  const pathOf = group => "src/bundles/stories/" + group + ".js";
  const find = id => jobCommunity.stories.find(story => story.id === id);
  /** Each group's file calls this. */
  function add(stories) {
    for (const story of stories) whole.set(story.id, story);
  }
  /** The whole story when it is on this device already, or null. */
  function here(id) {
    const known = whole.get(id) || find(id);
    return known?.nodes ? known : null;
  }
  const groupsOf = ids => [...new Set(ids.filter(id => !here(id)).map(id => find(id)?.group))].filter(Boolean);
  /** Brings whole stories, each group once. Ids that no story has are left out. */
  async function open(ids) {
    await Promise.all(groupsOf(ids).map(group => practiceLoader.loadScript(pathOf(group), { cdn: false })));
    return ids.map(here).filter(Boolean);
  }
  /** Starts downloading a group early, while someone looks at its list. */
  function warm(group) {
    const first = jobCommunity.stories.find(story => story.group === group);
    if (first && !here(first.id)) practiceLoader.warm([pathOf(group)], { cdn: false });
  }
  let latest = 0;
  /**
   * Runs `start` with the whole story: at once when it is here, or after a short download. When someone picks another story in
   * the meantime, only the last one starts. Without a connection, a note offers to try again.
   */
  function start(id, begin, missed) {
    const mine = ++latest,
      ready = here(id);
    if (ready) return begin(ready);
    return practiceLoader.busy(open([id]), "Opening the story…").then(
      ([story]) => {
        if (mine === latest) begin(story);
      },
      () => {
        missed?.();
        practiceDoors.offerRetry(() => start(id, begin, missed));
      }
    );
  }
  return { brief, pathOf, add, here, open, warm, start };
})();
if (typeof module === "object" && module.exports) module.exports = storyPacks;
