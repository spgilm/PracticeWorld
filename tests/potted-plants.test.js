/** Potted plants: what a tap does, what Walt says, and that every plant has a picture for every stage. */
const test=require("node:test"),assert=require("node:assert/strict"),P=require("../src/potted-plants.js"),world=require("../src/personal-world.js");
test("the five pots are the five plants of the garden",()=>assert.deepEqual(P.ids,world.crops));
test("one tap always does the next thing, from an empty pot to the basket",()=>{
  for(const id of P.ids){
    let s=world.start(); const said=[],labels=[];
    for(let i=0;i<4;i++){ const was=s.garden[id]; labels.push(P.label(id,was)); said.push(P.after(id,was)); s=world.transition(s,{type:P.next(was),id}); }
    assert.deepEqual(labels,["Plant "+id,"Water "+id,"Water "+id,"Pick "+id]); assert.equal(new Set(said).size,4);
    assert.equal(s.harvests[id],1); assert.equal(s.garden[id],undefined);
  }
});
test("Walt points at what is ready, then what is dry, then an empty pot",()=>{
  assert.match(P.tip({basil:0,mint:2}),/mint looks ready/); assert.match(P.tip({basil:1}),/basil looks thirsty/); assert.match(P.tip({}),/How about some basil\? That pot is empty/);
});
test("Walt says no, thank you, to one of them, and nobody is told off",()=>{
  assert.deepEqual(P.ids.filter(id=>P.plants[id].no),["mint"]);
  for(const id of P.ids) assert.doesNotMatch(P.plants[id].walt+P.after(id,0),/wrong|bad|should have|hurry/i);
});
test("each stage of each plant looks different",()=>{
  for(const id of P.ids){ const looks=[undefined,0,1,2].map(n=>P.art(id,n)); assert.equal(new Set(looks).size,4,id); for(const svg of looks) assert.doesNotMatch(svg,/NaN|undefined/); assert.doesNotMatch(P.picked(id),/NaN|undefined/); }
});
