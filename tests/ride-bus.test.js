/** Travel training routes, seat choices and recovery with no clock. */
"use strict";
const test=require("node:test"), assert=require("node:assert/strict");
const R=require("../src/ride-bus.js"), T=require("../src/travel.js");

for(const [round,trip] of R.trips.entries()){
  if(trip.changes) continue;
  for(const miss of [false,true]) test("bus "+trip.route+(miss?" after passing my stop":" to my stop"),()=>{
    let state=R.start(round);
    /** Gives one answer and goes on. */
    const tap=id=>{
      const result=R.choose(state,id);
      assert.notEqual(result.state,state,result.note);
      state=result.state;
    };
    /** A choice that gives a hint and stays on the same step. */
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
    assert.deepEqual(state,R.start((round+1)%R.trips.length));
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
test("on the day things change, the goal stays Grocery Store all the way (521–525)",()=>{
  const round=R.trips.findIndex(t=>t.changes);
  for(const wheels of [false,true]){
    let state=R.start(round,wheels);
    /** Gives one answer and goes on. */
    const tap=id=>{ const result=R.choose(state,id); assert.ok(!result.note,id+": "+result.note); state=result.state; };
    /** A choice that gives a hint and stays on the same step. */
    const stays=(id,note)=>{ const result=R.choose(state,id); assert.equal(result.state,state,id); if(note) assert.match(result.note,note); };
    /** The goal of the ride stays the same. */
    const goal=()=>assert.equal(R.view(state).goal,"Grocery Store");
    // 521: the old stop has no bus to board today. The sign or a driver says where to go.
    assert.equal(state.step,"moved"); goal();
    for(const id of ["watch","board","pay","ride"]) stays(id);
    stays("watch",/corner/);
    tap("ask"); assert.match(R.view(state).words,/corner today/);
    tap("follow"); assert.equal(state.step,"stop"); assert.match(R.view(state).words,/corner stop/);
    tap("watch");
    // 522: the first 7 goes the other way. Getting on is refused, letting it go keeps the same goal.
    assert.equal(R.view(state).end,"Bank"); assert.equal(R.view(state).right,false);
    stays("board",/to Bank/); goal();
    tap("wait"); assert.equal(R.view(state).end,"Job Center"); goal();
    if(wheels){
      // 524: both chair spaces are taken on this bus and stay taken. Asking or waiting are the ways on.
      assert.equal(R.view(state).full,true);
      stays("board",/chair spaces are taken/);
      tap("ask"); assert.match(R.view(state).words,/stay taken/);
      stays("board",/chair spaces are taken/);
      tap("wait"); assert.equal(state.step,"stop"); goal();
      tap("watch");
    }
    assert.equal(R.view(state).full,false); assert.equal(R.view(state).words,"Bus 7 to Job Center is here. This is your bus.");
    tap("board"); tap("pay"); tap("seat");
    // 523 and 525: the sign is dark, the driver says the stop and it is already requested.
    assert.match(R.view(state).words,/dark.*Next stop, Grocery Store.*Someone else rings/);
    stays("ring",/already lit/); stays("ride",/stops at Grocery Store/);
    tap("ready"); assert.equal(state.step,"door"); assert.equal(R.view(state).here,"Grocery Store");
    tap("off"); assert.equal(R.view(state).words,"You got off at Grocery Store."); assert.equal(state.missed,false);
    tap("next"); assert.deepEqual(state,R.start(0,wheels));
  }
  // Someone who walks never meets a full bus: there is room to stand.
  assert.equal(R.start(round).roomy,true);
});