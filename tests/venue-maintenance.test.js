"use strict";
const test=require("node:test"),assert=require("node:assert/strict");
const C=require("../src/cafe-play.js"),M=require("../src/market-play.js"),P=require("../src/personal-world.js");
test("café public layer limit agrees with transition guard",()=>{
 let s=C.start();
 for(let i=0;i<C.layerLimit;i++)s=C.transition(s,{type:"add",id:"bread"});
 assert.equal(s.layers.length,8);
 assert.equal(C.transition(s,{type:"add",id:"bread"}),s);
});
test("café serving limit retains newest creations in order",()=>{
 let s=C.start();
 for(let i=0;i<C.servingLimit+1;i++){
  s=C.transition(s,{type:"drink",id:i===0?"water":"tea"});
  s=C.transition(s,{type:"serve"});
 }
 assert.equal(s.served.length,8);
 assert.ok(s.served.every(item=>item.drink==="tea"));
});
test("quick play eligibility matches the domain guard across states",()=>{
 const s=M.start();
 const pet=M.transition(s,{type:"pet",id:"dog"});
 const toy=M.transition(pet,{type:"toy",id:"ball"});
 const paused=M.transition(pet,{type:"pause"});
 for(const state of [s,pet,toy,paused]){
  const result=M.transition(state,{type:"quickInteract",id:"brush"});
  assert.equal(M.canQuickInteract(state),result!==state);
 }
});
test("growing crop projection is ordered, read-only and excludes mature plants",()=>{
 const s={...P.start(),garden:{lavender:1,tomato:2,basil:0}};
 assert.deepEqual(P.growingCrops(s),["basil","lavender"]);
 const projected=P.growingCrops(s);projected.pop();
 assert.deepEqual(P.growingCrops(s),["basil","lavender"]);
 assert.deepEqual(s.garden,{lavender:1,tomato:2,basil:0});
 const result=P.transition(s,{type:"waterGarden"});
 assert.deepEqual(P.growingCrops(result),["basil"]);
});
