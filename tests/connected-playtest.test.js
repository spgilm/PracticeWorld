"use strict";
const {test}=require("node:test"),assert=require("node:assert/strict"),A=require("../src/adventures.js"),V=require("../src/visual.js");
function pick(s,label){const i=A.journeyCurrent(s).choices.findIndex(c=>c.label===label);assert.ok(i>=0,label);return A.transition(s,{type:"choose",index:i});}
function play(...labels){return labels.reduce(pick,A.start("town-day"));}
for(const [packed,action,key,value] of [["Pack a book","Read my book","activity","Reading"],["Pack a snack","Eat my packed snack","bag","Nothing"]]){
 test("playtest: purchased food never hides "+packed,()=>{
  const s=play(packed,"Walk into town","Visit the café","Review a sandwich order","Pay 3 pretend dollars","Save my sandwich for the park","Visit the park","Enjoy time on my own");
  const labels=A.journeyCurrent(s).choices.map(c=>c.label);
  assert.deepEqual(labels,["Eat my sandwich",action,"More park choices"]);
  const next=pick(s,action);assert.equal(next[key],value);assert.equal(next.item,"Sandwich");assert.equal(next.coins,2);
  assert.deepEqual(A.transition(next,{type:"undo"}),s);
  const more=pick(s,"More park choices");assert.equal(pick(more,"Go home").done,true);assert.equal(pick(more,"Watch the birds").activity,"Birdwatching");
 });
}
test("playtest: enjoy the view stays in the park and allows pause or explicit departure",()=>{
 let s=play("Go without a bag","Walk into town","Relax at the park","Enjoy time on my own","Watch the birds","Enjoy the view");
 assert.equal(s.node,"view");assert.equal(s.done,false);assert.equal(A.journeyCurrent(s).art,"park");
 const p=A.transition(s,{type:"pause"});assert.equal(A.transition(p,{type:"choose",index:0}),p);
 s=A.transition(p,{type:"resume"});assert.equal(pick(s,"Head home now").done,true);
});
test("playtest: actual graph preserves all belongings and reversible choices across every forward path",()=>{
 let endings=0,edges=0,dual=0,views=0;const nodes=new Set();
 function walk(s){
  const n=A.journeyCurrent(s);nodes.add(s.node);assert.ok(V.scene(n.art));assert.ok(n.choices.length<=3);assert.ok(s.coins>=0&&s.coins<=5);assert.ok(s.history.length<=17);
  if(s.node==="picnic"&&s.item==="Sandwich"&&s.bag!=="Nothing"){
   dual++;assert.ok(n.choices.some(c=>c.label==="Eat my sandwich"));
   assert.ok(n.choices.some(c=>c.label===(s.bag==="Book"?"Read my book":"Eat my packed snack")));
  }
  if(s.node==="view"){views++;assert.equal(s.done,false);}
  if(s.done){endings++;return;}
  for(let i=0;i<n.choices.length;i++){edges++;const next=A.transition(s,{type:"choose",index:i});assert.deepEqual(A.transition(next,{type:"undo"}),s);walk(next);}
 }
 walk(A.start("town-day"));
 assert.equal(nodes.size,Object.keys(A.journeys["town-day"].nodes).length);
 assert.ok(endings>=6579);assert.ok(edges>=13515);assert.ok(dual>=168);assert.ok(views>=2142);
 console.log("PW_SIMULATED_PLAYTEST "+JSON.stringify({endings,edges,dual,views,nodes:nodes.size}));
});
test("bus and park artwork are dedicated place types",()=>{
 assert.equal(V.scene("bus").kind,"bus");assert.equal(V.scene("park").kind,"park");
 const bus=play("Pack a book","Take the bus");assert.equal(A.journeyCurrent(bus).art,"bus");
 assert.equal(A.journeyCurrent(pick(bus,"Ask for a stop reminder")).art,"bus");
});
