"use strict";
/** Staff tools: the note coach, the practice shift and the practice record. */
const test=require("node:test");
const assert=require("node:assert/strict");
const coach=require("../src/doc-coach.js");
const sim=require("../src/shift-sim.js");
const record=require("../src/practice-record.js");

test("note coach flags judgment words and suggests objective wording",()=>{
  const words=coach.check("Sam was lazy and refused breakfast. Alex got agitated and aggressive. He always does this.").map(f=>f.word.toLowerCase());
  assert.deepEqual(words,["lazy","refused","agitated","aggressive","always"]);
  for(const flag of coach.check("Rosa seemed upset and was noncompliant")) assert.ok(flag.why && flag.tip,flag.word);
  assert.equal(coach.check("At 4:15 PM Rosa said, “I’m sad and angry,” and went to her room.").length,0);
  assert.equal(coach.check("").length,0);
});

test("note coach review asks for a time, detail and the person’s words",()=>{
  const weak=coach.review("Sam was lazy.");
  assert.equal(weak.ok,false);
  assert.ok(weak.tips.some(t=>/time/.test(t)));
  const strong=coach.review("At 7:15 PM Rosa slipped on the wet bathroom floor and cut her left elbow. She said, “I’m okay.” I cleaned the cut and told my supervisor at 7:25 PM.");
  assert.equal(strong.ok,true);
  assert.equal(strong.hasQuote,true);
  for(const sample of coach.samples) assert.ok(coach.check(sample).length>=2,sample);
});

test("practice shift has one good choice per step and scores answers",()=>{
  assert.ok(sim.steps.length>=6);
  assert.equal(new Set(sim.steps.map(s=>s.id)).size,sim.steps.length);
  for(const step of sim.steps){
    assert.equal(step.choices.filter(c=>c.good).length,1,step.id);
    assert.ok(step.choices.every(c=>c.label&&c.feedback),step.id);
  }
  const best=sim.steps.map(s=>s.choices.findIndex(c=>c.good));
  assert.deepEqual(sim.score(best),{right:sim.steps.length,total:sim.steps.length,missed:[]});
  assert.equal(sim.score([]).right,0);
  assert.ok(sim.steps.some(s=>/medication/i.test(s.title)) && sim.steps.some(s=>/fall/i.test(s.title)));
  assert.ok(sim.note.facts.length>=3);
});

test("practice record never claims certification",()=>{
  const r=record.build({courses:[{id:"a",title:"A"},{id:"b",title:"B"}],completed:["a","zzz"],dates:{a:"2026-12-20"},shift:{runs:1,best:5,total:6,last:"2026-12-20"},stateName:"New York"});
  assert.match(r.notice,/not a certification/);
  assert.deepEqual(r.rows.map(x=>x.done),[true,false]);
  assert.equal(r.summary,"1 of 2 courses practiced. State rules: New York.");
  assert.match(r.shift,/1 run, best 5 of 6 good choices\. Last practiced Dec 20, 2026\./);
  assert.match(record.build({courses:[],completed:[]}).shift,/not tried yet/);
  assert.match(record.today(new Date(2026,0,5)),/^2026-01-05$/);
});
