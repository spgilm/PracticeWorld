const {test}=require("node:test"),assert=require("node:assert/strict"),K=require("../src/workplace.js"),E=require("../src/engine.js");
function mem(){const m=new Map();return {setItem:(k,v)=>m.set(k,v),getItem:k=>m.has(k)?m.get(k):null,removeItem:k=>m.delete(k)};}
for(const id of Object.keys(K.definitions)){
 const w=K.world(id),t=(s,type,id)=>w.transition(s,{type,id});
 test(id+" start valid",()=>assert.doesNotThrow(()=>K.snapshot(id,w.start())));
 for(const o of w.objects)test(id+" area "+o.id,()=>assert.equal(t(w.start(),"visit",o.id).location,o.id));
 for(const i of w.items){
 test(id+" item "+i.id,()=>{const s=t(w.start(),"pick",i.id);const next=t(t(s,"visit",i.destination),"place");assert.deepEqual(next.placed,[i.id]);assert.equal(next.held,null);assert.deepEqual(s.placed,[]);});
 test(id+" wrong destination "+i.id,()=>{const s=t(w.start(),"pick",i.id);assert.equal(t(t(s,"visit","desk"),"place").held,i.id);});
 }
 test(id+" pause retains selected item",()=>{const s=t(w.start(),"pick",w.items[0].id),p=t(s,"pause");assert.equal(t(p,"visit","desk"),p);assert.equal(t(p,"resume").held,s.held);});
 test(id+" saved state round trip",()=>{const m=mem(),s=t(w.start(),"pick",w.items[0].id);K.save(m,id,s);const v=K.load(m);assert.equal(v.id,id);assert.equal(v.state.held,s.held);assert.equal(v.state.paused,true);});
 test(id+" refusal",()=>assert.equal(w.respond("not now",w.start()).paused,true));
 test(id+" help",()=>assert.equal(w.respond("help",w.start()).paused,false));
 test(id+" invalid held ID",()=>assert.throws(()=>K.snapshot(id,{...w.start(),held:"not-real"})));
 test(id+" duplicate placed",()=>assert.throws(()=>K.snapshot(id,{...w.start(),placed:[w.items[0].id,w.items[0].id]})));
}
test("snapshot strips free text and unknown fields",()=>{const s={...K.world("grocery").start(),notice:"SECRET",typed:"SECRET",tokens:["SECRET"],customWords:["SECRET"]};const m=mem();K.save(m,"grocery",s);assert.equal(m.getItem(K.key).includes("SECRET"),false);assert.deepEqual(Object.keys(JSON.parse(m.getItem(K.key))).sort(),["held","location","person","placed","version","world"]);});
test("forget only namespaced key",()=>{const m=mem();m.setItem("unrelated","keep");K.save(m,"grocery",K.world("grocery").start());K.forget(m);assert.equal(K.load(m),null);assert.equal(m.getItem("unrelated"),"keep");});
test("no auto save",()=>assert.equal(K.load(mem()),null));
test("reject wrong schema",()=>assert.throws(()=>K.restore('{"version":2}')));
test("reject invalid JSON",()=>assert.throws(()=>K.restore("bad")));
test("reject unknown world",()=>assert.throws(()=>K.world("__proto__")));
test("reject oversized saved record",()=>assert.throws(()=>K.restore("x".repeat(2049))));
test("reject held and placed same item",()=>assert.throws(()=>K.snapshot("grocery",{...K.world("grocery").start(),held:"apple",placed:["apple"]})));
test("ignore injected notice on restore",()=>{const s=K.snapshot("grocery",K.world("grocery").start());assert.doesNotMatch(K.restore(JSON.stringify({...s,notice:"SECRET"})).state.notice,/SECRET/);});
test("partner graph valid",()=>assert.equal(E.validate(K.partner),true));
function walk(s){if(K.partner.nodes[s.node].end){test("partner path "+s.history.map(h=>h.label).join(" / "),()=>assert.equal(s.history.length,3));return;}K.partner.nodes[s.node].choices.forEach((_,i)=>walk(E.select(K.partner,s,i)));}walk(E.begin(K.partner));
