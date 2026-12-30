/** Karaoke night keeps the song or the decision to sit out, including a quiet last song. */
"use strict";
const test=require("node:test"), assert=require("node:assert/strict");
const trip=require("../src/karaoke.js"), {start,view,songs,choose}=trip;
const walk=require("./trip-paths.js")(trip), {take,reach}=walk;
/** The answers that are offered now. */
const ids=state=>view(state).choices.map(([id])=>id);

test("no choice is wrong, and every round ends more than one way",()=>walk.noWrongAnswer());
test("the song from the first round is the one on the stage",()=>{
  for(const song of Object.keys(songs)) {
    const picked=take(start(),"songs "+song);
    assert.ok(view(picked).words.includes(songs[song].title));
    assert.equal(take(picked,"nia drink next").song,song);
    assert.equal(take(picked,"alone watch next minute duet").song,song);
  }
});
test("the lines on the screen are short enough to read",()=>{
  for(const {title,lines} of Object.values(songs)) for(const t of [title,...lines]) assert.ok(t.length<=22,t);
});
test("only someone still on the list gets a call, for every song and every way to sign up",()=>{
  const ends=reach(0).filter(s=>s.step==="done");
  assert.equal(ends.filter(s=>s.ending==="off").length,9);
  for(const end of ends){
    const next=take(end,"next");
    if(["watch","drink"].includes(end.ending)){
      assert.equal(next.step,"call");
      assert.match(view(next).words,/You’re next/);
      continue;
    }
    assert.equal(next.step,end.ending==="hall"?"company":"audience");
    assert.doesNotMatch(view(next).words+" "+view(next).message,/your turn|next|microphone|go up|stage|sing/i);
    for(const key of ["sing","duet","ready","minute","band"]) assert.equal(choose(next,key).state,next);
  }
});
test("a night at the table never needs a song, applause, feedback or a trip to the stage",()=>{
  for(const path of ["skip","songs slow alone off","songs fast nia off","songs funny shake off"]){
    const table=take(start(),path+" next table");
    assert.doesNotMatch(view(table).words,/sing|clap/);
    const last=take(table,"next listen");
    assert.equal(last.step,"last");
    assert.deepEqual(ids(last),["seat","door"]);
    assert.doesNotMatch(view(last).words,/how was I|you sing|clap/i);
    const seat=take(last,"seat");
    assert.match(view(seat).words,/watch the last song/);
    assert.deepEqual(take(seat,"next"),start());
  }
});
test("the hall stays quiet with or without company, including after changing my mind",()=>{
  for(const path of ["hall next hall","hall next together","skip next hall","songs funny shake off next hall","songs fast nia drink next pass hall"]){
    const quiet=take(start(),path+" next");
    assert.equal(quiet.step,"quiet");
    assert.equal(quiet.place,path.endsWith("together")?"together":"hall");
    assert.match(view(quiet).message,/staying in the hall/);
    assert.deepEqual(ids(quiet),["stay","wave"]);
    for(const key of ids(quiet)){
      const end=take(quiet,key);
      assert.match(view(end).words,/hall/);
      if(key==="stay") assert.doesNotMatch(view(end).words,/you wave|you sing|you clap/i);
      assert.deepEqual(take(end,"next"),start());
    }
  }
});
test("saying no works at the call, after waiting, and in the middle of a song",()=>{
  for(const path of ["pass table","ready table","minute table","ready sing hey stop","minute duet dance stop"]){
    const end=take(start(1),path);
    assert.equal(end.step,"done");
    assert.match(view(end).words,/table/);
    assert.doesNotMatch(view(end).words,/you sing|you wave|one more/i);
  }
});
test("Omar can do the singing and the player can stop playing",()=>{
  for(const when of ["ready","minute"]){
    const band=take(start(),"songs fast shake drink next "+when+" band");
    assert.match(view(band).words,/Omar sings/);
    assert.deepEqual(ids(band),["end","stop"]);
    assert.match(view(take(band,"stop")).words,/back to your table/);
  }
});
test("there is a way to be in the song without its words",()=>{
  const sing=take(start(1),"ready sing");
  assert.deepEqual(ids(sing),["la","hey","dance"]);
  assert.match(view(sing).choices[1][2],/sign it or press it/);
});
test("the loud song always has a quieter place, even on a direct visit",()=>{
  for(const s of reach(2)) if(s.step==="last") assert.ok(ids(s).includes("door"));
  assert.match(view(take(start(2),"cheer hands notes door")).words,/softer in the hall/);
  assert.match(view(take(start(2),"cheer join")).words,/sing along from your seat/);
  assert.match(view(take(start(2),"cheer clap loud")).words,/quieter in the hall/);
  assert.match(view(take(start(2),"hall stay")).words,/stay in the hall/);
});
test("a press that isn’t offered changes nothing",()=>walk.strayPress(0,"mic"));
