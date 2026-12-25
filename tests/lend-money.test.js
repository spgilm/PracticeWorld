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
