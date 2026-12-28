"use strict";
/** Loading: files that load later exist, assets come from a known commit, and first-load size stays in budget. */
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
  // What visitors download: the joined files leave comments out (scripts/bundle.js).
  // Two limits: the code itself, and what travels to a phone after compression. Laid-out code has more spaces, which compress away.
  const {slim}=require("../scripts/bundle.js"), code=files.map(f=>slim(fs.readFileSync(path.join(root,f),"utf8"))).join("\n"), bytes=Buffer.byteLength(code), sent=require("node:zlib").gzipSync(code).length;
  const tip=" Give the feature a group in src/loader.js and a door in src/doors.js.";
  assert.ok(bytes<=640_000,"The first load is "+bytes+" bytes; the budget is 640,000."+tip);
  assert.ok(sent<=205_000,"The first load is "+sent+" bytes compressed; the budget is 205,000."+tip);
});

test("the build writes a commit only when Render provides a full one",()=>{
  assert.match(fs.readFileSync(path.join(root,"src/build-info.js"),"utf8"),/^globalThis\.practiceBuild\s*=\s*\{\s*commit:\s*null\s*\};\n$/);
});

test("a group loads what it needs first, each group once, and the needs never go in a circle",()=>{
  for(const [name,others] of Object.entries(loader.needs)){
    assert.ok(loader.lazy[name],name);
    for(const other of others) assert.ok(loader.lazy[other],name+" needs "+other);
  }
  for(const name of Object.keys(loader.lazy)){
    const order=loader.order(name);
    assert.equal(order.at(-1),name);
    assert.equal(new Set(order).size,order.length);
    for(const n of order) for(const other of loader.needs[n]||[]) assert.ok(order.indexOf(other)<order.indexOf(n),other+" before "+n);
  }
});

test("after a load that stopped halfway, trying again runs only what is missing",async()=>{
  // As in a real browser: when an early download failed, the next request for that file gets the same failure back, once.
  const ran=[], early=new Set(), real=globalThis.document;
  let down=/bundles\/together|ui-together/;
  globalThis.document={createElement:tag=>({tag,remove(){}}),head:{append:n=>{
    if(n.tag!=="script"){ if(down.test(n.href)) early.add(n.href); return; }
    queueMicrotask(()=>{ if(early.delete(n.src)||down.test(n.src)) n.onerror(); else { ran.push(n.src); n.onload(); } });
  }}};
  globalThis.practiceBuild={commit:null,bundles:["together","picks"]};
  try{
    await assert.rejects(loader.loadGroup("together"));
    down=/$^/;
    await loader.loadGroup("together");
    assert.deepEqual(ran.filter(s=>/together/.test(s)),["src/together.js","src/ui-together-games.js","src/ui-together.js"],"the first file isn't run twice, and the joined file isn't run over it");
  }finally{
    delete globalThis.practiceBuild;
    if(real) globalThis.document=real; else delete globalThis.document;
  }
});
