/** Student situations: distinct scenarios, objects tied to decisions, and separate drafts. */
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
 /** Walks every path of the story, noting the steps seen and the endings. */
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
  node.choices.forEach((choice,i)=>engine.responses(choice).forEach((response,way)=>{
   const next=engine.select(story,state,i,way);
   assert.deepEqual(next.history.at(-1),{label:choice.label,feedback:response.feedback,...(way?{way}:{})});
   visit(next);
   assert.deepEqual(before,state.history);
  }));
 }
 assert.ok(story.card && story.hint && story.phrase);
 visit(engine.begin(story));
 assert.equal(seen.size,Object.keys(story.nodes).length);
 assert.ok(ends.size>=6 && depth>=4 && paths>=12);
 console.log("STUDENT_ROUTES",story.id,seen.size,paths,depth);
});

const tools=require("../src/practice-tools.js");
test("every interactive object maps to an available decision on the right branch",()=>{
 for(const story of stories){
  const id=story.id.slice("practice-".length);
  assert.ok(tools.scenes[id],id);
  const lines=tools.conversations[id]||tools.choices[id]?.slice(1);
  assert.ok(lines||tools.counters[id],id);
  for(const [text,next] of lines||[])assert.ok(text && story.nodes.start.choices.some(c=>c.next===next),id);
  for(const [key,n] of Object.entries(story.nodes)){
   const prop=tools.prop(id,key);
   assert.ok(prop.lines);
   if(!prop.counter)continue;
   const spec=prop.counter;
   for(const counts of [spec.goal,spec.mistake].filter(Boolean)){
    const result=tools.check(id,counts,key);
    assert.ok(n.choices.some(c=>c.next===result.next),id+" "+key);
   }
   assert.throws(()=>tools.check(id,[-1],key));
  }
 }
});

test("changed customer requests, stock and handoff work use separate drafts",()=>{
 assert.equal(tools.check("order",[2,1]).next,"change");
 assert.equal(tools.check("order",[2,1],"change").next,null);
 assert.equal(tools.check("order",[2,2],"change").next,"finish");
 assert.equal(tools.check("stock",[0],"change").next,"change-fix");
 assert.equal(tools.check("stock",[1],"change").next,"finish");
 assert.equal(tools.check("handoff",[2],"team").next,"shared");
 assert.throws(()=>tools.check("order",[2,4]));
 assert.throws(()=>tools.check("stock",[1.5]));
});
