"use strict";
const {test}=require("node:test"),assert=require("node:assert/strict"),A=require("../src/adventures.js"),V=require("../src/visual.js");
function choose(s,label){const i=A.journeyCurrent(s).choices.findIndex(c=>c.label===label);assert.ok(i>=0,label);return A.transition(s,{type:"choose",index:i});}
const start=()=>A.start("grocery-day");
const play=(...labels)=>labels.reduce(choose,start());
for(const [food,cost] of [["Bread",2],["Fruit",3]]){
 test(food+" moves through checkout, bag, counter and plate without duplication",()=>{
  let s=play("Go to the supermarket","Pick up "+food.toLowerCase());
  assert.equal(s.basket,food);assert.equal(s.coins,5);assert.equal(s.bag,"Nothing");
  s=choose(s,"Pay "+cost+" pretend dollars");
  assert.equal(s.coins,5-cost);assert.equal(s.bag,food);assert.equal(s.basket,"Nothing");
  s=choose(choose(s,"Carry groceries home"),"Unpack my groceries");
  assert.equal(s.bag,"Nothing");assert.equal(s.counter,food);
  const stored=choose(s,"Put groceries away");assert.equal(stored.cupboard,food);assert.equal(stored.counter,"Nothing");
  const plate=choose(s,"Place "+food.toLowerCase()+" on plate");assert.equal(plate.item,food);assert.equal(plate.counter,"Nothing");
  assert.deepEqual(A.transition(plate,{type:"undo"}),s);
  const look=choose(plate,"Look at my snack");assert.equal(look.done,false);
  const saved=choose(look,"Save my snack");assert.equal(saved.item,food);assert.equal(saved.done,true);
  const eaten=choose(look,"Enjoy my snack");assert.equal(eaten.item,"Nothing");assert.equal(eaten.coins,5-cost);
  assert.deepEqual(A.transition(eaten,{type:"undo"}),look);
 });
}
test("browsing, declining and staying home never charge or create stock",()=>{
 for(const s of [play("Stay home today"),play("Go to the supermarket","Browse without buying","Go home"),play("Go to the supermarket","Pick up bread","Put it back","Enjoy a quiet moment","Go home"),play("Go to the supermarket","Pick up fruit","Leave without buying")]){
  assert.equal(s.done,true);assert.equal(s.coins,5);
  for(const k of ["basket","bag","counter","item","cupboard"])assert.equal(s[k],"Nothing");
 }
});
test("grocery paths are finite, conserve stock, respect the budget and reverse every decision",()=>{
 let paths=0,edges=0,paid=0;const seen=new Set();
 function walk(s){
  const n=A.journeyCurrent(s);seen.add(s.node);
  assert.ok(V.scene(n.art));assert.ok(n.choices.length<=3);assert.ok(s.history.length<=9);
  assert.ok(s.coins>=0&&s.coins<=5);assert.ok(Number.isInteger(s.coins));
  const stock=[s.bag,s.counter,s.item,s.cupboard].filter(x=>x!=="Nothing");
  assert.ok(stock.length<=1);if(s.coins===5)assert.equal(stock.length,0);
  if(s.done){paths++;if(s.coins<5)paid++;return;}
  for(let i=0;i<n.choices.length;i++){
   edges++;const next=A.transition(s,{type:"choose",index:i});
   assert.deepEqual(A.transition(next,{type:"undo"}),s);
   const p=A.transition(s,{type:"pause"});assert.equal(A.transition(p,{type:"choose",index:i}),p);
   walk(next);
  }
 }
 walk(start());assert.equal(seen.size,12);assert.equal(paths,23);assert.equal(edges,46);assert.equal(paid,14);
 console.log("PW_GROCERY_PLAYTEST "+JSON.stringify({paths,edges,paid,nodes:seen.size}));
});
test("grocery replay resets stock without changing town-day start state",()=>{
 const s=play("Go to the supermarket","Pick up bread","Pay 2 pretend dollars","Save groceries for later");
 assert.deepEqual(A.transition(s,{type:"reset"}),start());
 assert.equal(Object.hasOwn(A.start("town-day"),"basket"),false);
 assert.equal(V.scene("market").kind,"market");assert.equal(V.scene("kitchen").kind,"kitchen");
});
