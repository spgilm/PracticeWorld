"use strict";
/** Tips and plans for supporters (roadmap item 188). */
const test=require("node:test"), assert=require("node:assert/strict");
const S=require("../src/supporter-tips.js"), day=require("../src/day.js"), goals=require("../src/goals.js"), jobs=require("../src/job-community.js"), places=require("../src/places-art.js");
test("every kind of activity has a tip for before, during and after",()=>{
  assert.equal(S.tips.length,10); assert.equal(new Set(S.tips.map(t=>t.id)).size,10); for(const t of S.tips) for(const k of ["before","during","after"]) assert.ok(t[k].length>15,t.id+" "+k);
  assert.equal(S.ten.reduce((n,[m])=>n+parseInt(m,10),0),10,"ten minutes"); assert.match(S.ten.map(t=>t[1]).join(" "),/No is a fine answer/);
});
test("eight plans use only things that exist",()=>{
  assert.equal(S.plans.length,8); for(const p of S.plans){ for(const r of p.routines) assert.ok(day.library.some(a=>a.id===r),p.id+" "+r); for(const g of p.goals) assert.ok(goals.find(g),p.id+" "+g); for(const s of p.stories) assert.ok(jobs.stories.some(x=>x.id===s),p.id+" "+s); assert.match(p.talk,/\?/); assert.ok(places); }
  assert.match(S.find("hard-week").talk,/988/); assert.equal(S.find("nope"),null);
});
test("a plan adds only what is missing, and stops at ten goals",()=>{
  const p=S.find("own-money"); assert.deepEqual(S.diff(p,id=>id==="bank",["groceries"]),{routines:["grocery"],goals:["pay-checkout"]}); assert.deepEqual(S.diff(p,()=>true,Array.from({length:10},(_,i)=>"g"+i)),{routines:[],goals:[]});
});
