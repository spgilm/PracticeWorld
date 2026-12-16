"use strict";
const {test}=require("node:test"),assert=require("node:assert/strict"),P=require("../src/personal-world.js");
test("all 180 companion resting-place combinations preserve companion choice, action, theme and wallet",()=>{
 let count=0;for(const pet of P.pets)for(const pose of ["play","brush","rest","chase","watch"])for(const spot of P.themes)for(const nook of Object.keys(P.companionNooks)){
  let s=P.transition(P.start(),{type:"pet",id:pet});s=P.transition(s,{type:"petAction",id:pose});s=P.transition(s,{type:"petSpot",id:spot});const t=P.transition(s,{type:"petNook",id:nook});assert.deepEqual(t,{...s,petNook:nook});assert.equal(s.petNook,"none");assert.deepEqual(P.transition(t,{type:"petNook",id:"none"}),s);count++;
 }assert.equal(count,180);console.log("PW_COMPANION_NOOKS "+count);
});
test("resting place can be changed without spending, is session-local, and requires a companion",()=>{
 const s=P.start();assert.equal(P.transition(s,{type:"petNook",id:"blanket"}),s);assert.throws(()=>P.transition(s,{type:"petNook",id:"invalid"}));
 const t=P.transition(P.transition(s,{type:"pet",id:"rabbit"}),{type:"petNook",id:"blanket"});assert.equal(t.wallet,20);assert.equal(P.start().petNook,"none");
 const u=P.transition(t,{type:"pet",id:null});assert.equal(u.pet,null);assert.equal(P.transition(u,{type:"petNook",id:"mat"}),u);
 assert.equal(P.transition(u,{type:"pet",id:"dog"}).petNook,"blanket");
});
