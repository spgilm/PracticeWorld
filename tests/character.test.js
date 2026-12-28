"use strict";
/** Conversation partners: repeat, rephrase and repair, withdrawal, and staying in character. */
const {test}=require("node:test"),assert=require("node:assert/strict");
const Q=require("../src/character.js"),L=require("../src/life.js"),H=require("../src/skillplay.js"),Y=require("../src/daily.js"),C=require("../src/contextplay.js");
for(const [input,expected] of [["Please repeat that!","repeat"],["another way","rephrase"],["You misunderstood","repair"],["I want to try myself","independent"],["stop talking","stop"],["I do not want you to stop talking",null],["private draft",null]])test("explicit intent "+input,()=>assert.equal(Q.intent(input),expected));
test("repeat uses previous authored reply, not participant input",()=>{
 const s=L.start("learner","work",7),r=L.send(s,"private test phrase","text"),next=L.send(r,"please repeat that","aac");
 assert.equal(next.reply,r.reply);assert.equal(next.communication.repairPending,true);assert.equal(Q.tone(next),"clear");assert.ok(!JSON.stringify(next).includes("private test phrase"));
});
test("repair and rephrase clear repair state and preserve bounded metadata",()=>{
 const s=L.start("learner","work",7),r=L.send(s,"I meant something else","text"),n=L.send(r,"another way","aac");
 assert.equal(r.communication.repairPending,true);assert.equal(n.communication.repairPending,false);assert.equal(n.communication.repairs,1);assert.equal(n.reply,L.current(s).follow);
 assert.equal(L.nextEvent(n).communication,undefined);
});
test("context withdrawal is preserved after explanation and stop",()=>{
 const e=C.event("withdraw-held"),s={...L.start("staff","home",1),contextId:e.id,reply:e.prompt};
 const n=C.send(s,"another way","aac");assert.match(n.reply,/returned/);
 const p=C.send(n,"stop talking","text");assert.equal(p.paused,true);assert.match(p.reply,/do not want the book/);
 assert.equal(C.send(p,"another way","aac"),p);
});
test("skill partner independence and repair keep activity unchanged",()=>{
 const s=Y.start("laundry"),before=JSON.stringify(s),c=H.conversation("daily","laundry");
 const n=H.reply(c,s,"myself","aac");assert.equal(n.communication.assistance,"independent");
 const r=H.reply(n,s,"you misunderstood","text");assert.equal(r.communication.repairPending,true);
 assert.equal(JSON.stringify(s),before);
});
test("repair vocabulary returned as independent copies",()=>{const a=Q.vocabulary();a[0][0]="changed";assert.equal(Q.vocabulary()[0][0],"please repeat that");});
test("staff independence does not override resident preference",()=>assert.equal(Q.respond({reply:"No."},"myself",{role:"staff"}),null));

test("shared choice normalization retains the exact authored matching contract", () => {
  const {normalizeChoice, intent} = require("../src/character.js");
  assert.equal(normalizeChoice("  THAT’S   NOT WHAT I MEANT?!  "), "that's not what i meant");
  assert.equal(normalizeChoice("No, thank you."), "no, thank you");
  assert.equal(normalizeChoice("  A\tbreak  "), "a break");
  assert.equal(intent("  PLEASE   REPEAT THAT!!! "), "repeat");
  assert.equal(intent("please repeat that later"), null);
});
