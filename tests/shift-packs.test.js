"use strict";
/** The evening shift stays the default for older practice records. */
const test=require("node:test");
const assert=require("node:assert/strict");
const {shifts,score,steps,note}=require("../src/shift-sim.js");

test("evening remains the default for earlier practice records",()=>{
  assert.deepEqual(shifts.map(s=>s.id),["evening","overnight","day","outing","work"]);
  assert.equal(shifts[0].steps,steps);
  assert.equal(shifts[0].note,note);
  assert.deepEqual(score([]),score([],"evening"));
  assert.throws(()=>score([],"unknown"),RangeError);
});

for(const sim of shifts) test(sim.id+" has complete choices, feedback and an observation exercise",()=>{
  assert.ok(sim.title && sim.endTime && sim.note.prompt);
  assert.ok(new Set(sim.note.facts).size>=3);
  assert.ok(sim.steps.length>=3);
  assert.equal(new Set(sim.steps.map(s=>s.id)).size,sim.steps.length);
  const answers=sim.steps.map(s=>{
    assert.ok(s.title && s.text && s.time && s.setting && s.cast.length);
    assert.equal(s.choices.filter(c=>c.good).length,1);
    assert.equal(new Set(s.choices.map(c=>c.label)).size,s.choices.length);
    assert.ok(s.choices.length>=2 && s.choices.every(c=>c.label && c.feedback));
    return s.choices.findIndex(c=>c.good);
  });
  const total=answers.length;
  assert.deepEqual(score(answers,sim.id),{right:total,total,missed:[]});
  answers[0]=sim.steps[0].choices.findIndex(c=>!c.good);
  assert.deepEqual(score(answers,sim.id),{right:total-1,total,missed:[sim.steps[0].title]});
});
