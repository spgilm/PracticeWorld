/** The photo walk: bounded picture areas, permission before photographing a neighbor, and memories kept as they were. */
const test=require("node:test"), assert=require("node:assert/strict"), photo=require("../src/photo-walk.js"), album=require("../src/album.js"), pet=require("../src/pet-care.js");
test("all three picture regions are bounded and invalid places cannot be captured",()=>{
  assert.deepEqual([0,239,240,479,480,720].map(photo.frameAt),["left","left","center","center","right","right"]);
  for(const x of [-1,721,NaN,"240",null]) assert.equal(photo.frameAt(x),null);
  assert.equal(photo.capture("private photo","left"),null);
});
test("photos of a neighbor need permission and refusal cannot be bypassed",()=>{
  assert.equal(photo.capture("Garden","center"),null);
  assert.equal(photo.capture("Garden","center","yes"),null);
  assert.equal(photo.capture("Town square","center",true),null);
  assert.deepEqual(photo.capture("Garden","center",true).cast,["Mei"]);
  assert.deepEqual(photo.capture("Town square","left").cast,[]);
  assert.deepEqual(photo.capture("Lakeside","center").cast,[]);
});
test("walk frames survive cleaning and replacement without altering old memories",()=>{
  const date=new Date(2026,11,23), old={key:"event:a",setting:"home",cast:["Player"],caption:"At home",date:"2026-11-30"};
  let list=album.add([old],photo.capture("Lakeside","right"),date);
  list=album.add(list,photo.capture("Arts center","center",true),date);
  list=album.add(list,photo.capture("Lakeside","right"),date);
  assert.equal(list.length,3);
  assert.deepEqual(list[0],{...photo.capture("Lakeside","right"),date:"2026-12-23"});
  assert.deepEqual(list[2],old);
  assert.deepEqual(album.clean(list),list);
  assert.deepEqual(album.clean([{...list[0],frame:["right"]},{...list[0],frame:"outside"}]),[]);
});
test("six companions retain old saved fields and can choose space without any penalty",()=>{
  for(const kind of pet.kinds) {
    const saved=pet.choose(pet.fresh(),kind);
    let room=pet.roomStart();
    let next=pet.roomAction(room,"pet"); room=next.room;
    assert.equal(next.care,"pet");
    const p=pet.care(saved,next.care,new Date(2026,11,23)).state;
    assert.equal(p.kind,kind); assert.equal(p.careDays.length,1); assert.equal(p.plays,0);
    room=pet.roomAction(room,"brush").room;
    room=pet.roomAction(room,"play").room;
    assert.equal(room.away,true);
    assert.equal(pet.roomAction(room,"play").care,null);
    assert.equal(pet.roomAction(room,"sit").care,null);
    assert.deepEqual(pet.roomAction(room,"invite").room,pet.roomStart());
    assert.deepEqual(pet.clean(p),p);
  }
});
