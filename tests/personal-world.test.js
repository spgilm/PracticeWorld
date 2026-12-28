/** The shared wallet, reversible decorations, and outfits that don't affect anything else. */
const test=require("node:test"),assert=require("node:assert/strict"),P=require("../src/personal-world.js");
test("wallet spans café and grocery purchases",()=>{let s=P.start();s=P.purchase(s,"cafe",7).state;s=P.purchase(s,"store",9).state;assert.equal(s.wallet,4);assert.equal(s.orders.length,2);assert.equal(P.purchase(s,"cafe",5).state,s);});
test("wallet rejects invalid amounts",()=>{for(const a of [-1,1.5,NaN])assert.throws(()=>P.purchase(P.start(),"cafe",a));assert.throws(()=>P.purchase(P.start(),"home",1));});
test("decorations freely reversible without wallet charge",()=>{let s=P.start();for(const [id] of P.decor)s=P.transition(s,{type:"decor",id});assert.equal(s.decor.length,P.decor.length);assert.equal(s.wallet,20);s=P.transition(s,{type:"decor",id:"plant"});assert.ok(!s.decor.includes("plant"));});
test("outfit and theme independent of missions",()=>{let s=P.transition(P.start(),{type:"outfit",id:"plum"});s=P.transition(s,{type:"theme",id:"ocean"});assert.equal(s.outfit,"plum");assert.equal(s.theme,"ocean");assert.equal(s.mission,null);});
test("optional plans can be declined",()=>{let s=P.transition(P.start(),{type:"mission",id:"garden"});assert.equal(s.mission,"garden");assert.equal(P.transition(s,{type:"mission",id:null}).mission,null);});
for(const id of P.crops)test(id+" growth and harvest",()=>{let s=P.start();assert.equal(P.transition(s,{type:"harvest",id}),s);s=P.transition(s,{type:"plant",id});assert.equal(s.garden[id],0);s=P.transition(s,{type:"water",id});assert.equal(s.garden[id],1);s=P.transition(s,{type:"water",id});assert.equal(s.garden[id],2);assert.equal(P.transition(s,{type:"water",id}),s);s=P.transition(s,{type:"harvest",id});assert.equal(Object.hasOwn(s.garden,id),false);});
test("fresh sessions do not share state",()=>{let a=P.transition(P.start(),{type:"decor",id:"lamp"});assert.equal(a.decor.length,1);assert.deepEqual(P.start().decor,[]);});
test("something picked can be given away, one at a time, and never below nothing",()=>{
  let s=P.start(); assert.equal(P.transition(s,{type:"give",id:"basil"}),s);
  for(let i=0;i<2;i++) for(const type of ["plant","water","water","harvest"]) s=P.transition(s,{type,id:"basil"});
  assert.equal(s.harvests.basil,2);
  s=P.transition(s,{type:"give",id:"basil"}); assert.equal(s.harvests.basil,1);
  s=P.transition(s,{type:"give",id:"basil"}); assert.deepEqual(s.harvests,{});
  assert.equal(P.transition(s,{type:"give",id:"constructor"}),s);
});
