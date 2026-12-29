"use strict";
/**
 * Writes docs/MODULE_MAP.md: which files load at the start, which wait for a screen, what each group needs and how big it is
 * (roadmap items 475, 483 and 484). The budgets in scripts/budgets.json keep a group from growing without anyone noticing.
 *   node scripts/module-map.js             write the page
 *   node scripts/module-map.js --snapshot > before.json    save compressed group sizes
 *   node scripts/module-map.js --compare before.json       show first-use differences
 *   node scripts/module-map.js --budgets   also set new budgets: today's size and 15% more. Say why in the commit.
 */
const fs = require("node:fs");
const path = require("node:path");
const zlib = require("node:zlib");
const { slim, content } = require("./bundle.js");
const storyPacks = require("./story-packs.js");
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
/** The stories go out as an index and a file for each group of stories, so that is what counts. */
function measureStories(files) {
  const code = content(root, { path: "src/bundles/stories.js", files }, f => fs.readFileSync(path.join(root, f), "utf8"));
  return { files: files.length, bytes: Buffer.byteLength(code), sent: zlib.gzipSync(code).length };
}
/** The sizes of what loads at the start and of each group that loads later, as a visitor downloads them. */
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
      .map(([id, files]) => ({ id, needs: needs[id] || [], names: files, ...(id === "stories" ? measureStories(files) : measure(files)) })),
    packs: storyPacks.packs(root).map(p => ({ ...p, bytes: Buffer.byteLength(p.text), sent: zlib.gzipSync(p.text).length }))
  };
}
/** Bytes as KB with one decimal. */
const kb = n => (n / 1024).toFixed(1) + " KB";
/** The text of MODULE_MAP.md. */
function text() {
  const { start, styles, groups, packs } = sizes(),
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
  // A row for each group: what it needs, its files and its size.
  for (const g of groups)
    lines.push(
      `| **${g.id}** | ${g.needs.join(", ") || "–"} | ${g.names.map(f => "[" + path.basename(f) + "](../" + f + ")").join(", ")} | ${kb(g.bytes)} | ${kb(g.sent)} |`
    );
  const sent = packs.map(p => p.sent).sort((a, b) => a - b);
  lines.push(
    "",
    `The words of the practice stories are not in the **stories** group above. They come in ${packs.length} files, one for each group of stories, when someone opens a story: ${kb(sent[0])} to ${kb(sent.at(-1))} compressed, ${kb(sent.reduce((n, x) => n + x, 0))} for all of them (\`scripts/story-packs.js\`).`,
    ""
  );
  return lines.join("\n");
}
/** Snapshot each lazy bundle separately, so a shared dependency costs its compressed size just once. */
function snapshot() {
  const { lazy, needs } = require("../src/loader.js");
  const { groups } = require("./bundle.js").plan(root);
  /** A file of the project as text. */
  const read = file => fs.readFileSync(path.join(root, file), "utf8");
  /** How large a text is when it is sent, in bytes. Sites send files compressed. */
  const compressed = text => zlib.gzipSync(text).length;
  return Object.entries(lazy)
    .filter(([id]) => !SOUND.includes(id))
    .map(([id, files]) => {
      const sent = groups.includes(id)
        ? compressed(content(root, { path: "src/bundles/" + id + ".js", files }, read))
        : files.reduce((bytes, file) => bytes + compressed(read(file)), 0);
      return { id, needs: needs[id] || [], sent };
    });
}

/** How many compressed bytes does a first visit pull in, before optional recordings or story packs? */
function firstUse(groups, name) {
  const byId = new Map(groups.map(g => [g.id, g])),
    included = new Set(),
    visiting = new Set();
  /** Adds a group and the groups it needs, once each. A loop of needs throws. */
  function add(id) {
    if (included.has(id)) return;
    if (visiting.has(id)) throw Error("Circular dependency: " + id);
    const group = byId.get(id);
    if (!group || !Number.isSafeInteger(group.sent) || group.sent < 0) throw Error("Missing group size: " + id);
    visiting.add(id);
    // What this group needs comes first, and what that needs before it.
    for (const other of group.needs) add(other);
    visiting.delete(id);
    included.add(id);
  }
  add(name);
  return { ids: [...included], bytes: [...included].reduce((n, id) => n + byId.get(id).sent, 0) };
}

/** Compare before and after separately. Removing one of two paths to a group saves no bytes. */
function compare(before, after) {
  const a = new Set(before.map(g => g.id)),
    b = new Set(after.map(g => g.id)),
    rows = [];
  // Every group in either version, so a new one and a removed one both show.
  for (const id of [...new Set([...a, ...b])].sort()) {
    const empty = { ids: [], bytes: 0 };
    const old = a.has(id) ? firstUse(before, id) : empty,
      now = b.has(id) ? firstUse(after, id) : empty;
    const added = now.ids.filter(name => !old.ids.includes(name)),
      removed = old.ids.filter(name => !now.ids.includes(name));
    const delta = now.bytes - old.bytes;
    if (delta || added.length || removed.length) rows.push({ id, before: old.bytes, after: now.bytes, delta, added, removed });
  }
  return rows;
}

/** Print byte counts with signs, including downstream groups affected by a dependency change. */
function report(before, after) {
  const rows = compare(before, after);
  return [
    "First use in gzip bytes (each required group once). Excludes startup, optional recordings and individual story packs.",
    ...rows.map(
      /** One line of the comparison: a group's size before and after. */
      r =>
        r.id +
        ": " +
        r.before +
        " → " +
        r.after +
        " (" +
        (r.delta > 0 ? "+" : "") +
        r.delta +
        ")" +
        r.added.map(id => " +" + id).join("") +
        r.removed.map(id => " -" + id).join("")
    ),
    ...(rows.length ? [] : ["No first-use changes."])
  ].join("\n");
}
module.exports = { FILE, BUDGETS, sizes, text, snapshot, firstUse, compare, report };
/** Reading a comparison must never rewrite the map or the size limits. */
function writeMap() {
  if (process.argv[2] === "--snapshot") return console.log(JSON.stringify(snapshot(), null, 2));
  if (process.argv[2] === "--compare") return console.log(report(JSON.parse(fs.readFileSync(process.argv[3], "utf8")), snapshot()));
  fs.writeFileSync(FILE, text());
  if (process.argv.includes("--budgets")) {
    /** A budget with 15 percent room, rounded up to the next 500 bytes. */
    const room = n => Math.ceil((n * 1.15) / 500) * 500;
    fs.writeFileSync(BUDGETS, JSON.stringify(Object.fromEntries(sizes().groups.map(g => [g.id, room(g.bytes)])), null, 1) + "\n");
  }
  console.log("Wrote docs/MODULE_MAP.md");
}
if (require.main === module) writeMap();
