"use strict";
const {test}=require("node:test"),assert=require("node:assert/strict"),A=require("../src/adventures.js"),V=require("../src/visual.js");
const start=()=>A.start("home-routine");
function pick(s,label){const i=A.journeyCurrent(s).choices.findIndex(c=>c.label===label);assert.ok(i>=0,label);return A.transition(s,{type:"choose",index:i});}
const play=(...labels)=>labels.reduce(pick,start());
test("every home routine path has at most three primary choices and reversible state",()=>{
 let paths=0,edges=0,pauses=0,max=0;const nodes=new Set();
 function walk(s){const n=A.journeyCurrent(s);nodes.add(s.node);assert.ok(V.scene(n.art));assert.ok(n.prompt);assert.ok(n.choices.length<=3);assert.equal(new Set(n.choices.map(c=>c.label)).size,n.choices.length);assert.equal(s.coins,5);assert.equal(s.done,n.choices.length===0);assert.ok(s.history.length<=11);max=Math.max(max,s.history.length);
 const p=A.transition(s,{type:"pause"});assert.equal(A.transition(p,{type:"undo"}),p);assert.deepEqual(A.transition(p,{type:"resume"}),s);pauses++;
 if(s.done){paths++;assert.ok(!["Wet","Soapy"].includes(s.hands));return;}
 for(let i=0;i<n.choices.length;i++){const before=JSON.stringify(s),next=A.transition(s,{type:"choose",index:i});assert.equal(JSON.stringify(s),before);assert.deepEqual(A.transition(next,{type:"undo"}),s);edges++;walk(next);}
 }walk(start());assert.equal(nodes.size,12);assert.equal(paths,368);assert.equal(edges,664);assert.equal(pauses,665);assert.equal(max,11);console.log("PW_HOME_ROUTINE "+JSON.stringify({paths,edges,pauses,max,nodes:nodes.size}));
});
test("handwashing reflects each chosen step and interrupted practice is never called completed",()=>{
 const wet=play("Get ready for my day","Wet my hands");assert.equal(wet.hands,"Wet");
 const soapy=pick(wet,"Rub my hands with soap");assert.equal(soapy.hands,"Soapy");const rinsed=pick(soapy,"Rinse and turn off the water");assert.equal(rinsed.hands,"Rinsed");
 assert.equal(pick(rinsed,"Dry my hands").hands,"Clean and dry");assert.equal(pick(rinsed,"Move on for now").hands,"Rinsed");
 for(const s of [wet,soapy]){const stopped=pick(s,"Stop and turn off the water");assert.equal(stopped.hands,"Not finished");assert.equal(stopped.node,"clothes");}
 assert.equal(play("Get ready for my day","Skip washing for now").hands,"Not washed");
});
test("choose clothing, save breakfast, skip drink or rest without scoring",()=>{
 const s=play("Get ready for my day","Skip washing for now","Choose a sweater","Make a simple breakfast","Choose bread","Save my breakfast for later","No drink for now");
 assert.equal(s.done,true);assert.equal(s.clothes,"Sweater");assert.equal(s.breakfast,"Saved");assert.equal(s.drink,"Nothing");assert.equal(s.coins,5);
 const water=play("Make a simple breakfast","Skip breakfast","Pour a cup of water","Enjoy my water");assert.equal(water.drink,"Enjoyed");assert.equal(water.breakfast,"Nothing");assert.equal(water.done,true);
 assert.equal(play("Rest for now").done,true);assert.deepEqual(A.transition(s,{type:"reset"}),start());
});
