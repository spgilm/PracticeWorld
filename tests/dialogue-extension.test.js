"use strict";
/** The extra recorded dialogue: intact recordings and no duplicate keys. */
const {test}=require("node:test"),assert=require("node:assert/strict"),crypto=require("node:crypto"),B=require("../src/dialogue-bank.js"),E=require("../docs/DIALOGUE_EXTENSION.json"),Y=require("../src/daily.js"),F=require("../src/followup.js"),H=require("../src/skillplay.js"),J=require("../src/kitchen.js");
test("extension retains original shards and all supplemental digests with no duplicate keys",()=>{
 const old=new Set(Array.from({length:8},(_,i)=>Object.keys(require("../src/dialogue-clips-"+i+".js"))).flat());assert.equal(old.size,154);
 for(const group of E.groups){const clips=require("../src/dialogue-extra-"+group.group+".js");assert.equal(Object.keys(clips).length,group.count);assert.equal(crypto.createHash("sha256").update(JSON.stringify(clips)).digest("hex"),group.sha256);for(const [key,value] of Object.entries(clips)){assert.ok(!old.has(key));old.add(key);assert.equal(Buffer.from(value,"base64").subarray(0,3).toString(),"ID3");}}
 assert.equal(old.size,197);assert.equal(B.count(),197);
});
test("all single-item follow-up stages have exact authored recordings",()=>{
 for(const id of ["laundry","shopping"]){const d=Y.get(id),c=H.conversation("daily",id);for(const [item] of d.items){
  let session=Y.transition(Y.start(id),{type:"select",id:item});while(session.stage!=="done")session=Y.transition(session,{type:"continue"});session=F.transition(session,{type:"open"}).session;
  /** The helper's answer has a recorded voice. */
  const check=()=>assert.ok(B.lookup(H.reply(c,session,"help","text").reply,{authored:true,character:c.person}));check();
  for(const action of [{type:"pick",id:item},{type:"place",station:1},{type:"pick",id:item},{type:"place",station:2}]){session=F.transition(session,action).session;check();}
 }}
});
test("washed kitchen help and resumed activity partner have recordings",()=>{
 for(const def of J.recipes){const c=H.conversation("kitchen",def.id),s=J.transition(J.start(def.id),{type:"wash"});assert.ok(B.lookup(H.reply(c,s,"help","text").reply,{authored:true,character:c.person}));}
 for(const def of Y.defs){const c=H.conversation("daily",def.id);assert.ok(B.lookup(H.resume(c).reply,{authored:true,character:c.person}));}
});
test("supplemental line cannot be played using private settings",()=>{const c=H.conversation("daily","laundry");assert.equal(B.lookup(H.resume(c).reply,{character:c.person}),null);});
