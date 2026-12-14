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

// Keep the historical deterministic manifest order.
const assets = [
  "index.html",
  "style.css",
  ...fs.readdirSync(path.join(root, "src"))
    .filter(name => name.endsWith(".js"))
    .sort()
    .map(name => "src/" + name)
];

// Hash the same Buffer written to disk, one asset at a time to bound memory.
const manifest = assets.map(asset => {
  const bytes = fs.readFileSync(path.join(root, asset));
  fs.writeFileSync(path.join(out, asset), bytes);
  return { path: asset, sha256: crypto.createHash("sha256").update(bytes).digest("hex") };
});

fs.writeFileSync(path.join(out, "manifest.json"), JSON.stringify(manifest, null, 2) + "\n");
console.log("Built " + assets.length + " assets with reproducible SHA-256 manifest.");
