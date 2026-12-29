"use strict";
/**
 * Confirms that the live site is serving this commit. Read-only: no deployment, sign-in or participant data.
 *  1. Waits until src/build-info.js on the site names the expected commit. Render deploys after the checks pass.
 *     With LIVE_LET_GO it says "not yet" and ends well, because Render may be waiting for this very job (live-site.yml).
 *  2. Compares the site's manifest.json with the one built here. It holds a hash for every published file.
 *     With LIVE_LIGHT it stops there, so the regular check costs almost no bandwidth.
 *  3. Downloads the files the app starts with and checks their hashes, and asks for a spread of others by name only.
 * It used to download every file on every push, about 24 MB of the 5 GB the free plan allows in a month.
 */
const fs = require("node:fs");
const crypto = require("node:crypto");
const { execFileSync } = require("node:child_process");
const base = process.env.LIVE_URL || "https://practiceworld.onrender.com/";
const WAIT_MS = Number(process.env.LIVE_WAIT_MS ?? 40000),
  EVERY_MS = 10000,
  LET_GO = process.env.LIVE_LET_GO === "true",
  LIGHT = process.env.LIVE_LIGHT === "true";

/** Asks the live site for a file, never from a saved copy, and gives up after 20 seconds. */
const get = (file, options = {}) => fetch(new URL(file, base), { signal: AbortSignal.timeout(20000), cache: "no-store", ...options });
/** The fingerprint of a file. Two files with the same one are the same. */
const hash = bytes => crypto.createHash("sha256").update(bytes).digest("hex");
/** Waits this many milliseconds. */
const sleep = ms => new Promise(done => setTimeout(done, ms));

/** The commit the site says it was built from, or null. */
async function liveCommit() {
  try {
    return /commit:"([0-9a-f]{40})"/.exec(await (await get("src/build-info.js")).text())?.[1] || null;
  } catch {
    return null;
  }
}
/** True when `live` came after `wanted` on main, so it holds everything in it. Saved pictures and videos make such commits. */
function movedOn(wanted, live, git = args => execFileSync("git", args, { stdio: "pipe" })) {
  if (!wanted || !live || live === wanted) return false;
  try {
    git(["fetch", "-q", "origin", "main"]);
    git(["merge-base", "--is-ancestor", wanted, live]);
    return true;
  } catch {
    return false;
  }
}
/** Files worth downloading in full, and an even spread of the rest to ask for. */
function choose(manifest, spread = 40) {
  const full = manifest
    .filter(f => /^(index|about|case-study)\.html$|^style\.css$|^sw\.js$|^src\/bundles\/start-\d\.js$/.test(f.path))
    .map(f => f.path);
  const rest = manifest.map(f => f.path).filter(p => !full.includes(p)),
    step = Math.max(1, Math.floor(rest.length / spread));
  return { full, named: rest.filter((_, i) => i % step === 0) };
}
/** What differs between two manifests, as short lines. */
function differences(ours, theirs) {
  const a = new Map(ours.map(f => [f.path, f.sha256])),
    b = new Map(theirs.map(f => [f.path, f.sha256]));
  return [
    ...[...a].filter(([p]) => !b.has(p)).map(([p]) => "missing " + p),
    ...[...b].filter(([p]) => !a.has(p)).map(([p]) => "extra " + p),
    ...[...a].filter(([p, h]) => b.has(p) && b.get(p) !== h).map(([p]) => "different " + p)
  ];
}
/** Steps 1 to 3 above: waits for the live site to name this commit, compares the manifests, then checks the start files’ hashes. A newer live commit ends it well. */
async function main() {
  const manifest = JSON.parse(fs.readFileSync("dist/manifest.json", "utf8")),
    wanted = process.env.RENDER_GIT_COMMIT || "";
  const until = Date.now() + WAIT_MS;
  let live = await liveCommit();
  /** Whether someone pushed something newer in the meantime. That is fine, and then there is nothing left to wait for. */
  const newer = () => {
    if (!movedOn(wanted, live)) return false;
    console.log("The live site is already on a newer commit, " + live + ". It holds everything in " + wanted + ".");
    return true;
  };
  if (newer()) return;
  // Asks now and then until the site has this commit, or time is up.
  while (wanted && live !== wanted && Date.now() < until) {
    await sleep(EVERY_MS);
    live = await liveCommit();
    if (newer()) return;
  }
  if (wanted && live !== wanted && LET_GO) {
    console.log(
      "::warning::Not confirmed yet. The site is on " +
        (live || "an unknown commit") +
        ". This job ends now so Render can deploy " +
        wanted +
        "."
    );
    return;
  }
  if (wanted && live !== wanted)
    throw new Error("The site is on " + (live || "an unknown commit") + ", not " + wanted + ". Check the deploy in Render.");
  const wrong = differences(manifest, await (await get("manifest.json")).json());
  const { full, named } = LIGHT ? { full: [], named: [] } : choose(manifest),
    expected = new Map(manifest.map(f => [f.path, f.sha256]));
  // Files that are read whole and compared.
  for (const file of full) {
    const r = await get(file);
    if (!r.ok || hash(Buffer.from(await r.arrayBuffer())) !== expected.get(file)) wrong.push("wrong content " + file);
  }
  // Files that only have to be there.
  for (const file of named) {
    const r = await get(file, { method: "HEAD" });
    if (!r.ok) wrong.push(r.status + " " + file);
  }
  if (wrong.length) throw new Error(wrong.length + " problems:\n" + wrong.slice(0, 30).join("\n"));
  console.log(
    "The live site is " +
      (live || "unknown") +
      ": " +
      manifest.length +
      " files match by hash list, " +
      full.length +
      " checked in full, " +
      named.length +
      " answered."
  );
}
module.exports = { choose, differences, movedOn };
if (require.main === module)
  main().catch(error => {
    console.error(error.message);
    process.exitCode = 1;
  });
