"use strict";
/** Refreshers mix unique questions from finished courses only. */
const test=require("node:test");
const assert=require("node:assert/strict");
const {pick}=require("../src/refresher.js");
const {courses}=require("../src/staff-academy.js");

test("mix ten unique prompts from completed courses without changing the catalog",()=>{
  const done=courses.slice(2,7),snapshot=JSON.stringify(done);
  const items=pick(done,17);
  assert.equal(items.length,10);
  assert.equal(new Set(items.map(i=>i.check[0])).size,10);
  assert.equal(new Set(items.slice(0,5).map(i=>i.id)).size,5);
  for(const item of items) assert.ok(done.find(c=>c.id===item.id)?.check.includes(item.check));
  assert.deepEqual(items,pick(done,17));
  assert.notDeepEqual(items,pick(done,18));
  assert.equal(JSON.stringify(done),snapshot);
});
test("short refreshers do not repeat prompts or draw from unfinished courses",()=>{
  assert.deepEqual(pick([],1),[]);
  const course=courses[0];
  const items=pick([course,course],5);
  assert.equal(items.length,course.check.length);
  assert.ok(items.every(i=>i.id===course.id));
});
