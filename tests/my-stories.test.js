/** My stories: the list's order and limit, short notes, and odd storage left out. */
const test=require("node:test"), assert=require("node:assert/strict");
/** "My stories": a list, notes and two ways side by side (roadmap items 229, 233, 241 and 242). */
const M=require("../src/my-stories.js"), E=require("../src/engine.js"), {stories}=require("../src/job-community.js");

test("the list keeps its order, its limit and no repeats",()=>{
  let data=M.clean(null); assert.deepEqual(data,{list:[],notes:{}});
  for(const id of ["a","b","c","b"]) data=M.add(data,id);
  assert.deepEqual(data.list,["a","b","c"]); assert.equal(M.after(data,"a"),"b"); assert.equal(M.after(data,"c"),null); assert.equal(M.after(data,"zz"),null);
  assert.deepEqual(M.up(data,"c").list,["a","c","b"]); assert.deepEqual(M.up(data,"a").list,["a","b","c"]); assert.deepEqual(M.take(data,"b").list,["a","c"]);
  for(let i=0;i<30;i++) data=M.add(data,"s-"+i);
  assert.equal(data.list.length,M.MOST); assert.ok(M.isFull(data)); assert.deepEqual(data.list.slice(0,3),["a","b","c"],"a full list stays as it is");
});
test("notes are short, one for each story, and an empty note is no note",()=>{
  let data=M.note({},"a","  Ask Sam first.  "); assert.deepEqual(data.notes,{a:"Ask Sam first."});
  data=M.note(data,"a","x".repeat(900)); assert.equal(data.notes.a.length,M.LONG); assert.deepEqual(M.note(data,"a","   ").notes,{});
  for(let i=0;i<60;i++) data=M.note(data,"n-"+i,"Note "+i);
  assert.equal(Object.keys(data.notes).length,40); assert.equal(data.notes["n-59"],"Note 59"); assert.equal(data.notes.a,undefined);
});
test("anything odd in storage is left out",()=>{
  assert.deepEqual(M.clean({list:["ok",5,"<b>",null,"ok"],notes:{ok:"Yes",bad:7,"no way":"x",empty:" "}}),{list:["ok"],notes:{ok:"Yes"}});
  for(const raw of [[],"text",7,{list:"a",notes:[]}]) assert.deepEqual(M.clean(raw),{list:[],notes:{}});
});
test("two ways part at the first thing that was different",()=>{
  const story=stories.find(s=>s.id==="skill-roommate"), start=E.begin(story);
  /** Goes through the story with these answers. */
  const walk=(...picks)=>picks.reduce((path,[index,way=0])=>[...path,E.select(story,path.at(-1),index,way)],[start]);
  const turns=walk([0],[1]), busy=walk([0,1],[0],[1]), own=walk([0],[0],[0]), sorry=walk([1],[0]);
  // The same choice, met with something else.
  const day=M.compare(turns,busy); assert.equal(day.sameChoice,true); assert.equal(day.same.length,0); assert.equal(day.one[0].label,day.two[0].label); assert.notEqual(day.one[0].feedback,day.two[0].feedback); assert.equal(day.two.length,3);
  // The same start, then another choice.
  const plan=M.compare(turns,own); assert.equal(plan.sameChoice,false); assert.equal(plan.same.length,1); assert.equal(plan.one.length,1); assert.equal(plan.two.length,2);
  assert.equal(M.compare(turns,sorry).same.length,0); assert.equal(M.compare(turns,turns),null); assert.equal(M.compare(turns,walk([0],[1])),null);
});
