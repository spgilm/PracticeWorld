/** Karaoke night: the song goes along to the stage, nobody has to sing words, and every way to cheer is fine. */
"use strict";
const test=require("node:test"), assert=require("node:assert/strict");
const trip=require("../src/karaoke.js"), {start,view,songs}=trip;
const walk=require("./trip-paths.js")(trip), {take,reach}=walk;

test("no choice is wrong, and every round ends more than one way",()=>walk.noWrongAnswer());
test("the song from the first round is the one on the stage",()=>{
  for(const song of Object.keys(songs)) {
    assert.ok(view(take(start(),song)).words.includes(songs[song].title));
    assert.equal(take(start(),song+" nia drink next").song,song);
    assert.equal(take(start(),song+" alone watch next minute duet").song,song);
  }
});
test("the lines on the screen are short enough to read",()=>{
  for(const {title,lines} of Object.values(songs)) for(const t of [title,...lines]) assert.ok(t.length<=22,t);
});
test("saying no works before the list, at the stage and in the middle of a song",()=>{
  for(const [round,path] of [[0,"slow shake off"],[1,"minute table"],[1,"sing hey stop"]]) assert.equal(take(start(round),path).step,"done");
});
test("there is a way to be in the song without its words",()=>{
  const ids=view(take(start(1),"sing")).choices.map(([id])=>id);
  assert.deepEqual(ids,["la","hey","dance"]);
  assert.match(view(take(start(1),"sing")).choices[1][2],/sign it or press it/);
});
test("the loud song always has a quieter place",()=>{
  for(const s of reach(2)) if(s.step==="last") assert.ok(view(s).choices.some(([id])=>id==="door"));
  assert.match(view(take(start(2),"hands notes door")).words,/softer in the hall/);
});
test("a press that isn’t offered changes nothing",()=>walk.strayPress(0,"mic"));
