"use strict";
// Verify the build in an isolated fixture, never mutate the real dist during parallel Node tests.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const crypto = require("node:crypto");
const { execFileSync } = require("node:child_process");

test("static build hashes exact copied bytes, removes stale outputs and excludes non-runtime files", t => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "practiceworld-build-"));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  for (const dir of ["src", "scripts", "research", "docs", "dist"]) {
    fs.mkdirSync(path.join(root, dir));
  }
  fs.copyFileSync(path.join(__dirname, "../scripts/build.js"), path.join(root, "scripts/build.js"));
  const assets = {
    "index.html": "<!doctype html>\r\n<p>PracticeWorld</p>\n",
    "style.css": "body { color: navy; }\n",
    "src/z.js": "const z = 1;\n",
    "src/a.js": "// Unicode: café 🌱\n"
  };
  for (const [name, content] of Object.entries(assets)) fs.writeFileSync(path.join(root, name), content);
  fs.writeFileSync(path.join(root, "research/private.js"), "excluded");
  fs.writeFileSync(path.join(root, "docs/guide.md"), "excluded");
  fs.writeFileSync(path.join(root, "src/not-runtime.txt"), "excluded");
  fs.writeFileSync(path.join(root, "dist/stale.js"), "stale");
  /** Builds the site once. */
  const run = () => execFileSync(process.execPath, [path.join(root, "scripts/build.js")]);
  run();
  const manifestPath = path.join(root, "dist/manifest.json");
  const first = fs.readFileSync(manifestPath, "utf8");
  const manifest = JSON.parse(first);
  assert.deepEqual(manifest.map(a => a.path), ["index.html", "style.css", "src/a.js", "src/z.js"]);
  for (const entry of manifest) {
    const bytes = fs.readFileSync(path.join(root, "dist", entry.path));
    assert.deepEqual(bytes, fs.readFileSync(path.join(root, entry.path)));
    assert.equal(entry.sha256, crypto.createHash("sha256").update(bytes).digest("hex"));
  }
  for (const excluded of ["stale.js", "research", "docs", "src/not-runtime.txt"]) {
    assert.equal(fs.existsSync(path.join(root, "dist", excluded)), false);
  }
  run();
  assert.equal(fs.readFileSync(manifestPath, "utf8"), first);
});

test("static build ships picture files under src/symbols after the scripts, in sorted order", t => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "practiceworld-assets-"));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  for (const dir of ["src", "scripts", "src/symbols", "src/symbols/nested"]) fs.mkdirSync(path.join(root, dir), { recursive: true });
  fs.copyFileSync(path.join(__dirname, "../scripts/build.js"), path.join(root, "scripts/build.js"));
  fs.writeFileSync(path.join(root, "index.html"), "<p>x</p>");
  fs.writeFileSync(path.join(root, "style.css"), "p{}");
  fs.writeFileSync(path.join(root, "src/a.js"), "1");
  fs.writeFileSync(path.join(root, "src/symbols/b.svg"), "<svg/>");
  fs.writeFileSync(path.join(root, "src/symbols/a.svg"), "<svg/>");
  fs.writeFileSync(path.join(root, "src/symbols/LICENSE.md"), "CC BY-SA");
  fs.writeFileSync(path.join(root, "src/symbols/nested/c.svg"), "<svg/>");
  fs.writeFileSync(path.join(root, "src/symbols/notes.txt"), "excluded");
  execFileSync(process.execPath, [path.join(root, "scripts/build.js")]);
  const manifest = JSON.parse(fs.readFileSync(path.join(root, "dist/manifest.json"), "utf8"));
  assert.deepEqual(manifest.map(a => a.path), ["index.html", "style.css", "src/a.js",
    "src/symbols/LICENSE.md", "src/symbols/a.svg", "src/symbols/b.svg", "src/symbols/nested/c.svg"]);
  assert.equal(fs.readFileSync(path.join(root, "dist/src/symbols/nested/c.svg"), "utf8"), "<svg/>");
  assert.equal(fs.existsSync(path.join(root, "dist/src/symbols/notes.txt")), false);
});
