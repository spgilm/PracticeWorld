"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),M=require("../src/market-play.js"),P=require("../src/personal-world.js");
const act=(s,type,id)=>M.transition(s,{type,id});
const garden=(s,type,id)=>P.transition(s,{type,id});
for(const pet of ["cat","dog","rabbit"])for(const [toy,,,pose] of M.petToys){
 test("quick "+pet+" "+toy+" matches two-step play",()=>{
  const s=act({...M.start(),pantry:["bread"],basket:["water"]},"pet",pet);
  const n=act(s,"quickInteract",toy);
  assert.deepEqual(n,act(act(s,"toy",toy),"interact"));
  assert.equal(n.petPose,pose);assert.equal(n.petToy,null);
  assert.equal(n.pantry,s.pantry);assert.equal(n.basket,s.basket);
  assert.equal(s.petPose,"rest");
 });
}
test("quick interaction respects no pet, selected toy and pause",()=>{
 const empty=M.start();assert.equal(act(empty,"quickInteract","ball"),empty);
 const selected=act(act(empty,"pet","cat"),"toy","brush");
 assert.equal(act(selected,"quickInteract","ball"),selected);
 const paused=act(act(empty,"pet","dog"),"pause");
 assert.equal(act(paused,"quickInteract","ball"),paused);
 assert.throws(()=>act(empty,"quickInteract","unknown"));
});
test("watering an empty or fully grown garden is a no-op",()=>{
 const s=P.start();assert.equal(garden(s,"waterGarden"),s);
 const full=garden(garden(garden(s,"plant","mint"),"water","mint"),"water","mint");
 assert.equal(garden(full,"waterGarden"),full);
});
test("group watering advances each growing plant exactly once and preserves mature plants",()=>{
 const s={...P.start(),garden:{basil:0,mint:1,tomato:2},harvests:{lavender:3}};
 const n=garden(s,"waterGarden");
 assert.deepEqual(n.garden,{basil:1,mint:2,tomato:2});
 assert.deepEqual(s.garden,{basil:0,mint:1,tomato:2});
 assert.equal(n.harvests,s.harvests);assert.equal(n.wallet,s.wallet);
 assert.deepEqual(garden(n,"waterGarden").garden,{basil:2,mint:2,tomato:2});
});
test("group watering does not auto-harvest or plant",()=>{
 const s=garden(P.start(),"plant","sunflower");
 const n=garden(garden(s,"waterGarden"),"waterGarden");
 assert.deepEqual(n.garden,{sunflower:2});
 assert.deepEqual(n.harvests,{});
 const harvested=garden(n,"harvest","sunflower");
 assert.deepEqual(harvested.garden,{});
 assert.deepEqual(harvested.harvests,{sunflower:1});
});
