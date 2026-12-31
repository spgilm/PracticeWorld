"use strict";
/**
 * Reproduce the static deployment and hash exactly the bytes written.
 * Read each source asset once; no second disk read of the copied file is needed.
 * Research, tests and documentation are intentionally excluded.
 */
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");

const root = path.resolve(__dirname, "..");
const out = path.join(root, "dist");

// Clear stale outputs to ensure removed source assets cannot survive a build.
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(path.join(out, "src"), { recursive: true });

/** Static picture files under src/symbols (and their license notice), sorted for a stable manifest. */
function staticFiles(dir) {
  const full = path.join(root, dir);
  if (!fs.existsSync(full)) return [];
  return fs
    .readdirSync(full, { withFileTypes: true })
    .sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0))
    .flatMap(entry =>
      entry.isDirectory()
        ? staticFiles(dir + "/" + entry.name)
        : /\.(svg|png|webp|md|woff2|jpg|mp3|mp4|webm)$/.test(entry.name)
          ? [dir + "/" + entry.name]
          : []
    );
}

// Keep the historical deterministic manifest order; static pictures follow the scripts.
const assets = [
  "index.html",
  "style.css",
  ...[
    "about.html",
    "whats-new.html",
    "case-study.html",
    "stats.html",
    "branches.html",
    "credits.html",
    "pages.css",
    "pages.js",
    "stats.js",
    "branches.js",
    "credits.js"
  ].filter(name => fs.existsSync(path.join(root, name))),
  ...["manifest.webmanifest", "sw.js"].filter(name => fs.existsSync(path.join(root, name))),
  ...fs
    .readdirSync(path.join(root, "src"))
    .filter(name => name.endsWith(".js"))
    .sort()
    .map(name => "src/" + name),
  // State rules: one file per state plus its translations, loaded when a state is picked.
  ...(fs.existsSync(path.join(root, "src/states"))
    ? fs
        .readdirSync(path.join(root, "src/states"))
        .filter(name => name.endsWith(".js"))
        .sort()
        .map(name => "src/states/" + name)
    : []),
  ...staticFiles("src/symbols"),
  ...staticFiles("src/posters"),
  ...staticFiles("src/icons"),
  ...staticFiles("src/fonts"),
  ...staticFiles("screenshots"),
  // The free photo pack and its credits (item 85). Pages load photos from the CDN first; these are the fallback.
  ...(fs.existsSync(path.join(root, "media/photos/credits.json")) ? ["media/photos/credits.json"] : []),
  ...staticFiles("media/photos"),
  // Story narration and the tour video (item 93).
  ...staticFiles("media/voices"),
  ...staticFiles("media/video")
];

// Hash the same Buffer written to disk, one asset at a time to bound memory.
// Render sets RENDER_GIT_COMMIT during its build. With a commit, heavy files load from jsDelivr for that exact commit.
const commit = /^[0-9a-f]{40}$/.test(process.env.RENDER_GIT_COMMIT || "") ? process.env.RENDER_GIT_COMMIT : null;
// Scripts are also joined into a few files, so a phone asks for four instead of a hundred (scripts/bundle.js).
const bundler = path.join(__dirname, "bundle.js");
const plan = fs.existsSync(bundler) ? require(bundler).plan(root) : null;
const buildInfo = Buffer.from(
  "globalThis.practiceBuild={commit:" + JSON.stringify(commit) + (plan ? ",bundles:" + JSON.stringify(plan.groups) : "") + "};\n"
);
// The style files are joined into one (scripts/styles.js).
const stylesScript = path.join(__dirname, "styles.js");
const styles = fs.existsSync(stylesScript) ? require(stylesScript) : null;
/** What a file holds when it ships. The version, the styles and the page itself are made here; everything else is copied. */
function contentOf(asset) {
  if (asset === "src/build-info.js") return buildInfo;
  if (asset === "style.css" && styles) return Buffer.from(styles.slim(styles.read(root)));
  if (asset === "index.html" && plan) return Buffer.from(styles ? styles.link(plan.html) : plan.html);
  return fs.readFileSync(path.join(root, asset));
}
/** Writes one file and returns its manifest entry. `joined` marks a script whose code is also in a bundle, so offline saving skips it. */
function ship(asset, bytes, joined) {
  fs.mkdirSync(path.dirname(path.join(out, asset)), { recursive: true });
  fs.writeFileSync(path.join(out, asset), bytes);
  // `bytes` tells someone how much a download is before it starts (sw.js).
  return {
    path: asset,
    sha256: crypto.createHash("sha256").update(bytes).digest("hex"),
    bytes: bytes.length,
    ...(joined ? { joined: true } : {})
  };
}
const inBundle = new Set(plan ? plan.bundles.flatMap(b => b.files) : []);
const manifest = assets.map(asset => ship(asset, contentOf(asset), inBundle.has(asset)));
if (plan)
  // The scripts that load together, joined into one file each.
  for (const b of plan.bundles)
    manifest.push(ship(b.path, Buffer.from(require(bundler).content(root, b, file => contentOf(file).toString("utf8")))));
// The words of the practice stories, one file for each group (scripts/story-packs.js).
if (plan?.groups.includes("stories"))
  // One file with words for each group of stories.
  for (const p of require("./story-packs.js").packs(root)) manifest.push(ship(p.path, Buffer.from(p.text)));

// The dark theme's colors, made from the light ones. The app asks for them only when someone picks Dark.
const darkScript = path.join(__dirname, "dark-theme.js");
if (fs.existsSync(darkScript)) manifest.push(ship("dark.css", Buffer.from(require(darkScript).read(root))));

// One small page per feature, for sharing (scripts/build-pages.js).
const pagesScript = path.join(__dirname, "build-pages.js");
if (fs.existsSync(pagesScript)) for (const p of require(pagesScript).pages(root)) manifest.push(ship(p.path, Buffer.from(p.html)));

// The branches of twelve stories, for branches.html (scripts/build-branches.js).
const branchesScript = path.join(__dirname, "build-branches.js"),
  branches = fs.existsSync(branchesScript) ? require(branchesScript).collect() : null;
if (branches) manifest.push(ship("branches.json", Buffer.from(JSON.stringify({ stories: branches.stories }))));

fs.writeFileSync(path.join(out, "manifest.json"), JSON.stringify(manifest, null, 2) + "\n");
// Counts for the About page, the case study and "How it's built" (skipped if the stats script is absent).
const statsScript = path.join(__dirname, "build-stats.js");
if (fs.existsSync(statsScript)) {
  fs.writeFileSync(
    path.join(out, "build-stats.json"),
    JSON.stringify(
      {
        ...require(statsScript).collect(root),
        ...branches?.totals,
        ...(plan
          ? {
              firstLoadKB: Math.round(
                manifest
                  .filter(m => /^src\/bundles\/start-/.test(m.path))
                  .reduce((n, m) => n + fs.statSync(path.join(out, m.path)).size, 0) / 1024
              )
            }
          : {}),
        counted: new Date().toISOString().slice(0, 10)
      },
      null,
      2
    ) + "\n"
  );
}
console.log("Built " + assets.length + " assets with reproducible SHA-256 manifest.");
