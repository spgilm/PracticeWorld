"use strict";
/** The ethics code: nine parts, each practiced by a course, and each course in one group. */
const test=require("node:test");
const assert=require("node:assert/strict");
const ethics=require("../src/ethics-code.js");
const {courses}=require("../src/staff-academy.js");

test("the ethics code has nine parts, each with one situation and a better choice",()=>{
  assert.equal(ethics.parts.length,9);
  assert.equal(new Set(ethics.parts.map(p=>p.id)).size,9);
  for(const p of ethics.parts){
    assert.equal(p.choices.filter(c=>c.fits).length,1,p.id);
    for(const c of p.choices) assert.ok(c.label&&c.why,p.id);
  }
  assert.match(ethics.source[1],/^https:\/\/nadsp\.org\//);
});

test("every course practices at least one part, every part has a course, and every course is in one group",()=>{
  const ids=courses.map(c=>c.id).sort();
  assert.deepEqual(Object.keys(ethics.practices).sort(),ids);
  for(const [id,list] of Object.entries(ethics.practices)) for(const p of list) assert.ok(ethics.find(p),id+" "+p);
  for(const p of ethics.parts) assert.ok(ethics.coursesFor(p.id).length,p.id);
  assert.deepEqual(ethics.groups.flatMap(g=>g[1]).sort(),ids);
});
