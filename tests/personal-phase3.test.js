"use strict";
/** Players and history: separate saves per player, backups with both, and the activity log's limits. */
const test=require("node:test");
const assert=require("node:assert/strict");
const profiles=require("../src/profiles.js");
const log=require("../src/activity-log.js");
const goals=require("../src/goals.js");
const wizard=require("../src/setup-wizard.js");
const reading=require("../src/reading.js");
const interests=require("../src/interests.js");
const suggest=require("../src/suggest.js");
const share=require("../src/share-setup.js");
const photos=require("../src/photo-store.js");
const backup=require("../src/backup.js");
const jobs=require("../src/job-community.js"),day=require("../src/day.js"),events=require("../src/town-events.js"),chapters=require("../src/chapters.js"),pets=require("../src/pet-care.js");

/** A pretend browser storage, so nothing real is saved. */
function storage(init={}){ const m=new Map(Object.entries(init)); return {get length(){return m.size;},key:i=>[...m.keys()][i]??null,getItem:k=>m.has(k)?m.get(k):null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k),dump:()=>Object.fromEntries(m)}; }

test("players never see each other's saves, and the first run adopts today's saves losslessly",()=>{
  const s=storage({"practiceworld.myday.v2.Sun":"MINE","practiceworld.avatar.v1":"A1","other.site":"x"});
  const first=profiles.list(s);
  assert.equal(first.active,"p1"); assert.equal(s.getItem("practiceworld.myday.v2.Sun"),"MINE");
  const again=profiles.list(s); assert.deepEqual(again,first,"the migration runs once");
  const p2=profiles.add(s,{name:"Sam",picture:"🚲"});
  assert.equal(profiles.switchTo(s,p2.id),true);
  assert.equal(s.getItem("practiceworld.myday.v2.Sun"),null); assert.equal(s.getItem("practiceworld.avatar.v1"),null);
  s.setItem("practiceworld.myday.v2.Sun","SAMS");
  profiles.switchTo(s,"p1");
  assert.equal(s.getItem("practiceworld.myday.v2.Sun"),"MINE"); assert.equal(s.getItem("practiceworld.avatar.v1"),"A1");
  profiles.switchTo(s,p2.id);
  assert.equal(s.getItem("practiceworld.myday.v2.Sun"),"SAMS"); assert.equal(s.getItem("practiceworld.avatar.v1"),null);
  assert.equal(s.getItem("other.site"),"x");
  assert.equal(profiles.remove(s,p2.id),false,"the active player can't be removed");
  assert.equal(profiles.clean({players:[{id:"p1",name:"<b>Al</b>",picture:"x"}]}).players[0].name,"bAl/b");
});

test("a backup round-trip keeps both players",()=>{
  const s=storage({"practiceworld.myday.v2.Sun":"ONE"});
  profiles.list(s); const p2=profiles.add(s,{name:"Two"}); profiles.switchTo(s,p2.id); s.setItem("practiceworld.myday.v2.Sun","TWO");
  const file=backup.serialize(s,new Date(2026,0,1));
  const t=storage(); const parsed=backup.parse(file); assert.equal(parsed.ok,true); backup.restore(t,parsed.data);
  assert.equal(profiles.list(t).players.length,2);
  assert.equal(t.getItem("practiceworld.myday.v2.Sun"),"TWO");
  profiles.switchTo(t,"p1"); assert.equal(t.getItem("practiceworld.myday.v2.Sun"),"ONE");
});

test("the activity log caps at 1,000, groups weeks across month ends, and counts repeats once",()=>{
  let l=[];
  for(let i=0;i<1100;i++) l=log.add(l,"story-ended",{id:"s"+i,group:"work"},new Date(2026,0,1));
  assert.equal(l.length,1000); assert.equal(l.at(-1).id,"s1099");
  assert.equal(log.weekOf("2026-03-01"),"2026-02-23"); assert.equal(log.weekOf("2026-01-01"),"2025-12-29");
  let w=[]; w=log.add(w,"routine-done",{id:"bus"},new Date(2026,1,28)); w=log.add(w,"routine-done",{id:"bus"},new Date(2026,1,28));
  w=log.add(w,"place-visited",{id:"cafe"},new Date(2026,2,1)); w=log.add(w,"story-ended",{id:"x"},new Date(2026,2,1)); w=log.add(w,"place-visited",{id:"cafe"},new Date(2026,2,1));
  assert.equal(w.length,3);
  const weeks=log.weekly(w,2,new Date(2026,2,1));
  assert.equal(weeks[0].week,"2026-02-23"); assert.equal(weeks[0].total,3); assert.deepEqual(weeks[0].areas,{Routines:1,Places:1,Stories:1});
});

test("every goal link points at a real story, routine, game, place, event story or series",()=>{
  assert.equal(goals.goals.length,30);
  const stories=new Set([...jobs.stories.map(s=>s.id),pets.vetVisit.id]), eventStories=new Set(events.events.flatMap(e=>e.stories.map(s=>s.id)));
  const games=new Set(["memory","find","route","sort","lemonade",...day.games.map(g=>g[0])]), places=new Set(day.catalog.map(c=>c[0]));
  for(const g of goals.goals) for(const [kind,ids] of Object.entries(g.links)) for(const id of ids){
    const ok={story:stories.has(id),routine:!!day.find(id),game:games.has(id),place:places.has(id),event:eventStories.has(id),chapter:!!chapters.arcOf(id)}[kind];
    assert.ok(ok,g.id+" → "+kind+":"+id);
  }
  const ride=goals.find("ride-bus");
  const entries=[{date:"2026-01-01",type:"story-ended",id:"skill-bus-late"},{date:"2026-01-01",type:"routine-done",id:"bus"},{date:"2026-01-02",type:"game-tried",id:"route"},{date:"2026-01-02",type:"story-ended",id:"skill-find"}];
  assert.equal(goals.practiceCount(ride,entries),3);
  assert.equal(goals.practiceCount(goals.find("find-job"),[{type:"chapter-done",id:"fj-1",group:"first-job"}]),1);
});

test("every setup answer combination maps to valid settings",()=>{
  const [who,read,ch]=wizard.questions;
  for(const a of who.options) for(const b of read.options) for(const c of ch.options){
    const s=wizard.settingsFor({who:a[0],reading:b[0],choices:c[0]});
    assert.ok(["player","staff"].includes(s.role)); assert.ok(["pictures","short","full"].includes(s.reading)); assert.ok(["2","all"].includes(s.choices));
    assert.equal(typeof s.display["big-buttons"],"boolean");
  }
  assert.deepEqual(wizard.settingsFor({reading:"huge"}).reading,"full");
});

test("short reading puts each sentence on its own line, never splits quotes, and authored short lines stay at 10 words",()=>{
  assert.deepEqual(reading.lines("You arrive at 8:55. Where do you go first?","short"),["You arrive at 8:55.","Where do you go first?"]); assert.deepEqual(reading.lines("Walt smiles. Then he waves.","full"),["Walt smiles. Then he waves."]);
  // Who said it belongs to what was said, and a title doesn't end a sentence.
  assert.deepEqual(reading.sentences("“Are you okay?” she asks. You nod."),["“Are you okay?” she asks.","You nod."]); assert.deepEqual(reading.sentences("“Can you help?” Pat asks. You say yes."),["“Can you help?” Pat asks.","You say yes."]);
  assert.deepEqual(reading.sentences("“That’s $50.” You thought it was $60."),["“That’s $50.”","You thought it was $60."]); assert.deepEqual(reading.sentences("Mrs. Pepper is ten. She naps."),["Mrs. Pepper is ten.","She naps."]);
  assert.equal(reading.nodeText({text:"Long text.",short:"Short."},"pictures"),"Short.");
  assert.equal(reading.nodeText({text:"Long text. More."},"full"),"Long text. More.");
  assert.deepEqual(reading.sentences("Walt says, “Hi! Come in.” Then he leaves."),["Walt says, “Hi! Come in.”","Then he leaves."]);
  assert.deepEqual(reading.split([1,2,3],"2"),{shown:[1,2],more:[3]});
  assert.deepEqual(reading.split([1,2],"2"),{shown:[1,2],more:[]});
  const all=[...jobs.stories,...chapters.arcs.flatMap(a=>a.chapters),...events.events.flatMap(e=>e.stories)];
  for(const s of all) for(const node of Object.values(s.nodes)){
    if(node.short) assert.ok(node.short.split(/\s+/).length<=10,s.id);
    for(const c of node.choices||[]) if(c.short) assert.ok(c.short.split(/\s+/).length<=10,s.id);
    // Once, "What now?" was all that was left of a scene. A choice needs what led to it, so every word stays.
    if(!node.short) assert.equal(reading.lines(reading.nodeText(node,"short"),"short").join(" "),node.text.trim().replace(/\s+/g," "),s.id);
    for(const line of reading.lines(node.text,"short")) assert.doesNotMatch(line,/^(?:[a-z]|\w+ (?:asks|says)\.$)/,s.id+": "+line);
  }
});

test("interest ranking is stable and every interest tags at least 3 real things",()=>{
  const known=new Set([...jobs.stories.map(s=>s.id),pets.vetVisit.id,...events.events.flatMap(e=>[e.id,...e.stories.map(s=>s.id)]),"memory","find","route","sort","lemonade","chapters","album","stickers",...require("../src/town-places.js").places.map(p=>p.id),...day.games.map(g=>g[0]),...day.catalog.map(c=>c[0])]);
  assert.equal(interests.list.length,16);
  for(const i of interests.list){ assert.ok(i.items.length>=3,i.id); for(const id of i.items) assert.ok(known.has(id),i.id+" → "+id); }
  const items=["a","skill-land-gear","b","skill-land-bees","c"].map(id=>({id}));
  assert.deepEqual(interests.rank(items,["animals"]).map(x=>x.id),["skill-land-bees","a","skill-land-gear","b","c"]);
  assert.deepEqual(interests.rank(items,[]).map(x=>x.id),items.map(x=>x.id));
});

test("Try this today: the same day gives the same pick and a dismissed one isn't picked again",()=>{
  const c=Array.from({length:12},(_,i)=>({id:"c"+i,label:"C"+i,tried:i<3}));
  const a=suggest.pick(c,"2026-12-21"), b=suggest.pick(c,"2026-12-21");
  assert.equal(a.id,b.id); assert.ok(!a.tried,"untried things come first");
  const next=suggest.pick(c,"2026-12-21",{dismissed:[a.id]});
  assert.notEqual(next.id,a.id);
  assert.equal(suggest.pick([{id:"x"}],"d",{dismissed:["x"]}),null);
  assert.deepEqual(suggest.cleanState({date:"old",hidden:true},"new"),{date:"new",dismissed:[],hidden:false});
});

test("setup links round-trip, refuse long ones and reject bad hashes",async()=>{
  const data={"practiceworld.reading.v1":"short","practiceworld.myday.v2.Moon":'{"version":2}',"practiceworld.mytools.v1":"private","practiceworld.stickers.v1":"[]"};
  const code=await share.encode(data);
  const back=await share.decode("#setup="+code);
  assert.equal(back.ok,true);
  assert.deepEqual(back.data,{"practiceworld.reading.v1":"short","practiceworld.myday.v2.Moon":'{"version":2}'});
  await assert.rejects(()=>share.encode({"practiceworld.avatar.v1":"x".repeat(200000).replace(/x/g,()=>Math.random().toString(36)[2])}),/too big/);
  for(const bad of ["#setup=","#setup=q.abc","#setup=b.!!!","#setup=b."+Buffer.from('{"app":"Other"}').toString("base64url")]) assert.equal((await share.decode(bad)).ok,false,bad);
});

test("photos shrink to 512 pixels on the long side and keep their shape",()=>{
  assert.deepEqual(photos.fit(4032,3024),{width:512,height:384});
  assert.deepEqual(photos.fit(1080,1920),{width:288,height:512});
  assert.deepEqual(photos.fit(300,200),{width:300,height:200});
  assert.deepEqual(photos.cleanMap({"step:bus:0":"ph-abc123","bad key":"ph-x","about:me":"nope"}),{"step:bus:0":"ph-abc123"});
});
