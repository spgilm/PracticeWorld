"use strict";
/** The picture of a story step says the same as its words (src/story-looks.js): the place, the weather and the hour. */
const test=require("node:test"), assert=require("node:assert/strict"), fs=require("node:fs"), path=require("node:path");
const looks=require("../src/story-looks.js"), acting=require("../src/acting.js"), engine=require("../src/engine.js");
const {stories,placeKinds}=require("../src/job-community.js"), {arcs}=require("../src/chapters.js");
const outdoors=require("../src/places-outdoors.js"), {rooms}=require("../src/town-art.js");
const inside=fs.readFileSync(path.join(__dirname,"../src/places-art.js"),"utf8");
const all=[...stories,...arcs.flatMap(arc=>arc.chapters)];
/** Where the answers of a step lead. */
const nexts=node=>(node.choices||[]).flatMap(choice=>[choice.next,...(choice.or||[]).map(other=>other.next)]);

/** Every picture a step can have: a step without a place of its own keeps the one that came before. */
function pictures(story){
  const seen=new Map();
  (function go(walked){
    const id=walked.at(-1), now=acting.where(story,walked), key=[id,now.setting,now.season,now.cast].join("|");
    if(seen.has(key)) return;
    seen.set(key,{step:story.id+" "+id,text:story.nodes[id].text,first:walked.length===1,hour:acting.hour(story,walked),...now});
    for(const next of nexts(story.nodes[id])) go([...walked,next]);
  })([story.start]);
  return [...seen.values()];
}
const steps=all.flatMap(pictures);
/** Steps whose words fit `words` and whose picture shows something else. */
const wrong=(words,fits,skip=[])=>[...new Set(steps.filter(s=>words.test(s.text)&&!fits(s)&&!skip.includes(s.step.replace("skill-",""))).map(s=>s.step+" ["+[s.setting,s.season,s.hour]+"] "+s.text))];

test("every place, season and hour in the table can be drawn",()=>{
  /** Whether there is a picture of this place. */
  const drawn=kind=>outdoors.kinds.includes(kind)||kind==="home"||Object.hasOwn(rooms,kind)||inside.includes('case "'+kind+'"');
  for(const [id,look] of Object.entries(looks)){
    assert.ok(stories.some(s=>s.id===id),id);
    for(const [step,{setting,at=setting,season,hour,with:who}] of Object.entries(look)){
      const where=id+" "+step;
      if(at) assert.ok(placeKinds.includes(at)&&drawn(at),where+" "+at);
      if(season) assert.ok(["winter","spring","summer","fall","rain"].includes(season),where);
      if(hour) assert.ok(outdoors.hours.includes(hour),where);
      if(who) assert.ok(who.length&&who.length<4,where);
    }
  }
  for(const s of steps) assert.ok(drawn(s.setting)||s.setting==="ward",s.step+" "+s.setting);
  for(const s of stories) assert.ok(engine.validate(s));
});

test("a picture tile waits for the rooms that load later",()=>{
  const list=/ready=\/\^\(([\w|]+)\)\$\//.exec(fs.readFileSync(path.join(__dirname,"../src/ui-picture-tiles.js"),"utf8"))[1].split("|");
  assert.deepEqual(list.sort(),Object.keys(rooms).sort());
});

test("on the bus is on the bus, and at the stop is at the stop",()=>{
  assert.deepEqual(wrong(/\b(the bus turns|you get on and tap|you ring the bell|a man on the bus|the driver calls|on the bus, )/i,s=>s.setting==="busride"),[]);
  assert.deepEqual(wrong(/\b(at the (bus )?stop\b(?! for)|bus is \d+ minutes late|no bus until|sign says the last bus|next bus is (in|at))/i,s=>["stop","bus"].includes(s.setting),["lost-place worker"]),[]);
  // The point of a late bus is that it isn't there.
  assert.equal(stories.find(s=>s.id==="skill-bus-late").setting,"stop");
});

test("the weather in the picture is the weather in the words",()=>{
  assert.deepEqual(wrong(/\b(it is very hot|hot and sunny|start the mower|trimming bushes)\b/i,s=>s.season==="summer"),[]);
  assert.deepEqual(wrong(/\b(it’s raining|it pours|you hear thunder|it thunders|lightning flashes|no umbrella)\b/i,s=>s.season==="rain"),[]);
  assert.deepEqual(wrong(/\bwet leaves\b/i,s=>s.season==="fall"),[]);
});

test("a step that ends at home, outside or in the park shows it",()=>{
  assert.deepEqual(wrong(/^(at home,|you(’re| are) home\b|you (rest|eat|take a shower|play it) at home)/i,s=>["home","kitchen"].includes(s.setting)),[]);
  assert.deepEqual(wrong(/^(you walk home|you are outside)/i,s=>s.setting==="street"),[]);
  assert.deepEqual(wrong(/\b(tacos in the park|bench in the sun)\b/i,s=>s.setting==="park"),[]);
  assert.deepEqual(wrong(/\b(using the microwave|shows you the break room|the break room is loud)\b/i,s=>s.setting==="breakroom"),[]);
});

test("the hour in the picture is the hour in the words",()=>{
  assert.deepEqual(wrong(/\bIt[’']s (dark\b|midnight|11 ?pm)/,s=>s.hour==="night"),[]);
  assert.deepEqual(wrong(/\bIt[’']s getting dark\b/,s=>s.hour==="evening"),[]);
  // "Inside it's dark" is about the room. Dark clouds at noon aren't night.
  assert.equal(acting.hour(stories.find(s=>s.id==="skill-out-storm"),["start"]),"day");
});

test("kits load the art for their rooms before they open",()=>{
  const loader=require("../src/loader.js"), {kits}=require("../src/kit-areas.js");
  const extra=kits.filter(kit=>Object.hasOwn(rooms,kit.setting));
  assert.ok(extra.length,"expected kits with extra rooms");
  const files=loader.order("kits").flatMap(name=>loader.lazy[name]);
  assert.ok(files.includes("src/town-art.js"),extra.map(kit=>kit.id).join(", "));
});

test("a named speaker is in the picture on every path, except for calls and messages",()=>{
  const remote=new Set(["boss-schedule gone","ride-noshow call","dl-wrong call","salon-pay called","tg-pace call","dg-newnumber old"]);
  /** The name of someone in a scene. */
  const person=p=>typeof p==="string"?p:p.name;
  const names=new Set(all.flatMap(story=>story.cast||[]).map(person));
  const missing=new Set();
  for(const s of steps){
    if(remote.has(s.step.replace(/^skill-/,""))) continue;
    for(const match of s.text.matchAll(/\b(?:([A-Z][a-z]+) (?:says|asks)|(?:says|asks) ([A-Z][a-z]+))\b/g)){
      const name=match[1]||match[2];
      if(names.has(name)&&!s.cast.some(p=>person(p)===name)) missing.add(s.step+" "+name);
    }
  }
  assert.deepEqual([...missing],[]);
});

test("the block party has a street to itself",()=>{
  const {setting}=require("../src/town-events.js").find("block");
  assert.ok(placeKinds.includes(setting)&&outdoors.kinds.includes(setting));
  assert.doesNotMatch(outdoors.draw(setting),/anim-pass/);
  assert.match(outdoors.draw("street"),/anim-pass/);
});
