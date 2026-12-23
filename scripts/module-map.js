"use strict";
/**
 * Writes docs/MODULE_MAP.md: which files load at the start, which wait for a screen, what each group needs and how big it is
 * (roadmap items 475, 483 and 484). The budgets in scripts/budgets.json keep a group from growing without anyone noticing.
 *   node scripts/module-map.js             write the page
 *   node scripts/module-map.js --budgets   also set new budgets: today's size and 15% more. Say why in the commit.
 */
const fs = require("node:fs");
const path = require("node:path");
const zlib = require("node:zlib");
const { slim } = require("./bundle.js");
const root = path.join(__dirname, "..");
const FILE = path.join(root, "docs", "MODULE_MAP.md"),
  BUDGETS = path.join(__dirname, "budgets.json");
/** Voice files are recordings, not code. */
const SOUND = ["dialogue", "storyVoice"];

/** Bytes of a list of files, as they are published: without comments, and after compression. */
function measure(files) {
  const code = files.map(f => slim(fs.readFileSync(path.join(root, f), "utf8"))).join("\n");
  return { files: files.length, bytes: Buffer.byteLength(code), sent: zlib.gzipSync(code).length };
}
function sizes() {
  const { lazy, needs } = require("../src/loader.js"),
    html = fs.readFileSync(path.join(root, "index.html"), "utf8"),
    start = [...html.matchAll(/<script defer src="([^"]+)"><\/script>/g)].map(m => m[1]),
    styles = [...html.matchAll(/<link rel="stylesheet" href="([^"]+)">/g)].map(m => m[1]);
  const css = require("./styles.js").slim(styles.map(f => fs.readFileSync(path.join(root, f), "utf8")).join("\n"));
  return {
    start: measure(start),
    styles: { files: styles.length, bytes: Buffer.byteLength(css), sent: zlib.gzipSync(css).length },
    groups: Object.entries(lazy)
      .filter(([id]) => !SOUND.includes(id))
      .map(([id, files]) => ({ id, needs: needs[id] || [], names: files, ...measure(files) }))
  };
}
const kb = n => (n / 1024).toFixed(1) + " KB";
function text() {
  const { start, styles, groups } = sizes(),
    lines = [
      "# Which files load when",
      "",
      "Made by `scripts/module-map.js`. Don’t edit it by hand.",
      "",
      "Sizes are what a visitor downloads: without comments, and after compression. The published site joins each group into one file.",
      "",
      "| At the start | Files | Size | Compressed |",
      "| --- | --- | --- | --- |",
      `| Scripts | ${start.files} (joined into 4) | ${kb(start.bytes)} | ${kb(start.sent)} |`,
      `| Styles | ${styles.files} (joined into 1) | ${kb(styles.bytes)} | ${kb(styles.sent)} |`,
      "",
      "| Group | Loads first | Files | Size | Compressed |",
      "| --- | --- | --- | --- | --- |"
    ];
  for (const g of groups)
    lines.push(
      `| **${g.id}** | ${g.needs.join(", ") || "–"} | ${g.names.map(f => "[" + path.basename(f) + "](../" + f + ")").join(", ")} | ${kb(g.bytes)} | ${kb(g.sent)} |`
    );
  lines.push("");
  return lines.join("\n");
}
module.exports = { FILE, BUDGETS, sizes, text };
if (require.main === module) {
  fs.writeFileSync(FILE, text());
  if (process.argv.includes("--budgets")) {
    const room = n => Math.ceil((n * 1.15) / 500) * 500;
    fs.writeFileSync(BUDGETS, JSON.stringify(Object.fromEntries(sizes().groups.map(g => [g.id, room(g.bytes)])), null, 1) + "\n");
  }
  console.log("Wrote docs/MODULE_MAP.md");
}
