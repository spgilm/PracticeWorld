"use strict";
/** Play: events reach every listener, stickers and their rules, and the town. */
const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const events=require("../src/events.js");
const stickers=require("../src/stickers.js");
const growth=require("../src/town-growth.js");
const memory=require("../src/game-memory.js");
const find=require("../src/game-find.js");
const route=require("../src/game-route.js");
const sort=require("../src/game-sort.js");
const lemonade=require("../src/lemonade.js");
const personal=require("../src/personal-world.js");
const cartoon=fs.readFileSync(path.join(__dirname,"../src/ui-cartoon.js"),"utf8");
const art=fs.readFileSync(path.join(__dirname,"../src/ui-personal.js"),"utf8");

test("events reach every listener, even when one fails",()=>{
  const got=[];
  const off=events.on("game-tried",d=>got.push(d.id));
  events.on("game-tried",()=>{ throw new Error("boom"); });
  const errors=console.error; console.error=()=>{};
  events.emit("game-tried",{id:"memory"});
  console.error=errors;
  off(); events.emit("game-tried",{id:"find"});
  assert.deepEqual(got,["memory"]);
  assert.throws(()=>events.emit("answer-right",{}));
});

test("stickers come once, never for right answers, and every one has art and a page",()=>{
  const ids=new Set();
  for(const s of stickers.catalog){
    assert.ok(!ids.has(s.id),s.id); ids.add(s.id);
    assert.ok(stickers.pages.some(p=>p[0]===s.page),s.id);
    assert.match(cartoon,new RegExp("\\b"+s.icon+":"),s.id+" icon");
    assert.ok(events.types.includes(s.rule.event),s.id);
    assert.doesNotMatch(JSON.stringify(s.rule)+s.hint,/correct|right answer|wrong|score|fast|timed/i,s.id);
  }
  assert.ok(stickers.catalog.length>=60);
  let st=stickers.fresh();
  let r=stickers.award(st,"story-ended",{id:"skill-first-day",group:"job"});
  assert.deepEqual(r.fresh.sort(),["first-story","story-job"]);
  r=stickers.award(r.state,"story-ended",{id:"skill-first-day",group:"job"});
  assert.deepEqual(r.fresh,[]);
  assert.equal(r.state.earned.length,2);
  assert.deepEqual(stickers.clean({earned:["first-story","nope",42],seen:{x:"bad"}}),{earned:["first-story"],seen:{}});
});

test("count stickers need different things, and chapter arcs count only their own chapters",()=>{
  let st=stickers.fresh();
  for(let i=0;i<4;i++) st=stickers.award(st,"chapter-done",{id:"c"+i,group:"first-job"}).state;
  st=stickers.award(st,"chapter-done",{id:"c0",group:"apartment"}).state;
  assert.ok(!st.earned.includes("arc-first-job"));
  const r=stickers.award(st,"chapter-done",{id:"c4",group:"first-job"});
  assert.deepEqual(r.fresh,["arc-first-job"]);
});

test("the town only grows, and every feature is drawn",()=>{
  const placesArt=fs.readFileSync(path.join(__dirname,"../src/places-art.js"),"utf8");
  let last=0;
  for(let n=0;n<=70;n++){ const now=growth.unlocked(n).length; assert.ok(now>=last); last=now; }
  assert.equal(growth.unlocked(70).length,growth.features.length);
  for(const f of growth.features) assert.match(placesArt,new RegExp('has\\("'+f.id+'"\\)'),f.id);
  assert.equal(growth.decorOpen("plant",0),true);
  assert.equal(growth.decorOpen("lights",29),false);
  assert.equal(growth.decorOpen("lights",30),true);
  for(const [id] of personal.decor) assert.match(art,new RegExp("\\b"+id+"\"?:\\s*['\"]"),id+" furniture art");
});

test("memory deals always hold pairs and the flip rules are kind",()=>{
  for(const size of memory.sizes) for(let seed=0;seed<30;seed++){
    const s=memory.deal(seed,size), counts={};
    for(const c of s.cards) counts[c.key]=(counts[c.key]||0)+1;
    assert.equal(s.cards.length,size);
    assert.ok(Object.values(counts).every(n=>n===2));
  }
  assert.deepEqual(memory.deal(5,8),memory.deal(5,8));
  assert.throws(()=>memory.deal(1,7));
  let s=memory.deal(3,6);
  const a=0, b=s.cards.findIndex((c,i)=>i!==0&&c.key===s.cards[0].key), other=s.cards.findIndex(c=>c.key!==s.cards[0].key);
  s=memory.flip(s,a); assert.equal(s.event,"first");
  s=memory.flip(s,other); assert.equal(s.event,"miss");
  s=memory.flip(s,a); assert.equal(s.event,"first"); assert.deepEqual(s.up,[a]);
  s=memory.flip(s,b); assert.equal(s.event,"match");
  assert.equal(memory.flip(s,a).event,"none");
  for(let i=0;i<s.cards.length;i++) for(let j=i+1;j<s.cards.length;j++) if(!s.matched.includes(i)&&s.cards[i].key===s.cards[j].key){ s=memory.flip(memory.flip(s,i),j); }
  assert.equal(memory.done(s),true);
  assert.equal(s.event,"done");
});

test("every Find it item is in its scene and wanted items can all be found",()=>{
  for(const [id,scene] of Object.entries(find.scenes)){
    assert.equal(new Set(scene.items.map(i=>i[0])).size,scene.items.length,id);
    const r=find.round(id,9);
    assert.equal(r.want.length,3);
    assert.ok(r.want.every(w=>r.items.some(i=>i.id===w)));
    let s=find.pick(r,r.items.find(i=>!r.want.includes(i.id)).id);
    assert.equal(s.event,"other"); assert.deepEqual(s.found,[]);
    for(const w of r.want) s=find.pick(s,w);
    assert.equal(s.event,"done");
  }
});

test("every bus route level has a working known solution, and broken roads don't connect",()=>{
  assert.equal(route.levels.length,8);
  for(const level of route.levels){
    const {rows,cols}=route.size(level);
    assert.ok(level.grid.every(r=>r.length===cols),level.id);
    assert.equal(level.grid.join("").split("H").length-1,1); assert.equal(level.grid.join("").split("D").length-1,1);
    assert.ok(level.solution.every(i=>route.cell(level,i)==="."),level.id+" solution on empty squares");
    assert.equal(route.isConnected(level,[]),false,level.id+" not solved at the start");
    assert.equal(route.isConnected(level,level.solution),true,level.id);
    assert.equal(route.isConnected(level,level.solution.slice(0,-1)),false,level.id+" gap");
    assert.ok(rows*cols<=36);
  }
  let s=route.start(0);
  s=route.toggle(s,0); assert.deepEqual(s.roads,[],"home is not road");
  s=route.toggle(route.toggle(s,1),1); assert.deepEqual(s.roads,[]);
  assert.equal(route.hint(route.start(0)),1);
});

test("a road tile turns to meet the squares next to it",()=>{
  const level=route.levels[0], sides=(roads,i)=>route.joins(level,roads,i).map(([side])=>side);
  assert.deepEqual(sides([2],2),[],"on its own");
  assert.deepEqual(sides([1,2],1),["right","left"],"side to side, between home and more road");
  assert.deepEqual(sides([2,3],2),["right"],"the end of a road");
  assert.deepEqual(sides([6,12],6),["up","down"],"up and down");
  assert.deepEqual(sides([1,7],1),["down","left"],"a corner");
  assert.deepEqual(sides([1,2,7],1),["right","down","left"],"three ways");
  assert.deepEqual(sides([13,14,15,20],14),["right","down","left"]);
  assert.deepEqual(sides([6],6),["up"],"the end of one row does not join the start of the next");
  assert.deepEqual(sides([1],2),[],"an empty square has no road");
  assert.deepEqual(sides([1],0),["right"],"home joins its road");
  // Both sides of a join agree, on every level.
  for(const l of route.levels) l.solution.forEach(i=>route.joins(l,l.solution,i).forEach(([,next])=>assert.ok(route.joins(l,l.solution,next).some(([,back])=>back===i),l.id+" "+i)));
});

test("Sort it: every item has exactly one real bin; a wrong bin only gives a hint",()=>{
  for(const [id,set] of Object.entries(sort.sets)){
    for(const item of set.items){ assert.equal(set.bins.filter(b=>b[0]===item[3]).length,1,id+" "+item[0]); assert.ok(item[4]); }
    let s=sort.start(id);
    const item=set.items[0], wrong=set.bins.find(b=>b[0]!==item[3])[0];
    s=sort.drop(sort.hold(s,item[0]),wrong);
    assert.equal(s.event,"try"); assert.equal(s.held,item[0]); assert.deepEqual(s.placed,{});
    for(const it of set.items) s=sort.drop(sort.hold(s,it[0]),it[3]);
    assert.equal(s.event,"done");
  }
});

test("lemonade change is right for every generated customer and stays under $10",()=>{
  for(let seed=0;seed<200;seed++) for(const c of lemonade.customers(seed,3)){
    assert.ok(c.cups>=1&&c.cups<=3);
    assert.ok(c.paid<=1000&&c.paid>=c.total&&c.change===c.paid-c.total);
    const steps=lemonade.countUp(c);
    assert.equal(steps.reduce((a,s)=>a+s[0],c.total),c.paid);
    assert.equal(lemonade.check(c,steps.map(s=>s[0])).ok,true);
  }
  const c={name:"Maya",total:250,paid:500,change:250};
  assert.match(lemonade.check(c,[100]).message,/Add \$1\.50 more/);
  assert.match(lemonade.check(c,[500]).message,/\$2\.50 too much/);
});

test("Find it hides the wanted things anywhere in the picture, not just the first boxes",()=>{
  let inFirstThree=0, laterSpots=new Set();
  for(let seed=1;seed<=60;seed++){
    const r=find.round("kitchen",seed);
    const spots=r.want.map(w=>r.items.findIndex(i=>i.id===w));
    if(spots.every(i=>i<3)) inFirstThree++;
    spots.forEach(i=>laterSpots.add(i));
  }
  // Chance alone puts all three in the first three boxes about once in 560 rounds.
  assert.ok(inFirstThree<=2,"wanted items sat in the first three boxes "+inFirstThree+" of 60 times");
  assert.ok(laterSpots.size>=12,"wanted items only ever appeared in "+laterSpots.size+" different boxes");
});
