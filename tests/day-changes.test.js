"use strict";
/** My day when plans change (roadmap items 701–713 and 720): today, the usual day, tomorrow, and what a saved day keeps. */
const test=require("node:test"),assert=require("node:assert/strict");
const kit=require("../src/day.js"),C=require("../src/day-changes.js"),R=require("../src/ride-bus.js");
const wed=new Date(2026,11,30,9,0), thu=new Date(2026,11,31,7,30), fri=new Date(2027,0,1,8,0);
/** The ids of rows, in order. */
const ids=rows=>rows.map(row=>row.id);
/** A new day with changes made one after another. */
const dayWith=(...changes)=>changes.reduce((day,change)=>({...day,...change(day)}),kit.newDay());
/** The day after it was saved and opened again. */
const reopened=(day,date=wed)=>kit.restorePlan(kit.savePlan(day,wed),date);
const usual=[...kit.starterIds];

test("a day that was saved before these changes reads and writes as it did",()=>{
  const raw='{"version":2,"date":"2026-12-30","view":"pair","rows":[["breakfast",true],["custom-1",false],["bank",false]],"custom":[{"id":"custom-1","label":"Gym","emoji":"🏃","steps":[["Warm up","🏃"]]}]}';
  assert.equal(kit.savePlan(kit.restorePlan(raw,wed),wed),raw);
  assert.equal(kit.savePlan(kit.newDay(),wed),kit.savePlan({rows:kit.initial(),view:"full",custom:[]},wed));
});
test("something else just this once takes the same place, and tomorrow the usual one is back (701)",()=>{
  for(const id of usual){
    const day=dayWith(d=>C.swap(d,id,"walk")), at=usual.indexOf(id);
    assert.equal(ids(day.rows)[at],"walk"); assert.equal(day.rows.length,usual.length); assert.equal(day.rows[at].instead,id);
    assert.equal(reopened(day).rows[at].instead,id); assert.deepEqual(ids(reopened(day,thu).rows),usual); assert.equal(reopened(day,thu).usual,null);
    const back={...day,...C.unswap(day,"walk")}; assert.deepEqual(ids(back.rows),usual); assert.ok(C.isUsual(back));
  }
  const day=dayWith(d=>C.swap(d,"lunch","walk"));
  assert.throws(()=>C.swap(day,"laundry","walk"),"an activity is on a day once"); assert.throws(()=>C.swap(day,"laundry","nothing"));
  assert.equal(C.swap(day,"walk","reading").rows[4].instead,"lunch","a second change still knows the usual one");
});
test("not today leaves without being done, and goes back between its neighbors (702, 703)",()=>{
  for(const id of usual){
    const off=dayWith(d=>C.setAside(d,id)); assert.ok(!ids(off.rows).includes(id)); assert.ok(off.rows.every(row=>!row.completed));
    assert.notEqual(kit.getFirstThenActivities(off.rows,{nextIncomplete:true}).first.id,id);
    const later=reopened(off), {where,near,...parts}=C.putBack(later,id); assert.equal(where,"between",id); assert.equal(near,null); assert.deepEqual(ids(parts.rows),usual); assert.deepEqual(parts.aside,[]);
    assert.deepEqual(ids(reopened(off,thu).rows),usual); assert.deepEqual(reopened(off,thu).aside,[]);
  }
  // The neighbors have moved: after the one before it, else before the one after it, else at the end.
  const off=dayWith(d=>C.setAside(d,"lunch"));
  const apart=C.putBack({...off,rows:kit.change(off.rows,"laundry","later")},"lunch"); assert.deepEqual([apart.where,apart.near],["after","bus"]); assert.equal(ids(apart.rows)[4],"lunch");
  const only=C.putBack({...off,rows:off.rows.filter(r=>r.id!=="bus")},"lunch"); assert.deepEqual([only.where,only.near],["before","laundry"]); assert.equal(ids(only.rows)[ids(only.rows).indexOf("lunch")+1],"laundry");
  const none=C.putBack({...off,rows:off.rows.filter(r=>!["bus","laundry"].includes(r.id))},"lunch"); assert.equal(none.where,"end"); assert.equal(none.rows.at(-1).id,"lunch");
});
test("one of two: neither is on the day until someone picks, and then only that one (704)",()=>{
  const day=reopened(dayWith(d=>C.offer(d,"free-time","reading"))), at=usual.indexOf("free-time"), row=day.rows[at];
  assert.equal(row.kind,"choice"); assert.equal(row.label,"Free time or Read or listen to a book"); for(const id of row.options) assert.ok(!ids(day.rows).includes(id));
  assert.ok(!C.others(day).some(item=>row.options.includes(item.id)),"neither can be added a second time");
  const other={...day,...C.pick(day,row.id,"reading")}; assert.equal(ids(other.rows)[at],"reading"); assert.ok(!ids(other.rows).includes("free-time")); assert.equal(other.rows[at].instead,"free-time");
  const same={...day,...C.pick(day,row.id,"free-time")}; assert.deepEqual(ids(same.rows),usual); assert.ok(C.isUsual(same));
  assert.deepEqual(C.pick(day,row.id,"walk"),{}); assert.deepEqual(ids(reopened(dayWith(d=>C.offer(d,"free-time","reading")),thu).rows),usual);
});
test("a break that stays has no Later, and no move or change takes it away (705)",()=>{
  let day=dayWith(d=>C.addBreak(d,"brush-teeth")); assert.equal(ids(day.rows)[3],"break"); assert.ok(C.isKept(day,"break"));
  assert.ok(!C.open(day).some(r=>r.id==="break")); assert.throws(()=>C.swap(day,"break","walk")); assert.deepEqual(C.setAside(day,"break"),{});
  // Everything before it goes to Later, one after another. The break is still before the same group.
  for(const id of ["get-dressed","breakfast","brush-teeth"]){ day={...day,rows:kit.change(day.rows,id,"later")}; assert.equal(ids(day.rows)[ids(day.rows).indexOf("break")+1],"bus",id); }
  assert.ok(!C.movable(day).includes("break")); const order=C.movable(day).reverse(); assert.equal(ids(C.applyOrder(day,order,false).rows).indexOf("break"),ids(day.rows).indexOf("break"));
  assert.deepEqual(reopened(day).keep,["break"]); assert.deepEqual(C.keepBreak(day,"break",false).keep,[]); assert.deepEqual(C.keepBreak(day,"lunch",true).keep,["break"],"only a break stays");
});
test("several moves: yes to all is the new order, no to all is the old one, and each answer moves only its own (706, 707)",()=>{
  const before=["a","b","c","d","e"];
  /** Every order of a list. */
  const orders=list=>list.length?list.flatMap((x,i)=>orders([...list.slice(0,i),...list.slice(i+1)]).map(rest=>[x,...rest])):[[]];
  for(const after of orders(before)){
    const moves=C.moves(before,after), all=moves.map(m=>m.id);
    assert.deepEqual(C.withMoves(before,after,all),after); assert.deepEqual(C.withMoves(before,after,[]),before); assert.equal(moves.length===0,after.join()===before.join());
    for(const m of moves){ assert.equal(before[m.from-1],m.id); assert.equal(after[m.to-1],m.id); assert.equal(m.after,after[m.to-2]??null); }
    for(const no of all){ const got=C.withMoves(before,after,all.filter(id=>id!==no)); assert.deepEqual([...got].sort(),before); const rest=x=>x!==no; assert.deepEqual(got.filter(rest),after.filter(rest),no+" stays, the others move: "+after); }
  }
});
test("a new order is for today or for every day, and what is done holds its place (706)",()=>{
  const day={...kit.newDay(),rows:kit.change(kit.initial(),"get-dressed","toggle")}, order=["lunch",...C.movable(day).filter(id=>id!=="lunch")];
  assert.ok(!C.movable(day).includes("get-dressed"));
  const once={...day,...C.applyOrder(day,order,false)}; assert.deepEqual(ids(once.rows).slice(0,2),["get-dressed","lunch"]); assert.deepEqual(ids(once.usual),usual); assert.deepEqual(ids(reopened(once,thu).rows),usual);
  const always={...day,...C.applyOrder(day,order,true)}; assert.equal(always.usual,null); assert.deepEqual(ids(reopened(always,thu).rows),ids(always.rows));
  // Today already differs: the usual day gets the move, and today's own change stays out of it.
  const both=dayWith(d=>C.swap(d,"bus","walk")), moved={...both,...C.applyOrder(both,["lunch",...C.movable(both).filter(id=>id!=="lunch")],true)};
  assert.deepEqual(ids(moved.usual),["lunch",...usual.filter(id=>id!=="lunch")]); assert.ok(ids(moved.rows).includes("walk"));
  assert.throws(()=>C.reorder(day,["lunch"])); assert.throws(()=>C.reorder(day,order.map(()=>"lunch")));
});
test("open time never needs Done, is now when what came before is done, and is over when the next one begins (710)",()=>{
  let day=dayWith(d=>C.leaveOpen(d,"breakfast")), gap=day.rows[2]; assert.equal(gap.kind,"gap"); assert.equal(gap.label,"Open time");
  assert.equal(kit.openNow(day.rows),null); assert.equal(kit.getFirstThenActivities(day.rows,{nextIncomplete:true}).then.id,"breakfast");
  for(const id of ["get-dressed","breakfast"]) day={...day,rows:kit.change(day.rows,id,"toggle")};
  assert.equal(kit.openNow(day.rows).id,"gap-1"); assert.equal(kit.openNow(reopened(day).rows).id,"gap-1");
  const over={...day,rows:day.rows.map(r=>r.kind?{...r,over:true}:r)}; assert.equal(kit.openNow(over.rows),null); assert.equal(kit.openNow(reopened(over).rows),null,"it stays over after a reload");
  for(const row of day.rows) if(!row.completed) day={...day,rows:kit.change(day.rows,row.id,"toggle")};
  assert.equal(kit.getFirstThenActivities(day.rows).allDone,true,"everything is done with the open time never marked");
  assert.deepEqual(ids({...day,...C.closeOpen(day,"gap-1")}.rows),usual);
  let full=kit.newDay(); for(let i=0;i<C.MAX_GAPS;i++) full={...full,...C.leaveOpen(full,"lunch")}; assert.deepEqual(C.leaveOpen(full,"lunch"),{}); assert.deepEqual(ids(reopened(full,thu).rows),usual);
});
test("an order for tomorrow counts on that date only, and leaves today alone (720)",()=>{
  const plan=["bank","lunch","bedtime"].filter(id=>usual.includes(id)), today={...kit.newDay(),rows:kit.change(kit.initial(),"breakfast","toggle")};
  const day={...today,...C.planTomorrow(today,plan,wed)}; assert.equal(day.rows,today.rows); assert.equal(day.next.date,"2026-12-31");
  assert.deepEqual(C.tomorrow(day,wed),{usual,ids:plan,planned:true}); assert.deepEqual(C.planTomorrow(day,[],wed),{next:null});
  const later=reopened(day,thu); assert.deepEqual(ids(later.rows),plan); assert.deepEqual(ids(later.usual),usual); assert.equal(later.planned,true); assert.equal(later.next,null);
  // Saved again on that day, it is still the planned one. The day after is a usual day, and so it is when nobody opened the app.
  const raw=kit.savePlan(later,thu); assert.equal(kit.restorePlan(raw,thu).planned,true); assert.deepEqual(ids(kit.restorePlan(raw,fri).rows),usual); assert.deepEqual(ids(reopened(day,fri).rows),usual); assert.equal(reopened(day,fri).next,null);
});
test("the usual day comes back with what is done (701–720)",()=>{
  let day=dayWith(d=>C.swap(d,"laundry","walk"),d=>C.setAside(d,"bus"),d=>C.leaveOpen(d,"lunch"),d=>({rows:kit.change(d.rows,"lunch","toggle")}));
  day={...day,...C.usualAgain(day)}; assert.deepEqual(ids(day.rows),usual); assert.deepEqual(day.rows.filter(r=>r.completed).map(r=>r.id),["lunch"]); assert.equal(day.usual,null); assert.deepEqual(day.aside,[]);
  assert.deepEqual(C.usualAgain(day),{});
});
test("someone's own words and two steps in either order are saved, and nothing else gets in (712, 713)",()=>{
  const mine=Object.freeze({...kit.makeCustom("Art class","🎨",[{label:"Paint",emoji:"🎨"},{label:"Water",emoji:"💧"},{label:"Clean up",emoji:"🧽"}]),either:0});
  const day={...kit.newDay(),custom:[mine],cues:{"laundry:0":"Whites first","custom-1:2":"Tidy"}}; const back=reopened(day,thu);
  assert.equal(back.custom[0].either,0); assert.deepEqual(back.cues,day.cues);
  const bad=JSON.parse(kit.savePlan(day,wed)); bad.custom[0].either=2; bad.cues={"laundry:0":"x".repeat(kit.MAX_CUE+1),"nothing:1":"Hello","laundry:x":"No","lunch:1":"  ","bus:1":7};
  const clean=kit.restorePlan(JSON.stringify(bad),wed); assert.equal(clean.custom[0].either,undefined,"the last step has no next one"); assert.deepEqual(clean.cues,{});
});
test("a broken saved change never breaks the day",()=>{
  const good=JSON.parse(kit.savePlan(kit.newDay(),wed));
  for(const extra of [{usual:"x"},{aside:"x"},{aside:[["bus"],null,["nothing",1,2]]},{keep:"break"},{keep:["break","lunch-2"]},{next:"soon"},{next:{date:"2026-12-31"}},{next:{date:"2027-01-05",ids:["nothing"]}},{cues:"x"},{cues:null},{planned:1}]){
    for(const date of [wed,thu]) assert.deepEqual(ids(kit.restorePlan(JSON.stringify({...good,...extra}),date).rows),usual,JSON.stringify(extra));
  }
  const odd=kit.restorePlan(JSON.stringify({...good,rows:[["gap-1",false],["gap-1",false],["gap-x",false],["choice-1",false,["lunch"]],["choice-2",false,["lunch","lunch"]],["choice-3",false,["lunch","nothing"]],["lunch",false,"nothing"]]}),wed);
  assert.deepEqual(ids(odd.rows),["gap-1","lunch"]); assert.equal(odd.rows[1].instead,undefined);
});
test("the bus practice can begin at getting on or getting off, on the way to the same place (716)",()=>{
  for(const wheels of [false,true]){
    const on=R.startAt("on",wheels), off=R.startAt("off",wheels), v=R.view(off); assert.deepEqual(on,R.start(0,wheels)); assert.equal(R.view(on).goal,v.goal);
    assert.equal(v.ready,true,"the stop is next"); assert.equal(v.right,true); let s=off; for(const id of ["ring","ride","off"]) s=R.choose(s,id).state; assert.equal(s.step,"done"); assert.equal(s.missed,false);
  }
});

test("a choice owns its break, a skipped break stays skipped and Undo has a free place (701–705)",()=>{
  const choosing=dayWith(d=>C.offer(d,"laundry","break"),d=>C.addBreak(d,"bus"));
  assert.deepEqual(choosing.keep,["work-break"]); assert.deepEqual(C.addBreak(choosing,"lunch"),{});
  const picked={...choosing,...C.pick(choosing,"choice-1","break")};
  assert.equal(ids(picked.rows).filter(id=>id==="break").length,1);
  const off=dayWith(d=>C.addBreak(d,"lunch"),d=>C.keepBreak(d,"break",false),d=>C.setAside(d,"break"),d=>C.addBreak(d,"bus"));
  assert.equal(off.aside[0].row.id,"break"); assert.ok(!ids(off.rows).includes("break"));
  const swapped=dayWith(d=>C.swap(d,"lunch","walk"));
  assert.ok(!C.others(swapped).some(item=>item.id==="lunch"));
  assert.deepEqual(ids(C.unswap(swapped,"walk").rows),usual);
});
