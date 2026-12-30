"use strict";
/** My apartment (roadmap item 124). */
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
