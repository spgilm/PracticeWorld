"use strict";
/** Photo sync: places by file name, up and down between devices, and removals carried across. */
const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs"), path=require("node:path");
const kit=require("../src/photo-sync.js");
const account=require("../src/account.js");
const root=path.join(__dirname,"..");

test("a photo keeps its place through the file name, and only allowed places get one",()=>{
  for(const slot of ["step:bus:0","step:my-lunch-2:11","activity:walk","place:cafe","talk:juice"]){
    assert.equal(kit.allowed(slot),true);
    assert.equal(kit.slotOf(kit.fileName(slot)),slot);
  }
  for(const slot of ["about:memory-1","health:card","step:../x","step:A","video:bus"]) assert.equal(kit.allowed(slot),false,slot);
  for(const file of ["about_memory-1.jpg","evil.jpg","step_bus_0.png","../step_bus_0.jpg","step_.jpg"]) assert.equal(kit.slotOf(file),null,file);
});

const at="2026-12-22T10:00:00Z", later="2026-12-22T11:00:00Z";
test("new photos go up, and photos from another device come down",()=>{
  const p=kit.plan({local:{"step:bus:0":"ph-a"},remote:{"step:tea:1":at},meta:{}});
  assert.deepEqual([p.up,p.down,p.removeCopy],[["step:bus:0"],["step:tea:1"],[]]);
});

test("a photo changed in one place moves to the other",()=>{
  const meta={"step:bus:0":{id:"ph-a",at}};
  assert.deepEqual(kit.plan({local:{"step:bus:0":"ph-b"},remote:{"step:bus:0":at},meta}).up,["step:bus:0"]);
  assert.deepEqual(kit.plan({local:{"step:bus:0":"ph-a"},remote:{"step:bus:0":later},meta}).down,["step:bus:0"]);
});

test("removing a photo here removes its copy, but a missing copy never deletes a photo",()=>{
  const meta={"step:bus:0":{id:"ph-a",at}};
  assert.deepEqual(kit.plan({local:{},remote:{"step:bus:0":at},meta}).removeCopy,["step:bus:0"]);
  const kept=kit.plan({local:{"step:bus:0":"ph-a"},remote:{},meta});
  assert.deepEqual([kept.up,kept.down,kept.removeCopy],[[],[],[]]);
  assert.deepEqual(kept.meta,meta);
  // The copy changed on another device after it was removed here, so it comes back instead of being deleted.
  assert.deepEqual(kit.plan({local:{},remote:{"step:bus:0":later},meta}).down,["step:bus:0"]);
});

test("two different photos in the same place: each device keeps its own",()=>{
  for(const meta of [{},{"step:bus:0":{id:"ph-old",at}}]){
    const p=kit.plan({local:{"step:bus:0":"ph-a"},remote:{"step:bus:0":later},meta});
    assert.deepEqual([p.up,p.down,p.removeCopy],[[],[],[]]);
    assert.deepEqual(p.meta["step:bus:0"],{id:"ph-a",at:later});
  }
});

test("memory page photos are never part of the plan, on this device or in the account",()=>{
  const p=kit.plan({local:{"about:memory-1":"ph-m"},remote:{"about:memory-2":at},meta:{}});
  assert.deepEqual(p,{up:[],down:[],removeCopy:[],meta:{}});
});

test("the app and the server agree on the limits and the allowed places",()=>{
  const sql=fs.readFileSync(path.join(root,"supabase/migrations/005_photos.sql"),"utf8");
  const last=fs.readFileSync(path.join(root,"supabase/migrations/006_photos_no_memory_pages.sql"),"utf8");
  assert.match(sql,/'pw-photos', false, 204800/);
  assert.equal(kit.MAX_FILE,204800);
  assert.ok(sql.includes(String(kit.ROOM))&&sql.includes("838860800"));
  assert.ok(838860800<1024**3,"everyone together stays under the free 1 GB");
  assert.equal(last.match(/\(activity\|step\|place\|talk\)/g).length,2);
  assert.doesNotMatch(last.replace(/^--.*$/gm,""),/about/);
  assert.equal(kit.roomText(kit.ROOM),"20.0 MB of 20 MB left.");
  assert.equal(kit.roomText(-5),"0.0 MB of 20 MB left.");
});

test("deleting an account deletes its photo copies first, and stops if that fails",async()=>{
  const calls=[]; let broken=false;
  const user={id:"u1",is_anonymous:false,email:"a@example.com"};
  const store={list:async f=>{ calls.push("list "+f); return broken?{error:{message:"Failed to fetch"}}:{data:f.endsWith("/p2")?[{name:"step_bus_0.jpg"}]:[]}; },remove:async l=>{ calls.push("remove "+l.join()); return {}; }};
  const client={auth:{onAuthStateChange(){},getSession:async()=>({data:{session:{user}}}),signOut:async()=>({})},rpc:async n=>{ calls.push("rpc "+n); return {}; },storage:{from:()=>store},from:()=>({upsert:async()=>({})})};
  /** A pretend browser storage, so nothing real is saved. */
  const make=()=>account.create({storage:{getItem:()=>"{}",setItem(){},removeItem(){}},online:()=>true,loadLibrary:async()=>({createClient:()=>client}),redirect:()=>""});
  const a=make(); await a.restore();
  await a.deleteAccount();
  assert.equal(calls.filter(c=>c.startsWith("list")).length,8);
  assert.ok(calls.indexOf("remove u1/p2/step_bus_0.jpg")<calls.indexOf("rpc pw_delete_my_account"));
  assert.equal(a.snapshot().status,"signed-out");
  calls.length=0; broken=true;
  const b=make(); await b.restore();
  await b.deleteAccount();
  assert.ok(!calls.includes("rpc pw_delete_my_account"));
  assert.equal(b.snapshot().status,"signed-in");
});
