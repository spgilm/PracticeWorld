"use strict";
/** Files made by a workflow go to main only through the script that waits for the checks. */
const test=require("node:test"), assert=require("node:assert/strict"), fs=require("node:fs"), path=require("node:path");
const folder=path.join(__dirname,"../.github/workflows");

test("no workflow pushes to main by itself",()=>{
  let saving=0;
  for(const name of fs.readdirSync(folder)){
    const text=fs.readFileSync(path.join(folder,name),"utf8");
    assert.doesNotMatch(text,/git push|git commit/,name);
    if(!text.includes("save-when-ready.sh")) continue;
    saving++;
    assert.match(text,/contents: write\n\s+actions: read/,name+" may read the state of the checks");
  }
  assert.ok(saving>=4);
});

test("the script waits for the checks and gives up without saving",()=>{
  const script=fs.readFileSync(path.join(__dirname,"../scripts/save-when-ready.sh"),"utf8");
  assert.ok(script.indexOf("status=success")<script.indexOf("git push"));
  // A try-out on another branch stops before anything is committed. On December 29 one reached main.
  assert.match(script,/GITHUB_REF_NAME:-main\}" != "main"/); assert.ok(script.indexOf("GITHUB_REF_NAME")<script.indexOf("git commit"));
  assert.match(script,/set -euo pipefail/); assert.match(script,/exit 1\n$/);
  assert.ok(fs.statSync(path.join(__dirname,"../scripts/save-when-ready.sh")).mode&0o100,"it can be run");
});
