"use strict";
/** Demo mode: sample data is valid, and leaving puts the visitor's own data back exactly. */
const test=require("node:test");
const assert=require("node:assert/strict");
const demo=require("../src/demo-data.js");
const day=require("../src/day.js"),tools=require("../src/my-tools.js"),interview=require("../src/interview.js"),meeting=require("../src/meeting.js"),avatar=require("../src/avatar.js"),academy=require("../src/staff-academy.js");

/** A pretend browser storage with things in it. */
function storage(init={}){
  const m=new Map(Object.entries(init));
  return {get length(){return m.size;},key:i=>[...m.keys()][i]??null,getItem:k=>m.has(k)?m.get(k):null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k),dump:()=>Object.fromEntries(m)};
}
const when=new Date(2026,11,20,9,30);
const data=Object.fromEntries(demo.entries(when));

test("every sample value passes the same validators the screens use",()=>{
  const plan=day.restorePlan(data["practiceworld.myday.v2.Sun"],when);
  assert.equal(plan.warning,undefined);
  assert.equal(plan.rows.length,12);
  assert.ok(plan.rows.some(r=>r.completed)&&plan.rows.some(r=>!r.completed));
  assert.equal(plan.custom[0].label,"Feed Biscuit");
  const t=tools.restoreTools(data["practiceworld.mytools.v1"]);
  assert.ok(t.about.likes&&t.about.helps);
  assert.equal(t.goals.length,3);
  assert.deepEqual(t.wheel,["Music","Walk","Puzzle","Call Dana"]);
  const i=JSON.parse(data["practiceworld.interview.v1"]);
  assert.deepEqual(interview.cleanProfile(i),i);
  assert.equal(i.strengths.length,4);
  const m=JSON.parse(data["practiceworld.meeting.v1"]);
  assert.deepEqual(meeting.clean(m),m);
  assert.equal(m.goals.length,3);
  const a=JSON.parse(data["practiceworld.avatar.v1"]);
  assert.deepEqual(avatar.sanitize(a),a);
  assert.equal(a.style,"locs");
  const done=JSON.parse(data["practiceworld.academy.v1"]);
  assert.equal(done.length,6);
  assert.ok(done.every(id=>academy.courses.some(c=>c.id===id)));
  const dates=JSON.parse(data["practiceworld.academy-dates.v1"]);
  assert.deepEqual(Object.keys(dates).sort(),[...done].sort());
  assert.ok(Object.values(dates).every(d=>/^\d{4}-\d{2}-\d{2}$/.test(d)&&d<"2026-12-20"));
});

test("starting sets the visitor's data aside and leaving puts it back exactly",()=>{
  const mine={"practiceworld.mytools.v1":'{"version":1,"about":{"likes":"Mine"},"goals":[],"wheel":["A","B"]}',"practiceworld.role.v1":"staff","practiceworld.sky":"day","other.app":"keep me"};
  const s=storage(mine);
  assert.equal(demo.active(s),false);
  assert.equal(demo.start(s,when),true);
  assert.equal(demo.active(s),true);
  assert.equal(s.getItem("practiceworld.sky"),null,"the visitor's settings are set aside");
  assert.match(s.getItem("practiceworld.mytools.v1"),/Biscuit/);
  assert.equal(s.getItem("other.app"),"keep me","other sites' keys are never touched");
  assert.equal(demo.start(s,when),false,"starting twice keeps the first backup");
  s.setItem("practiceworld.guide.v1","{}");
  assert.equal(demo.leave(s),true);
  assert.deepEqual(s.dump(),mine);
  assert.equal(demo.leave(s),false);
});

test("leaving with a damaged backup still removes every demo key",()=>{
  const s=storage();
  demo.start(s,when);
  s.setItem(demo.BACKUP,"not json");
  demo.leave(s);
  assert.deepEqual(s.dump(),{});
});
