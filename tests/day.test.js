"use strict";
const test=require("node:test");
const assert=require("node:assert/strict");
const kit=require("../src/day.js");

test("Later preserves identity, order and completion until an explicit Done or Undo",()=>{
  const rows=Object.freeze(kit.initial().map(Object.freeze));
  const later=kit.change(rows,"cafe","later");
  assert.deepEqual(later,[...rows.slice(1),rows[0]]);
  assert.deepEqual(kit.change(kit.change(later,"friend","toggle"),"friend","toggle"),later);
  assert.throws(()=>kit.change(rows,"missing","toggle"));
  assert.throws(()=>kit.change(rows,"friend","launch"));
});
test("First/Then and next unfinished preview retain both AccessFlow policies",()=>{
  for(let n=0;n<=6;n++)for(let mask=0;mask<2**n;mask++){
    const rows=Array.from({length:n},(_,i)=>({id:i,completed:!!(mask&(1<<i))}));
    const remaining=rows.filter(row=>!row.completed);
    const first=remaining[0]??null;
    for(const nextIncomplete of [true,false]){
      const then=nextIncomplete?remaining[1]:first&&rows[first.id+1];
      assert.deepEqual(kit.getFirstThenActivities(rows,{nextIncomplete}),{first,then:then??null,allDone:n>0&&!first});
    }
  }
});
test("training validates every answer and supports retry",()=>{
  assert.throws(()=>kit.grade([1,2]));
  assert.throws(()=>kit.grade([1,2,3]));
  assert.deepEqual(kit.grade([1,2,1]),{correct:2,total:3,passed:false});
  assert.deepEqual(kit.grade([1,2,0]),{correct:3,total:3,passed:true});
});
test("practice records are immutable and source-specific",()=>{
  const time=new Date(0);
  const note=kit.record(0,1,time);
  assert.ok(Object.isFrozen(note));
  assert.equal(note.recordedAt,time.toISOString());
  assert.equal(note.source,"Member report");
  assert.notEqual(note.text,kit.record(1,1,time).text);
  assert.throws(()=>kit.record(0,"private text",time));
});
