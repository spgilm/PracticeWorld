"use strict";
/**
 * Lists the story lines that get recorded narration (roadmap item 93) and builds the index the app reads.
 *   node scripts/story-voices.js lines <shares> <share> [all]   prints JSON: [{id, lines:[{key,text}]}] for one share of the work
 *   node scripts/story-voices.js index <folder>                 joins the timing files into src/story-voice-index.js
 * Only stories whose words changed are recorded again, unless "all" is asked for. Every new recording stays in the
 * repository's history for good.
 * The key is a short hash of the exact words, so a line whose text changes later falls back to the device's own voice.
 */
const fs = require("node:fs"),
  path = require("node:path");
const { stories } = require("../src/job-community.js");
const { keyFor } = require("../src/story-voice.js");
const { responses } = require("../src/engine.js");
/**
 * Story groups with recordings. The rest use the device's voice. A story is about 0.25 MB, and jsDelivr, which serves the
 * recordings for free, takes repositories of up to 50 MB (tests/data-and-size.test.js watches that).
 */
const GROUPS = [
  "job",
  "work",
  "money",
  "health",
  "travel",
  "people",
  "town",
  "food",
  "retail",
  "custodial",
  "office",
  "landscaping",
  "rights",
  "coworkers",
  "emergency",
  "friends"
];
/** The stories that have a recorded voice. */
const recorded = () => stories.filter(s => GROUPS.includes(s.group));
const root = path.join(__dirname, "..");
/** The keys that have a recording now, by story: {id:"key,start,length key,start,length…"}. */
const current = () => {
  const file = path.join(root, "src/story-voice-index.js");
  return fs.existsSync(file) ? { ...require(file) } : {};
};
/** True when a story has its recording and not one word of it is different. */
function upToDate(story, index) {
  const keys = (index[story.id] || "").split(" ").map(row => row.split(",")[0]);
  return (
    fs.existsSync(path.join(root, "media/voices/stories", story.id + ".mp3")) &&
    linesOf(story)
      .map(l => l.key)
      .sort()
      .join() === keys.sort().join()
  );
}
/** Every line of a story that can be read aloud: what happens, and what follows each choice. */
function linesOf(story) {
  const seen = new Map();
  // Each step of the story.
  for (const node of Object.values(story.nodes))
    // Every text in it that can be read aloud.
    for (const text of [node.text, ...(node.when || []).map(w => w.text), ...(node.choices || []).flatMap(responses).map(r => r.feedback)])
      if (text) seen.set(keyFor(text), text);
  return [...seen].map(([key, text]) => ({ key, text }));
}
if (require.main === module) {
  const [mode, a, b, which] = process.argv.slice(2);
  if (mode === "lines") {
    const index = current();
    process.stdout.write(
      JSON.stringify(
        recorded()
          .filter(s => which === "all" || !upToDate(s, index))
          .filter((_, i) => i % Number(a) === Number(b))
          .map(s => ({ id: s.id, lines: linesOf(s) }))
      )
    );
  } else if (mode === "index") {
    // What was recorded before stays, as long as its story still has recordings.
    const wanted = new Set(recorded().map(s => s.id)),
      index = Object.fromEntries(
        Object.entries(current())
          .filter(([id]) => wanted.has(id))
          .map(([id, rows]) => [id, rows.split(" ").map(row => row.split(","))])
      );
    // Put the lists of all the recording jobs together.
    for (const name of fs
      .readdirSync(a)
      .filter(n => n.endsWith(".json"))
      .sort())
      Object.assign(index, JSON.parse(fs.readFileSync(path.join(a, name), "utf8")));
    const ids = Object.keys(index).sort();
    fs.writeFileSync(
      path.join(__dirname, "../src/story-voice-index.js"),
      "/** Made by scripts/story-voices.js. For each story: line key, start and length in hundredths of a second. */\n(g=>{ g.storyVoiceIndex={\n" +
        ids
          .map(id => JSON.stringify(id) + ":" + JSON.stringify(index[id].map(([k, s, d]) => k + "," + s + "," + d).join(" ")))
          .join(",\n") +
        '\n}; if(typeof module==="object"&&module.exports) module.exports=g.storyVoiceIndex; })(globalThis);\n'
    );
    console.log(ids.length + " stories indexed");
  }
}
module.exports = { GROUPS, recorded, linesOf, upToDate, current };
