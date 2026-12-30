/** Washer choices, soap, waiting and getting help without being charged again. */
"use strict";
const test=require("node:test"), assert=require("node:assert/strict");
const L=require("../src/laundry-trip.js");

/** A valid path has no correction prompts. */
function follow(state,ids){
  for(const id of ids.split(" ")){
    const next=L.choose(state,id);
    assert.equal(next.note,undefined,id+": "+next.note);
    assert.notEqual(next.state,state,id);
    state=next.state;
  }
  return state;
}
/** A choice that gives a hint and stays on the same step. */
function stays(state,id,words){
  const next=L.choose(state,id);
  assert.equal(next.state,state);
  assert.match(next.note,words);
}

test("only the empty drum can take my clothes, and one cap is enough",()=>{
  const room=L.start();
  assert.deepEqual(L.view(room).machines.slice(2,5),["running","full","empty"]);
  stays(room,"running",/running.*empty/);
  stays(room,"full",/Someone’s clothes.*empty/);
  const soap=follow(room,"empty");
  assert.equal(L.view(soap).machines[4],"mine");
  stays(soap,"bottle",/One cap.*Too much soap/);
  stays(soap,"pay",/one cap/);
  const card=follow(soap,"cap");
  assert.match(L.view(card).words,/card/);
  assert.equal(L.view(follow(card,"pay")).machines[4],"running");
});

test("I choose when to check, dry, fold or pack, and when to go on",()=>{
  const washing=follow(L.start(),"empty cap pay");
  for(const choice of ["read","music"]){
    const waiting=follow(washing,choice);
    assert.match(L.view(waiting).words,choice==="music"?/headphones/:/read/);
    assert.equal(L.view(waiting).machines[4],"running");
    stays(waiting,"dryer",/Check/);
    const clean=follow(waiting,"check");
    assert.equal(L.view(clean).machines[4],"washed");
    const dry=follow(clean,"dryer");
    assert.equal(L.view(dry).machines[4],"empty");
    for(const finish of ["fold","home"]){
      const packed=follow(dry,finish);
      assert.match(L.view(packed).words,finish==="fold"?/fold/:/home as they are/);
      assert.deepEqual(follow(packed,"next"),L.start(1));
    }
  }
});

test("Ray frees washer 4 when the other washers are in use",()=>{
  const busy=L.start(1);
  assert.deepEqual(L.view(busy).machines,["running","running","running","full","running","running"]);
  stays(busy,"take",/aren’t yours.*Ask/);
  const free=follow(busy,"ask");
  assert.equal(L.view(free).machines[3],"empty");
  const mine=follow(free,"use");
  assert.equal(L.view(mine).machines[3],"mine");
  assert.deepEqual(follow(mine,"next"),L.start(2));
});

test("the first payment carries over to a different washer, and Again resets the room",()=>{
  const stuck=L.start(2);
  assert.equal(L.view(stuck).machines[4],"stuck");
  stays(stuck,"pay",/Don’t pay twice.*Tell/);
  const charge=follow(stuck,"tell");
  assert.match(L.view(charge).words,/charge on your card.*didn’t wash/);
  // 553: a refund gives the money back with no wash; moving the payment washes today, once.
  const refund=follow(charge,"refund");
  assert.match(L.view(refund).words,/money back.*refund.*no wash/);
  assert.equal(L.view(refund).machines[2],"running");
  const swap=follow(charge,"move");
  assert.match(L.view(swap).words,/payment to washer 3/);
  assert.equal(L.view(swap).machines[2],"empty");
  const done=follow(swap,"use");
  assert.equal(L.view(done).machines[2],"running");
  assert.match(L.view(done).words,/paid just once/);
  assert.equal(L.view(done).last,false);
  assert.deepEqual(follow(done,"next"),L.start(3));
});
test("two loads: one today and one for later, a scarf that isn’t mine, the token and busy dryers (551, 552, 554, 555)",()=>{
  const sort=L.start(3);
  assert.match(L.view(sort).words,/two baskets.*towel.*shirt/);
  for(const [load,other] of [["towels","shirts"],["shirts","towels"]]){
    const scarf=follow(sort,load);
    assert.equal(scarf.load,load);
    stays(scarf,"basket",/isn’t yours.*out of your basket/);
    for(const where of ["ray","found"]){
      const washing=follow(scarf,where);
      assert.equal(washing.scarf,where);
      const token=follow(washing,"back");
      assert.match(L.view(token).words,/token says 5/);
      for(const n of ["3","4"]) stays(token,n,new RegExp("Washer "+n+" is someone else’s. It stays shut"));
      const dryers=follow(token,"5");
      assert.match(L.view(dryers).words,/Both dryers are busy/);
      for(const end of ["wait","home"]){
        const done=follow(dryers,end);
        // Neither way washes again, and the other basket waits.
        assert.doesNotMatch(L.view(done).words,/wash/i);
        assert.match(L.view(done).words,new RegExp("Your "+other+" are still in their basket for another day"));
        assert.equal(L.view(done).last,true);
        assert.deepEqual(follow(done,"next"),L.start());
      }
    }
  }
  const art=require("../scripts/draw-steps.js").walk("laundryTrip").find(s=>/two baskets/.test(s.words)).art;
  assert.match(art,/>Towels</); assert.match(art,/>Shirts</);
});
test("the player’s striped clothes are drawn wherever they are, and nobody else’s are (887)",()=>{
  const steps=require("../scripts/draw-steps.js").walk("laundryTrip");
  /** How many of the player's things are in the picture. */
  const mine=w=>{ const s=steps.find(x=>x.words.startsWith(w)); assert.ok(s,w); return (s.art.match(/<!--prop:mine-->/g)||[]).length; };
  for(const w of ["You need an empty washer","Your clothes are in. This washer","The wash is done","Your clothes are warm and dry","Your clothes are in washer 4"]) assert.ok(mine(w)>0,w);
  for(const w of ["All the washers are full","Ray moves the clothes to a basket"]) assert.equal(mine(w),0,w);
  assert.match(steps.find(x=>x.words.startsWith("The wash is done")).art,/<!--prop:mine-->[^]*?stroke="white"/);
});
