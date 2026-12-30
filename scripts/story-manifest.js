"use strict";
/**
 * Writes docs/STORY_MANIFEST.md: for each story, its length, places, people, talk board page, hands-on activity,
 * picture steps for My day, follow-up and whether it has recorded voices (roadmap item 214).
 *   node scripts/story-manifest.js
 * tests/story-manifest.test.js fails when the page is out of date.
 */
const fs = require("node:fs");
const path = require("node:path");
const FILE = path.join(__dirname, "..", "docs", "STORY_MANIFEST.md");

/** The text of STORY_MANIFEST.md: one row per story. */
function text() {
  const { stories, groups } = require("../src/job-community.js"),
    extras = require("../src/story-extras.js"),
    boards = require("../src/aac-boards.js"),
    depth = require("../src/scenario-depth.js"),
    day = require("../src/day.js"),
    recorded = fs.readFileSync(path.join(__dirname, "..", "src", "story-voice-index.js"), "utf8"),
    source = fs.readFileSync(path.join(__dirname, "..", "src", "ui-job-community.js"), "utf8"),
    handsOn = Object.fromEntries([...source.matchAll(/^\s+"?([\w-]+)"?: \["([\w-]+)", "([^"]+)"\]/gm)].map(m => [m[1], m[3]])),
    steps = new Set((day.library || []).map(a => a.practice).filter(Boolean)),
    names = new Map(groups.map(([id, title]) => [id, title]));
  const lines = [
    "# Story manifest",
    "",
    "Made by `scripts/story-manifest.js`. Don’t edit it by hand.",
    "",
    "Each row: how long the story is, where it happens, who is in it, which talk board page fits, and what else belongs to it. **V** has recorded voices (the others use the device’s own voice). **D** has picture steps for My day. **F** has a written follow-up.",
    ""
  ];
  // A part for each group of stories.
  for (const [group, title] of names) {
    const list = stories.filter(s => s.group === group);
    if (!list.length) continue;
    lines.push("## " + title, "");
    if (handsOn[group]) lines.push("Hands-on activities: " + handsOn[group] + ".", "");
    lines.push("| Story | Choices | Endings | Places | People | Talk board | Also |", "| --- | --- | --- | --- | --- | --- | --- |");
    // Each story: where it happens, who is in it and what it leads to.
    for (const s of list) {
      const nodes = Object.values(s.nodes),
        places = [...new Set([s.setting, ...nodes.map(n => n.at)].filter(Boolean))],
        people = [...new Set([...(s.cast || []), ...nodes.flatMap(n => n.with || [])])].filter(n => n !== "Player"),
        board = [...new Set(places.map(p => boards.placeFor(p)).filter(Boolean))],
        [least, most] = extras.span(s),
        also = [
          recorded.includes('"' + s.id + '":') && "V",
          steps.has(s.id.replace("skill-", "skill:")) && "D",
          depth.ids.includes(s.id) && "F"
        ].filter(Boolean);
      lines.push(
        "| " +
          [
            s.title.replaceAll("|", "/"),
            least === most ? most : least + "–" + most,
            nodes.filter(n => n.end).length,
            places.join(", "),
            people.join(", ") || "just you",
            board.join(", ") || "all pages",
            also.join(" ") || "–"
          ].join(" | ") +
          " |"
      );
    }
    lines.push("");
  }
  return lines.join("\n");
}
module.exports = { FILE, text };
if (require.main === module) {
  fs.writeFileSync(FILE, text());
  console.log("Wrote docs/STORY_MANIFEST.md");
}
