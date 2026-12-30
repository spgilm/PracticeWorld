"use strict";
/** Rules for the stories about hard or private things (roadmap items 143, 149, 154–157, 163 and 167). */
const test=require("node:test");
const assert=require("node:assert/strict");
const {groups,sections,stories,tracks}=require("../src/job-community.js"), list=require("../src/story-list.js"), E=require("../src/engine.js");
/** The stories of one group. */
const of=group=>stories.filter(s=>s.group===group);
/** Every text of a story. */
const lines=s=>Object.values(s.nodes).flatMap(n=>[n.text,...(n.choices||[]).flatMap(c=>[c.label,c.feedback])]);
/** Every answer of a story. */
const labels=s=>Object.values(s.nodes).flatMap(n=>(n.choices||[]).map(c=>c.label));
/** Every way through a story, as lists of node ids. */
function paths(s){ const out=[]; (function go(id,path){ const n=s.nodes[id]; if(n.end){ out.push([...path,id]); return; } for(const c of n.choices) go(c.next,[...path,id]); })("start",[]); return out; }

test("each group sits in one part of life, and no part has more than ten",()=>{
  const placed=sections.flatMap(s=>s[2]);
  assert.equal(new Set(placed).size,placed.length);
  assert.deepEqual([...groups.map(g=>g[0]),"tracks"].sort(),[...placed].sort());
  for(const [id,,ids] of sections) assert.ok(ids.length<=10,id);
});
test("hard topics are there to open, and are never offered by themselves",()=>{
  for(const group of ["loss","bullying","helpers"]){
    assert.ok(list.groups[group].length>=4,group);
    assert.ok(!list.offered.some(s=>s.group===group),group);
    assert.ok(of(group).every(s=>s.quiet),group);
  }
  assert.ok(list.offered.length>150);
});
test("loss stories use plain words and never judge a feeling",()=>{
  for(const s of of("loss")) for(const line of lines(s)){
    assert.doesNotMatch(line,/went to sleep|passed away|better place|be strong|don.t (cry|be sad)|cheer up|should(n.t)? feel/i,s.id+": "+line);
  }
});
test("in the dating stories a no is always respected, and silence is never a yes",()=>{
  assert.equal(of("dating").length,8);
  for(const s of of("dating")) assert.ok(lines(s).some(l=>/\b(no|not|stop|don.t|didn.t)\b/i.test(l)),s.id);
  const kiss=stories.find(s=>s.id==="skill-ask-kiss");
  assert.match(kiss.nodes.answer.text,/Not sure is not a yes/);
});
test("after bullying, every way through reaches someone who helps, and no line blames the person",()=>{
  for(const s of of("bullying")){
    for(const line of lines(s)) assert.doesNotMatch(line,/you should have|your own fault|you made (him|her|them)|ignore it/i,s.id+": "+line);
    for(const path of paths(s)){
      const text=path.map(id=>s.nodes[id].text).join(" ")+" "+path.slice(0,-1).map((id,i)=>s.nodes[id].choices.find(c=>c.next===path[i+1]).feedback).join(" ");
      assert.match(text,/Drew|coach|Dana|Pat|Jordan|staff|driver|Walt|Mei|Rosa|tell someone|call|program|support person/,s.id+": "+path.join(" > "));
    }
  }
});
test("stories with police or first responders let you show a card or say you have a disability",()=>{
  for(const s of of("helpers")) assert.ok(labels(s).some(l=>/card|disability/i.test(l)),s.id);
  assert.match(groups.find(g=>g[0]==="helpers")[3],/not legal advice/);
});
test("each new health visit has a way to pause and a way to say no or not today",()=>{
  for(const s of of("visits")){
    assert.ok(labels(s).some(l=>/break|minute|think|ask my doctor|later|another day/i.test(l)),s.id+" pause");
    assert.ok(labels(s).some(l=>/don.t want|not today|another day|think about it/i.test(l)),s.id+" no");
  }
});
test("eleven more job tracks have a routine and three stories, and losing a job ends with a next step",()=>{
  for(const id of ["libraryjob","laundryjob","gardenjob","hospitaljob","recyclejob","bakeryjob","cafejob","theaterjob","childjob","deliveryjob","computerjob"]){ assert.ok(tracks.some(t=>t[0]===id),id); assert.equal(of(id).length,3,id); }
  for(const end of E.endings(stories.find(s=>s.id==="skill-let-go"))) assert.match(stories.find(s=>s.id==="skill-let-go").nodes[end].text,/Next|list|Tomorrow/);
});
