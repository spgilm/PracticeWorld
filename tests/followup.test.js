"use strict";
/** The follow-up room can't open in an unknown room or with a bad selection. */
const {test}=require("node:test");
const assert=require("node:assert/strict");
const Y=require("../src/daily.js"),F=require("../src/followup.js"),H=require("../src/skillplay.js");
/** A finished task with these things in it. */
function done(id,ids){
 let s=Y.start(id);
 for(const item of ids)s=Y.transition(s,{type:"select",id:item});
 while(s.stage!=="done")s=Y.transition(s,{type:"continue"});
 return s;
}
/** Does one thing in the activity and gives the new state. */
function act(s,type,extra={}){return F.transition(s,{type,...extra}).session;}
for(const [id,ids] of [["laundry",["shirt","socks"]],["shopping",["apple","bread"]]]){
 test(id+" opens with only participant-selected objects",()=>{
  const base=done(id,ids.slice(0,1)),s=act(base,"open");
  assert.equal(base.followup,undefined);
  assert.deepEqual(s.followup.items,[{id:ids[0],station:0}]);
  assert.deepEqual(s.chosen,base.chosen);
 });
 test(id+" two-stage transfer preserves inventory and rejects wrong destination",()=>{
  let s=act(done(id,ids),"open");
  s=act(s,"pick",{id:ids[0]});
  const before=JSON.stringify(s);
  assert.equal(F.transition(s,{type:"place",station:2}).accepted,false);
  assert.equal(JSON.stringify(s),before);
  assert.equal(F.transition(s,{type:"pick",id:ids[1]}).accepted,false);
  s=act(s,"place",{station:1});
  assert.equal(s.followup.items[0].station,1);
  s=act(s,"pick",{id:ids[0]});
  s=act(s,"place",{station:2});
  assert.deepEqual(s.followup.items,[{id:ids[0],station:2},{id:ids[1],station:0}]);
  assert.equal(F.transition(s,{type:"pick",id:ids[0]}).accepted,false);
 });
 test(id+" close, pause and resume retain carried object and reject closed mutation",()=>{
  let s=act(act(done(id,ids),"open"),"pick",{id:ids[0]});
  s=act(s,"close");
  assert.equal(F.transition(s,{type:"place",station:1}).accepted,false);
  s=Y.transition(s,{type:"pause"});
  assert.equal(F.transition(s,{type:"open"}).accepted,false);
  s=Y.transition(s,{type:"resume"});
  s=act(s,"open");
  assert.equal(s.followup.held,ids[0]);
  s=act(s,"return");
  assert.equal(s.followup.held,null);
  assert.equal(s.followup.items[0].station,0);
 });
 test(id+" changing base choices or resetting invalidates follow-up state",()=>{
  const s=act(done(id,ids),"open");
  assert.equal(Y.transition(s,{type:"back"}).followup,undefined);
  assert.equal(Y.transition(s,{type:"reset"}).followup,undefined);
  assert.deepEqual(act(s,"reset").followup.items,s.followup.items);
 });
 test(id+" contextual help and vocabulary reflect actual room",()=>{
  const s=act(act(done(id,ids),"open"),"pick",{id:ids[0]});
  const room=F.available(s),conversation=H.conversation("daily",id);
  assert.equal(H.reply(conversation,s,"Show me, please.","choice").reply,F.describe(s.followup));
  assert.ok(H.vocabulary("daily",id,s).some(([word])=>word===room.stations[1]));
  assert.equal(H.reply(conversation,s,"No, thank you.","choice").paused,true);
  assert.ok(F.describe(s.followup).includes("Carrying"));
 });
}
test("unavailable room and invalid selection cannot open",()=>{
 assert.equal(F.transition(Y.start("laundry"),{type:"open"}).accepted,false);
 assert.equal(F.transition(done("routine",["brush"]),{type:"open"}).accepted,false);
 assert.throws(()=>F.start({...done("laundry",["shirt"]),chosen:["invalid"]}),/Invalid selected items/);
});
