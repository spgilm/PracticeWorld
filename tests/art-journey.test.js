"use strict";
const {test}=require("node:test"),assert=require("node:assert/strict"),A=require("../src/adventures.js");
const start=()=>A.start("art-day");
function choose(s,label){const i=A.journeyCurrent(s).choices.findIndex(c=>c.label===label);assert.ok(i>=0,label);return A.transition(s,{type:"choose",index:i});}
const play=(...labels)=>labels.reduce(choose,start());
test("creative landscape keeps each authored visual choice and undo restores it",()=>{
 const s=play("Paint a landscape","Sunset sky","Add a garden");
 const t=choose(s,"Add butterflies");assert.equal(t.sky,"Sunset");assert.equal(t.shape,"Garden");assert.equal(t.detail,"Butterflies");
 assert.deepEqual(A.transition(t,{type:"undo"}),s);
 assert.equal(choose(t,"Display my picture").activity,"Art");
});
test("pattern choices preserve shape and color independently",()=>{
 const s=play("Make a pattern","Make waves","Garden colors","Add stars");
 assert.deepEqual([s.sky,s.shape,s.detail],["Green","Waves","Stars"]);
 assert.equal(s.coins,5);assert.equal(s.bag,"Nothing");
});
test("just looking is valid and never requires creating or displaying artwork",()=>{
 let s=play("Just look around");assert.equal(s.done,false);assert.equal(s.shape,"None");
 s=choose(s,"Finish for today");assert.equal(s.done,true);assert.equal(s.activity,"Not chosen");
 assert.deepEqual(A.transition(s,{type:"reset"}),start());
});
test("pause and replay preserve creative autonomy",()=>{
 const s=play("Paint a landscape","Skip the sky","Keep it simple","Leave it as it is","Keep looking");
 assert.equal(s.node,"gallery");assert.equal(s.done,false);
 const p=A.transition(s,{type:"pause"});assert.equal(A.transition(p,{type:"choose",index:0}),p);assert.equal(A.transition(p,{type:"undo"}),p);
 assert.deepEqual(A.transition(p,{type:"resume"}),s);
 assert.deepEqual(A.transition(choose(s,"Finish for today"),{type:"reset"}),start());
});
test("exhaustive art simulation keeps play untimed, reversible, free and voluntarily finishable",()=>{
 const nodes=new Set();let paths=0,edges=0,quiet=0;
 function walk(s){const n=A.journeyCurrent(s);nodes.add(s.node);assert.ok(n.choices.length<=3);assert.ok(s.history.length<=7);assert.equal(s.coins,5);assert.equal(s.bag,"Nothing");assert.equal(s.item,"Nothing");
 if(s.node==="gallery"){quiet++;assert.equal(s.done,false);}
 if(s.done){paths++;return;}
 for(let i=0;i<n.choices.length;i++){edges++;const t=A.transition(s,{type:"choose",index:i});assert.deepEqual(A.transition(t,{type:"undo"}),s);walk(t);}
 }
 walk(start());assert.equal(nodes.size,10);assert.equal(paths,217);assert.equal(edges,460);assert.equal(quiet,109);
 console.log("PW_ART_PLAYTEST "+JSON.stringify({paths,edges,quiet,nodes:nodes.size}));
});
