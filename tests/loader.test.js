"use strict";
const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const root=path.join(__dirname,"..");
const loader=require("../src/loader.js");

test("lazy files exist and assets use the CDN only for a known commit",()=>{
  for(const file of Object.values(loader.lazy).flat()) assert.ok(fs.existsSync(path.join(root,file)),file);
  delete globalThis.practiceBuild;
  assert.equal(loader.assetUrl("src/a.js"),"src/a.js");
  globalThis.practiceBuild={commit:"0123456789abcdef0123456789abcdef01234567"};
  assert.equal(loader.assetUrl("/src/a.js"),"https://cdn.jsdelivr.net/gh/spgilm/PracticeWorld@0123456789abcdef0123456789abcdef01234567/src/a.js");
  assert.equal(loader.assetUrl("src/a.js",{cdn:false}),"src/a.js");
  globalThis.practiceBuild={commit:"not a commit"};
  assert.equal(loader.assetUrl("src/a.js"),"src/a.js");
  delete globalThis.practiceBuild;
});

test("the recorded-line index matches the clip files exactly",()=>{
  const {files,index}=require("../src/dialogue-index.js");
  assert.deepEqual(files,loader.lazy.dialogue);
  const expected={};
  files.forEach((file,shard)=>{ for(const key of Object.keys(require(path.join(root,file)))) expected[key]=shard; });
  assert.deepEqual(index,expected,"run node scripts/dialogue-index.js after regenerating clips");
});

test("first-load scripts stay inside the size budget",()=>{
  const html=fs.readFileSync(path.join(root,"index.html"),"utf8");
  const files=[...html.matchAll(/<script defer src="([^"]+)"><\/script>/g)].map(m=>m[1]);
  const bytes=files.reduce((sum,f)=>sum+fs.statSync(path.join(root,f)).size,0);
  assert.ok(bytes<=1_400_000,"index.html scripts are "+bytes+" bytes; budget is 1,400,000. Load heavy files on demand.");
});

test("the build writes a commit only when Render provides a full one",()=>{
  assert.equal(fs.readFileSync(path.join(root,"src/build-info.js"),"utf8"),"globalThis.practiceBuild={commit:null};\n");
});
