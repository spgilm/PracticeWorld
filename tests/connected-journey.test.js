"use strict";
const {test}=require("node:test"),assert=require("node:assert/strict"),A=require("../src/adventures.js"),V=require("../src/visual.js");
const start=()=>A.start("town-day");
function pick(s,label){const i=A.journeyCurrent(s).choices.findIndex(c=>c.label===label);assert.ok(i>=0,label);return A.transition(s,{type:"choose",index:i});}
const play=(...labels)=>labels.reduce(pick,start());
test("every complete connected outing is finite, affordable and voluntarily finishable",()=>{
 const reached=new Set();let endings=0,edges=0;
 function walk(s){
  reached.add(s.node);
  const n=A.journeyCurrent(s);
  assert.ok(V.scene(n.art));assert.ok(n.prompt);assert.ok(n.choices.length<=3);
  assert.ok(Number.isInteger(s.coins)&&s.coins>=0&&s.coins<=5);
  assert.equal(s.done,n.choices.length===0);
  assert.ok(s.history.length<=17);
  assert.equal(new Set(n.choices.map(x=>x.label)).size,n.choices.length);
  if(s.done){endings++;return;}
  for(let i=0;i<n.choices.length;i++){
   const before=JSON.stringify(s),next=A.transition(s,{type:"choose",index:i});
   assert.equal(JSON.stringify(s),before);edges++;
   assert.deepEqual(A.transition(next,{type:"undo"}),s);
   walk(next);
  }
 }
 walk(start());assert.equal(reached.size,Object.keys(A.journeys["town-day"].nodes).length);
 assert.ok(endings>100);assert.ok(edges>endings);
});
test("book and bus choices affect later scenes",()=>{
 const s=play("Pack a book","Take the bus","Ask for a stop reminder","Get off in town","Visit the library","Look at books");
 assert.equal(s.travel,"Bus");assert.match(A.journeyCurrent(s).prompt,/You brought a book/);
 const r=pick(s,"Read my own book");assert.equal(r.activity,"Reading");
 assert.equal(r.coins,5);
});
test("purchase requires explicit review and undo reverses the fictional debit",()=>{
 const review=play("Pack a snack","Walk into town","Visit the café","Review a sandwich order");
 assert.equal(review.coins,5);assert.equal(review.item,"Nothing");
 const paid=pick(review,"Pay 3 pretend dollars");assert.equal(paid.coins,2);assert.equal(paid.item,"Sandwich");
 assert.deepEqual(A.transition(paid,{type:"undo"}),review);
 const declined=pick(review,"Change my mind");assert.equal(declined.coins,5);assert.equal(declined.item,"Nothing");
});
test("purchased sandwich is available later and consuming it does not spend again",()=>{
 let s=play("Pack a book","Walk into town","Visit the café","Review a sandwich order","Pay 3 pretend dollars","Save my sandwich for the park","Visit the park","Enjoy time on my own");
 assert.equal(s.company,"My own company");assert.equal(s.coins,2);
 s=pick(s,"Eat my sandwich");assert.equal(s.item,"Nothing");assert.equal(s.bag,"Book");assert.equal(s.coins,2);assert.equal(s.activity,"Picnic");
 assert.equal(pick(s,"Head home now").done,true);
});
test("snack is an alternative to buying; solo and social time remain optional",()=>{
 let s=play("Pack a snack","Walk into town","Relax at the park","Spend time with Morgan");
 assert.equal(s.company,"Morgan");s=pick(s,"Eat my packed snack");assert.equal(s.bag,"Nothing");assert.equal(s.coins,5);
 assert.equal(play("Go without a bag","Stay home today").done,true);
 const solo=play("Go without a bag","Walk into town","Relax at the park","Enjoy time on my own");
 assert.equal(solo.company,"My own company");assert.equal(A.journeyCurrent(solo).choices.some(c=>/Eat/.test(c.label)),false);
});
test("pause blocks progression, undo and replay until explicit resume",()=>{
 const s=play("Pack a book"),paused=A.transition(s,{type:"pause"});
 for(const a of [{type:"choose",index:0},{type:"undo"},{type:"reset"}])assert.equal(A.transition(paused,a),paused);
 assert.deepEqual(A.transition(paused,{type:"resume"}),s);
 const done=play("Pack a snack","Stay home today");assert.equal(done.done,true);
 assert.deepEqual(A.transition(done,{type:"reset"}),start());
 assert.throws(()=>A.transition(s,{type:"choose",index:-1}));
 assert.throws(()=>A.transition(s,{type:"choose",index:1.5}));
 assert.equal(A.transition(start(),{type:"undo"}).node,"pack");
});
