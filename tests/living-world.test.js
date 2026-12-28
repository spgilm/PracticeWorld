/** Living world rooms: distinct layouts, bounded turns and memory without the person's own words. */
const {test}=require("node:test"),assert=require("node:assert/strict"),S=require("../src/spatial.js"),X=require("../src/explore.js"),L=require("../src/life.js");
for(const role of ["staff","learner"])for(const n of X.map(role)){
 test(role+" "+n.id+" all open tiles reachable",()=>{const s=S.start(role,n.id),r=S.current(s);for(let y=0;y<r.height;y++)for(let x=0;x<r.width;x++)if(!S.blocked(r,{x,y}))assert.notEqual(S.route(r,s,{x,y}),null);});
 test(role+" "+n.id+" no prop overlap",()=>{const r=S.room(role,n.id);const points=[...r.props,...(r.npc?[r.npc]:[])];assert.equal(new Set(points.map(o=>o.x+","+o.y)).size,points.length);assert.ok(r.theme);});
 test(role+" "+n.id+" turn does not move avatar",()=>{const s=S.start(role,n.id),a=S.advance(s);assert.equal(a.x,s.x);assert.equal(a.y,s.y);assert.equal(s.sceneTurn,0);assert.equal(a.sceneTurn,1);});
 test(role+" "+n.id+" paused scene unchanged",()=>{const s=S.pause(S.start(role,n.id));assert.equal(S.advance(s),s);});
 if(n.person){
 test(role+" "+n.id+" moving person avoids collisions",()=>{let s=S.start(role,n.id);const initial=S.current(s).npc;s=S.advance(s);const after=S.current(s).npc;assert.equal(Math.abs(initial.x-after.x)+Math.abs(initial.y-after.y),1);for(let i=0;i<40;i++){const r=S.current(s);assert.ok(!r.props.some(p=>p.x===r.npc.x&&p.y===r.npc.y));assert.ok(!(s.x===r.npc.x&&s.y===r.npc.y));assert.ok(r.npc.x>=0&&r.npc.x<r.width&&r.npc.y>=0&&r.npc.y<r.height);s=S.advance(s);}});
 test(role+" "+n.id+" approach moving person and hold proximity",()=>{const s=S.approach(S.advance(S.start(role,n.id)),"person");assert.ok(S.canTalk(s));const a=S.advance(s);assert.deepEqual(S.current(a).npc,S.current(s).npc);assert.ok(S.canTalk(a));});
 }
}
test("distinct room layouts",()=>{const keys=[];for(const role of ["staff","learner"])for(const n of X.map(role))keys.push(JSON.stringify(S.room(role,n.id).props.map(p=>[p.x,p.y])));assert.equal(new Set(keys).size,keys.length);});
test("bounded scene turn",()=>{let s=S.start("staff","entry");for(let i=0;i<500;i++)s=S.advance(s);assert.equal(s.sceneTurn,20);});
test("memory bounded and contains no user text",()=>{let s=X.start("learner",7);const first=X.encounter(s);const c=L.send(first.conversation,"fictional private message","text");s=first.world;for(let i=0;i<120;i++)s=X.remember(s,c);assert.equal(s.memory.home.conversations,100);assert.ok(!JSON.stringify(s).includes("fictional private message"));assert.deepEqual(Object.keys(s.memory.home).sort(),["conversations","lastEvent","lastPose"]);});
test("memory greeting on return",()=>{const a=X.encounter(X.start("learner",1));const s=X.remember(a.world,L.send(a.conversation,"hello","text"));assert.match(X.encounter(s).conversation.reply,/^Hello again/);});
test("reject cross location memory",()=>{const s=X.start("learner",1),a=X.encounter(s);assert.throws(()=>X.remember(X.move(s,"street"),a.conversation));});
test("remember immutable",()=>{const a=X.encounter(X.start("learner",1)),s=X.remember(a.world,a.conversation);assert.deepEqual(a.world.memory,{});assert.equal(s.memory.home.conversations,1);});
