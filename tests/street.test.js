"use strict";
/** The walking street, people's days, weather, the map and rides (roadmap items 121–123, 127–129, 138 and 741–750). */
const test=require("node:test");
const assert=require("node:assert/strict");
const S=require("../src/street.js"), P=require("../src/town-people.js"), W=require("../src/weather.js"), M=require("../src/town-map.js"), R=require("../src/ride-booking.js"), places=require("../src/town-places.js"), G=require("../src/game-sort.js"), props=require("../src/character-props.js");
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
// The rooms that load later are drawn at every hour in rooms.test.js.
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
test("corners are the same from both sides, and the street says where it ends (743)",()=>{
  /** Every corner met on the way, from one end to the other. */
  const met=(from,step)=>{ const out=[]; let s={at:from}; for(let i=0;i<30;i++){ s=S.walk(s,step,"corner"); if(s.note==="end") return out; out.push(s.at); } return null; };
  const last=S.doors.length-1, there=met(0,1), back=met(last,-1);
  assert.ok(there&&back); assert.deepEqual([0,...there],[last,...back].reverse()); assert.equal(there.at(-1),last);
  assert.ok(there.length<S.doors.length/2,"a corner is farther than a door");
  // From the middle of a block, the next corner is never behind.
  for(let at=1;at<last;at++){ assert.ok(S.walk({at},1,"corner").at>at); assert.ok(S.walk({at},-1,"corner").at<at); }
});
test("a flag and a goal stay while someone walks, turns and jumps (741, 744)",()=>{
  const kept={at:3,mark:"cafe",goal:"gym"};
  for(const s of [S.walk(kept,1),S.walk(kept,-1,"corner"),S.turn(kept),S.goTo(kept,"station"),S.goTo(kept,"nowhere"),S.detour(S.close(kept))]){ assert.equal(s.mark,"cafe"); assert.equal(s.goal,"gym"); }
});
test("turning around moves the doors to the other hand and names the next sign (742)",()=>{
  S.doors.forEach((door,at)=>{
    const ahead=S.around({at,face:1}), back=S.around(S.turn({at,face:1}));
    assert.notEqual(ahead.side,back.side); assert.notEqual(ahead.way,back.way);
    assert.equal(ahead.ahead,S.doors[at+1]?.id??null); assert.equal(back.ahead,S.doors[at-1]?.id??null);
    assert.ok(S.signs[door.id],door.id+" has words for its sign"); assert.ok(A.sign(door.id),door.id+" has a sign to draw");
  });
  assert.equal(new Set(Object.values(S.signs)).size,S.doors.length);
});
test("the way to a door gets shorter with every step toward it, and says when it is behind (744)",()=>{
  assert.equal(S.toGo({at:2}),null);
  for(let at=0;at<S.doors.length;at++) S.doors.forEach((door,goal)=>{
    const face=goal>=at?1:-1, far=S.toGo({at,face,goal:door.id});
    assert.equal(far.count,Math.abs(goal-at)); assert.equal(far.doors.length,far.count);
    if(!far.count) return;
    assert.equal(far.doors.at(-1),door.id); assert.equal(far.behind,false); assert.equal(S.toGo({at,face:-face,goal:door.id}).behind,true);
    assert.equal(S.toGo(S.walk({at,face,goal:door.id},face)).count,far.count-1);
  });
});
test("nobody walks through a closed sidewalk, and going around gets past it (745)",()=>{
  for(let at=0;at<S.doors.length;at++) for(const face of [1,-1]) for(const goal of [undefined,"bus","home","gym"]) for(const by of ["door","corner"]){
    let s=S.close({at,face,goal}); const note=[at,face,goal,by].join(" ");
    assert.ok(S.isClosed(s),note);
    const way=s.at<=s.closed?1:-1, side=x=>x.at<=x.closed;
    for(let i=0;i<S.doors.length&&s.note!=="closed";i++) s=S.walk(s,way,by);
    assert.equal(s.note,"closed",note); assert.equal(side(s),way>0,note+": still on this side");
    const past=S.detour(s); assert.notEqual(side(past),side(s),note); assert.equal(Math.abs(past.at-s.at),1); assert.equal(past.note,"around");
    // Going back is always possible, unless the street ends there.
    const back=S.walk(s,-way); assert.ok(back.note!=="closed",note);
  }
  assert.deepEqual(S.detour({at:4}),{at:4},"nothing to go around");
});
test("a stop on the way keeps the place someone was going to (746)",()=>{
  for(const [from,stop,to] of [["home","bankbranch","gym"],["cafe","station","library"],["bus","home","theater"]]){
    const plan=M.withStop(from,stop,to), at=plan.path.indexOf(stop);
    assert.equal(plan.path[0],from); assert.equal(plan.path.at(-1),to); assert.ok(at>0); assert.ok(plan.stop);
    assert.deepEqual(plan.path,[...M.way(from,stop),...M.way(stop,to).slice(1)]);
    assert.equal(plan.steps.at(-1).at,to); for(const s of plan.steps) assert.doesNotMatch(s.text,/undefined|the my/);
  }
  // A stop where someone already is, where they are going, or nowhere, is no stop.
  for(const stop of ["cafe","gym","","moon"]) assert.deepEqual(M.withStop("cafe",stop,"gym"),{path:M.way("cafe","gym"),steps:M.directions("cafe","gym"),stop:null});
});
test("two people can compare how far a place is, the same both ways (747)",()=>{
  for(const a of S.doors) for(const b of S.doors) assert.equal(M.legs(a.id,b.id),M.legs(b.id,a.id),a.id+" "+b.id);
  assert.equal(M.legs("cafe","cafe"),0); assert.ok(M.friends.length>=3);
  for(const [name,home] of M.friends) assert.ok(P.names.includes(name)&&S.doors.some(d=>d.id===home),name);
});
test("the map key holds every place once, and a closer look shows each place in full (748, 749)",()=>{
  assert.deepEqual(M.keys.flatMap(k=>k.places).sort(),S.doors.map(d=>d.id).sort());
  const quarters=Object.keys(M.parts).filter(p=>p!=="all"), shown=new Set();
  for(const part of quarters){
    const [,right,down]=M.parts[part], here=S.doors.filter((_,i)=>M.inPart(i,part)); assert.ok(here.length>=4,part);
    S.doors.forEach((d,i)=>{ if(!M.inPart(i,part)) return; shown.add(d.id); const p=M.place(i);
      const x=p.x*M.ZOOM-right*(M.ZOOM-1)*100, y=p.y*M.ZOOM-down*(M.ZOOM-1)*100; assert.ok(x>8&&x<92&&y>8&&y<94,d.id+" in "+part+" "+x+","+y); });
  }
  assert.equal(shown.size,S.doors.length); assert.ok(S.doors.every((_,i)=>M.inPart(i,"all")));
});
