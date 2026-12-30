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
/** A choice that gives a hint and stays on the same step. */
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
    assert.deepEqual(follow(finish,"next"),C.start(3));
  }
});

// ── Rounds 4 to 7 (581–590) ──
const words=state=>C.view(state).words;
/** Every state someone can reach in a round, and what each choice says when it stays. */
function reach(round){
  const seen=new Map(), todo=[C.start(round,true)];
  while(todo.length){
    const state=todo.pop(), key=JSON.stringify(state);
    if(seen.has(key)) continue;
    seen.set(key,state);
    if(state.step!=="done") for(const [id] of C.view(state).choices) todo.push(C.choose(state,id).state);
  }
  return [...seen.values()];
}
test("every step of the later rounds has words, two or three answers and something to show, and each end leads on",()=>{
  for(let round=3;round<C.rounds.length;round++){
    const states=reach(round), ends=states.filter(s=>s.step==="done");
    assert.ok(ends.length>=2,C.rounds[round]);
    for(const s of states){
      const v=C.view(s);
      assert.ok(v.words); assert.doesNotMatch(v.words,/undefined|wrong|should have/i); assert.equal(s.wheels,true);
      if(s.step!=="done"){ assert.ok(v.choices.length>=2&&v.choices.length<=3,s.step); assert.ok(v.message.length<=90,s.step); }
    }
    for(const s of ends) assert.deepEqual(follow(s,"next"),C.start((round+1)%C.rounds.length,true));
  }
});
test("the newer letter counts, and a time is only sure once Dana says yes",()=>{
  const letters=C.start(3);
  stays(letters,"old",/sent first/);
  const asked=follow(letters,"new other friday");
  assert.match(words(asked),/isn’t yours yet.*still Thursday at 4:00/);
  assert.match(words(follow(asked,"wait")),/Yes\. Friday at 10:00 is yours/);
  // Keeping the old time, or calling later, leaves the visit in the letter.
  assert.match(words(follow(asked,"keep nobody")),/Thursday at 4:00/);
  for(const way of ["new later","new other later"]) assert.match(words(follow(letters,way)),/Until then, your visit is Thursday at 4:00/);
});
test("the interpreter is asked separately, and the time can wait for that answer",()=>{
  const both=follow(C.start(3),"new other monday wait interpreter");
  assert.match(words(both),/don’t know yet/);
  assert.match(words(follow(both,"hold")),/Monday at 1:00.*isn’t sure yet/);
  assert.match(words(follow(both,"open")),/no new time yet/);
});
test("the first ride stays until the later one is sure",()=>{
  for(const way of ["change","wait change"]){
    const asked=follow(C.start(4),way);
    assert.match(words(asked),/3:00 ride is still yours/);
    assert.match(words(follow(asked,"text")),/Yes\. 4:00 to 4:30/);
    assert.match(words(follow(asked,"keep")),/You make your ride/);
  }
});
test("Dana comes to the chosen place with the chosen sign, and a private question waits until Lena is out or welcome",()=>{
  for(const spot of ["window","door"]) for(const how of ["number","name"]){
    const turn=follow(C.start(5),"picture "+how+" "+spot);
    assert.match(words(turn),new RegExp("comes to the "+spot)); assert.equal(/holds up a 7/.test(words(turn)),how==="number");
    for(const lena of ["start","alone"]){ const q=follow(turn,lena); assert.match(words(q),/Lena.*waits outside.*just for you/); for(const end of ["answer","why","pass"]) assert.ok(words(follow(q,end))); }
    const all=follow(turn,"all"); assert.match(words(all),/Is it OK if Lena hears it/); assert.ok(!C.view(all).choices.some(([id])=>id==="answer"));
  }
});
test("the corrected name goes along, and each form has its own answer",()=>{
  const right=follow(C.start(6),"show");
  stays(right,"look",/Every letter is the same/);
  assert.match(words(follow(right,"yes")),/“Robin Hall” is on the forms/);
  const line={yes:n=>"You signed form "+n+".",no:n=>"You said no to form "+n+".",copy:n=>"Form "+n+" is a copy to read at home. You haven’t decided, and it isn’t signed."};
  for(const one of Object.keys(line)) for(const two of Object.keys(line)) assert.equal(words(follow(right,"yes "+one+" "+two)),line[one](1)+" "+line[two](2));
});
