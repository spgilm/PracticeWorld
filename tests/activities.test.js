/** Activity rules reject unknown activities, empty or long messages and invalid actions. */
const {test}=require("node:test"),assert=require("node:assert/strict"),A=require("../src/activities.js");
for(const d of A.activities){
 /** Does one thing and gives the new state. */
 const t=(s,type,id)=>A.transition(s,{type,id});
 test(d.id+" starts empty",()=>{const s=A.start(d.id);assert.deepEqual(s.packed,[]);assert.equal(s.selected,null);assert.equal(s.paused,false);});
 for(const o of d.objects.filter(x=>x.destination)){
 test(d.id+" select "+o.id,()=>assert.equal(t(A.start(d.id),"select",o.id).selected,o.id));
 test(d.id+" place "+o.id,()=>{const s=t(A.start(d.id),"select",o.id);const p=t(s,"place");assert.deepEqual(p.packed,[o.id]);assert.equal(p.selected,null);assert.deepEqual(s.packed,[]);});
 test(d.id+" remove "+o.id,()=>{const s=t(t(A.start(d.id),"select",o.id),"place");assert.deepEqual(t(s,"remove",o.id).packed,[]);assert.deepEqual(s.packed,[o.id]);});
 test(d.id+" no duplicate "+o.id,()=>{let s=t(t(A.start(d.id),"select",o.id),"place");s=t(t(s,"select",o.id),"place");assert.deepEqual(s.packed,[o.id]);});
 }
 test(d.id+" pause preserves choice",()=>{const s=t(A.start(d.id),"select",d.objects[0].id),p=t(s,"pause");assert.equal(t(p,"place"),p);assert.equal(t(p,"resume").selected,s.selected);});
 test(d.id+" decline",()=>assert.equal(A.transition(A.start(d.id),{type:"message",value:"not now"}).paused,true));
 test(d.id+" repair",()=>assert.match(A.message(d,"You misunderstood").notice,/misunderstood/));
 test(d.id+" context help",()=>assert.ok(A.message(d,"help").notice.includes(d.help)));
 test(d.id+" no selection place",()=>assert.deepEqual(t(A.start(d.id),"place").packed,[]));
 test(d.id+" observe does not change objects",()=>assert.deepEqual(t(A.start(d.id),"observe").packed,[]));
 test(d.id+" invalid destination selection",()=>assert.throws(()=>t(A.start(d.id),"select",d.destination)));
 test(d.id+" clear selection",()=>assert.equal(t(t(A.start(d.id),"select",d.objects[0].id),"clearSelection").selected,null));
}
test("unknown activity",()=>assert.throws(()=>A.start("__proto__")));
test("empty message",()=>assert.throws(()=>A.message(A.activities[0]," ")));
test("long message",()=>assert.throws(()=>A.message(A.activities[0],"x".repeat(601))));
test("invalid action",()=>assert.throws(()=>A.transition(A.start("outing"),{type:"bad"})));
for(const g of A.groups)test("board group "+g.id,()=>{assert.deepEqual(A.board(g.id),g.entries);assert.notEqual(A.board(g.id)[0],g.entries[0]);});
test("custom vocabulary",()=>assert.deepEqual(A.addCustom([],"  Bus  "),["Bus"]));
test("custom duplicate",()=>assert.throws(()=>A.addCustom(["Bus"],"bus")));
test("core duplicate",()=>assert.throws(()=>A.addCustom([],"HELLO")));
test("all includes custom",()=>assert.ok(A.board("all",["Bus"]).some(x=>x[0]==="Bus")));
test("custom category",()=>assert.deepEqual(A.board("custom",["Bus"]),[["Bus","💬"]]));
test("unknown group",()=>assert.throws(()=>A.board("bad")));
test("invalid custom",()=>assert.throws(()=>A.board("custom",[{}])));
test("custom cap",()=>assert.throws(()=>A.addCustom(Array(12).fill("x"),"y")));
