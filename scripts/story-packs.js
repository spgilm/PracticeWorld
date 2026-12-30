"use strict";
/**
 * Splits the practice stories for the published site. The source keeps them in src/stories-*.js and src/job-community.js, with
 * more ways to go in src/story-paths-*.js. Visitors get an index of all of them, and the words of one group at a time.
 * src/story-packs.js opens them. Used by scripts/bundle.js.
 */
const path = require("node:path");
/** Loads one of the app's scripts. */
const from = (root, name) => require(path.join(root, "src", name + ".js"));

/** The files that only hold stories. Everything else in the "stories" group is code. */
const isData = file => !/^src\/(ui-|story-packs\.js$)/.test(file);

/** The line that takes the place of the data files: groups, sections, job tracks and a short record of every story. */
function index(root) {
  const { stories, ...rest } = from(root, "job-community"),
    { brief } = from(root, "story-packs");
  return "globalThis.jobCommunity=" + JSON.stringify({ ...rest, stories: stories.map(brief) }) + ";";
}
/** One file for each group of stories: {path, text, count}. */
function packs(root) {
  const { stories } = from(root, "job-community"),
    { pathOf } = from(root, "story-packs"),
    groups = new Map();
  // Put the stories with their group.
  for (const story of stories) groups.set(story.group, [...(groups.get(story.group) || []), story]);
  return [...groups].map(([group, list]) => ({
    path: pathOf(group),
    count: list.length,
    text: "storyPacks.add(" + JSON.stringify(list) + ");\n"
  }));
}
module.exports = { isData, index, packs };
