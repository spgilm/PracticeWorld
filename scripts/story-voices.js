"use strict";
/**
 * Lists the story lines that get recorded narration (roadmap item 93) and builds the index the app reads.
 *   node scripts/story-voices.js lines <groups> <group>   prints JSON: [{id, lines:[{key,text}]}] for one share of the work
 *   node scripts/story-voices.js index <folder>           joins the timing files into src/story-voice-index.js
 * The key is a short hash of the exact words, so a line whose text changes later falls back to the device's own voice.
 */
const fs = require("node:fs"),
  path = require("node:path");
const { stories } = require("../src/job-community.js");
const { keyFor } = require("../src/story-voice.js");
const { responses } = require("../src/engine.js");
/** Story groups with recordings. The rest use the device's voice, which keeps the repository small enough for jsDelivr. */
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
const recorded = () => stories.filter(s => GROUPS.includes(s.group));
/** Every line of a story that can be read aloud: what happens, and what follows each choice. */
function linesOf(story) {
  const seen = new Map();
  for (const node of Object.values(story.nodes))
    for (const text of [node.text, ...(node.when || []).map(w => w.text), ...(node.choices || []).flatMap(responses).map(r => r.feedback)])
      if (text) seen.set(keyFor(text), text);
  return [...seen].map(([key, text]) => ({ key, text }));
}
if (require.main === module) {
  const [mode, a, b] = process.argv.slice(2);
  if (mode === "lines")
    process.stdout.write(
      JSON.stringify(
        recorded()
          .filter((_, i) => i % Number(a) === Number(b))
          .map(s => ({ id: s.id, lines: linesOf(s) }))
      )
    );
  else if (mode === "index") {
    const index = {};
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
module.exports = { GROUPS, recorded, linesOf };
