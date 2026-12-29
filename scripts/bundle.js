"use strict";
/**
 * Joins scripts for the published site. The source stays one file per topic; visitors download a few joined files.
 *  - The scripts index.html starts with become src/bundles/start-1.js to start-4.js, in the same order.
 *  - Each on-demand group in src/loader.js becomes src/bundles/<group>.js. The stories become an index and a file for each group
 *    of stories (scripts/story-packs.js).
 * Classic scripts share one global scope, so joining keeps their behavior. Each joined file starts with a plain
 * statement: a "use strict" line from the first script would otherwise apply to all of them.
 */
const fs = require("node:fs");
const path = require("node:path");

const TAG = /<script defer src="(src\/[^"]+\.js)"><\/script>/g;
const STARTS = 4;
/** Groups that stay separate: big voice files loaded one at a time, and single files that load on their own. */
const SEPARATE = ["dialogue", "qr", "storyVoice", "sync"];

/**
 * Leaves out whole-line comments and the spaces at the start of lines. Together they are about a sixth of the code.
 * Everything else stays exactly as written. A line inside a template string is never touched: an odd number of backticks so far means one is open.
 */
function slim(code) {
  const out = [];
  let open = false,
    block = false;
  // Line by line: comments and empty lines are left out, and the words inside a template stay as they are.
  for (const line of code.split("\n")) {
    const text = line.trim();
    if (block) {
      if (text.includes("*/")) {
        block = false;
        const rest = text.slice(text.indexOf("*/") + 2);
        if (rest.trim()) out.push(rest);
      }
      continue;
    }
    if (!open && text.startsWith("//")) continue;
    if (!open && text.startsWith("/*")) {
      const end = text.indexOf("*/", 2);
      if (end < 0) {
        block = true;
        continue;
      }
      if (end === text.length - 2) continue;
    }
    out.push(open ? line : line.trimStart());
    if ((line.match(/`/g) || []).length % 2) open = !open;
  }
  return out.join("\n");
}
/** The files one after the other. Each keeps its name in a comment, so an error can be traced back to its file. */
const join = (files, read) => "void 0;\n" + files.map(f => "/* " + f + " */\n" + slim(read(f)).trimEnd() + "\n;\n").join("");

/** What a joined file holds. In the "stories" group, a short index takes the place of the story files. */
function content(root, bundle, read) {
  if (bundle.path !== "src/bundles/stories.js") return join(bundle.files, read);
  const packs = require("./story-packs.js");
  return (
    "void 0;\n" +
    packs.index(root) +
    "\n" +
    join(
      bundle.files.filter(f => !packs.isData(f)),
      read
    )
  );
}

/** Splits a list into `count` runs of about the same size, keeping the order. */
function runs(files, sizeOf, count) {
  const total = files.reduce((n, f) => n + sizeOf(f), 0),
    out = [[]];
  let sum = 0;
  // Fills the parts in order, and starts the next one when this one has its share.
  for (const f of files) {
    if (sum >= (total * out.length) / count && out.length < count) out.push([]);
    out.at(-1).push(f);
    sum += sizeOf(f);
  }
  return out;
}

/** Which files go into which joined file: the start bundles from index.html, and one per group that loads later. */
function plan(root) {
  const page = fs.readFileSync(path.join(root, "index.html"), "utf8");
  const first = [...page.matchAll(TAG)].map(m => m[1]);
  const { lazy } = require(path.join(root, "src/loader.js"));
  const starts = runs(first, f => fs.statSync(path.join(root, f)).size, STARTS).map((files, i) => ({
    path: "src/bundles/start-" + (i + 1) + ".js",
    files
  }));
  const groups = Object.keys(lazy).filter(name => !SEPARATE.includes(name));
  const bundles = [...starts, ...groups.map(name => ({ path: "src/bundles/" + name + ".js", files: lazy[name] }))];
  // The first script of each run becomes the joined file; the others go.
  const heads = new Map(starts.map(b => [b.files[0], b.path]));
  const html = page
    .replace(TAG, (tag, file) => (heads.has(file) ? '<script defer src="' + heads.get(file) + '"></script>' : ""))
    .replace(/\n\s*\n(?=[\s\S]*<\/head>)/g, "\n");
  return { html, groups, bundles };
}
module.exports = { plan, join, content, runs, slim };
