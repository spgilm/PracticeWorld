/** Walk it yourself first: every offer leads from a real course to a real activity, and starts where its question makes sense. */
"use strict";
const test=require("node:test"), assert=require("node:assert/strict"), fs=require("node:fs"), path=require("node:path");
const walk=require("../src/walk-first.js"), academy=require("../src/staff-academy.js"), loader=require("../src/loader.js");
/** The text of a file in the project. */
const read=f=>fs.readFileSync(path.join(__dirname,"..",f),"utf8"), doors=read("src/doors.js");
const rules={openCheckIn:"check-in",openFirstShift:"first-shift",openPayCheckout:"pay-checkout",openRideBus:"ride-bus",openLaundryTrip:"laundry-trip",openJoinIn:"join-in",openElevator:"elevator",openStrangeCall:"strange-call",openHaircut:"haircut",openOrder:"order-counter",openSmokeAlarm:"smoke-alarm",openMyDoor:"at-my-door",openInterviewDay:"interview-day",openPlanMeeting:"plan-meeting",openLoudWork:"loud-work",openShouldAnswer:"should-answer",openLendMoney:"lend-money",openLostPhone:"lost-phone",openShareScreen:"share-screen",openFairDay:"fair-day",openLetMeTry:"let-me-try",openOtherHelper:"other-helper"};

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

test("the bus goes with transportation and the first elevator ride with stepping back",()=>{
  assert.equal(walk.for("scams").round,2);
  assert.equal(walk.for("transport").tile,"ride-bus");
  assert.equal(walk.for("stepping-back").tile,"elevator");
  assert.equal(walk.for("stepping-back").round,undefined);
  assert.equal(walk.for("emergency-prep").round,2);
  assert.equal(require("../src/plan-meeting.js").rounds[walk.for("decisions").round],"Sign here");
  assert.equal(require("../src/loud-work.js").rounds[walk.for("deescalation").round],"A break, now");
  assert.equal(require("../src/should-answer.js").rounds[walk.for("social-media").round],"A picture of me");
  assert.equal(require("../src/lend-money.js").rounds[walk.for("boundaries").round],"Again");
  assert.equal(require("../src/lost-phone.js").rounds[walk.for("assistive-tech").round],"I’m out without it");
  assert.equal(require("../src/share-screen.js").rounds[walk.for("tech-help").round],"A message pops up");
  assert.equal(require("../src/fair-day.js").rounds[walk.for("person-centered").round],"The lights go on");
  assert.equal(require("../src/let-me-try.js").rounds[walk.for("mobility").round],"Someone takes my arm");
  assert.equal(require("../src/other-helper.js").rounds[walk.for("staff-changes").round],"I pick my helper");
  assert.equal(require("../src/smoke-alarm.js").rounds[walk.for("fire-safety").round],"Real smoke");
});
test("nobody acts out a disability: the activity about a talker opens no staff course",()=>{
  for(const w of Object.values(walk.courses)) assert.notEqual(w.tile,"broken-talker");
});
test("a staff walkthrough emits no player history, and closing it restores normal play",t=>{
  const hobby=require("../src/ui-hobby-play.js"),seen=[];
  const preview={dataset:{}};
  const doc=globalThis.document,events=globalThis.practiceEvents;
  t.after(()=>{
    if(doc===undefined) delete globalThis.document; else globalThis.document=doc;
    if(events===undefined) delete globalThis.practiceEvents; else globalThis.practiceEvents=events;
  });
  globalThis.practiceEvents={emit:(name,data)=>seen.push([name,data])};
  globalThis.document={querySelector:selector=>selector.includes("[data-walk-first]")&&selector.includes("[open]") ? preview : null};
  for(const {tile} of Object.values(walk.courses)){
    preview.dataset.walkTrip=tile;
    hobby.played(tile);
  }
  assert.deepEqual(seen,[]);
  hobby.played("fishing");
  globalThis.document.querySelector=()=>null;
  hobby.played("first-shift");
  assert.deepEqual(seen,[["game-tried",{id:"fishing"}],["game-tried",{id:"first-shift"}]]);
});

test("the staff questions work for a yes to Alex and for a player who leaves the library activity early",()=>{
  const limit=walk.for("boundaries"), phone=walk.for("assistive-tech");
  assert.match(limit.ask,/if you were working as support staff/);
  assert.match(limit.about,/Alex is your friend.*don’t lend or borrow money/);
  assert.match(phone.ask,/could help you get home without your phone/);
  assert.match(phone.about,/words as well as numbers.*Ask what they want/);
});

test("the staff questions still work after keeping a message private, resting or declining both helpers",()=>{
  assert.match(walk.for("tech-help").ask,/would you like.*private message/);
  assert.match(walk.for("person-centered").ask,/would you like a friend/);
  assert.match(walk.for("mobility").ask,/offer you help/);
  assert.match(walk.for("staff-changes").ask,/before they help you/);
});
test("Andre can ask for just the sign-in page, decide about saving and end the help himself",()=>{
  const nodes=academy.courses.find(c=>c.id==="tech-help").scenario.nodes;
  assert.match(nodes.another.choices[0].label,/just the sign-in page/);
  assert.match(nodes.another.choices[0].feedback,/give it back/);
  assert.match(nodes.lost.text,/step away/);
  assert.match(nodes.steps.choices.find(c=>c.next==="saved").label,/Ask if he wants/);
  assert.match(nodes.saved.text,/all I need today/);
  assert.doesNotMatch(JSON.stringify(nodes),/only Andre’s thumb|won’t need you/);
});

test("a course still reaching the same number must reach the same situation too",()=>{
  const {opening,walks}=require("../scripts/activity-list.js");
  const lift=require("../src/elevator.js"), index=walk.for("emergency-prep").round;
  const changed={...lift,rides:[...lift.rides].reverse()};
  assert.equal(changed.start(index).round,index);
  assert.notEqual(opening(changed,index),opening(lift,index));
  assert.notEqual(opening({...lift,start:r=>({round:r,step:"inside"})},index),opening(lift,index));
  assert.equal(walks().length,Object.keys(walk.courses).length);
});
