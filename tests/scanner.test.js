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

test("an opened row can end with a way back that picks nothing (862)",()=>{
  const groups=[[0],[1,2],[3]], back={back:true};
  let s=kit.pick(kit.next(kit.next(kit.start(),groups),groups),groups).state;
  assert.deepEqual(kit.shown(s,groups),[1]); s=kit.next(s,groups,back); assert.deepEqual(kit.shown(s,groups),[2]); assert.equal(kit.leaving(s,groups),false);
  s=kit.next(s,groups,back); assert.equal(kit.leaving(s,groups),true); assert.deepEqual(kit.shown(s,groups),[],"no control is highlighted there");
  const out=kit.pick(s,groups); assert.equal(out.index,null,"and nothing is picked");
  assert.deepEqual(kit.shown(out.state,groups),[1,2],"the row is highlighted again"); assert.deepEqual(kit.shown(kit.next(out.state,groups),groups),[3],"and the scan goes on");
  // Without it, a row goes around twice as before.
  s=kit.pick(kit.next(kit.next(kit.start(),groups),groups),groups).state; s=kit.next(kit.next(s,groups),groups); assert.deepEqual(kit.shown(s,groups),[1]);
});

test("a first stop can be longer, and only a first stop (863)",()=>{
  const groups=[[0,1],[2]], first=kit.next(kit.start(),groups);
  assert.equal(kit.stay(first,1500,2,true),3000,"the first stop on a new screen"); assert.equal(kit.stay(first,1500,2,false),1500,"the same row later on");
  assert.equal(kit.stay(kit.start(),1500,3,true),1500,"nothing is highlighted yet");
  const open=kit.pick(first,groups).state; assert.equal(kit.stay(open,1500,3),4500,"the first control of a row just opened");
  assert.equal(kit.stay(kit.next(open,groups),1500,3),1500); assert.equal(kit.stay(kit.next(kit.next(open,groups),groups),1500,3),1500,"the second time around it is like the others");
  assert.equal(kit.stay(first,800,1,true),800,"off unless someone asks for it");
});

test("after a rest the scan goes on where someone was, not at the top (864)",()=>{
  const groups=[[0],[1],[2,3]], rest={...kit.start(),resting:true};
  assert.deepEqual(kit.shown(kit.next(rest,groups,{again:2}),groups),[2,3]);
  const woken=kit.pick(rest,groups,{again:2}); assert.equal(woken.index,null,"waking picks nothing"); assert.deepEqual(kit.shown(woken.state,groups),[2,3]);
  assert.deepEqual(kit.shown(kit.next(rest,groups,{again:9}),groups),[0],"a row that is gone means the top");
});

test("answers or tools can go first, and every row still comes (861)",()=>{
  const groups=[[0],[1,2],[3],[4,5]];
  for(const ahead of [i=>i>3,i=>i===3]){
    const order=kit.answersFirst(groups,ahead); assert.ok(order[0].some(ahead)); assert.deepEqual(order.flat().sort(),[0,1,2,3,4,5]);
    let s=kit.start(); const seen=new Set(); for(let i=0;i<groups.length;i++){ s=kit.next(s,order); kit.shown(s,order).forEach(n=>seen.add(n)); } assert.equal(seen.size,6);
  }
});

test("a look that slips off the edge goes on, and another control starts from the beginning (868)",()=>{
  let g=kit.look(kit.away,"a",1000); assert.deepEqual(g,{on:"a",since:1000,left:0,done:false});
  assert.equal(kit.look(g,"a",1300),g,"moving inside it changes nothing");
  g=kit.look(g,null,1500); assert.equal(g.left,1500); g=kit.look(g,"a",1700);
  assert.equal(kit.dwell(g.since,1700,1000),.5,"half a second counted, and the time away didn't");
  assert.deepEqual(kit.look(g,"b",1800),{on:"b",since:1800,left:0,done:false});
  // Straight from one to the other, or by way of the space between them.
  assert.equal(kit.look(kit.look(g,null,1800),"b",1850).since,1850);
  assert.equal(kit.look(kit.look(g,null,1800),"a",1800+kit.GRACE+1).since,1800+kit.GRACE+1,"a longer look away starts over, as in the place to rest (866)");
});

test("a new answer under a pointer that hasn't moved waits for a fresh look (867)",()=>{
  let g={...kit.look(kit.away,"yes",0),done:true};
  g=kit.look(g,"next answer",20,true); assert.equal(g.done,true,"it counts as done until the pointer leaves it");
  g=kit.look(kit.look(g,null,100),"next answer",100+kit.GRACE+1); assert.equal(g.done,false,"and then it can be picked");
  assert.equal(kit.look({...g,done:true},"another",900).done,false,"moving to another one is a fresh look");
});

test("the finer choices are read safely, and the usual ones change nothing about speed or closing",()=>{
  for(const odd of [null,undefined,3,"x",[],{wait:9,back:"yes"}]) assert.deepEqual(kit.clean(odd),{...kit.usual});
  assert.deepEqual(kit.clean({wait:3,back:false,bigger:true,other:1}),{...kit.usual,wait:3,back:false,bigger:true});
  assert.equal(kit.usual.wait,1); assert.equal(kit.usual.close,false); assert.equal(kit.usual.bigger,false);
});

test("where a control is in its grid is counted in rows and places (879)",()=>{
  // Three in a row, then two.
  const boxes=[box(0,0),box(0,100),box(0,200),box(60,0),box(60,100)];
  assert.deepEqual(kit.place(boxes,1),{row:1,rows:2,column:2,columns:3}); assert.deepEqual(kit.place(boxes,4),{row:2,rows:2,column:2,columns:2}); assert.equal(kit.place(boxes,9),null);
  // Larger tiles put the same word somewhere else.
  assert.deepEqual(kit.place([box(0,0),box(0,150),box(90,0),box(90,150),box(180,0)],4),{row:3,rows:3,column:1,columns:1});
});
