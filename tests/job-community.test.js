"use strict";
/** Work and community stories: every group covered, links to My day, and job tracks with routines. */
const test=require("node:test");
const assert=require("node:assert/strict");
const engine=require("../src/engine.js");
const {groups,stories,placeKinds}=require("../src/job-community.js");
const day=require("../src/day.js");

test("work and community practice covers every group with distinct scenarios",()=>{
  assert.ok(stories.length>=20);
  for(const [id] of groups) assert.ok(stories.filter(s=>s.group===id).length>=3,id);
  for(const key of ["id","title"]) assert.equal(new Set(stories.map(s=>s[key])).size,stories.length);
  for(const story of stories){
    assert.ok(placeKinds.includes(story.setting),story.id);
    assert.ok(story.cast.length>=1 && story.card,story.id);
  }
});

for(const story of stories) test(story.title+" reaches several outcomes with a replayable history",()=>{
  const outcomes=new Set();
  /** Walks every path of the story: choices differ, and endings take at least two steps. */
  function visit(state){
    const node=story.nodes[state.node];
    if(node.end){ outcomes.add(state.node); assert.ok(state.history.length>=2); return; }
    assert.equal(new Set(node.choices.map(c=>c.label)).size,node.choices.length);
    const before=state.history.slice();
    engine.look(story,state).choices.forEach(choice=>{
      const next=engine.select(story,state,choice.index);
      assert.equal(next.history.at(-1).feedback,choice.feedback);
      visit(next);
      assert.deepEqual(state.history,before);
    });
  }
  visit(engine.begin(story));
  assert.ok(outcomes.size>=3);
});

test("My day practice links to work and community scenarios exist",()=>{
  const skillTargets=day.practiceTargets.filter(t=>t.startsWith("skill:"));
  assert.ok(skillTargets.length>=5);
  for(const target of skillTargets) assert.ok(stories.some(s=>s.id==="skill-"+target.slice(6)),target);
  assert.equal(day.find("start-shift").practice,"skill:first-day");
});

test("every story belongs to a group or a job track, and each track has a routine and three stories",()=>{
  const {tracks}=require("../src/job-community.js"),day=require("../src/day.js");
  const homes=new Set([...groups.map(g=>g[0]),...tracks.map(t=>t[0])]);
  for(const s of stories) assert.ok(homes.has(s.group),s.id);
  assert.equal(tracks.length,21);
  for(const [id,title,goal,routine,setting,cast] of tracks){
    assert.ok(title&&goal,id);
    assert.ok(day.find(routine)&&day.find(routine).steps.length>=5,routine);
    assert.ok(placeKinds.includes(setting),setting);
    assert.ok(cast.length>=1);
    assert.equal(stories.filter(s=>s.group===id).length,3,id);
  }
  for(const key of ["rights","coworkers"]) assert.equal(stories.filter(s=>s.group===key).length,5,key);
});
