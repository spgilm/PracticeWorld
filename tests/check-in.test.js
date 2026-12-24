/** Clinic visit alternatives, private replies, waiting and permission. */
"use strict";
const test=require("node:test"), assert=require("node:assert/strict");
const C=require("../src/check-in.js");

/** A valid path has no correction prompts. */
function follow(state,ids){
  for(const id of ids.split(" ")){
    const next=C.choose(state,id);
    assert.equal(next.note,undefined,id+": "+next.note);
    assert.notEqual(next.state,state,id);
    state=next.state;
  }
  return state;
}
function stays(state,id,words){
  const next=C.choose(state,id);
  assert.equal(next.state,state);
  assert.match(next.note,words);
}

test("either way of sharing, and either waiting place, work with or without a chair",()=>{
  for(const wheels of [true,false]){
    const arrive=C.start(0,wheels);
    stays(arrive,"chair",/desk/);
    if(wheels) assert.doesNotMatch(C.choose(arrive,"chair").note,/sit|stand/i);
    for(const name of ["say","card"]) for(const birth of ["say","write"]) for(const wait of ["chair","plant"]){
      const rosa=follow(arrive,["desk",name,birth,wait].join(" "));
      assert.equal(rosa.place,wait);
      assert.equal(rosa.wheels,wheels);
      stays(rosa,"go",/not my name/);
      assert.deepEqual(follow(rosa,"wait go next"),C.start(1,wheels));
    }
  }
});

test("wait once and decide again, keep waiting, ask, find quiet or come another day",()=>{
  const long=C.start(1,true), later=follow(long,"wait");
  assert.equal(later.step,"long");
  assert.notEqual(C.view(later).words,C.view(long).words);
  assert.equal(follow(later,"wait").step,"called");
  for(const from of [long,later]){
    const time=follow(from,"ask");
    assert.match(C.view(time).words,/20 more/);
    for(const place of ["here","quiet"]){
      const call=follow(time,place);
      assert.equal(call.place,place);
      assert.deepEqual(follow(call,"go next"),C.start(2,true));
    }
    const day=follow(time,"day");
    assert.match(C.view(day).words,/new date/);
    assert.deepEqual(follow(day,"next"),C.start(2,true));
  }
});

test("explain before signing and leave the choice with the player",()=>{
  const form=C.start(2);
  stays(form,"sign",/ask before you sign/);
  const decide=follow(form,"ask");
  assert.match(C.view(decide).words,/test results to your doctor/);
  for(const [id,words] of [["sign",/You sign/],["trust",/haven’t signed/],["no",/unsigned/]]){
    const finish=follow(decide,id);
    assert.match(C.view(finish).words,words);
    assert.deepEqual(follow(finish,"next"),C.start());
  }
});
