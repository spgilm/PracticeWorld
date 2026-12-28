/** Scene actions: inventory, permission and a withdrawn preference are respected. */
const {test}=require("node:test"),assert=require("node:assert/strict"),D=require("../src/sceneplay.js"),S=require("../src/spatial.js"),G=require("../src/roomplay.js"),X=require("../src/explore.js");
for(const role of ["staff","learner"])for(const n of X.map(role)){
 for(const id of ["object-0","object-1",...(n.person?["person"]:[])]){
 test(role+" "+n.id+" scene selection "+id,()=>{const s=S.start(role,n.id),g=G.start(role),r=D.select(s,id),v=D.describe(g,r.spatial,r.selection);assert.equal(v.near,true);assert.equal(r.selection.room,n.id);assert.equal(S.blocked(S.current(r.spatial),r.spatial),false);assert.ok(v.actions.length);assert.equal(s.x,0);assert.equal(s.y,4);});
 test(role+" "+n.id+" stale scene action "+id,()=>{const s=S.start(role,n.id),g=G.start(role),r=D.select(s,id);assert.equal(D.describe(g,S.pause(r.spatial),r.selection),null);assert.equal(D.dispatch(g,S.pause(r.spatial),r.selection,"inspect",id).accepted,false);});
 }
}
for(const id of ["apples","cereal","book"]){
 const role=id==="book"?"staff":"learner",t=G.task(role,id);
 test(id+" direct scene carry and place",()=>{let g=G.start(role);if(t.permission)g={...g,permission:true};const src=D.select(S.start(role,t.source),t.from);const a=D.dispatch(g,src.spatial,src.selection,"pick",id);assert.equal(a.accepted,true);assert.equal(a.game.held,id);assert.equal(g.held,null);const dst=D.select(S.start(role,t.dest),t.to);const b=D.dispatch(a.game,dst.spatial,dst.selection,"place",id);assert.equal(b.accepted,true);assert.equal(b.game.held,null);assert.deepEqual(b.game.placed,[id]);});
 test(id+" wrong target cannot pick",()=>{let g=G.start(role);if(t.permission)g={...g,permission:true};const src=D.select(S.start(role,t.source),t.from==="object-0"?"object-1":"object-0");assert.equal(D.dispatch(g,src.spatial,src.selection,"pick",id).accepted,false);});
 test(id+" inventory symbol",()=>{const g={...G.start(role),held:id};assert.equal(D.inventory(g).label,t.label);assert.ok(D.inventory(g).symbol);});
 }
test("empty inventory",()=>assert.equal(D.inventory(G.start("staff")).label,"Nothing carried"));
test("book permission remains enforced",()=>{const r=D.select(S.start("staff","living"),"object-1");assert.equal(D.dispatch(G.start("staff"),r.spatial,r.selection,"pick","book").accepted,false);});
test("withdrawn preference blocks direct placement",()=>{const r=D.select(S.start("staff","living"),"object-0");assert.equal(D.dispatch({...G.start("staff"),held:"book"},r.spatial,r.selection,"place","book").accepted,false);});
test("person can initiate request",()=>{const r=D.select(S.start("staff","living"),"person");assert.equal(D.dispatch(G.start("staff"),r.spatial,r.selection,"ask","book").game.permission,true);});
test("person selection provides contextual option",()=>{const r=D.select(S.start("learner","stock"),"person");assert.equal(D.describe(G.start("learner"),r.spatial,r.selection).actions[0].type,"context");});
test("unknown selection rejected",()=>assert.equal(D.select(S.start("staff","entry"),"bad").selection,null));
test("cross role selection rejected",()=>{const r=D.select(S.start("staff","living"),"person");assert.equal(D.describe(G.start("learner"),r.spatial,r.selection),null);});
test("cross room selection rejected",()=>{const r=D.select(S.start("learner","stock"),"object-0");assert.equal(D.describe(G.start("learner"),S.start("learner","store"),r.selection),null);});
