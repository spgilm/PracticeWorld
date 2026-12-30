"use strict";
/**
 * Writes src/story-list.js: each story's id and title by group. Home, links and search need the titles
 * before the stories themselves are loaded. Run after adding or renaming a story:
 *   node scripts/story-list.js
 */
const fs = require("node:fs");
const path = require("node:path");

/** The text of the list: every story's name, by group. */
function text() {
  const { stories } = require("../src/job-community.js"),
    groups = {};
  // Some stories are about hard things. Home never offers those by itself.
  const quiet = [...new Set(stories.filter(s => s.quiet).map(s => s.group))];
  // Put each story with its group.
  for (const s of stories) (groups[s.group] ||= []).push(s.id.replace(/^skill-/, "") + "|" + s.title);
  // One line for each group, "group:id|Title~id|Title". It is part of the first download, so it stays small.
  const rows = Object.entries(groups).map(([id, list]) => {
    if (list.some(x => /[~`\\]|\$\{/.test(x) || x.split("|").length !== 2))
      throw Error("A story title has a sign that can't be used here: " + id);
    return id + ":" + list.join("~");
  });
  return (
    "/** story-list.js — Made by scripts/story-list.js. Story ids and titles by group, for Home, links and search. */\n" +
    "const storyList=(()=>{\n const groups=Object.fromEntries(`\n" +
    rows.join("\n") +
    '\n`.trim().split("\\n").map(row=>{ const at=row.indexOf(":"); return [row.slice(0,at),row.slice(at+1).split("~").map(x=>["skill-"+x.split("|")[0],x.split("|")[1]])]; }));\n' +
    " const all=Object.entries(groups).flatMap(([group,list])=>list.map(([id,title])=>({id,title,group})));\n" +
    " // Hard topics: people can open them, but Home never offers them by itself.\n const quiet=" +
    JSON.stringify(quiet) +
    ";\n" +
    ' return {groups,all,offered:all.filter(s=>!quiet.includes(s.group))};\n})();\nif(typeof module==="object"&&module.exports) module.exports=storyList;\n'
  );
}
module.exports = { text };
if (require.main === module) fs.writeFileSync(path.join(__dirname, "../src/story-list.js"), text());
