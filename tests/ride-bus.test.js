/** Travel training routes, seat choices and recovery with no clock. */
"use strict";
const test=require("node:test"), assert=require("node:assert/strict");
const R=require("../src/ride-bus.js"), T=require("../src/travel.js");

for(const [round,trip] of R.trips.entries()){
  for(const miss of [false,true]) test("bus "+trip.route+(miss?" after passing my stop":" to my stop"),()=>{
    let state=R.start(round);
    const tap=id=>{
      const result=R.choose(state,id);
      assert.notEqual(result.state,state,result.note);
      state=result.state;
    };
    const stays=id=>assert.equal(R.choose(state,id).state,state);
    const route=T.routes[trip.route].stops;
    assert.equal(R.view(state).here,T.stops[trip.from]);
    assert.ok(T.routes[trip.first].stops.includes(trip.from));
    tap("watch");
    if(trip.first!==trip.route){
      stays("board"); tap("wait");
    }
    assert.equal(state.bus,trip.route);
    const arrival=state;
    for(let i=0;i<2;i++){
      tap("wait");
      assert.equal(state.step,"stop");
      assert.equal(state.index,arrival.index);
      assert.equal(R.view(state).here,T.stops[trip.from]);
      assert.equal(R.view(state).goal,T.stops[trip.to]);
      assert.equal(state.missed,false);
      assert.match(R.view(state).words,/when you’re ready/);
      for(const action of ["wait","board","pay","ride","ring"]) stays(action);
      tap("watch");
      assert.deepEqual(state,arrival);
    }
    tap("board"); stays("ride"); tap("pay");
    if(trip.taken) stays("usual");
    const choice=miss?"pole":trip.taken?"seat":"usual";
    tap(choice);
    assert.equal(state.position,choice);
    for(let i=route.indexOf(trip.from)+1;i<route.indexOf(trip.to);i++){
      assert.equal(R.view(state).next,T.stops[route[i]]);
      stays("ring"); tap("ride");
    }
    assert.equal(R.view(state).next,T.stops[trip.to]);
    if(miss){
      tap("ride");
      assert.equal(R.view(state).words,"That was "+T.stops[trip.to]+", your stop. It’s OK. Ring now, and get off at the next one.");
      stays("ride");
    }
    const before=state.index;
    tap("ring"); stays("off");
    assert.equal(state.index,before);
    tap("ride"); tap("off");
    assert.equal(R.view(state).here,T.stops[route[route.indexOf(trip.to)+Number(miss)]]);
    assert.equal(state.missed,miss);
    assert.equal(state.step,"done");
    tap("next");
    assert.deepEqual(state,R.start((round+1)%2));
  });
}

test("someone with a wheelchair picks a place for their chair, on every ride",()=>{
  let state=R.start(0,true); const tap=id=>{ state=R.choose(state,id).state; };
  tap("watch"); assert.equal(R.view(state).words,"Bus 1 is here. You need bus 7.");
  tap("wait"); assert.equal(R.view(state).words,"Bus 7 is here. This is your bus.");
  tap("board"); tap("pay"); assert.equal(R.view(state).words,"Pick a place for your chair.");
  tap("usual"); tap("ring"); tap("ride"); tap("off"); tap("next");
  assert.equal(state.wheels,true);
  tap("watch"); tap("board"); tap("pay"); assert.match(R.view(state).words,/^Your usual place is taken/);
  assert.equal(R.choose(state,"usual").note,"Someone is here. Try another place.");
});
