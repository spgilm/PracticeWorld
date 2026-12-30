/** Encounters that fit the place: withdrawal, wrong places and wrong events are handled. */
const {test}=require("node:test"),assert=require("node:assert/strict"),C=require("../src/contextplay.js"),G=require("../src/roomplay.js"),X=require("../src/explore.js"),S=require("../src/spatial.js");
/** Walks to where this event happens. */
function setup(e){let w=X.start(e.role,7),g=G.start(e.role);for(const id of e.role==="staff"?["living"]:e.room==="stock"?["street","store","stock"]:["street","store"])w=X.move(w,id);const s=S.approach(S.start(e.role,e.room),"person");if(["carrying","customer"].includes(e.id))g={...g,held:"apples"};if(e.id==="shelf")g={...g,placed:["apples"]};if(e.id==="withdraw-held")g={...g,permission:true,held:"book"};if(e.id==="withdraw-placed")g={...g,permission:true,placed:["book"]};return {w,g,s};}
/** Goes there and starts the event. */
function open(e){const {w,g,s}=setup(e);return C.open(w,g,s,e.id);}
for(const e of C.events){
 test(e.id+" eligible context",()=>{const {g,s}=setup(e);assert.equal(C.candidate(g,s).id,e.id);});
 test(e.id+" pause blocks offer",()=>{const {g,s}=setup(e);assert.equal(C.candidate(g,S.pause(s)),null);});
 test(e.id+" proximity required",()=>{const {w,g,s}=setup(e);assert.throws(()=>C.open(w,g,S.start(s.role,s.id),e.id));});
 test(e.id+" world pause blocks open",()=>{const {w,g,s}=setup(e);assert.throws(()=>C.open(X.pause(w),g,s,e.id));});
 test(e.id+" wrong role rejected",()=>{const {g}=setup(e);assert.equal(C.candidate(g,S.start(e.role==="staff"?"learner":"staff",e.role==="staff"?"home":"entry")),null);});
 test(e.id+" opening preserves inventory and location",()=>{const {w,g,s}=setup(e),r=C.open(w,g,s,e.id);assert.equal(r.game.held,g.held);assert.deepEqual(r.game.placed,g.placed);assert.equal(r.world.location,w.location);assert.deepEqual(g.contextSeen,undefined);});
 test(e.id+" exact character and context",()=>{const r=open(e);assert.equal(C.current(r.conversation).name,e.name);assert.equal(C.current(r.conversation).id,e.id);assert.equal(r.conversation.reply,e.prompt);});
 test(e.id+" repeat suppressed",()=>{const {s}=setup(e),r=open(e);assert.equal(C.candidate(r.game,s),null);assert.equal(r.game.contextCount,1);});
 test(e.id+" choice and text equivalent",()=>{const s=open(e).conversation;assert.equal(C.send(s,e.options[0],"choice").reply,C.send(s,e.options[0].toUpperCase(),"text").reply);});
 test(e.id+" AAC choice equivalent",()=>{const s=open(e).conversation;assert.equal(C.send(s,e.options[0],"aac").reply,C.send(s,e.options[0],"choice").reply);});
 test(e.id+" stop respected",()=>{const s=open(e).conversation,r=C.send(s,"I would like to stop","text");assert.equal(r.paused,true);assert.equal(C.send(r,"hello","text"),r);});
 test(e.id+" invalid choice rejected",()=>assert.throws(()=>C.send(open(e).conversation,"not an offered choice","choice")));
 test(e.id+" contextual vocabulary",()=>{const s=open(e).conversation,v=C.vocabulary(s);assert.deepEqual(v.map(x=>x[0]),e.words);assert.ok(v.every(x=>x[1]));});
 test(e.id+" no raw text retained",()=>{const s=C.send(open(e).conversation,"private fictional phrase","text");assert.ok(!JSON.stringify(s).includes("private fictional phrase"));assert.ok(C.options(s).includes("I would like to stop."));});
 test(e.id+" deferral policy",()=>{const {g,s}=setup(e),r=C.defer(g,s,e.id);if(e.role==="staff"){assert.equal(r,g);assert.equal(C.canDefer(e.id),false);}else{assert.equal(C.candidate(r,s),null);assert.equal(r.held,g.held);assert.deepEqual(r.placed,g.placed);}});
 test(e.id+" contextual memory",()=>{const r=open(e),c=C.send(r.conversation,e.options[0],"choice"),w=X.remember(r.world,c);assert.equal(w.memory[e.room].lastContext,e.id);assert.equal(w.memory[e.room].conversations,1);});
}
test("withdrawal after placement preserves book until returned",()=>{const r=open(C.event("withdraw-placed"));assert.equal(r.game.permission,false);assert.deepEqual(r.game.placed,["book"]);const sofa=S.approach(S.start("staff","living"),"object-0");const g=G.transition(r.game,sofa,{type:"retrieve",id:"book"});assert.equal(g.held,"book");assert.equal(G.can(g,sofa,"place","book"),false);const shelf=S.approach(sofa,"object-1");assert.equal(G.transition(g,shelf,{type:"return",id:"book"}).held,null);});
test("withdrawal while holding applies before reply",()=>{const r=open(C.event("withdraw-held"));assert.equal(r.game.permission,false);assert.equal(r.conversation.turn,0);assert.equal(r.game.held,"book");});
test("wrong location cannot open",()=>{const {g,s}=setup(C.event("customer"));assert.throws(()=>C.open(X.start("learner",1),g,s,"customer"));});
test("wrong requested event rejected",()=>{const {g,s,w}=setup(C.event("delivery"));assert.throws(()=>C.open(w,g,s,"carrying"));});
test("empty store has no contextual offer",()=>assert.equal(C.candidate(G.start("learner"),S.start("learner","store")),null));
test("staff without request has no withdrawal offer",()=>assert.equal(C.candidate(G.start("staff"),S.start("staff","living")),null));
test("staff pressure does not reverse preference",()=>{const r=open(C.event("withdraw-held"));assert.match(C.send(r.conversation,"You must read","text").reply,/respect my choice/);assert.equal(r.game.permission,false);});
