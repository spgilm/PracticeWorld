"use strict";
/** Every story, talk, adventure and fix has exactly one written follow-up, and private ids can't make one. */
const test=require("node:test"), assert=require("node:assert/strict");
const E=require("../src/engine.js"), D=require("../src/scenario-depth.js");
const original=[
  ...require("../src/job-community.js").stories,
  ...require("../src/student-situations.js").stories,
  ...Object.values(require("../src/role-practice.js")).flat(),
  ...require("../src/chapters.js").arcs.flatMap(a=>a.chapters),
  ...Object.values(require("../src/town-event-stories.js")).flat(),
  ...require("../src/convo.js").list,
  ...require("../src/phone-sims.js").all(),
  require("../src/ai-smarts.js").chat,
  require("../src/pet-care.js").vetVisit,
  ...require("../src/data.js").scenarios,
  ...require("../src/staff-academy.js").courses.map(c=>c.scenario)
];
const ids=[
  ...original.map(s=>s.id),
  ...require("../src/staff-talks.js").talks.map(t=>"talk-"+t.id),
  ...require("../src/adventures.js").adventures.map(a=>"adventure-"+a.id),
  ...require("../src/fix-it.js").problems.map(p=>"fix-"+p.id)
];
test("every original authored graph, staff talk, adventure and troubleshooting flow has exactly one curated continuation",()=>{
  assert.equal(new Set(ids).size,ids.length);
  assert.ok(ids.length>=601,"a story lost its later scene");
  assert.ok(ids.includes("academy-scams"));
  assert.deepEqual([...D.ids].sort(),[...ids].sort());
  assert.equal(new Set(D.ids.map(id=>D.catalog[id].prompt)).size,ids.length,"each source has its own new complication");
});
test("unknown or private story IDs cannot be used to construct a curated follow-up",()=>{
  for(const id of ["custom","private story","__proto__","constructor",null]) assert.throws(()=>D.build(id),/Unknown curated follow-up/);
});
for(const id of ids) test("scenario continuation: "+id,()=>{
  const g=D.build(id), before=JSON.stringify(g), source=original.find(s=>s.id===id), sourceBefore=source&&JSON.stringify(source);
  const first=E.begin(g), visited=new Set(), endings=new Set(), decisions=[];
  /** Walks every path of a follow-up: three choices at each step, noting the endings. */
  function walk(state){
    const view=E.look(g,state); visited.add(state.node);
    if(view.end){ endings.add(state.node); decisions.push(state.history.length); return; }
    assert.equal(view.choices.length,3);
    assert.equal(new Set(view.choices.map(c=>c.label)).size,3);
    assert.equal(view.choices.at(-1).next,"stopped");
    for(const c of view.choices){
      const snapshot=JSON.stringify(state), next=E.select(g,state,c.index);
      assert.equal(JSON.stringify(state),snapshot,"immutable transition");
      assert.equal(next.history.at(-1).label,c.label);
      walk(next);
    }
  }
  walk(first);
  assert.deepEqual([...visited].sort(),Object.keys(g.nodes).sort());
  assert.deepEqual([...endings].sort(),["changed","later","resolved","stopped"]);
  assert.equal(Math.max(...decisions),3);
  assert.equal(Math.min(...decisions),1);
  const a=E.select(g,first,0), b=E.select(g,first,1);
  assert.notEqual(a.node,b.node);
  assert.notEqual(E.look(g,a).choices[0].label,E.look(g,b).choices[0].label);
  const own=E.select(g,a,0), supported=E.select(g,b,0);
  assert.equal(own.node,supported.node);
  assert.notEqual(E.look(g,own).text,E.look(g,supported).text,"remembers the chosen approach");
  assert.equal(JSON.stringify(g),before);
  assert.deepEqual(D.build(id),g);
  if(source) assert.equal(JSON.stringify(source),sourceBefore,"original graph and ID untouched");
});
