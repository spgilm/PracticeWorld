"use strict";
const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs"), path=require("node:path");
const root=path.join(__dirname,"..");
const doors=require("../src/doors.js"), loader=require("../src/loader.js");
const read=f=>fs.readFileSync(path.join(root,f),"utf8");
const first=[...read("index.html").matchAll(/<script defer src="([^"]+)"/g)].map(m=>m[1]);

test("every door leads to a function in its group, and nothing in the first load defines it too",()=>{
  for(const [group,names] of Object.entries(doors.groups)){
    assert.ok(loader.lazy[group],group);
    const code=loader.lazy[group].map(read).join("\n");
    for(const name of names){
      assert.match(code,new RegExp("^(async )?function "+name+"\\(","m"),name+" in "+group);
      for(const file of first) assert.doesNotMatch(read(file),new RegExp("^(async )?function "+name+"\\(","m"),name+" in "+file);
    }
  }
});

test("a door loads once, passes on what it was given and steps aside",async()=>{
  const calls=[]; let loads=0;
  globalThis.practiceLoader={loadGroup:()=>{ loads++; return Promise.resolve().then(()=>{ globalThis.openThing=(...a)=>{ calls.push(a); return "open"; }; }); },busy:job=>job};
  const stand=globalThis.openThing=doors.door("openThing","things");
  const [a,b]=await Promise.all([stand("x",1),stand("again")]);
  assert.equal(a,"open"); assert.equal(b,"open");
  assert.deepEqual(calls,[["x",1]],"a second tap while loading opens nothing twice");
  assert.equal(loads,1);
  assert.notEqual(globalThis.openThing,stand);
  delete globalThis.openThing; delete globalThis.practiceLoader;
});

test("a door that can't load says so and can be tried again",async()=>{
  const said=[]; let fail=true;
  globalThis.announce=t=>said.push(t);
  const warn=console.warn; console.warn=()=>{};
  globalThis.practiceLoader={loadGroup:()=>fail?Promise.reject(new Error("no")):Promise.resolve().then(()=>{ globalThis.openThing=()=>"open"; }),busy:job=>job};
  const offer=doors.offerRetry; let again=null; doors.offerRetry=run=>{ again=run; };
  const stand=globalThis.openThing=doors.door("openThing","things");
  assert.equal(await stand(),undefined);
  assert.match(said[0],/could not load/);
  assert.equal(typeof again,"function","a way to try again is offered");
  fail=false;
  assert.equal(await again(),"open");
  doors.offerRetry=offer;
  console.warn=warn; delete globalThis.openThing; delete globalThis.practiceLoader; delete globalThis.announce;
});

test("the story list matches the stories",()=>{
  assert.equal(read("src/story-list.js"),require("../scripts/story-list.js").text(),"run node scripts/story-list.js after adding or renaming a story");
});
