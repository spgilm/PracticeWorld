"use strict";
/** Follow-up room animations: what moves where after a step, without changing the state. */
const {test}=require("node:test"),assert=require("node:assert/strict");
const Y=require("../src/daily.js"),F=require("../src/followup.js");
/** A finished laundry with its next step open. */
function ready(){
 let s=Y.start("laundry");
 s=Y.transition(s,{type:"select",id:"shirt"});
 s=Y.transition(s,{type:"continue"});
 return F.transition(s,{type:"open"}).session;
}
test("accepted pick and placement project correct visual transfer without mutating state",()=>{
 const s=ready(),p=F.transition(s,{type:"pick",id:"shirt"});
 assert.deepEqual(F.transfer(s.followup,p.session.followup,p.cue),{art:"shirt",from:"station-0",to:"inventory"});
 const placed=F.transition(p.session,{type:"place",station:1});
 assert.deepEqual(F.transfer(p.session.followup,placed.session.followup,placed.cue),{art:"shirt",from:"inventory",to:"station-1"});
 assert.equal(s.followup.items[0].station,0);
});
test("return projects original station, while rejected and closing actions have no animation",()=>{
 const s=ready(),p=F.transition(s,{type:"pick",id:"shirt"});
 const r=F.transition(p.session,{type:"return"});
 assert.deepEqual(F.transfer(p.session.followup,r.session.followup,r.cue),{art:"shirt",from:"inventory",to:"station-0"});
 assert.equal(F.transfer(s.followup,s.followup,null),null);
 assert.equal(F.transfer(null,s.followup,"pick"),null);
});
test("malformed action and missing selected array do not admit a room transition",()=>{
 const s=ready();
 assert.equal(F.transition(s,null).accepted,false);
 assert.equal(F.available({id:"laundry",stage:"done"}),null);
});
