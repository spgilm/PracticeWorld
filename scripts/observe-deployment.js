// Read-only production observation. Match every expected asset against the local manifest; never trigger a deployment or treat HTTP reachability as byte identity.
"use strict";
// Read-only observation; no deployment operation, credentials, or participant data.
const fs = require("node:fs");
const crypto = require("node:crypto");
const base = "https://practiceworld.onrender.com/";
/**
 * Fetch the exact public asset and compare it with the local deterministic manifest.
 * @param {{path:string,sha256:string}} asset Authored build asset.
 * @returns {Promise<object>} Observation, not a deployment action.
 */
async function observe(asset) {
  try {
    const response = await fetch(new URL(asset.path, base), { signal: AbortSignal.timeout(12000), cache: "no-store" });
    if (!response.ok) return { path: asset.path, status: response.status, match: false };
    const bytes = Buffer.from(await response.arrayBuffer());
    const sha256 = crypto.createHash("sha256").update(bytes).digest("hex");
    return { path: asset.path, status: response.status, match: sha256 === asset.sha256, sha256 };
  } catch (error) {
    return { path: asset.path, match: false, error: error.message };
  }
}
(async () => {
  const manifest = JSON.parse(fs.readFileSync("dist/manifest.json", "utf8"));
  const required=["index.html","style.css","src/audio.js","src/recorded-voice.js","src/ui-character.js","src/ui-roomview.js","src/roomview.js","src/dialogue-bank.js",...Array.from({length:8},(_,i)=>"src/dialogue-clips-"+i+".js"),...Array.from({length:4},(_,i)=>"src/dialogue-extra-"+i+".js")];
  const critical=manifest;
  const results = await Promise.all(critical.map(observe));
  console.log("PW_LIVE_OBSERVATION " + JSON.stringify(results));
  if (!required.every(path=>results.some(item=>item.path===path)) || results.length !== manifest.length || !results.every(item => item.match)) {
    console.log("Live revision not confirmed; check hosting/deployment status. This is a read-only observation.");
    process.exitCode = 1;
  }
})();
