/** The published site sends an index of the stories, and the words of one group at a time (scripts/story-packs.js, src/story-packs.js). */
const test=require("node:test"),assert=require("node:assert/strict"),path=require("node:path"),vm=require("node:vm");
const root=path.join(__dirname,".."), J=require("../src/job-community.js"), P=require("../scripts/story-packs.js"), S=require("../src/story-packs.js");
const index=P.index(root), packs=P.packs(root);
/** The published index in a page of its own, with a loader that runs the packs or fails. */
function site(){
  const asked=[], box={practiceEngine:require("../src/engine.js"),storyExtras:require("../src/story-extras.js"),online:true,notes:[]};
  box.globalThis=box; vm.createContext(box); vm.runInContext(index,box);
  box.practiceLoader={
    busy:job=>job, warm:list=>asked.push(...list.map(p=>"early "+p)),
    loadScript:async(p,o)=>{ assert.equal(o.cdn,false,"the CDN has the repository, and packs are made by the build"); asked.push(p); await null; if(!box.online) throw new Error("offline"); vm.runInContext(packs.find(x=>x.path===p).text,box); }
  };
  box.practiceDoors={offerRetry:again=>box.notes.push(again)};
  vm.runInContext(require("node:fs").readFileSync(path.join(root,"src/story-packs.js"),"utf8")+";globalThis.storyPacks=storyPacks",box);
  return {box,asked,S:box.storyPacks};
}
test("the packs hold every story exactly as it is written, each one once, in the file of its group",()=>{
  const got=new Map();
  for(const p of packs) vm.runInNewContext(p.text,{storyPacks:{add:list=>{ assert.equal(list.length,p.count); for(const s of list){ assert.ok(!got.has(s.id),s.id); assert.equal(p.path,S.pathOf(s.group)); got.set(s.id,JSON.stringify(s)); } }}});
  assert.equal(got.size,J.stories.length); for(const s of J.stories) assert.equal(got.get(s.id),JSON.stringify(s),s.id);
});
test("the index has every story and group in the same order, without any words of a story",()=>{
  const {jobCommunity:I}=site().box, plain=x=>JSON.parse(JSON.stringify(x));
  assert.deepEqual(plain(I.stories.map(s=>s.id)),J.stories.map(s=>s.id));
  for(const key of ["groups","sections","tracks","placeKinds"]) assert.deepEqual(plain(I[key]),J[key],key);
  for(const s of I.stories){ assert.equal(s.nodes,undefined); assert.ok(s.ends.length>=2&&s.size&&s.title&&s.cast.length,s.id); }
  // A new field in a story must not end up in the index unnoticed.
  assert.deepEqual([...new Set(I.stories.flatMap(s=>Object.keys(s)))].sort(),["cast","ends","group","id","setting","size","title"]);
});
test("the index stays small, and no group makes someone wait for a big file",()=>{
  assert.ok(index.length<95_000,"index: "+index.length); for(const p of packs) assert.ok(p.text.length<48_000,p.path+": "+p.text.length+". Split the group.");
});
test("opening a story brings its group once, and nothing else",async()=>{
  const {asked,S}=site(); let shown;
  assert.equal(S.here("skill-find"),null);
  await S.start("skill-find",s=>{ shown=s; });
  assert.equal(shown.nodes.start.text,J.stories.find(s=>s.id==="skill-find").nodes.start.text);
  assert.deepEqual(asked,["src/bundles/stories/job.js"]);
  // Now it is here, so it opens at once, and its neighbor does, too.
  shown=null; S.start("skill-find",s=>{ shown=s; }); assert.equal(shown.id,"skill-find"); S.warm("job"); assert.equal(asked.length,1);
  S.warm("work"); assert.equal(asked.at(-1),"early src/bundles/stories/work.js");
});
test("several stories bring each group once, and an id nobody knows is left out",async()=>{
  const {asked,S}=site(), work=J.stories.filter(s=>s.group==="work").slice(0,2).map(s=>s.id);
  const got=await S.open([...work,"skill-find","skill-gone"]);
  assert.deepEqual([...got].map(s=>s.id),[...work,"skill-find"]); assert.deepEqual(asked.sort(),["src/bundles/stories/job.js","src/bundles/stories/work.js"]);
});
test("when someone picks another story while one is coming, only the last one opens",async()=>{
  const {S}=site(), shown=[], other=J.stories.find(s=>s.group==="work").id;
  await Promise.all([S.start("skill-find",s=>shown.push(s.id)),S.start(other,s=>shown.push(s.id))]);
  assert.deepEqual(shown,[other]);
});
test("without a connection, a note offers to try again, and then it works",async()=>{
  const {box,S}=site(), shown=[]; let missed=0; box.online=false;
  await S.start("skill-find",s=>shown.push(s.id),()=>missed++);
  assert.equal(missed,1); assert.deepEqual(shown,[]); assert.equal(box.notes.length,1);
  box.online=true; await box.notes[0](); assert.deepEqual(shown,["skill-find"]);
});
test("where the site runs from its source, every story is here already",()=>{
  globalThis.jobCommunity=J; try{ let shown; S.start("skill-find",s=>{ shown=s; }); assert.equal(shown,J.stories.find(s=>s.id==="skill-find")); assert.deepEqual(S.brief(shown).ends.sort(),require("../src/engine.js").endings(shown).sort()); }
  finally{ delete globalThis.jobCommunity; }
});
