/** Lending to friends is optional. A practice call can be private, with help, or followed by a conversation. */
"use strict";
const test=require("node:test"), assert=require("node:assert/strict");
const trip=require("../src/lend-money.js"), {start,view,choose,balance}=trip;
const walk=require("./trip-paths.js")(trip), {take}=walk;

test("every offered choice except giving away the card moves on, with a message that never asks for a secret",()=>{
  walk.everyStep(state=>{
    const v=view(state);
    assert.doesNotMatch(v.message||"",/PIN|\d{4}/i);
    for(const [id] of v.choices||[]){
      const next=choose(state,id);
      if(id!=="give"){
        assert.equal(next.note,undefined,id);
        assert.notDeepEqual(next.state,state);
      }
    }
  });
});
test("asking Sam about Friday leaves both answers open and never commits to a loan",()=>{
  const answer=take(start(),"when");
  assert.match(view(answer).words,/Friday/);
  assert.deepEqual(view(answer).choices.map(c=>c[0]),["yes","no"]);
  assert.match(view(take(answer,"yes")).words,/write down.*\$3 back on Friday/);
  assert.doesNotMatch(view(take(start(),"yes")).words,/Friday/);
  for(const way of ["no","when no"]){
    const kept=take(start(),way);
    assert.match(view(kept).words,/keep your \$3/);
    assert.deepEqual(take(kept,"next"),start(1));
    assert.match(view(start(1)).words,/Alex, still owes/);
  }
});
test("a real yes changes the wallet, not the ticket price. Pressure leaves no and time open",()=>{
  const ask=start(1), yes=take(ask,"yes");
  assert.equal(balance(ask),25);
  assert.equal(balance(yes),25-20);
  assert.match(view(yes).words,/\$5 left.*\$10/);
  for(const path of ["first","no"]){
    const pushed=take(ask,path);
    assert.match(view(pushed).words,/thought we were friends/);
    assert.match(view(take(pushed,"firm")).words,/friend can hear no/);
    assert.match(view(take(pushed,"time")).words,/decide later/);
    for(const end of ["time","firm"]) assert.equal(balance(take(pushed,end)),25);
  }
});
test("the card stays with the player. A different day starts with no assumption about Casey",()=>{
  const s=start(2), blocked=choose(s,"give");
  assert.equal(blocked.state,s);
  assert.match(blocked.note,/Keep your card and PIN.*go together/);
  assert.match(view(take(s,"together")).words,/pay for your own/);
  assert.match(view(take(s,"no")).words,/keep your card/);
  const missing=take(s,"no later");
  assert.deepEqual(missing,take(s,"together later"));
  assert.match(view(missing).words,/Another day.*\$12.*right away/);
  assert.doesNotMatch(view(missing).words,/Casey/);
});
test("reporting the charge uses the bank’s phone number on the card, with help only by choice",()=>{
  const missing=take(start(2),"no later");
  for(const path of ["bank","trust bank","trust alone"]){
    const report=view(take(missing,path)).words;
    assert.match(report,/number on your card/);
    assert.match(report,/right away/);
    assert.match(report,/didn’t spend that \$12/);
    assert.doesNotMatch(report,/refund|money back/i);
  }
  assert.match(view(take(missing,"bank trust")).words,/Now you tell Lee/);
  assert.doesNotMatch(view(take(missing,"bank private")).words,/Lee/);
  assert.match(view(take(missing,"trust alone")).words,/gives you space/);
});
test("a press from another turn has no effect",()=>walk.strayPress(1,"give"));
test("a part that comes back is counted apart from what is left (576)",()=>{
  const part=take(start(3),"lend");
  assert.deepEqual(trip.loan(part),{back:4,left:5});
  assert.equal(trip.loan(part).back+trip.loan(part).left,trip.LUNCH);
  for(const end of ["ok","write","when"]){
    const words=view(take(part,end)).words;
    assert.match(words,/\$4/); assert.match(words,/\$5/); assert.doesNotMatch(words,/\$9/);
  }
});
test("a gift is picked before the money is handed over, and nothing is owed on Friday (577)",()=>{
  const ask=start(3);
  assert.deepEqual(view(ask).choices.map(c=>c[0]),["lend","gift","no"]);
  const friday=take(ask,"gift");
  assert.deepEqual(trip.loan(friday),{back:0,left:0});
  assert.match(view(friday).words,/It was a gift.*owes you nothing/);
  for(const end of ["welcome","sit"]) assert.doesNotMatch(view(take(friday,end)).words,/\$/);
  assert.match(view(take(ask,"no")).words,/keep your \$9/);
});
test("when a friend drops out, the new share is shown again before anyone pays (578)",()=>{
  const share=start(4), after=take(share,"ok");
  assert.deepEqual(trip.plan(share),{price:2400,people:3,share:800});
  assert.match(view(after).message,/\$12 each/);
  assert.match(view(take(after,"one")).message,/\$7\.50 each/);
  assert.deepEqual(trip.plan(after),{price:2400,people:2,share:1200});
  assert.match(view(after).words,/Alex can’t come.*\$12 each.*Nobody has paid yet/);
  assert.match(view(take(after,"one")).words,/One game is \$15.*\$7\.50 each.*Nobody has paid yet/);
  assert.match(view(take(share,"less")).words,/\$15.*\$5 each/);
  walk.everyStep((state,round)=>{
    if(round!==4) return;
    const {price,people,share}=trip.plan(state);
    assert.ok(Number.isInteger(share)); assert.equal(share*people,price,"the shares add up at "+state.step);
  });
  assert.match(view(take(after,"later")).words,/Nobody paid/);
});
