"use strict";
const {test}=require("node:test"),assert=require("node:assert/strict"),A=require("../src/adventures.js"),V=require("../src/visual.js");
const start=()=>A.start("restaurant-day");
function pick(s,label){const i=A.journeyCurrent(s).choices.findIndex(c=>c.label===label);assert.ok(i>=0,label);return A.transition(s,{type:"choose",index:i});}
const play=(...labels)=>labels.reduce(pick,start());
test("restaurant routes are finite, affordable, reversible and voluntarily finishable",()=>{
 let paths=0,edges=0,paid=0,max=0;const reached=new Set();
 function walk(s){const n=A.journeyCurrent(s);reached.add(s.node);assert.ok(V.scene(n.art));assert.ok(n.prompt);assert.ok(n.choices.length<=3);assert.equal(new Set(n.choices.map(c=>c.label)).size,n.choices.length);assert.ok(Number.isInteger(s.coins)&&s.coins>=0&&s.coins<=5);assert.equal(s.done,n.choices.length===0);max=Math.max(max,s.history.length);assert.ok(s.history.length<=12);
 if(s.done){paths++;if(s.coins<5)paid++;return;}
 for(let i=0;i<n.choices.length;i++){const before=JSON.stringify(s),next=A.transition(s,{type:"choose",index:i});assert.equal(JSON.stringify(s),before);assert.deepEqual(A.transition(next,{type:"undo"}),s);if(next.coins<s.coins){assert.match(n.choices[i].label,/^Pay /);assert.equal(next.item,s.order);assert.equal(next.order,"Nothing");}edges++;walk(next);}
 }walk(start());assert.equal(reached.size,Object.keys(A.journeys["restaurant-day"].nodes).length);assert.equal(paths,402);assert.equal(edges,857);assert.equal(paid,192);assert.equal(max,12);console.log("PW_RESTAURANT_DAY "+JSON.stringify({paths,edges,paid,max,nodes:reached.size}));
});
test("quiet seating, ingredient question and help with bill do not charge the wallet",()=>{
 const s=play("Take the bus","Ask for help finding my stop","Get off at the restaurant","Ask for a quiet table","Choose soup ($4)","Ask what is in my meal","Ask to order my meal","Ask for the bill","Ask for help with the bill");
 assert.equal(s.travel,"Bus");assert.equal(s.seat,"Quiet table");assert.equal(s.coins,5);assert.equal(s.order,"Soup");assert.match(A.journeyCurrent(s).prompt,/1 pretend dollars left/);
 const paid=pick(s,"Pay 4 pretend dollars");assert.equal(paid.coins,1);assert.equal(paid.item,"Soup");const home=pick(paid,"Take my meal home");assert.equal(home.bag,"Soup");assert.equal(home.item,"Nothing");assert.equal(home.coins,1);assert.equal(home.done,true);assert.deepEqual(A.transition(home,{type:"undo"}),paid);
 const cancel=pick(s,"Cancel before paying");assert.equal(cancel.coins,5);assert.equal(cancel.order,"Nothing");assert.equal(cancel.item,"Nothing");
});
test("declining restaurant and pause preserve choice and full reset",()=>{
 assert.equal(play("Stay home").done,true);const s=play("Walk to the restaurant","Choose a table","Choose a sandwich ($3)"),p=A.transition(s,{type:"pause"});assert.equal(A.transition(p,{type:"choose",index:0}),p);assert.equal(A.transition(p,{type:"undo"}),p);assert.deepEqual(A.transition(p,{type:"resume"}),s);assert.deepEqual(A.transition(s,{type:"reset"}),start());
});
