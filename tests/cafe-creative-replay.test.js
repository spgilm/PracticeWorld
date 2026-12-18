"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),C=require("../src/cafe-play.js");
const act=(s,type,extra={})=>C.transition(s,{type,...extra});
for(const idea of C.ideas){
 test("optional idea: "+idea.id+" is valid, editable and independent",()=>{
  const fresh=C.start(),draft=act(fresh,"idea",{id:idea.id});
  assert.deepEqual(draft.layers,idea.layers);
  assert.notEqual(draft.layers,idea.layers);
  assert.equal(draft.drink,idea.drink);
  assert.ok(draft.layers.length<=8);
  assert.ok(draft.layers.every(id=>C.ingredients.some(i=>i[0]===id)));
  assert.ok(C.drinks.some(i=>i[0]===draft.drink));
  assert.deepEqual(act(draft,"undo").layers,idea.layers.slice(0,-1));
  assert.deepEqual(fresh,C.start());
 });
}
test("unknown ideas and invalid replay indices do nothing",()=>{
 const s=C.start();
 assert.equal(act(s,"idea",{id:"unknown"}),s);
 for(const index of [-1,0,0.5,"0",null,undefined])assert.equal(act(s,"remake",{index}),s);
});
test("ideas and replay preserve both food and drink-only drafts",()=>{
 const saved=act(act(C.start(),"idea",{id:C.ideas[0].id}),"serve");
 for(const s of [act(saved,"add",{id:"cheese"}),act(saved,"drink",{id:"water"})]){
  assert.equal(act(s,"idea",{id:C.ideas[1].id}),s);
  assert.equal(act(s,"remake",{index:0}),s);
 }
});
test("replay is a copy, not an automatic serving or mutation",()=>{
 const s=act(act(C.start(),"idea",{id:C.ideas[0].id}),"serve");
 const replay=act(s,"remake",{index:0});
 assert.deepEqual(replay.layers,s.served[0].layers);
 assert.notEqual(replay.layers,s.served[0].layers);
 assert.equal(replay.drink,s.served[0].drink);
 assert.equal(replay.served,s.served);
 const changed=act(replay,"undo");
 assert.notDeepEqual(changed.layers,s.served[0].layers);
 assert.equal(act(changed,"serve").served.length,2);
});
test("drink-only creations can be replayed",()=>{
 const s=act(act(C.start(),"drink",{id:"tea"}),"serve");
 const replay=act(s,"remake",{index:0});
 assert.deepEqual(replay.layers,[]);
 assert.equal(replay.drink,"tea");
 assert.equal(C.emptyPlate(replay),false);
});
test("pause blocks inspiration and replay until voluntary resume",()=>{
 const s=act(act(C.start(),"idea",{id:C.ideas[0].id}),"serve");
 const p=act(s,"pause");
 assert.equal(act(p,"idea",{id:C.ideas[1].id}),p);
 assert.equal(act(p,"remake",{index:0}),p);
 assert.notEqual(act(act(p,"resume"),"remake",{index:0}),s);
});
test("replay and serving preserve eight-item history bound",()=>{
 let s=act(act(C.start(),"idea",{id:C.ideas[0].id}),"serve");
 for(let i=0;i<20;i++)s=act(act(s,"remake",{index:0}),"serve");
 assert.equal(s.served.length,8);
 assert.equal(C.emptyPlate(s),true);
});
