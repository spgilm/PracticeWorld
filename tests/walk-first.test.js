/** Walk it yourself first: every offer leads from a real course to a real activity, and starts where its question makes sense. */
"use strict";
const test=require("node:test"), assert=require("node:assert/strict"), fs=require("node:fs"), path=require("node:path");
const walk=require("../src/walk-first.js"), academy=require("../src/staff-academy.js"), loader=require("../src/loader.js");
const read=f=>fs.readFileSync(path.join(__dirname,"..",f),"utf8"), doors=read("src/doors.js");
const rules={openCheckIn:"check-in",openFirstShift:"first-shift",openPayCheckout:"pay-checkout",openRideBus:"ride-bus",openLaundryTrip:"laundry-trip",openJoinIn:"join-in",openElevator:"elevator",openStrangeCall:"strange-call"};

test("each offer has a course, a tile with the same name, and something that opens it",()=>{
  assert.ok(Object.keys(walk.courses).length>=8);
  for(const [id,w] of Object.entries(walk.courses)){
    assert.ok(academy.courses.some(c=>c.id===id),id+" is not a course");
    assert.ok(doors.includes('["'+w.tile+'", "'+w.title+'",'),w.tile+" is not a tile named "+w.title);
    assert.ok(doors.includes("() => "+w.open+"()"),w.open+" opens nothing");
    assert.match(w.ask,/\?$/); assert.doesNotMatch(w.about,/\?/);
  }
  assert.equal(walk.for("no-such-course"),null); assert.equal(walk.for("toString"),null);
});
test("an offer that names a round opens an activity that can start there",()=>{
  for(const w of Object.values(walk.courses)){
    const file=rules[w.open]; assert.ok(file,w.open);
    const src=read("src/ui-"+file+".js");
    if(w.round===undefined) continue;
    assert.ok(src.includes("function "+w.open+"(round)"),w.open+" takes no round");
    const trip=require("../src/"+file+".js");
    assert.equal(trip.start(w.round).round,w.round);
  }
});
test("the questions wait in every staff language, and no course has to wait for them",()=>{
  assert.ok(loader.lazy.staffLanguage.includes("src/staff-lang-walk.js"));
  const ui=read("src/ui-staff-academy.js");
  assert.match(ui,/you can skip it/); assert.doesNotMatch(read("src/walk-first.js"),/localStorage|practiceEvents/);
});
