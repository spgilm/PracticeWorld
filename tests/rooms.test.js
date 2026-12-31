"use strict";
/** The rooms people stand in (places-art.js), drawn with a small stand-in for the browser's SVG element. */
const test=require("node:test"), assert=require("node:assert/strict"), fs=require("node:fs"), path=require("node:path"), vm=require("node:vm");
const read=f=>fs.readFileSync(path.join(__dirname,"..",f),"utf8");
/** A stand-in for an SVG element that can copy itself. It hands out one part, for a room that is filled in later. */
class Node{ constructor(){ this.dataset={}; this.innerHTML=""; this.classList={add(){}}; } setAttribute(){} querySelector(){ return this.part??=new Node(); } cloneNode(){ const n=new Node(); n.innerHTML=this.innerHTML; n.dataset={...this.dataset}; return n; } }
/** The app's drawing code in a small world of its own. With `whole`, the rooms that load later are there, too. */
function world(whole,practiceLoader){
  const box=vm.createContext({document:{createElementNS:()=>new Node()},outdoorArt:require("../src/places-outdoors.js"),hobbyArt:require("../src/hobby-art.js"),petCare:require("../src/pet-care.js"),practiceLoader,console});
  vm.runInContext("globalThis.globalThis=globalThis;"+read("src/places-art.js")+"\n;globalThis.art=placeArt;",box);
  if(whole) vm.runInContext(read("src/town-art.js"),box);
  return box;
}
const box=world(true), later=require("../src/town-art.js").kinds;
const kinds=["home",...[...read("src/places-art.js").matchAll(/case "(\w+)"/g)].map(m=>m[1]),...later];
/** The room at this hour, as SVG text. */
const room=(kind,phase="day",season="none")=>box.art.draw(kind,"test",{phase,season}).innerHTML;

test("every room draws at every hour, without words, ids or pictures from elsewhere",()=>{
  assert.ok(kinds.length>=36,String(kinds.length));
  for(const kind of kinds) for(const phase of ["morning","day","evening","night"]) for(const season of ["none","winter"]){
    const art=room(kind,phase,season), note=kind+" "+phase+" "+season;
    assert.ok(art.length>1500,note);
    assert.doesNotMatch(art,/undefined|NaN|\[object|<text|<image|\sid=|href=/,note);
    assert.equal(art.split("<g").length,art.split("</g>").length,note+": every group is closed");
  }
});
test("no two rooms look the same, so a picture says where you are",()=>{
  assert.equal(new Set(kinds.map(k=>room(k))).size,kinds.length);
  // A place nobody has drawn shows the living room.
  assert.equal(room("nowhere"),room("home"));
});
test("a picture that is taller than its room goes on in the color of that room's floor",()=>{
  /** The color as three numbers. */
  const rgb=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));
  // Every room that a picture trip uses, outdoors aside.
  const used=new Set(fs.readdirSync(path.join(__dirname,"../src")).filter(f=>f.endsWith(".js")).flatMap(f=>[...read("src/"+f).matchAll(/\broom\("(\w+)", "#\w{6}"\)/g)].map(m=>m[1])).filter(k=>kinds.includes(k)));
  assert.ok(used.size>=7,[...used].join());
  for(const kind of used){
    const art=room(kind), floor=[...art.matchAll(/<rect x="0" y="(?:238|240|246)" width="720" height="(?:120|122|114)" rx="0" fill="(#\w{6})"\/>/g)].at(-1)[1];
    const want=rgb(floor).map((c,i)=>c*.91+rgb("#1b2150")[i]*.09), have=rgb(box.art.front(kind)||"#000000");
    want.forEach((c,i)=>assert.ok(Math.abs(c-have[i])<=2,kind+": "+floor+" with the shade is "+want.map(Math.round)+", not "+have));
  }
});
test("a room that hasn't loaded yet is an empty room, and fills itself in when it arrives",async()=>{
  let arrive; const asked=[], small=world(false,{loadGroup:name=>{ asked.push(name); return new Promise(yes=>{ arrive=yes; }); }});
  const gym=small.art.draw("gym","test",{phase:"day",season:"none"}), home=small.art.draw("home","test",{phase:"day",season:"none"});
  assert.deepEqual(asked,["townArt"]);
  assert.notEqual(gym.innerHTML,home.innerHTML,"never a living room"); assert.match(gym.innerHTML,/class="scene-room"/); assert.equal(gym.dataset.setting,"gym");
  vm.runInContext(read("src/town-art.js"),small); arrive(); await new Promise(setImmediate);
  assert.ok(gym.part.innerHTML.length>1500); assert.ok(room("gym").startsWith(gym.part.innerHTML),"the same room as when it was there from the start");
  // From now on it is drawn right away.
  assert.equal(small.art.draw("gym","test",{phase:"day",season:"none"}).innerHTML,room("gym")); assert.equal(asked.length,1);
});
