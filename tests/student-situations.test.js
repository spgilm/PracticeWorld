const test=require("node:test"),assert=require("node:assert/strict");
const engine=require("../src/engine.js"),{tracks,stories}=require("../src/student-situations.js");

test("student library has distinct scenarios in all three practice areas",()=>{
 assert.deepEqual(tracks.map(t=>t.id),["social","school","work"]);
 for(const t of tracks)assert.ok(stories.filter(s=>s.track===t.id).length>=6);
 for(const key of ["id","title"])assert.equal(new Set(stories.map(s=>s[key])).size,stories.length);
});
for(const story of stories)test(story.title+" supports different outcomes and reversible practice",()=>{
 const ends=new Set(),seen=new Set();
 let paths=0,depth=0;
 function visit(state){
  const node=story.nodes[state.node];
  seen.add(state.node);
  if(node.end){
   ends.add(state.node);paths++;
   depth=Math.max(depth,state.history.length);
   assert.ok(state.history.length>=3);
   return;
  }
  assert.equal(new Set(node.choices.map(c=>c.label)).size,node.choices.length);
  const before=state.history.slice();
  node.choices.forEach((choice,i)=>{
   const next=engine.select(story,state,i);
   assert.deepEqual(next.history.at(-1),{label:choice.label,feedback:choice.feedback});
   visit(next);
   assert.deepEqual(before,state.history);
  });
 }
 assert.ok(story.card && story.hint && story.phrase);
 visit(engine.begin(story));
 assert.equal(seen.size,Object.keys(story.nodes).length);
 assert.ok(ends.size>=6 && depth>=4 && paths>=12);
 console.log("STUDENT_ROUTES",story.id,seen.size,paths,depth);
});
