/** The signal changes on a choice. Checking the road and waiting for cars cannot be skipped. */
"use strict";
const test=require("node:test"), assert=require("node:assert/strict");
const C=require("../src/cross-street.js"), outside=require("../src/places-outdoors.js");

test("all four crossings and a fresh start, with no timed transitions",()=>{
  let state=C.start();
  for(let round=0;round<4;round++){
    assert.equal(state.round,round);
    assert.equal(C.view(state).walk,round===3);
    /** Gives one answer and goes on. */
    const tap=id=>{
      const result=C.choose(state,id);
      assert.notEqual(result.state,state,result.note);
      state=result.state;
    };
    tap("stop");
    assert.equal(C.view(state).walk,false);
    tap("press");
    const hand=C.view(state);
    assert.equal(hand.crowd,round===1);
    assert.equal(C.choose(state,"go").note,"The hand is lit. We wait.");
    assert.equal(C.choose(state,"go").state,state);
    tap("wait");
    assert.equal(C.view(state).walk,true);
    assert.notEqual(outside.draw("crossing","day","none","",undefined,hand),outside.draw("crossing","day","none","",undefined,C.view(state)));
    assert.equal(C.choose(state,"right").state,state);
    for(const id of ["left","right","left","check"]){
      assert.equal(C.choose(state,"go").state,state);
      tap(id);
    }
    if(round===2){
      assert.equal(C.view(state).car,"turning");
      assert.equal(C.choose(state,"go").state,state);
      tap("wait");
      assert.equal(C.view(state).car,"stopped");
    }
    tap("go");
    assert.ok(C.view(state).midway);
    assert.equal(C.choose(state,"go").state,state);
    for(const id of ["left","right","left","go"]) tap(id);
    assert.equal(C.view(state).across,true);
    if(round===3) assert.equal(C.view(state).words,C.finish);
    tap("next");
  }
  assert.deepEqual(state,C.start());
});
