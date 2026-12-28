/** The Inside a story page: twelve complete stories, links that match, and totals for every situation. */
const test=require("node:test"), assert=require("node:assert/strict");
/** "Inside a story" (branches.html): its data comes from the stories themselves (scripts/build-branches.js). */
const {collect,PICKS}=require("../scripts/build-branches.js"), {sources}=require("../scripts/scenario-catalog.js"), deepLink=require("../src/deep-link.js"), jobs=require("../src/job-community.js"), academy=require("../src/staff-academy.js");
const data=collect();
test("twelve different stories, each complete and small enough to load at once",()=>{
  assert.equal(data.stories.length,12); assert.equal(new Set(PICKS.map(p=>p[0])).size,12); assert.ok(JSON.stringify(data).length<80000);
  for(const s of data.stories){
    const real=sources().find(x=>x.id===s.id).graph; assert.deepEqual(Object.keys(s.nodes).sort(),Object.keys(real.nodes).sort(),s.id); assert.ok(s.nodes[s.start]&&s.nodes[s.start].row===0,s.id);
    for(const [from,to] of s.lines) assert.ok(s.nodes[to].row>s.nodes[from].row,s.id+": lines only go down");
    for(const [id,n] of Object.entries(s.nodes)){ assert.equal(n.text,real.nodes[id].text); assert.equal(Boolean(n.end),!n.choices); assert.ok(n.x>=0&&n.x<=s.width-1&&n.row<s.rows); for(const c of n.choices||[]) for(const [to,says] of c.ways) assert.ok(s.nodes[to]&&says,s.id+" "+c.label); }
    assert.ok(Object.values(s.nodes).some(n=>(n.choices||[]).some(c=>c.ways.length>1)),s.id+": something can go another way");
  }
});
test("the links open the same story, and the totals cover every situation",()=>{
  const known={story:jobs.stories.map(s=>s.id),course:academy.courses.map(c=>c.id)};
  for(const s of data.stories.filter(s=>s.link)){ const to=deepLink.parse(s.link,known); assert.ok(to,s.link); assert.ok([to.id,"academy-"+to.id].includes(s.id),s.link); }
  const {totals}=data; assert.equal(totals.scenarios,sources().length); assert.ok(totals.decisions>2000&&totals.endings>1500&&totals.otherWays>400,JSON.stringify(totals));
});
