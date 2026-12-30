"use strict";
/** Switch scanning: rows, then items, one press for a single control, and back to rows. */
const test=require("node:test");
const assert=require("node:assert/strict");
const kit=require("../src/scanner.js");
/** Where a button is. */
const box=(top,left,height=50)=>({top,left,height});

test("controls beside each other scan as one row, left to right",()=>{
  // Given out of order: a 2 by 2 grid, a wide button below, and one slightly taller neighbour.
  const boxes=[box(100,200),box(100,0),box(170,0),box(165,200,60),box(300,0)];
  assert.deepEqual(kit.rows(boxes),[[1,0],[2,3],[4]]);
  assert.deepEqual(kit.rows([]),[]);
});

test("rows move one at a time, then the picked row is scanned item by item",()=>{
  const groups=[[0,1],[2,3,4],[5]];
  let s=kit.next(kit.start(),groups);
  assert.deepEqual(kit.shown(s,groups),[0,1]);
  s=kit.next(s,groups);
  assert.deepEqual(kit.shown(s,groups),[2,3,4]);
  let got=kit.pick(s,groups);
  assert.equal(got.index,null,"the first press opens the row");
  assert.deepEqual(kit.shown(got.state,groups),[2]);
  s=kit.next(got.state,groups);
  got=kit.pick(s,groups);
  assert.equal(got.index,3,"the second press picks the item");
  assert.deepEqual(got.state,kit.start(),"and the scan starts over");
});

test("a row with one control needs one press",()=>{
  const groups=[[0],[1,2]];
  assert.equal(kit.pick(kit.next(kit.start(),groups),groups).index,0);
});

test("twice through a row without a pick goes back to rows",()=>{
  const groups=[[0,1],[2]];
  let s=kit.pick(kit.next(kit.start(),groups),groups).state;
  for(let i=0;i<4;i++) s=kit.next(s,groups);
  assert.equal(s.level,"rows");
  assert.deepEqual(kit.shown(kit.next(s,groups),groups),[2],"and carries on with the next row");
});

test("the highlight rests after three passes and a press or a step wakes it",()=>{
  const groups=[[0],[1]];
  let s=kit.start();
  for(let i=0;i<6;i++){ s=kit.next(s,groups); assert.equal(s.resting,false,"step "+i); }
  s=kit.next(s,groups);
  assert.equal(s.resting,true);
  assert.deepEqual(kit.shown(s,groups),[]);
  const woken=kit.pick(s,groups);
  assert.equal(woken.index,null,"waking never picks something by accident");
  assert.deepEqual(kit.shown(woken.state,groups),[0]);
  assert.deepEqual(kit.shown(kit.next(s,groups),groups),[0]);
});

test("an empty screen rests instead of failing",()=>{
  assert.equal(kit.next(kit.start(),[]).resting,true);
  assert.equal(kit.pick(kit.start(),[]).index,null);
});

test("the dwell ring fills from 0 to 1 and stays there",()=>{
  assert.equal(kit.dwell(1000,1000,800),0);
  assert.equal(kit.dwell(1000,1400,800),0.5);
  assert.equal(kit.dwell(1000,5000,800),1);
});
