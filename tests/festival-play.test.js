"use strict";
const {test}=require("node:test"),assert=require("node:assert/strict"),P=require("../src/personal-world.js");
test("all 27 festival activity pairs preserve voluntary choices and fictional wallet",()=>{
 let cases=0;for(const event of P.events)for(const first of P.festivalMoments[event])for(const second of P.festivalMoments[event]){
 const s=P.transition(P.start(),{type:"event",id:event}),a=P.transition(s,{type:"eventMoment",id:first.id}),b=P.transition(a,{type:"eventMoment",id:second.id});
 assert.deepEqual(b,{...s,eventMoment:second.id});assert.equal(a.eventMoment,first.id);assert.equal(s.eventMoment,null);
 assert.deepEqual(P.transition(b,{type:"event",id:null}),P.start());cases++;
 }assert.equal(cases,27);console.log("PW_FESTIVAL_PAIRS "+cases);
});
test("all events have a quiet option and switching events does not preserve a stale activity",()=>{
 for(const id of P.events){assert.ok(P.festivalMoments[id].some(m=>m.id==="quiet"));const s=P.transition(P.transition(P.start(),{type:"event",id}),{type:"eventMoment",id:"quiet"});for(const next of P.events){const t=P.transition(s,{type:"event",id:next});assert.equal(t.eventMoment,null);assert.equal(t.event,next);}}
 assert.throws(()=>P.transition(P.start(),{type:"eventMoment",id:"quiet"}));assert.throws(()=>P.transition(P.transition(P.start(),{type:"event",id:P.events[0]}),{type:"eventMoment",id:"flowers"}));
});
