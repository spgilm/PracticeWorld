"use strict";
/** Every script says what it is for at the top, so a person can find their way in the code (docs/MAINTENANCE.md). */
const test=require("node:test"), assert=require("node:assert/strict"), fs=require("node:fs"), path=require("node:path");
const root=path.join(__dirname,"..");
// build-info.js must stay exactly one line: the build swaps it for the real commit, and tests/loader.test.js checks the line.
// What it is for is written in scripts/module-reference.js instead.
const exempt=new Set(["src/build-info.js"]);

/** The .js files in one folder of the repository, as paths from its root. */
const scripts=dir=>fs.readdirSync(path.join(root,dir)).filter(f=>f.endsWith(".js")).map(f=>path.join(dir,f));

test("every script starts with a comment that says what it is for",()=>{
  const files=["src","scripts","tests","browser-tests","."].flatMap(scripts);
  assert.ok(files.length>800,"found "+files.length+" scripts");
  const missing=files.filter(f=>!exempt.has(f)).filter(f=>!/^(#!.*\n)?\s*(["']use strict["'];?\s*)?(\/\*|\/\/)/.test(fs.readFileSync(path.join(root,f),"utf8")));
  assert.deepEqual(missing,[],"Start these with a comment that says what the file is for: "+missing.join(", "));
});
