"use strict";
/** Recent things: the last three, newest first, skipping what is gone. */
const test=require("node:test");
const assert=require("node:assert/strict");
const {pick}=require("../src/recent.js");
const look={"story-ended":id=>id==="gone"?null:{label:"Story "+id},"game-tried":id=>({label:"Game "+id})};
/** Something that was opened. */
const e=(type,id)=>({type,id,date:"2026-12-22"});

test("the last three things show, newest first and each once",()=>{
  const log=[e("story-ended","a"),e("game-tried","b"),e("story-ended","a"),e("story-ended","c"),e("game-tried","d")];
  assert.deepEqual(pick(log,look).map(x=>x.label),["Game d","Story c","Story a"]);
});
test("things that are gone or can't be opened are skipped, and an empty log shows nothing",()=>{
  assert.deepEqual(pick([e("story-ended","a"),e("story-ended","gone"),e("course-done","x")],look).map(x=>x.label),["Story a"]);
  assert.deepEqual(pick([],look),[]);
});
