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
          season: story.season,
          cast: story.cast,
          ends: E.endings(story, E.begin(story)),
          size: X.length(story)
        };
  const pathOf = group => "src/bundles/stories/" + group + ".js";
  const find = id => jobCommunity.stories.find(story => story.id === id);
  /** Each group's file calls this. */
  function add(stories) {
    // Keep each story the file brought.
    for (const story of stories) whole.set(story.id, story);
  }
  /** The whole story when it is on this device already, or null. */
  function here(id) {
    const known = whole.get(id) || find(id);
    return known?.nodes ? known : null;
  }
  const groupsOf = ids => [...new Set(ids.filter(id => !here(id)).map(id => find(id)?.group))].filter(Boolean);
  /**
   * Brings whole stories, each group once. Ids that no story has are left out. Every group gets its time, so one that fails doesn't
   * hide the others: the promise fails at the end, and `here` has what did arrive.
   */
  async function open(ids) {
    const paths = groupsOf(ids).map(pathOf),
      done = await Promise.allSettled(paths.map(path => practiceLoader.loadScript(path, { cdn: false }))),
      failed = done.find(job => job.status === "rejected");
    if (failed) throw failed.reason;
    // An older saved copy of a group may not have a new story yet.
    if (groupsOf(ids).length) {
      paths.forEach(practiceLoader.forget);
      throw new Error("A saved copy is older than the list of stories");
    }
    return ids.map(here).filter(Boolean);
  }
  /** Starts downloading a group early, while someone looks at its list. */
  function warm(group) {
    const first = jobCommunity.stories.find(story => story.group === group);
    if (first && !here(first.id)) practiceLoader.warm([pathOf(group)], { cdn: false });
  }
  /**
   * Runs `begin` with the whole story: at once when it is here, or after a short download. When someone picks another story or goes
   * elsewhere in the meantime, this one doesn't start. Without a connection, a note offers to try again. `missed` runs whenever the
   * story didn't start, so there is always something to go on from.
   */
  function start(id, begin, missed) {
    const wanted = practiceDoors.pick(),
      ready = here(id);
    if (ready) return begin(ready);
    /** Stop: gives up waiting for the story. */
    const stop = () => {
      practiceDoors.leave();
      missed?.();
    };
    const what = { label: "“" + (find(id)?.title || "the story") + "”" };
    return practiceLoader.busy(open([id]), "Opening " + what.label + "…", stop, what.label).then(
      ([story]) => (wanted() ? begin(story) : missed?.()),
      /** The story couldn't load: say so and offer to try again, if it is still wanted. */
      () => {
        missed?.();
        if (wanted()) practiceDoors.offerRetry(() => start(id, begin, missed), what);
      }
    );
  }
  let unsaid = [];
  /**
   * While there is no internet, says next to a story or a chapter whether its words are here (971). One that isn't here says nothing
   * about the others. Without an id, the words came with the list.
   */
  function sayReady(place, id) {
    if (navigator.onLine !== false) return;
    unsaid.push([place, !id || here(id) ? "" : pathOf(find(id)?.group)]);
    // The whole list is asked about at once.
    if (unsaid.length === 1)
      setTimeout(() => {
        const all = unsaid;
        unsaid = [];
        practiceLoader
          .loadGroup("offline")
          .then(() => offlineHelp.mark(all))
          .catch(() => {});
      });
  }
  return { brief, pathOf, add, here, open, warm, start, sayReady };
})();
if (typeof module === "object" && module.exports) module.exports = storyPacks;
