"use strict";
/** The walking street, people's days, weather, the map and rides (roadmap items 121–123, 127–129 and 138). */
const test=require("node:test");
const assert=require("node:assert/strict");
const S=require("../src/street.js"), P=require("../src/town-people.js"), W=require("../src/weather.js"), M=require("../src/town-map.js"), R=require("../src/ride-booking.js"), places=require("../src/town-places.js"), G=require("../src/game-sort.js"), props=require("../src/character-props.js"), town=require("../src/town-art.js");
globalThis.outdoorArt=require("../src/places-outdoors.js"); const A=require("../src/street-art.js");

test("every door can be walked to, opens a real place and has its own sign",()=>{
  assert.equal(S.doors.length,S.blocks*S.PER); assert.equal(new Set(S.doors.map(d=>d.id)).size,S.doors.length);
  let s={at:0}; const met=[s.at]; for(let i=0;i<40;i++){ s=S.walk(s,1); if(!met.includes(s.at)) met.push(s.at); } assert.equal(met.length,S.doors.length); assert.equal(S.walk(s,1).at,s.at,"the street ends");
  for(const p of places.places) assert.ok(S.doors.some(d=>d.id===p.id),p.id);
  for(const d of S.doors) assert.ok(places.find(d.id)||["home","cafe","library","store","center","bus"].includes(d.id),d.id);
  for(let b=0;b<S.blocks;b++) for(const x of A.block(S.shopsOf(b))) assert.ok(x!==undefined);
  assert.equal(new Set(Object.values(A.shops).map(x=>x.sign)).size,Object.keys(A.shops).length);
});
test("the view stays on the street, keeps you in it and draws only the blocks near you",()=>{
  for(const view of [430,720]) for(let at=0;at<S.doors.length;at++){ const c=S.camera({at},view), x=S.xOf(at); assert.ok(c>=0&&c<=S.width-view); assert.ok(x-c>=0&&x-c<=view,at+" "+view); const b=S.inView({at},view); assert.ok(b.includes(Math.floor(at/S.PER))); assert.ok(b.length<=3); }
  const {near}=outdoorArt.layers("night","winter",A.block(S.shopsOf(1))); assert.doesNotMatch(near,/undefined|NaN/); assert.ok(near.length<60000);
});
test("nobody is in two places, open places have someone there, and greetings are short",()=>{
  for(const n of P.names) assert.equal(P.where[n].length,4,n);
  for(const phase of P.phases){
    for(const n of P.names) assert.equal([...S.doors.map(d=>d.id),"street","home2"].filter(p=>P.at(p,phase).includes(n)).length,1,n+" "+phase);
    for(const p of P.open[phase]) if(!["home","bus"].includes(p)) assert.ok(P.at(p,phase).length,p+" "+phase);
  }
  for(const n of P.names) for(const phase of P.phases) for(const weather of Object.keys(W.kinds)) for(const line of P.greeting(n,{phase,weather,event:"Summer fair"},3)) assert.ok(line.split(" ").length<=9&&/[.!?]$/.test(line),line);
});
test("weather fits the season and stays the same all day, and there is always something to bring",()=>{
  const seen=new Set();
  for(let i=0;i<730;i++){ const d=new Date(2027,0,1+i), k=W.on(d); seen.add(k.id); assert.equal(W.on(new Date(2027,0,1+i,23)),k); if(W.seasonOf(d)==="summer") assert.notEqual(k.id,"snow"); if(W.seasonOf(d)==="winter") assert.notEqual(k.id,"heat"); }
  assert.deepEqual([...seen].sort(),Object.keys(W.kinds).sort());
  for(const list of Object.values(W.odds)) assert.equal(list.reduce((n,x)=>n+x[1],0),20);
  for(const k of Object.values(W.kinds)){ assert.doesNotMatch(W.art(k),/undefined|NaN/); if(k.id==="storm"){ assert.match(k.plan,/Stay inside/); continue; } const set=W.bring(k); assert.ok(set.items.filter(i=>i[3]==="bring").length>=2,k.id); assert.ok(set.items.some(i=>i[3]==="leave")); let s=G.start(set); for(const i of set.items) s=G.drop(G.hold(s,i[0]),i[3]); assert.equal(s.event,"done"); const h=W.holds(k); if(h) assert.ok(props.things[h],h); }
});
test("every place is on the map once and can be reached, and directions end at the door",()=>{
  const spots=S.doors.map((_,i)=>M.place(i)); assert.equal(new Set(spots.map(p=>p.x+","+p.y)).size,spots.length);
  for(const p of spots) assert.ok(p.x>5&&p.x<95&&p.y>5&&p.y<95);
  for(const a of S.doors) for(const b of S.doors){ const way=M.way(a.id,b.id); assert.equal(way[0],a.id); assert.equal(way.at(-1),b.id); assert.ok(way.length<=9);
    const steps=M.directions(a.id,b.id); assert.equal(steps.at(-1).at,b.id); if(a!==b) assert.equal(steps.at(-2).at,b.id); for(const s of steps) assert.doesNotMatch(s.text,/undefined|the my/,s.text);
    const wrong=M.wrongTurn(a.id,b.id); if(wrong){ assert.ok(!way.includes(wrong.at)); assert.ok(M.way(wrong.at,b.id).length>1,"a new way exists"); }
    for(const o of M.options(a.id,b.id)) assert.ok(a===b||o.minutes>0); }
});
test("the ride comes early enough, and the van is early, on time or late",()=>{
  for(const [id,,minutes] of R.places) for(let t=480;t<=1020;t+=30){ const w=R.pickup(id,t); assert.equal(w.to-w.from,R.WINDOW); assert.ok(w.to+minutes<=t-15,id); }
  assert.equal(R.status(530,{from:535,to:565}),"early"); assert.equal(R.status(565,{from:535,to:565}),"window"); assert.equal(R.status(566,{from:535,to:565}),"late");
  assert.equal(R.clock(0),"12:00 AM"); assert.equal(R.clock(725),"12:05 PM");
});
test("the added rooms draw at any hour without ids",()=>{
  const el={repeat:(n,f)=>Array.from({length:n},(_,i)=>f(i)).join(""),rect:(...a)=>"r"+a.join(),path:(d,c)=>'<path d="'+d+'" fill="'+c+'"/>',circle:(...a)=>"c"+a.join(),oval:(...a)=>"o"+a.join(),at:(x,y,a)=>a,tileFloor:()=>"",plant:()=>"",shelf:()=>"",windowView:()=>"",base:"",window:"",counter:"",ink:"#000",wood:"#000",teal:"#000",paper:"#000",gold:"#000"};
  for(const k of town.kinds) for(const phase of ["day","night"]) assert.doesNotMatch(town.rooms[k](el,phase,"winter"),/undefined|NaN| id=/,k);
});
test("a left-out ramp is never confirmed, and the ride home keeps its own time (532, 533)",()=>{
  const R=require("../src/ride-booking.js");
  const first=R.confirmation(["ramp","quiet"]);
  assert.deepEqual(first,{listed:["quiet"],missing:["ramp"],status:"pending"});
  assert.deepEqual(R.confirmation(["ramp","quiet"],true),{listed:["ramp","quiet"],missing:[],status:"booked"});
  assert.equal(R.confirmation(["door"]).status,"booked");
  assert.equal(R.confirmation([]).status,"booked");
  const home=R.homeWindow(900);
  assert.deepEqual(home,{from:900,to:900+R.WINDOW});
  assert.notDeepEqual(home,R.pickup("clinic",600));
});
