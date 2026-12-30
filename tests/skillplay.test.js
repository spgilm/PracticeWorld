/** Hands-on skills: wash first, budgets, travel plans and review that stops changes. */
const {test}=require("node:test"),assert=require("node:assert/strict"),H=require("../src/skillplay.js"),J=require("../src/kitchen.js"),Y=require("../src/daily.js"),F=require("../src/skillsound.js");
const defs=[...J.recipes.map(r=>["kitchen",r.id]),...Y.defs.map(d=>["daily",d.id])];
for(const [kind,id] of defs){
 /** The start of the activity, ready to begin, with the helper on. */
 const initial=()=>kind==="kitchen"?J.start(id):Y.start(id),ready=()=>kind==="kitchen"?J.transition(initial(),{type:"wash"}):initial(),enabled=()=>H.operate(H.initial(kind,id),ready(),{type:"toggle"}).hands,d=H.definition(kind,id),first=d.items[0].id,act=(h,s,type,id)=>H.operate(h,s,{type,id});
 test(id+" hands default and toggle",()=>{const h=H.initial(kind,id),r=act(h,ready(),"toggle");assert.equal(h.enabled,false);assert.equal(r.hands.enabled,true);assert.equal(r.hands.held,null);});
 test(id+" pick before enable blocked",()=>assert.equal(act(H.initial(kind,id),ready(),"pick",first).accepted,false));
 test(id+" select carries without modifying activity",()=>{const s=ready(),h=enabled(),r=act(h,s,"pick",first);assert.equal(r.hands.held,first);assert.equal(r.activity,s);assert.equal(h.held,null);});
 test(id+" cannot carry two",()=>{const s=ready(),r=act(enabled(),s,"pick",first);assert.equal(act(r.hands,s,"pick",d.items[1].id).hands.held,first);});
 test(id+" direct placement delegates to activity",()=>{const s=ready(),r=act(enabled(),s,"pick",first),n=act(r.hands,s,"place");assert.equal(n.accepted,true);assert.equal(n.hands.held,null);assert.ok((kind==="kitchen"?n.activity.items:n.activity.chosen).includes(first));});
 test(id+" return does not place",()=>{const s=ready(),r=act(enabled(),s,"pick",first),n=act(r.hands,s,"return");assert.equal(n.hands.held,null);assert.equal(n.activity,s);});
 test(id+" empty placement blocked",()=>assert.equal(act(enabled(),ready(),"place").accepted,false));
 test(id+" pause blocks manipulation",()=>{const s={...ready(),paused:true},h=enabled(),r=act(h,s,"pick",first);assert.equal(r.hands,h);assert.equal(r.activity,s);});
 test(id+" placed item cannot be picked twice",()=>{const s=ready(),r=act(enabled(),s,"pick",first),n=act(r.hands,s,"place");assert.equal(act(n.hands,n.activity,"pick",first).accepted,false);});
 test(id+" retrieval reverses placement",()=>{const s=ready(),r=act(enabled(),s,"pick",first),n=act(r.hands,s,"place"),z=act(n.hands,n.activity,"remove",first);assert.equal(z.hands.held,first);assert.deepEqual(kind==="kitchen"?z.activity.items:z.activity.chosen,[]);});
 test(id+" invalid object rejected",()=>assert.throws(()=>act(enabled(),ready(),"pick","bad")));
 test(id+" helper is contextual",()=>{const c=H.conversation(kind,id);assert.equal(c.person,d.person);assert.equal(c.id,id);assert.ok(c.reply.includes("help"));});
 test(id+" equivalent communication modes",()=>{const c=H.conversation(kind,id),s=ready();const r=H.reply(c,s,"Show me, please.","choice");assert.equal(H.reply(c,s,"show me please","text").reply,r.reply);assert.equal(H.reply(c,s,"show me","aac").reply,r.reply);});
 test(id+" refusal and pause respected",()=>{const s=ready(),c=H.reply(H.conversation(kind,id),s,"No, thank you.","choice");assert.equal(c.paused,true);assert.equal(H.reply(c,s,"help","text"),c);assert.equal(H.resume(c).paused,false);});
 test(id+" helper does not modify activity or retain message",()=>{const c=H.conversation(kind,id),s=ready(),before=JSON.stringify(s),r=H.reply(c,s,"private fictional sentence","text");assert.equal(JSON.stringify(s),before);assert.ok(!JSON.stringify(r).includes("private fictional sentence"));assert.equal(r.turn,1);});
 test(id+" contextual vocabulary",()=>{const v=H.vocabulary(kind,id);assert.ok(v.some(x=>x[0]===d.destination));for(const i of d.items)assert.ok(v.some(x=>x[0]===i.label));});
}
test("unwashed kitchen cannot carry food",()=>{const h={...H.initial("kitchen","fruit"),enabled:true};assert.equal(H.operate(h,J.start("fruit"),{type:"pick",id:"apple"}).accepted,false);});
test("shopping budget rejected on actual placement preserves held item",()=>{let s=Y.start("shopping");for(const id of ["bread","milk"])s=Y.transition(s,{type:"select",id});const h={...H.initial("daily","shopping"),enabled:true},r=H.operate(h,s,{type:"pick",id:"apple"}),n=H.operate(r.hands,s,{type:"place"});assert.equal(n.accepted,false);assert.equal(n.hands.held,"apple");assert.equal(Y.cost(n.activity),9);});
test("travel placement replaces destination",()=>{let s=Y.transition(Y.start("travel"),{type:"select",id:"home"});const h={...H.initial("daily","travel"),enabled:true},r=H.operate(h,s,{type:"pick",id:"library"}),n=H.operate(r.hands,s,{type:"place"});assert.deepEqual(n.activity.chosen,["library"]);});
test("review blocks new manipulation",()=>{const s=Y.transition(Y.transition(Y.start("shopping"),{type:"select",id:"apple"}),{type:"continue"}),h={...H.initial("daily","shopping"),enabled:true};assert.equal(H.operate(h,s,{type:"pick",id:"bread"}).accepted,false);});
test("mismatched state rejected",()=>assert.throws(()=>H.operate(H.initial("kitchen","fruit"),Y.start("laundry"),{type:"toggle"})));
test("wrong conversation rejected",()=>assert.throws(()=>H.reply(H.conversation("daily","laundry"),Y.start("travel"),"hello","text")));
test("invalid option rejected",()=>assert.throws(()=>H.reply(H.conversation("daily","laundry"),Y.start("laundry"),"unknown","choice")));
test("unknown sound no cue",()=>assert.equal(F.frequency("unknown"),null));
for(const a of ["pick","place","remove","return"])test(a+" bounded local sound frequency",()=>assert.ok(F.frequency(a)>=200&&F.frequency(a)<=500));
