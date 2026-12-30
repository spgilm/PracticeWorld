"use strict";
/**
 * Moves the characters' lines in and out of the voice recorder (scripts/character-voices.py).
 *   lines         prints every recorded line as [{key,name,text}]
 *   save <file>   puts new recordings into the same files, and updates the digests that the tests check
 * The lines themselves never change here. scripts/generate-dialogue.js decided which ones to record.
 */
const fs = require("node:fs"),
  path = require("node:path"),
  crypto = require("node:crypto");
const root = path.join(__dirname, ".."),
  at = (...p) => path.join(root, ...p);
const sets = [
  ["dialogue-clips-", "docs/DIALOGUE_RECORDINGS.json"],
  ["dialogue-extra-", "docs/DIALOGUE_EXTENSION.json"]
];
const [mode, file] = process.argv.slice(2);
const shards = sets.flatMap(([prefix, evidence]) =>
  JSON.parse(fs.readFileSync(at(evidence), "utf8")).groups.map(g => ({
    name: prefix + g.group + ".js",
    evidence,
    group: g.group,
    keys: Object.keys(require(at("src", prefix + g.group + ".js")))
  }))
);
if (mode === "lines")
  process.stdout.write(
    JSON.stringify(
      shards
        .flatMap(s => s.keys)
        .map(key => {
          const [name, text] = key.split("\u001f");
          return { key, name, text };
        })
    )
  );
else if (mode === "save") {
  const clips = JSON.parse(fs.readFileSync(file, "utf8"));
  // Write each file again with the new recordings.
  for (const s of shards) {
    const out = Object.fromEntries(
      s.keys.map(key => {
        if (!clips[key]) throw new Error("No recording for " + key);
        return [key, clips[key]];
      })
    );
    fs.writeFileSync(
      at("src", s.name),
      '// Generated authored audio, made with Piper and FFmpeg; see scripts/character-voices.py.\n(()=>{ "use strict"; const clips=' +
        JSON.stringify(out) +
        ';\nif(typeof module!=="undefined")module.exports=clips;else Object.assign(globalThis.practiceDialogueClips ||= Object.create(null),clips);})();\n'
    );
    const evidence = JSON.parse(fs.readFileSync(at(s.evidence), "utf8"));
    evidence.generator = "scripts/character-voices.py (Piper text to speech and FFmpeg, in GitHub Actions)";
    evidence.groups.find(g => g.group === s.group).sha256 = crypto.createHash("sha256").update(JSON.stringify(out)).digest("hex");
    fs.writeFileSync(at(s.evidence), JSON.stringify(evidence, null, 1) + "\n");
  }
  console.log(shards.length + " files saved");
}
