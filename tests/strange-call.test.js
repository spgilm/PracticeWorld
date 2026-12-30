/** Recognize an unexpected request, stop without replying and get help after a mistake. */
"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const { start, view, choose } = require("../src/strange-call.js");

/** Follow an accepted path and guard against accidentally treating a hint as progress. */
function take(state, ids) {
  for (const id of ids.split(" ")) {
    const next = choose(state, id);
    assert.equal(next.note, undefined, state.step + " / " + id);
    state = next.state;
    assert.ok(view(state).words);
  }
  return state;
}

/** A hint keeps the same picture and the same choices. */
function hint(state, id, reason) {
  const next = choose(state, id);
  assert.equal(next.state, state);
  assert.match(next.note, reason);
}

test("ignore the call, hang up in silence or check using a trusted number",()=>{
  const message=take(start(),"let");
  assert.match(view(message).words,/leaves a message/);
  assert.deepEqual(take(message,"next"),start(1));
  const caller=take(start(),"answer");
  hint(caller,"tell",/PIN private.*hang up/);
  const ended=take(caller,"hang");
  assert.match(view(ended).words,/without saying a word/);
  assert.deepEqual(take(ended,"stop next"),start(1));
  for(const action of ["hang","ask"]){
    const check=take(caller,action);
    hint(check,"back",/fake.*number on your card/);
    assert.match(view(take(check,"card")).words,/your card/);
    assert.deepEqual(take(check,"card next"),start(1));
  }
});

test("a prize needs no gift card, and either response lets me block the next text",()=>{
  hint(start(1),"buy",/real prize costs nothing/);
  for(const choice of ["delete","show"]){
    const again=take(start(1),choice);
    assert.match(view(again).words,/same text/);
    for(const action of ["block","help"]){
      assert.match(view(take(again,action)).words,/block that number/);
      assert.deepEqual(take(again,action+" next"),start(2));
    }
  }
});

test("the player contacts their bank in every recovery, with or without a helper",()=>{
  const shared=start(2), first=take(shared,"trust");
  hint(first,"wallet",/Call your bank now/);
  assert.match(view(take(shared,"bank")).words,/bank stops the card/);
  for(const path of ["bank trust","trust bank","bank later"]){
    const mail=take(shared,path);
    assert.equal(mail.step,"mail");
    const end=take(mail,"wallet");
    assert.match(view(end).words,/right thing by telling/);
    assert.deepEqual(take(end,"next"),start());
  }
});

test("no real-looking numbers, dialer links or requests for secrets on a practice card",()=>{
  const {walk}=require("../scripts/draw-steps.js");
  for(const step of walk("strangeCall")){
    assert.doesNotMatch([step.label,step.words,step.message,...step.targets.map(t=>t.name)].join(" "),/\d{4}|(?:tel|sms):/);
    assert.doesNotMatch(step.art,/<(?:input|textarea|a)\b|>[^<]*\d{4}/i);
    assert.doesNotMatch(step.message,/PIN|\d/);
  }
});
test("someone who was asked for help stays until the end of that round, and nobody comes along uninvited",()=>{
  const {start,choose}=require("../src/strange-call.js");
  /** Goes through a round with these answers. */
  const go=(round,steps)=>steps.split(" ").reduce((state,id)=>choose(state,id).state,start(round));
  for(const [round,steps] of [[0,"answer ask"],[0,"answer ask card"],[1,"show"],[1,"show block"],[1,"delete help"],[2,"trust"],[2,"trust bank wallet"],[2,"bank trust"]])
    assert.equal(go(round,steps).together,true,steps);
  for(const [round,steps] of [[0,"answer hang"],[0,"answer hang stop"],[1,"delete block"],[2,"bank later wallet"]]) assert.ok(!go(round,steps).together,steps);
  assert.ok(!go(0,"answer ask stop next").together);
});
