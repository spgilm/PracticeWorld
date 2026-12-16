"use strict";
const {test}=require("node:test"),assert=require("node:assert/strict"),D=require("../src/learner-dialogue.js");
function select(s,label){const i=D.current(s).choices.findIndex(c=>c[0]===label);assert.ok(i>=0,label);return D.transition(s,{type:"choose",index:i});}
function play(id,labels){return labels.reduce(select,D.start(id));}
for(const [id,d] of Object.entries(D.scenes)){
 test(id+" every node has a route to a voluntary ending",()=>{
  for(const [key,node] of Object.entries(d.nodes)){
   assert.ok(node.choices.length<=3,key+" has too many choices");
   assert.equal(new Set(node.choices.map(c=>c[0])).size,node.choices.length);
   const seen=new Set(),pending=[key];let ended=false;
   while(pending.length){const k=pending.pop();if(seen.has(k))continue;seen.add(k);const n=d.nodes[k];assert.ok(n,k);if(!n.choices.length){ended=true;break;}pending.push(...n.choices.map(c=>c[1]));}
   assert.ok(ended,id+":"+key+" has no route to ending");
  }
 });
}
test("café expanded seating path supports quiet choice, independence and leaving",()=>{
 const s=play("cafe",["I'd like a sandwich, please.","Water, please.","Yes, that's right.","Where can I sit?","By the window, please.","I'd prefer a quiet table.","That works for me.","Thank you. Goodbye."]);
 assert.equal(s.node,"bye");assert.equal(D.current(s).choices.length,0);
});
test("friend outing can branch into solo time without agreement or score",()=>{
 const s=play("friend",["Yes, that sounds nice.","Let's walk.","Yes, let's go.","What could we do at the park?","Let's relax.","I'd like some time alone.","Thank you."]);
 assert.equal(s.node,"bye");assert.equal(D.current(s).choices.length,0);
});
test("bus route inquiry, sensory accommodation and exit are distinct steps",()=>{
 let s=play("bus",["Where does this bus go?","The library, please.","Yes, please.","Where can I sit?","I'll sit near the front.","I'm feeling overwhelmed."]);
 assert.equal(s.node,"quiet");
 const paused=D.transition(s,{type:"pause"});assert.equal(select(paused,"I'd like to get off."),paused);assert.deepEqual(D.transition(paused,{type:"resume"}),s);
 s=select(select(select(s,"I'd like to get off."),"Can you show me the exit?"),"Thanks.");assert.equal(s.node,"bye");
});
test("market cancellation returns to browsing without requiring a transaction",()=>{
 let s=play("market",["Can I see the fruit?","I'd like an apple.","Let's practice paying.","I'd like to cancel.","I'll keep looking."]);
 assert.equal(s.node,"browse");assert.equal(select(s,"I'm ready to leave.").node,"bye");
 assert.equal(play("market",["I'm just browsing.","I'm ready to leave."]).node,"bye");
});
test("library borrowing is optional and returning to the opening is safe",()=>{
 const s=play("library",["Music, please.","I'd like to listen.","I'd rather read.","Can I look on my own?","I'll sit in the quiet corner.","I'd like to sit there.","I'll look at something else."]);
 assert.equal(s.node,"hello");assert.equal(play("library",["Books, please.","I'd like a comic.","Yes, please.","When should I return it?","Thank you."]).node,"bye");
});
test("replay starts fresh without mutating another story or retaining replies",()=>{
 const s=play("bus",["To the park."]);assert.equal(s.node,"park");assert.deepEqual(D.start("bus"),{id:"bus",node:"hello",paused:false,lastChoice:null});assert.equal(D.start("market").node,"hello");assert.equal(s.node,"park");
});
