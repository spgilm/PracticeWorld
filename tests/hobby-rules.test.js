"use strict";
/** Fishing, mini golf and bowling (src/hobby-rules.js): every hole can be finished, every fish can be met, and pins fall the same way each time. */
const test=require("node:test"), assert=require("node:assert/strict");
const R=require("../src/hobby-rules.js");
const [straight,corner,rock,beach,stream,mill]=R.holes;
/** Whether a point is inside the edge of a golf hole. */
const inside=(hole,[x,y])=>{ let odd=false; hole.edge.forEach(([ax,ay],i)=>{ const [bx,by]=hole.edge[(i+1)%hole.edge.length]; if(ay>y!==by>y&&x<((bx-ax)*(y-ay))/(by-ay)+ax) odd=!odd; }); return odd; };

test("golf: a ball stops where someone taps, and the flag is a good place to tap",()=>{
  const r=R.hit(straight,straight.start,[210,250]);
  assert.ok(Math.hypot(r.end[0]-210,r.end[1]-250)<6,String(r.end)); assert.equal(r.in,false);
  assert.equal(R.hit(straight,straight.start,straight.cup).in,true);
  assert.deepEqual(R.hit(straight,[200,200],[200,200]).end,[200,200]);
  // The same tap always does the same thing.
  assert.deepEqual(R.hit(rock,rock.start,[90,60]),R.hit(rock,rock.start,[90,60]));
});
test("golf: the ball never leaves the grass and never goes through a rock or a wall",()=>{
  for(const hole of R.holes) for(let a=0;a<360;a+=9) for(const d of [60,200,420]){
    const to=[hole.start[0]+d*Math.cos(a*Math.PI/180),hole.start[1]+d*Math.sin(a*Math.PI/180)], r=R.hit(hole,hole.start,to);
    for(const p of r.path){
      assert.ok(inside(hole,p),hole.name+" "+a+" "+d+" at "+p);
      for(const [x,y,size] of hole.rocks||[]) assert.ok(Math.hypot(p[0]-x,p[1]-y)>size,hole.name+" rock");
    }
  }
});
test("golf: every hole can be finished in four hits or fewer by following the hints",()=>{
  for(const hole of R.holes){
    let ball=hole.start, hits=0, r;
    do { r=R.hit(hole,ball,R.idea(hole,ball)); ball=r.end; hits++; } while(!r.in&&hits<6);
    assert.ok(r.in&&hits<=4,hole.name+": "+hits);
  }
  for(const hole of R.holes){ const [x,y]=R.idea(hole,hole.start); assert.ok(x>0&&x<420&&y>0&&y<460,"a hint can be tapped"); }
});
test("golf: water gives the ball back, sand slows it, and the windmill lets it through",()=>{
  const wet=R.hit(stream,stream.start,stream.cup);
  assert.equal(wet.splash,true); assert.deepEqual(wet.end,stream.start);
  assert.equal(R.hit(stream,[264,300],[264,150]).splash,false,"the bridge is dry");
  const slow=R.hit(beach,[150,392],[150,150]); assert.ok(slow.end[1]>170,"stopped in the sand at "+slow.end);
  const through=R.hit(mill,[210,392],[210,240]); assert.ok(through.end[1]<190,"came out at "+through.end);
  assert.ok(R.hit(mill,[100,392],[100,60]).end[1]>250,"the wall is solid");
});
test("bowling: pins only fall, a strike is possible, and nobody has to be lucky",()=>{
  for(let aim=-20;aim<=20;aim+=2){
    const r=R.roll(R.all,aim), down=r.down.map(d=>d.pin);
    assert.equal(new Set(down).size,down.length); assert.deepEqual([...down,...r.left].sort((a,b)=>a-b),R.all);
    for(const [x] of r.ball) assert.ok(Math.abs(x)<=R.LANE-R.BOWL+0.01,"the bumpers keep the ball on the lane");
  }
  assert.equal(R.roll(R.all,R.aimFor(R.all)).left.length,0);
  assert.ok(R.roll(R.all,15).down.length<8); assert.deepEqual(R.roll(R.all,3),R.roll(R.all,3));
  assert.deepEqual(R.roll([],0).down,[]);
  // One pin alone can always be hit.
  for(const pin of R.all) assert.deepEqual(R.roll([pin],R.aimFor([pin])).left,[],"pin "+pin);
  assert.ok(R.friendAims.some(a=>R.roll(R.all,a).left.length)&&R.friendAims.length===10,"Morgan misses some, too");
});
test("fishing: everyone in the lake can be met, new ones first",()=>{
  const met={}; for(let day=0;day<12;day++) for(const [spot] of R.spots) for(const dark of [false,true]){ const id=R.bite(spot,met,dark); met[id]=(met[id]||0)+1; }
  for(const id of Object.keys(R.fish)) assert.ok(met[id],id);
  const seen=new Set(); let one={}; for(let i=0;i<4;i++){ const id=R.bite("dock",one); one={...one,[id]:1}; seen.add(id); } assert.equal(seen.size,4);
  assert.equal(R.bite("middle",{},true),"bullhead"); assert.notEqual(R.bite("middle",{},false),"bullhead");
  for(const [id,,x,y,home] of R.spots){ assert.equal(R.spotAt(x,y)[0],id); for(const f of home) assert.ok(R.fish[f]||f==="boot",f); }
});
test("what is kept is checked when it is read",()=>{
  /** A pretend browser storage, so nothing real is saved. */
  const store=text=>({getItem:()=>text});
  const empty={fish:{},holes:[],strikes:0};
  for(const text of [null,"{no","[]","7",'{"fish":[],"holes":"x","strikes":-2}']) assert.deepEqual(R.load(store(text)),empty,String(text));
  assert.deepEqual(R.load(store('{"fish":{"perch":3,"shark":9,"bass":"2"},"holes":[4,0,99],"strikes":2}')),{fish:{perch:3},holes:[0,4],strikes:2});
  const kept={}; R.save({setItem:(k,v)=>{ kept[k]=v; }},{fish:{perch:1},holes:[1],strikes:0}); assert.deepEqual(JSON.parse(kept[R.KEY]),{fish:{perch:1},holes:[1],strikes:0});
});
