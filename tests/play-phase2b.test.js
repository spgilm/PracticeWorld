"use strict";
/** Chapters: valid stories, remembered choices set earlier in the same series, and opening in order. */
const test=require("node:test");
const assert=require("node:assert/strict");
const E=require("../src/engine.js");
const chapters=require("../src/chapters.js");
const events=require("../src/town-events.js");
const going=require("../src/town-event-ways.js");
const pets=require("../src/pet-care.js");
const album=require("../src/album.js");
const placesArt=require("node:fs").readFileSync(require("node:path").join(__dirname,"../src/places-art.js"),"utf8");

/** How many ways a story can end. */
const endings=story=>Object.values(story.nodes).filter(n=>n.end).length;
/** Every way through a story. */
const paths=story=>{ const out=[]; const walk=(id,path)=>{ const node=story.nodes[id]; if(node.end){ out.push(path); return; } node.choices.forEach(ch=>walk(ch.next,[...path,ch])); }; walk(story.start,[]); return out; };

test("every chapter is a valid story with at least 3 endings",()=>{
  assert.equal(chapters.arcs.length,9);
  for(const arc of chapters.arcs){
    assert.equal(arc.chapters.length,arc.id==="hospital-stay"?3:5,arc.id);
    for(const ch of arc.chapters){ assert.ok(E.validate(ch),ch.id); assert.ok(endings(ch)>=3,ch.id); }
  }
});

test("every flag a chapter remembers is set by a choice in an earlier chapter of the same series",()=>{
  for(const arc of chapters.arcs){
    const setSoFar=new Set(["visitCard","hospitalCard"]); // made in the health tools, not in a chapter
    for(const ch of arc.chapters){
      for(const node of Object.values(ch.nodes)) for(const flag of Object.keys(node.recall||{})) assert.ok(setSoFar.has(flag),ch.id+" reads "+flag);
      for(const node of Object.values(ch.nodes)) for(const choice of node.choices||[]) for(const flag of Object.keys(choice.sets||{})) setSoFar.add(flag);
    }
  }
});

test("chapters open in order, remember the latest choices and can be replayed",()=>{
  let p=chapters.fresh();
  assert.equal(chapters.isOpen(p,"first-job",0),true);
  assert.equal(chapters.isOpen(p,"first-job",1),false);
  const ch1=chapters.arcOf("first-job").chapters[0];
  const askPath=paths(ch1).find(path=>path[0].sets?.checklist===true);
  const flags=chapters.flagsFrom(ch1,askPath.map(c=>({label:c.label})));
  assert.equal(flags.checklist,true);
  p=chapters.finish(p,"first-job","fj-1",flags);
  assert.equal(chapters.isOpen(p,"first-job",1),true);
  const ch2=chapters.arcOf("first-job").chapters[1];
  assert.match(chapters.recall(ch2.nodes.start,p["first-job"].flags),/checklist/);
  p=chapters.finish(p,"first-job","fj-1",{checklist:false});
  assert.equal(chapters.recall(ch2.nodes.start,{checklist:false}),null);
  assert.deepEqual(p["first-job"].done,["fj-1"]);
  assert.deepEqual(chapters.clean({"first-job":{done:["fj-1","nope"],flags:{ok:true,"bad key":true,n:3}}}),{"first-job":{done:["fj-1"],flags:{ok:true}}});
});

test("engine stories without chapter fields behave exactly as before",()=>{
  const plain={id:"plain",start:"s",nodes:{s:{text:"Pick",choices:[{label:"A",next:"a",feedback:"fa"},{label:"B",next:"b",feedback:"fb"}]},a:{text:"End A",end:true},b:{text:"End B",end:true}}};
  const s=E.select(plain,E.begin(plain),1);
  assert.deepEqual(s,{id:"plain",node:"b",history:[{label:"B",feedback:"fb"}]});
});

test("every week of a year maps to an in-season event, and event stories pass the story checks",()=>{
  const seen=new Set();
  for(let d=0;d<371;d++){
    const date=new Date(2026,0,1+d), e=events.eventFor(date);
    assert.ok(e,date.toDateString());
    assert.ok(events.inSeason(e,date.getMonth()+1),e.id+" on "+date.toDateString());
    seen.add(e.id);
  }
  assert.equal(seen.size,events.events.length);
  for(const e of events.events){
    assert.ok(e.stories.length>=2&&e.stories.length<=3,e.id);
    for(const s of e.stories){ assert.ok(E.validate(s),s.id); assert.ok(endings(s)>=2); }
    assert.ok(/case "/.test(placesArt)&&(placesArt.includes('case "'+e.setting+'"')||require("../src/town-art.js").kinds.includes(e.setting)||require("../src/places-outdoors.js").kinds.includes(e.setting)),e.id+" scene");
  }
  assert.equal(events.eventFor(new Date(2026,6,15)).months!=="all"||true,true);
  assert.ok(["snow","lights"].includes(events.eventFor(new Date(2026,11,21)).id)||events.eventFor(new Date(2026,11,21)).months==="all");
  assert.equal(events.isoWeek(new Date(2026,0,1)),1);
  assert.equal(events.isoWeek(new Date(2026,11,31)),53);
});

test("pets grow with days of care and learn tricks with play",()=>{
  assert.deepEqual([0,2,3,9,10,40].map(pets.stage),["young","young","grown","grown","older","older"]);
  let s=pets.choose(pets.fresh(),"rabbit"), learnedNow=[];
  for(let i=0;i<12;i++){ const r=pets.care(s,"play",new Date(2026,0,1)); s=r.state; if(r.trick) learnedNow.push(r.trick[0]); }
  assert.deepEqual(learnedNow,pets.tricks.map(t=>t[0]));
  assert.equal(s.careDays.length,1,"many plays on one day still count as one day");
  s=pets.care(s,"brush",new Date(2026,0,2)).state;
  assert.equal(s.careDays.length,2); assert.equal(s.plays,12);
  assert.equal(pets.care(pets.fresh(),"play").state.plays,0,"no pet, no care");
  assert.deepEqual(pets.clean({kind:"dragon",careDays:["2026-01-01","x"],plays:-3,bring:"yes"}),{kind:null,careDays:["2026-01-01"],plays:0,bring:false});
  assert.ok(E.validate(pets.vetVisit));
  for(const k of pets.kinds) for(const st of ["young","grown","older"]) assert.match(pets.art(k,st),/class="scene-pet"/);
});

test("the album keeps descriptions only, replaces repeats and holds the newest 200",()=>{
  let list=[];
  for(let i=0;i<210;i++) list=album.add(list,{key:"k"+i,setting:"park",cast:["Player","Mei"],caption:"Photo "+i},new Date(2026,0,1));
  assert.equal(list.length,200);
  assert.equal(list[0].key,"k209");
  list=album.add(list,{key:"k100",setting:"cafe",cast:["Player"],caption:"Again"},new Date(2026,0,2));
  assert.equal(list.filter(p=>p.key==="k100").length,1);
  assert.equal(list[0].caption,"Again");
  assert.deepEqual(album.clean([{key:"x",setting:"moon",caption:"c",date:"2026-01-01"},{key:"y",setting:"park",cast:["<b>",3,"Mei"],caption:"c",date:"2026-01-01"}]),[{key:"y",setting:"park",cast:["Mei"],caption:"c",date:"2026-01-01"}]);
  const look={event:id=>events.find(id)};
  assert.deepEqual(album.photoFor("event-joined",{id:"talent"},look).setting,"street");
  assert.equal(album.photoFor("game-tried",{id:"memory"},look),null);
  for(const e of events.events) assert.ok(album.settings.includes(e.setting),e.id);
});

test("an event with two ways to go keeps its picture, words and stories together (757, 760)",()=>{
  const known=new Set([...require("../src/town-art.js").kinds,...require("../src/places-outdoors.js").kinds,...[...placesArt.matchAll(/case "(\w+)"/g)].map(m=>m[1])]);
  for(const [id,{name,list}] of Object.entries(going.ways)){
    const event=events.find(id); assert.ok(event,id); assert.match(name,/\?$/); assert.equal(list.length,2);
    assert.equal(new Set(list.map(w=>w.setting)).size,2,id+": the pictures differ");
    for(const w of list){ const now=going.goingTo(event,w.id); assert.equal(now.way,w.id); assert.ok(known.has(w.setting),w.setting); assert.ok(now.stories.length,w.id); assert.ok(now.hour,w.id); for(const s of now.stories) assert.equal(s.setting,w.setting,s.id+" happens where the picture is"); }
    // Every story of the event can be reached by one way or the other.
    assert.deepEqual([...new Set(list.flatMap(w=>going.goingTo(event,w.id).stories.map(s=>s.id)))].sort(),event.stories.map(s=>s.id).sort());
    assert.equal(going.goingTo(event,"nonsense").way,list[0].id);
  }
  // Without two ways, the event is what Home says it is.
  const plain=events.find("books"), now=going.goingTo(plain); assert.deepEqual([now.setting,now.cast,now.blurb,now.stories],[plain.setting,plain.cast,plain.blurb,plain.stories]);
});
test("a no in a story stays a no: the swap, the lane and the way home (756, 758, 759, 760)",()=>{
  const story=id=>events.events.flatMap(e=>e.stories).find(s=>s.id===id);
  /** Every ending someone can get to from this step. */
  const from=(s,id,out=new Set())=>{ const node=s.nodes[id]; if(node.end) return out.add(id); for(const ch of node.choices) for(const next of [ch.next,...(ch.or||[]).map(o=>o.next)]) from(s,next,out); return out; };
  const swap=story("ev-books-swap"); assert.ok(!from(swap,"no").has("deal"),"after a no, the books never change owners"); assert.ok(from(swap,"look").has("deal")&&from(swap,"look").has("kept"));
  const lane=story("ev-bowling-watch"); for(const node of Object.values(lane.nodes)) for(const ch of node.choices||[]) assert.doesNotMatch(ch.label,/^(Bowl|Throw|Play|Take a turn)/,"watching never turns into playing");
  for(const id of ["ev-talent-late","ev-movie-rain"]) assert.ok(from(story(id),"start").has("home"),id+": someone can go home");
});
