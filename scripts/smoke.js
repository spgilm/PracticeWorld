"use strict";
/** Can the live site be reached, and does each file it starts with open? It reads only, and doesn't say which commit is live. */
const assert = require("node:assert/strict");
const base = "https://practiceworld.onrender.com/";
(async () => {
  const r = await fetch(base, { signal: AbortSignal.timeout(15000) });
  assert.equal(r.status, 200);
  const html = await r.text();
  assert.match(html, /<title>PracticeWorld/);
  // Each script and style that the page asks for.
  for (const match of html.matchAll(/(?:src|href)="((?:src\/[^"]+\.js)|style\.css)"/g)) {
    const a = await fetch(new URL(match[1], base), { signal: AbortSignal.timeout(15000) });
    assert.equal(a.status, 200, match[1]);
    assert.ok((await a.text()).length > 0, match[1]);
  }
  console.log("Live HTML and referenced assets retrieved successfully. This does not verify browser interaction or exact deployed commit.");
})().catch(e => {
  console.error(e);
  process.exitCode = 1;
});
