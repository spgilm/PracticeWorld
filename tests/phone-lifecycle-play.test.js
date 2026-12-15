"use strict";
const {test}=require("node:test"),assert=require("node:assert/strict"),A=require("../src/audio.js"),R=require("../src/recreation.js");
test("stalled simple phone speech cancels the owned pending utterance before one fallback",()=>{
 const calls=[],queue=[];let timeout;
 class U{constructor(text){this.text=text;}}
 const ctl=A.controller({getVoices:()=>[],cancel(){calls.push("cancel");},speak(u){queue.push(u);}},U,()=>{},{request(fn){timeout=fn;},fallback(){calls.push("fallback");}});
 ctl.setSystemVoice(true);ctl.speak("Authored instruction",{authored:true,simplePhone:true});timeout();assert.deepEqual(calls,["cancel","fallback"]);assert.equal(ctl.isActive(),false);queue[0].onend();queue[0].onerror();timeout();assert.deepEqual(calls,["cancel","fallback"]);
});
test("owned-only cleanup does not cancel an idle default engine or allow late callbacks",()=>{
 const calls=[],queue=[];class U{constructor(text){this.text=text;}}
 const ctl=A.controller({getVoices:()=>[],cancel(){calls.push("cancel");},speak(u){queue.push(u);}},U);
 ctl.setSystemVoice(true);ctl.stop(true);assert.deepEqual(calls,[]);
 ctl.speak("First",{authored:true,simplePhone:true});ctl.stop(true);assert.deepEqual(calls,["cancel"]);queue[0].onend();ctl.stop(true);assert.deepEqual(calls,["cancel"]);
});
test("instrument changes preserve the original melody and other state in all 45 cases",()=>{
 let cases=0;for(const initial of Object.keys(R.instruments))for(const id of Object.keys(R.instruments))for(const note of R.notes){
 let s=R.transition(R.start(),{type:"instrument",id:initial});s=R.transition(s,{type:"note",id:note});const t=R.transition(s,{type:"instrument",id});
 assert.deepEqual(t,{...s,instrument:id});assert.deepEqual(s.music,[note]);cases++;
 }assert.equal(cases,45);assert.throws(()=>R.transition(R.start(),{type:"instrument",id:"invalid"}));console.log("PW_INSTRUMENT_CHANGES "+cases);
});
test("all 12 matching configurations preserve voluntary reveal on restart",()=>{
 let count=0;for(const size of [4,6,8,12])for(const layout of [0,1,2]){
 const s=R.transition(R.start(),{type:"matchPeek"}),t=R.transition(s,{type:"matchReset",size,layout});assert.equal(t.matching.peek,true);assert.equal(t.matching.size,size);assert.deepEqual(t.matching.open,[]);assert.deepEqual(t.matching.matched,[]);assert.equal(R.transition(t,{type:"matchPeek"}).matching.peek,false);count++;
 }assert.equal(count,12);console.log("PW_REVEAL_PREFERENCE "+count);
});

test("late start timeout cannot cancel speech that already began",()=>{
 const calls=[],queue=[];let timeout;class U{constructor(text){this.text=text;}}
 const ctl=A.controller({getVoices:()=>[],cancel(){calls.push("cancel");},speak(u){queue.push(u);}},U,()=>{},{request(fn){timeout=fn;},fallback(){calls.push("fallback");}});
 ctl.setSystemVoice(true);ctl.speak("Authored test",{authored:true,simplePhone:true});queue[0].onstart();timeout();assert.equal(ctl.isActive(),true);assert.deepEqual(calls,[]);queue[0].onend();assert.equal(ctl.isActive(),false);
});
