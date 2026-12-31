"use strict";
/** Hands-on job tasks: each can be finished, bagging rules, packing feedback and giving change. */
const test=require("node:test");
const assert=require("node:assert/strict");
const T=require("../src/job-tasks.js"), G=require("../src/game-sort.js"), {tracks}=require("../src/job-community.js");
require("../src/game-memory.js"); const L=require("../src/lemonade.js");

test("each job task can be finished, and belongs to a job track",()=>{
  for(const t of T.tasks){
    assert.ok(tracks.some(x=>x[0]===t.track),t.id);
    if(t.kind!=="sort") continue;
    let s=G.start(t.set);
    for(const item of t.set.items){ assert.ok(item[4].length>8,item[1]); s=G.drop(G.hold(s,item[0]),[item[3]].flat()[0]); }
    assert.equal(s.event,"done",t.id);
    for(const bin of t.set.bins) assert.ok(t.set.items.some(i=>[i[3]].flat().includes(bin[0])),t.id+" "+bin[1]);
  }
  for(const id of ["libraryjob","laundryjob","gardenjob","hospitaljob","recyclejob","bakeryjob","cafejob","theaterjob","childjob","deliveryjob","computerjob"]) assert.ok(T.tasks.some(t=>t.track===id),id);
});
test("bagging has more than one right order, and nothing heavy sits on something soft",()=>{
  const t=T.find("bag");
  assert.ok(T.canBag(t,[],"eggs").ok); assert.ok(T.canBag(t,["milk","apples"],"bread").ok); assert.ok(T.canBag(t,["soup"],"milk").ok);
  const no=T.canBag(t,["bread"],"milk"); assert.ok(!no.ok); assert.match(no.message,/squash the bread/);
  // Heavy first always works: all eight fit in two bags.
  const bags=[[],[]]; t.items.forEach((x,i)=>{ const bag=bags[i%2]; assert.ok(bag.length<T.BAG_MAX&&T.canBag(t,bag,x[0]).ok,x[0]); bag.push(x[0]); });
});
test("packing says the first thing to fix, and food a person can't have comes first",()=>{
  const p=T.find("pack");
  assert.match(T.checkPack(p,{}).message,/Blue mug. You need 2 more/);
  assert.match(T.checkPack(p,{mugblue:2,mugred:1,towel:1,candle:3}).message,/Red mug isn’t on the slip/);
  assert.match(T.checkPack(p,{mugblue:3}).message,/Too many: Blue mug/);
  assert.ok(T.checkPack(p,{...p.want}).ok);
  const tray=T.find("tray"); assert.match(T.checkPack(tray,{...tray.want,milk:1}).message,/no milk/); assert.ok(T.checkPack(tray,{...tray.want}).ok);
});
test("change is always right, and can always be counted up",()=>{
  let seed=1; const random=()=>{ seed=(seed*16807)%2147483647; return seed/2147483647; };
  for(let i=0;i<500;i++){
    const s=T.sale(random); assert.equal(s.total,s.items.reduce((n,x)=>n+x[2],0)); assert.equal(s.total+s.change,s.paid); assert.ok(s.change>=0&&s.change<=1000);
    assert.equal(new Set(s.items.map(x=>x[0])).size,3);
    const steps=L.countUp(s); assert.equal(steps.reduce((n,x)=>n+x[0],0),s.change);
    assert.ok(L.check(s,steps.map(x=>x[0])).ok);
  }
});
test("the coach list keeps only known tasks, and counts what needed help",()=>{
  const list=T.clean([{id:"bag",date:"2026-12-22",helped:["Heavy <b>things</b> first",7]},{id:"nope",date:"2026-12-22"},{id:"bag",date:"bad"},{id:"bag",date:"2026-12-21",helped:[]}]);
  assert.equal(list.length,2); assert.doesNotMatch(JSON.stringify(list),/[<>]/);
  assert.deepEqual(T.summary(list,"bag"),{times:2,alone:1,help:[{text:list[0].helped[0],times:1}]});
  assert.deepEqual(T.clean("junk"),[]);
});
test("each job with a hands-on task has a button to it, and each group with activities leads to a real area",()=>{
  const code=require("node:fs").readFileSync(require("node:path").join(__dirname,"../src/ui-job-community.js"),"utf8"), {areas}=require("../src/kit-areas.js"), {groups}=require("../src/job-community.js");
  /** One list from the file, as text. */
  const part=name=>new RegExp("const "+name+" = \\{([\\s\\S]*?)\\n  \\};").exec(code)[1];
  const jobs=Object.fromEntries([...part("handsOnTask").matchAll(/(\w+): "(\w+)"/g)].map(m=>[m[1],m[2]]));
  assert.deepEqual(Object.keys(jobs).sort(),[...new Set(T.tasks.map(t=>t.track))].sort()); for(const [track,id] of Object.entries(jobs)) assert.equal(T.find(id).track,track);
  for(const [,group,area] of part("handsOn").matchAll(/(\w+): \["(\w+)"/g)){ assert.ok(groups.some(g=>g[0]===group),group); assert.ok(areas.some(a=>a.id===area),area); }
});

test("changing order 118 leaves the box and the next order intact",()=>{
  const original=T.find("pack"),change=T.reviseOrder(original),box={mugblue:2,towel:1,candle:3};
  assert.equal(T.checkPack(original,box).ok,true);
  assert.match(T.checkPack(change,box).message,/Kitchen towel.*Take it out/);
  assert.equal(T.checkPack(change,{...box,towel:0}).ok,true);
  assert.deepEqual(original.want,box);assert.equal(T.reviseOrder(T.find("tray")),T.find("tray"));
});
test("Lee’s department has to be checked and Omar can turn down help",()=>{
  const next=(job,step,...ids)=>ids.reduce((s,id)=>T.aside(job,s).next(id),step);
  assert.equal(next("mail","open","shipping"),"open");
  assert.equal(next("mail","open","ask","sales"),"sales");
  assert.equal(next("mail","open","wait","open","ask","shipping"),"shipping");
  assert.equal(next("shelf","start","offer","none","bring"),"none");
  assert.equal(next("shelf","start","offer","one","pass","bring"),"pass");
  assert.deepEqual(T.aside("shelf",next("shelf","start","offer","one","bring")).choices,[]);
});
