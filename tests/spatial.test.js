/** Moving in a room: pause, directions, roles and unknown things. */
const {test}=require("node:test"),assert=require("node:assert/strict"),S=require("../src/spatial.js"),X=require("../src/explore.js"),L=require("../src/life.js");
for(const role of ["staff","learner"])for(const n of X.map(role)){
test(role+" "+n.id+" walkable spawn",()=>{const s=S.start(role,n.id);assert.equal(S.blocked(S.current(s),s),false);});
test(role+" "+n.id+" path avoids obstacles",()=>{const s=S.start(role,n.id),r=S.current(s),p=S.route(r,s,{x:6,y:0});assert.ok(p.length>0);let last=s;for(const q of p){assert.equal(S.blocked(r,q),false);assert.equal(Math.abs(q.x-last.x)+Math.abs(q.y-last.y),1);last=q;}assert.deepEqual(last,{x:6,y:0});});
test(role+" "+n.id+" collision and boundary",()=>{const s=S.start(role,n.id),r=S.current(s);assert.equal(S.step(s,"west"),s);assert.equal(S.walk(s,r.props[0]),s);assert.equal(S.route(r,s,{x:7,y:0}),null);});
test(role+" "+n.id+" inspect requires proximity",()=>{const s=S.start(role,n.id),o=S.current(s).props[0];assert.deepEqual(S.inspect(s,o.id).inspected,[]);const a=S.approach(s,o.id);assert.ok(S.near(a,o));assert.deepEqual(S.inspect(a,o.id).inspected,[o.id]);assert.deepEqual(s.inspected,[]);});
if(n.person)test(role+" "+n.id+" character approach",()=>{const s=S.start(role,n.id),r=S.current(s);assert.equal(S.canTalk(s),false);assert.equal(S.walk(s,r.npc),s);const a=S.approach(s,"person");assert.equal(S.canTalk(a),true);assert.equal(S.canTalk(S.pause(a)),false);});
}
test("pause preserves position and blocks movement",()=>{const s=S.pause(S.start("learner","home"));assert.equal(S.step(s,"north"),s);assert.equal(S.walk(s,{x:1,y:1}),s);assert.equal(S.approach(s,"object-0"),s);assert.equal(S.resume(s).paused,false);});
test("invalid direction",()=>assert.throws(()=>S.step(S.start("staff","entry"),"diagonal")));
test("role separation",()=>assert.throws(()=>S.start("staff","store")));
test("unknown object",()=>assert.throws(()=>S.inspect(S.start("staff","entry"),"invalid")));
test("no character",()=>assert.throws(()=>S.approach(S.start("staff","quiet"),"person")));
for(const [role,places] of Object.entries(L.places))for(const place of places)test(role+" "+place+" dynamic follow-up choices",()=>{const s=L.start(role,place,7),n=L.send(s,L.options(s)[0],"choice");assert.ok(L.options(n).includes("I would like to stop."));if(!n.paused){const stop=L.send(n,"I would like to stop.","choice");assert.equal(stop.paused,true);}});
test("distinct response consequences",()=>{const s=L.start("learner","work",2),opts=L.options(s);assert.notEqual(L.send(s,opts[0],"choice").reply,L.send(s,opts[1],"choice").reply);});
test("bounded metadata contains no submitted text",()=>{let s=L.start("learner","work",2);for(let i=0;i<110;i++)s=L.send(s,"private fictional draft","text");assert.equal(s.interaction.turns,100);assert.ok(!JSON.stringify(s).includes("private fictional draft"));});
