/** A haircut does not need a spoken yes or a reason to stop. */
"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const { start, view, choose } = require("../src/haircut.js");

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

test("saying it, showing it or asking for a trim all lead to a separate decision about clippers",()=>{
  for(const method of ["photo","say","little"]){
    const tools=take(start(),method);
    assert.match(view(tools).words,/buzz/);
    const sample=choose(tools,"hear");
    assert.equal(sample.preview,true);
    assert.equal(sample.state,tools);
    assert.match(sample.heard,/hasn’t started/); assert.match(sample.heard,/still choose/);
    for(const option of ["yes","scissors"]){
      const end=take(tools,option);
      assert.equal(end.ending,option);
      assert.equal(choose(tools,option).preview,undefined);
      assert.deepEqual(take(end,"next"),start(1));
    }
  }
});
test("a hand signal stops the haircut before anyone asks about a break",()=>{
  const ear=start(1);
  hint(ear,"still",/raise your hand/);
  for(const signal of ["hand","stop"]){
    const paused=take(ear,signal);
    assert.match(view(paused).words,/Tomas stops/);
    for(const choice of ["rest","headphones","more"]){
      const end=take(paused,choice);
      assert.match(view(end).words,choice==="more"?/ear alone/:/ready/);
      if(choice==="headphones") assert.equal(view(end).message,"I’ll let you know when I’m ready.");
      assert.deepEqual(take(end,"next"),start(2));
    }
  }
});
test("the stop card works without raising a hand or choosing a break",()=>{
  const ear=start(1);
  assert.match(choose(ear,"still",true).note,/stop card/);
  const paused=choose(ear,"hand",true).state;
  assert.equal(paused.step,"pause");
  assert.match(view(paused).words,/stop card\. Tomas stops/);
  assert.match(view(choose(ear,"stop",true).state).words,/You say stop/);
  for(const choice of ["rest","headphones","more"]) assert.equal(take(paused,choice).ending,choice);
});
test("a polite answer does not agree to more cutting",()=>{
  for(const reply of ["fine","say"]){
    const finish=take(start(2),reply);
    assert.equal(finish.step,"finish");
    assert.match(view(finish).words,/stop here/);
    if(reply==="fine")assert.match(view(finish).words,/Are you sure/);
    for(const id of ["even","stop"]){
      const end=take(finish,id);
      assert.match(view(end).words,id==="stop"?/Tomas stops/:/evens it out/);
      assert.deepEqual(take(end,"next"),start());
    }
  }
});

test("a cancelled preview cannot start after a delayed audio resume or continue after choosing",async t=>{
  const context=globalThis.AudioContext, previous=globalThis.soundFx;
  t.after(()=>{
    if(context===undefined) delete globalThis.AudioContext; else globalThis.AudioContext=context;
    if(previous===undefined) delete globalThis.soundFx; else globalThis.soundFx=previous;
  });
  let wake,starts=0,stops=0;
  const ramp={setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){}};
  globalThis.AudioContext=class {
    state="suspended";
    currentTime=0;
    resume(){return new Promise((done,fail)=>{wake=(ok=true)=>{
      if(!ok)return fail(new Error("Audio disabled"));
      this.state="running";done();
    };});}
    createOscillator(){
      return {frequency:ramp,connect:node=>node,start(){starts++;},stop(at){if(at===undefined){stops++;this.onended();}}};
    }
    createGain(){return {gain:ramp,connect(){}};}
  };
  const fx=require("../src/sound-fx.js");
  /** Plays the sound of the clippers, which can be stopped. */
  const sample=controller=>fx.play("clippers",{asked:true,signal:controller.signal});
  let blocked=0;
  const denied=new AbortController();
  assert.equal(fx.play("clippers",{asked:true,signal:denied.signal,blocked:()=>blocked++}),true);
  wake(false);
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal(blocked,1);
  assert.equal(starts,0);
  const late=new AbortController();
  assert.equal(sample(late),true);
  late.abort();
  wake();
  await Promise.resolve();
  assert.equal(starts,0);
  const current=new AbortController();
  assert.equal(sample(current),true);
  assert.equal(starts,1);
  current.abort();
  assert.equal(stops,1);
  assert.equal(sample(current),false);
  assert.equal(starts,1);
});

test("pointing to a length is only a preview, and a cape change gives no permission to cut (631–634)",()=>{
  const mirror=start(3);
  assert.deepEqual(take(start(2),"say stop mirror"),mirror);
  assert.equal(take(mirror,"chin change ears keep change chin").length,"chin");
  assert.equal(take(mirror,"leave").ending,"uncut");
  for(const length of ["ears","chin"]) for(const top of ["keep","trim"]) for(const signal of ["word","card"]){
    const cape=take(mirror,[length,top,signal].join(" "));
    hint(cape,"cut",/Nothing has been cut/);
    for(const action of ["off","loose"]){
      const ready=take(cape,action);
      assert.match(view(ready).words,action==="off"?/takes off/:/loosens/);
      assert.ok(view(ready).words.includes("Sides to your "+length));
      assert.match(view(ready).words,top==="keep"?/Leave the top alone/:/Trim the top/);
      const rest=take(ready,signal);
      assert.match(view(rest).words,/scissors down.*Nothing has been cut/);
      assert.match(view(take(rest,"leave")).words,/without a cut/);
      const comb=take(rest,"cut comb");
      hint(comb,signal==="card"?"word":"card",/comb/);
      const stopped=take(comb,signal);
      assert.match(view(stopped).words,signal==="word"?/say stop.*comb down/:/show the card.*comb down/);
      assert.deepEqual(take(stopped,"finish next"),start());
    }
  }
});

test("check privately, finish or ask for one more trim to the sides (632, 635)",()=>{
  const alone=take(start(3),"ears keep card loose cut check alone");
  assert.match(view(alone).words,/yourself.*to your ears.*top is unchanged/);
  assert.match(view(take(alone,"finish")).words,/finish here.*to your ears/);
  const adjusted=take(alone,"adjust");
  assert.match(view(adjusted).words,/above your ears.*top is unchanged/);
  hint(adjusted,"adjust",/above your ears/);
  assert.deepEqual(take(adjusted,"next"),start());
});
