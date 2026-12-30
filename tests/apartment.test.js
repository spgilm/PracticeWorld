"use strict";
/** My apartment (roadmap items 124 and 751–755). */
const test=require("node:test"), assert=require("node:assert/strict"), fs=require("node:fs"), path=require("node:path");
const A=require("../src/apartment.js"), doors=require("../src/doors.js");
/** The text of a file in the project. */
const src=name=>fs.readFileSync(path.join(__dirname,"..","src",name),"utf8");

test("a saved home keeps only choices that exist",()=>{
  const first=A.clean(null); assert.deepEqual(A.clean({living:{wall:"lava",sofa:"plum",__proto__:{rug:"x"}},attic:{}}),{...first,living:{...first.living,sofa:"plum"}});
  const m=new Map(), storage={getItem:k=>m.get(k)||null,setItem:(k,v)=>m.set(k,v)}; const home=A.clean({kitchen:{towel:"gold"}});
  assert.ok(A.save(storage,home)); assert.deepEqual(A.load(storage),home); assert.deepEqual(A.load({getItem:()=>"{bad"}),first);
  assert.equal(A.save({setItem(){ throw Error("full"); }},home),false);
});
test("every choice in every room draws, and changes the picture",()=>{
  const home=A.clean(null);
  for(const [id,room] of Object.entries(A.rooms)) for(const c of room.changes){ const seen=new Set(); for(const o of c.options){ const art=A.draw[id]({...home[id],[c.id]:o}); assert.doesNotMatch(art,/undefined|NaN/,id+" "+c.id+" "+o); assert.ok(A.nameOf(o)!==""); seen.add(art); } assert.equal(seen.size,c.options.length,id+" "+c.id); }
});
test("every spot opens something real and sits inside the picture",()=>{
  const ui=src("ui-apartment.js"), known=new Set(Object.values(doors.groups).flat());
  for(const room of Object.values(A.rooms)){ assert.ok(room.spots.length>=3&&room.spots.length<=5); for(const s of room.spots){ assert.ok(s.x>4&&s.x<96&&s.y>8&&s.y<94,s.id); assert.ok(known.has(s.open)||ui.includes(s.open+":")||ui.includes('"'+s.open+'":'),s.open); } }
});
test("moving the furniture moves its spots and keeps every way to open something (751)",()=>{
  const living=A.clean(null).living, [one,two]=["middle","right"].map(layout=>A.spotsOf("living",{...living,layout}));
  assert.deepEqual(one.map(s=>[s.id,s.open]),two.map(s=>[s.id,s.open])); assert.notDeepEqual(one.map(s=>s.x),two.map(s=>s.x));
  for(const set of [one,two]) set.forEach((s,i)=>{ assert.ok(s.x>4&&s.x<96,s.id); for(const t of set.slice(i+1)) assert.ok(Math.hypot((s.x-t.x)*7.2,(s.y-t.y)*4)>60,s.id+" is on top of "+t.id); });
});
test("the evening lies over the room and leaves the chosen colors alone (752)",()=>{
  const home=A.clean(null);
  for(const id of Object.keys(A.rooms)){ const over=A.evening(id,home[id]); assert.doesNotMatch(over,/undefined|NaN/); assert.ok(over.length>200,id); const plain=A.draw[id](home[id]); assert.ok(plain.includes(A.colors[home[id].wall][1]),id); }
  const lamp=A.evening("living",{...home.living,extra:"lamp"}); assert.notEqual(lamp,A.evening("living",{...home.living,extra:"lamp",layout:"right"}),"the light moves with the lamp");
});
test("a painting that is gone leaves an empty frame, and never another painting (753)",()=>{
  const mine=[{id:"a"},{id:"b"}], home=A.clean({living:{art:"mine",painting:"b"}});
  assert.equal(A.paintingOf(home,mine).id,"b"); assert.equal(A.paintingOf(home,[{id:"a"}]),null); assert.equal(home.living.painting,"b","the choice is kept");
  assert.equal(A.paintingOf(A.clean({living:{art:"mine"}}),mine).id,"a","the newest one, until someone picks");
  const gone=A.draw.living(home.living,"",null), none=A.draw.living(home.living,"",""), hung=A.draw.living(home.living,"","<svg></svg>");
  assert.equal(new Set([gone,none,hung]).size,3);
  assert.equal(A.clean({living:{painting:{x:1}}}).living.painting,"");
});
test("the rooms in words tell every choice, and what was left empty on purpose (755)",()=>{
  const home=A.clean(null);
  for(const [id,room] of Object.entries(A.rooms)) for(const c of room.changes){
    /** The words for the room with this choice. */
    const said=o=>A.describe(id,{...home[id],[c.id]:o},true).join(" ");
    assert.equal(new Set(c.options.map(said)).size,c.options.length,id+" "+c.id);
    for(const o of c.options) for(const line of A.describe(id,{...home[id],[c.id]:o},true)){ assert.match(line,/^[A-Z].*\.$/); assert.doesNotMatch(line,/undefined/); }
    if(c.options.includes("none")) assert.match(said("none"),/left the .* empty|There’s no /);
  }
  assert.notDeepEqual(A.describe("living",{...home.living,art:"mine"},true),A.describe("living",{...home.living,art:"mine"},false));
});
