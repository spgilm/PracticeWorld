/** Exploring: movement only along connections, within a role, and stopped by pause. */
const {test}=require("node:test"),assert=require("node:assert/strict"),X=require("../src/explore.js"),L=require("../src/life.js");
/** Walks to a place, the shortest way. */
function reach(role,id){let s=X.start(role,17);const q=[[s.location,[]]],seen=new Set();while(q.length){const [loc,path]=q.shift();if(loc===id){for(const next of path)s=X.move(s,next);return s;}if(seen.has(loc))continue;seen.add(loc);for(const n of X.map(role).find(x=>x.id===loc).links)q.push([n,[...path,n]]);}throw Error("unreachable");}
for(const role of ["staff","learner"]){for(const n of X.map(role)){test(role+" reachable "+n.id,()=>assert.equal(reach(role,n.id).location,n.id));test(role+" adjacency "+n.id,()=>{for(const link of n.links)assert.ok(X.map(role).find(x=>x.id===link).links.includes(n.id));});if(n.person)test(role+" encounter "+n.id,()=>{const s=reach(role,n.id),r=X.encounter(s),e=L.current(r.conversation);assert.equal(e.name,n.person);assert.equal(e.role,role);assert.equal(e.place,n.place);assert.equal(r.world.location,n.id);assert.deepEqual(s.seen,{});});}}
test("reject disconnected movement",()=>assert.throws(()=>X.move(X.start("learner",1),"stock")));
test("reject cross role location",()=>assert.throws(()=>X.move(X.start("staff",1),"street")));
test("pause blocks movement and encounters",()=>{const s=X.pause(reach("staff","living"));assert.equal(X.move(s,"entry"),s);assert.throws(()=>X.encounter(s));assert.equal(X.resume(s).location,"living");});
test("quiet space has no required encounter",()=>assert.throws(()=>X.encounter(reach("staff","quiet"))));
test("alternate event at same person",()=>{const a=X.encounter(reach("staff","living")),b=X.encounter(a.world);assert.notEqual(a.conversation.eventId,b.conversation.eventId);});
test("reproducible seed",()=>assert.deepEqual(X.encounter(reach("learner","store")),X.encounter(reach("learner","store"))));
test("visit history bounded",()=>{let s=X.start("learner",1);for(let i=0;i<100;i++)s=X.move(s,s.location==="home"?"street":"home");assert.equal(s.visits.length,50);});
