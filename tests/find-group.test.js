/** I can’t find my group. The meeting place is remembered, getting help is optional, and only approval uses the speaker. */
"use strict";
const test=require("node:test"), assert=require("node:assert/strict");
const trip=require("../src/find-group.js"), {start,view,choose,places}=trip;
const walk=require("./trip-paths.js")(trip), {take,reach}=walk;

test("every round has words to show and a way on, including when opened directly",()=>{
  walk.everyStep(s=>{
    assert.equal(choose(s,"stray").state,s);
    if(s.step!=="preview") assert.equal(choose(s,"send").state,s);
    if(s.step!=="done") assert.ok(view(s).message.length<=90);
  });
  /** Every way a round can end. */
  const ends=round=>[...new Set(reach(round).map(s=>s.ending).filter(Boolean))].sort();
  assert.deepEqual(ends(0),["card","none","photo"]);
  assert.deepEqual(ends(1),["cue","leave","rest","together"]);
  assert.deepEqual(ends(2),["cancel","quiet","send","wait"]);
});
test("both landmarks work with a card, a photo or nothing, even after asking Nia",()=>{
  for(const spot of ["whale","clock"]) for(const cue of ["card","photo","none"]) for(const ask of ["","ask "]){
    const apart=take(start(),ask+spot+" "+cue+" next");
    assert.deepEqual(apart,start(1,spot,cue));
    const signs=take(apart,"signs"), v=view(signs);
    assert.ok(v.words.includes(places[spot])&&v.message.includes(places[spot]));
    assert.equal(v.words.includes("your card"),cue==="card");
    assert.equal(v.words.includes("your photo"),cue==="photo");
    const other=spot==="whale"?"clock":"whale", hint=choose(signs,other);
    assert.equal(hint.state,signs);
    assert.ok(hint.note.includes(places[spot])&&hint.note.includes(places[other]));
    assert.ok(view(take(signs,spot)).words.includes(places[spot]));
    assert.equal(take(signs,"desk").step,"desk");
    const closed=take(signs,spot+" leave next");
    assert.equal(closed.spot,spot);
    assert.ok(view(closed).words.includes(places[spot]));
    assert.deepEqual(take(closed,"wait next"),start());
  }
});
test("pointing, asking for company, and waiting all work with no reminder or text",()=>{
  for(const path of ["desk point","desk walk tell","desk walk rosa","desk here","signs desk point","text desk here","text meet check","text meet switch","text fossils retry","text fossils desk point"]){
    const found=take(start(1,"clock","none"),path);
    assert.equal(found.step,"found",path);
    for(const end of ["rest","leave"]) assert.equal(take(found,end).ending,end);
    assert.equal(take(found,"stay").step,"again");
  }
});
test("a draft never announces anything, and both private alternatives remain available",()=>{
  const closed=start(2), draft=take(closed,"hear"), words=trip.announcement.join(" ");
  assert.ok(view(draft).words.includes(words));
  assert.doesNotMatch(words,/Nia|Omar|@|[0-9]/);
  for(const s of [closed,draft]){
    assert.match(view(take(s,"wait")).words,/No announcement/);
    assert.match(view(take(s,"quiet")).words,/in private/);
  }
  assert.match(view(take(draft,"send")).words,/Ready\?/);
  assert.match(view(take(draft,"send go")).words,/without your name/);
  const called=view(take(draft,"send cancel")).words;
  assert.match(called,/microphone down/); assert.doesNotMatch(called,/reads the message/);
});
test("the picture, the words to read, and the desk use the same plan",()=>{
  const steps=require("../scripts/draw-steps.js").walk("findGroup","power-chair");
  const drafts=steps.filter(s=>s.words.includes("Rosa shows you the words first"));
  assert.ok(drafts.length);
  for(const s of drafts) for(const line of trip.announcement) assert.ok(s.art.includes(">"+line+"<"));
  const signs=steps.filter(s=>s.words.includes("Which sign points"));
  assert.ok(signs.length>=6);
  for(const s of signs){
    assert.deepEqual(Array.from(s.targets,t=>t.id),["whale","clock","desk"]);
    for(const t of s.targets) assert.ok(t.y<=90&&t.y+t.h>=420,"both sign and label are inside the tap area");
  }
});
test("Nia remembered the other place, so the two compare before either moves (516)",()=>{
  for(const cue of ["card","photo","none"]){
    const mixed=take(start(1,"whale",cue),"text meet");
    assert.equal(mixed.step,"mixup"); assert.match(view(mixed).words,/the big clock.*Nobody moves yet/);
    assert.match(view(take(mixed,"check")).words,/You all meet by the blue whale/);
    const switched=take(mixed,"switch");
    assert.equal(switched.spot,"clock"); assert.match(view(switched).words,/OK, the big clock/);
  }
});
test("a text that doesn’t send keeps the plan, and Nia doesn’t answer it (517)",()=>{
  const failed=view(take(start(1,"clock","card"),"text fossils"));
  assert.match(failed.words,/Not sent.*still agreed to meet by the big clock/);
  assert.doesNotMatch(failed.words,/writes|says Nia/);
  assert.deepEqual(failed.choices.map(([id])=>id),["retry","desk"]);
});
test("Rosa hands over to Lee, and the player says the place or lets Rosa pass it on (518)",()=>{
  assert.match(view(take(start(1,"whale","card"),"desk walk")).words,/Lee will go with you/);
  assert.match(view(take(start(1,"whale","card"),"desk walk tell")).words,/You tell Lee: the blue whale/);
  assert.match(view(take(start(1,"whale","card"),"desk walk rosa")).words,/Rosa tells Lee/);
});
test("back together, everyone gets the same new meeting time or they stay together (520)",()=>{
  const again=take(start(1,"clock","card"),"desk here stay");
  assert.match(view(again).words,/moon rocks together/);
  assert.match(view(take(again,"cue")).words,/the big clock at 3.*all three of you/);
  assert.match(view(take(again,"together")).words,/No new meeting place/);
});
