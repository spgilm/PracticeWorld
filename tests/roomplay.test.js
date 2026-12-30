/** Room play: staff permission is asked for, not assumed, and withdrawal is respected. */
const {test}=require("node:test"),assert=require("node:assert/strict"),G=require("../src/roomplay.js"),S=require("../src/spatial.js"),L=require("../src/life.js");
/** Does one thing in the activity and gives the new state. */
const act=(g,s,type,id)=>G.transition(g,s,{type,id});
/** Stands next to where something is or where it goes. */
const at=(t,which)=>S.approach(S.start(t.role,which==="source"?t.source:t.dest),which==="source"?t.from:t.to);
/** A new game, with permission asked when it is needed. */
const init=t=>{let g=G.start(t.role);if(t.permission)g=act(g,S.approach(S.start("staff","living"),"person"),"ask");return g;};
for(const t of G.tasks){
/** Four places in the game: where it is, where it goes, picked up and put down. */
const src=()=>at(t,"source"),dst=()=>at(t,"dest"),pick=()=>act(init(t),src(),"pick",t.id),place=()=>act(pick(),dst(),"place",t.id);
test(t.id+" role-specific availability",()=>assert.ok(G.relevant(init(t),src()).includes(t)));
test(t.id+" source adjacency enables pick",()=>assert.equal(G.can(init(t),src(),"pick",t.id),true));
test(t.id+" distant pick rejected",()=>assert.equal(act(init(t),S.start(t.role,t.source),"pick",t.id).held,null));
test(t.id+" pick immutable",()=>{const g=init(t),n=act(g,src(),"pick",t.id);assert.equal(n.held,t.id);assert.equal(g.held,null);});
test(t.id+" place requires held item",()=>assert.equal(G.can(init(t),dst(),"place",t.id),false));
test(t.id+" distant placement rejected",()=>assert.equal(act(pick(),S.start(t.role,t.dest),"place",t.id).held,t.id));
test(t.id+" place success",()=>{const g=place();assert.deepEqual(g.placed,[t.id]);assert.equal(g.held,null);});
test(t.id+" no duplicate placement",()=>assert.deepEqual(act(place(),dst(),"place",t.id).placed,[t.id]));
test(t.id+" retrieve requires placed item",()=>assert.equal(G.can(init(t),dst(),"retrieve",t.id),false));
test(t.id+" retrieve reverses placement",()=>{const g=act(place(),dst(),"retrieve",t.id);assert.equal(g.held,t.id);assert.deepEqual(g.placed,[]);});
test(t.id+" return reverses pick",()=>assert.equal(act(pick(),src(),"return",t.id).held,null));
test(t.id+" distant return rejected",()=>assert.equal(act(pick(),S.start(t.role,t.source),"return",t.id).held,t.id));
test(t.id+" placed item cannot be picked again",()=>assert.equal(G.can(place(),src(),"pick",t.id),false));
test(t.id+" paused pickup blocked",()=>{const g=init(t);assert.equal(act(g,S.pause(src()),"pick",t.id),g);});
test(t.id+" paused place blocked",()=>{const g=pick();assert.equal(act(g,S.pause(dst()),"place",t.id),g);});
test(t.id+" wrong role blocked",()=>{const g=init(t),s=S.start(t.role==="staff"?"learner":"staff",t.role==="staff"?"home":"entry");assert.equal(act(g,s,"pick",t.id),g);});
}
test("staff permission not assumed",()=>{const t=G.task("staff","book");assert.equal(G.can(G.start("staff"),at(t,"source"),"pick","book"),false);});
test("staff ask requires proximity",()=>assert.equal(act(G.start("staff"),S.start("staff","living"),"ask").permission,false));
test("withdrawal blocks placement but not return",()=>{const t=G.task("staff","book"),g=act(init(t),at(t,"source"),"pick","book"),n=act(g,S.approach(S.start("staff","living"),"person"),"withdraw");assert.equal(n.permission,false);assert.equal(G.can(n,at(t,"dest"),"place","book"),false);assert.equal(G.can(n,at(t,"source"),"return","book"),true);});
test("learner cannot grant staff permission",()=>assert.equal(act(G.start("learner"),S.start("learner","home"),"ask").permission,false));
test("one item at a time",()=>{const t=G.task("learner","apples"),g=act(init(t),at(t,"source"),"pick","apples");assert.equal(act(g,at(t,"source"),"pick","cereal").held,"apples");});
test("both groceries independently placed",()=>{let g=G.start("learner");for(const t of G.tasks.filter(x=>x.role==="learner"))g=act(act(g,at(t,"source"),"pick",t.id),at(t,"dest"),"place",t.id);assert.deepEqual(g.placed,["apples","cereal"]);});
for(const id of G.avatars)test("avatar "+id,()=>{const g=G.start("learner");assert.equal(act(g,S.start("learner","home"),"avatar",id).avatar,id);assert.equal(g.avatar,"teal");});
test("invalid avatar",()=>assert.throws(()=>act(G.start("staff"),S.start("staff","entry"),"avatar","invalid")));
test("invalid role-specific task",()=>assert.throws(()=>G.task("staff","apples")));
test("invalid action",()=>assert.throws(()=>act(G.start("learner"),S.start("learner","stock"),"other","apples")));
for(const [role,places] of Object.entries(L.places))for(const place of places)test(role+" "+place+" punctuation-normalized stop",()=>assert.equal(L.send(L.start(role,place,1),"I would like to stop","text").paused,true));
test("AAC thanks recognized",()=>assert.match(L.send(L.start("learner","work",1),"thank you","aac").reply,/welcome/));
