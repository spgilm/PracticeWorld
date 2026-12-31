"use strict";
/** When a message, a call or a setting goes wrong (roadmap items 681–695), and the new rounds of three picture trips (686–688, 696–700). */
const test=require("node:test"), assert=require("node:assert/strict");
const mixups=require("../src/mixups.js"), phone=require("../src/phone-changes.js");
const everything=[...mixups.all,...phone.all];
/** Follows choices that are really on the screen. */
const take=(practice,path)=>path.split(" ").filter(Boolean).reduce((state,id)=>{ const next=practice.choose(state,id); assert.equal(next.note,undefined,practice.id+" "+id); return next.state; },practice.start());
/** What is on the screen after these choices. */
const after=(id,path)=>{ const p=mixups.find(id)||phone.find(id); return p.view(take(p,path)); };
/** Every state someone can reach. */
const reach=practice=>{ const seen=new Map(), todo=[practice.start()]; while(todo.length){ const s=todo.pop(), key=JSON.stringify(s); if(seen.has(key)) continue; seen.set(key,s); for(const [id] of practice.view(s).choices) todo.push(practice.choose(s,id).state); } return [...seen.values()]; };
/** The words of the messages someone else could have got: what is mine and went out. */
const delivered=view=>view.log.filter(m=>m.who==="You"&&/^Delivered/.test(m.mark)).map(m=>m.text);

test("every practice has plain words and up to four choices, ends more than one way, and always starts the same",()=>{
  assert.equal(new Set(everything.map(p=>p.id)).size,12);
  for(const p of everything){
    const states=reach(p), ends=new Set(states.filter(s=>s.step==="done").map(s=>s.ending)); assert.ok(ends.size>=2,p.id);
    for(const s of states){
      const v=p.view(s); assert.ok(v.words&&v.words.split(" ").length<=28,p.id+": "+v.words); assert.doesNotMatch(JSON.stringify(v),/undefined|NaN|wrong!|should have/); assert.equal(v.choices.length===0,s.step==="done",p.id);
      assert.ok(v.choices.length<=4,p.id); assert.equal(new Set(v.choices.map(c=>c[1])).size,v.choices.length); const stray=p.choose(s,"nothing"); assert.equal(stray.state,s); assert.equal(stray.note,v.words);
    }
    const first=JSON.stringify(p.start()); reach(p); assert.equal(JSON.stringify(p.start()),first);
  }
});
test("nothing here can send, sign in or ask for a code: no address, no number, no field",()=>{
  const fs=require("fs"), path=require("path"), code=["mixups","ui-mixups","phone-changes","ui-phone-changes"].map(f=>fs.readFileSync(path.join(__dirname,"../src",f+".js"),"utf8")).join("\n");
  assert.doesNotMatch(code,/fetch\(|XMLHttp|sendBeacon|getUserMedia|navigator\.share|localStorage|el\("(input|textarea)"|https?:/);
});

test("another Sam means an empty box, so words for one never go to the other (681)",()=>{
  assert.equal(after("two-sams","work type").draft.length>0,true); const other=after("two-sams","work type switch"); assert.equal(other.draft,""); assert.equal(other.to.about,"From bowling"); assert.ok(!other.choices.some(([id])=>id==="send"));
  assert.deepEqual(delivered(after("two-sams","bowling type send")),["What time do we bowl?"]); assert.match(after("two-sams","work type send").words,/Sam from work/); assert.equal(delivered(after("two-sams","work type send stop")).length,1,"what went out stays there"); assert.deepEqual(delivered(after("two-sams","work type stop")),[]);
});
test("a message that waited is delivered once, however often someone tries again (682)",()=>{
  for(const path of ["move","again move","again again again move"]) assert.equal(delivered(after("outbox",path)).length,1,path); assert.match(after("outbox","again move").words,/only once/);
  assert.equal(after("outbox","again").log.length,1); assert.deepEqual(delivered(after("outbox","again")),[]); assert.deepEqual(after("outbox","again take").log,[]);
});
test("deleting on my phone doesn't take a message back from someone else (683)",()=>{
  const gone=after("wrong-person","delete"); assert.match(gone.words,/Pat’s phone still has it/); assert.equal(gone.log[0].mark,"Deleted on this phone only"); assert.ok(gone.log.some(m=>m.who==="Pat"));
  assert.match(after("wrong-person","delete sorry").log.map(m=>m.text).join(" "),/Please ignore that/); assert.deepEqual([after("wrong-person","sorry dana").to.name,delivered(after("wrong-person","sorry dana")).length],["Dana",1]);
});
test("who can see it and who gets it are always the same, also after going back (684)",()=>{
  const one=mixups.find("one-only");
  for(const s of reach(one)){ const v=one.view(s), alone=v.to.name==="Andre"; assert.match(v.to.seen,alone?/^Only Andre/:/^4 people/); for(const m of v.log.filter(x=>x.who==="You")) assert.equal(m.mark,alone?"Delivered to Andre":"Delivered to 4 people"); if(!alone) assert.doesNotMatch(JSON.stringify([v.log,v.draft||""]),/tired/,"the reason stays with Andre"); }
  const back=after("one-only","alone back"); assert.equal(back.draft,undefined); assert.equal(back.to.name,"Game night"); assert.match(back.words,/isn’t here/);
});
test("a picture that didn't go out can be sent again or put in words (685)",()=>{
  assert.equal(after("no-picture","").log[0].mark,"The picture didn’t go out"); assert.equal(after("no-picture","again").log.filter(m=>m.pic).length,1); assert.equal(after("no-picture","again").log.find(m=>m.pic).mark,"Delivered"); assert.match(after("no-picture","tell").log.at(-1).text,/love to see/); assert.match(after("no-picture","tell later").words,/Words can be enough/);
});
test("a caption and a typed time that don't agree lead to a question, and nobody has to hear the answer (689)",()=>{
  for(const path of ["cap ask","typed ask","ask"]) assert.match(after("caption",path).chat.at(-1).text,/^2:15/); for(const path of ["cap","typed"]) assert.match(after("caption",path).words,/Only one of them can be right/); assert.match(after("caption","cap").caption,/2:50/);
});
test("after a call drops nothing is shared until someone says yes again (690)",()=>{
  const call=mixups.find("dropped");
  for(const s of reach(call)){ const {on}=call.view(s); if(s.step!=="sharing") assert.equal(on.share,s.ending==="share",JSON.stringify(s)); }
  assert.deepEqual(after("dropped","drop").on,{mic:false,cam:false,share:false}); assert.equal(after("dropped","drop cam join").on.cam,true); assert.equal(after("dropped","drop join ask").on.share,false); assert.equal(after("dropped","drop join ask share").on.share,true);
});

test("a setting that moved has the same name in both menus, and looking changes nothing (691)",()=>{
  assert.ok(phone.menus.before.includes("Text size")&&phone.menus.display.includes("Text size")); assert.ok(!phone.menus.after.includes("Text size")&&!phone.menus.connections.includes("Text size"));
  assert.match(after("moved","connections").words,/changed nothing/); for(const path of ["display","search","connections display","connections search"]) assert.match(after("moved",path).words,/same name/); assert.equal(after("moved","display leave").sample.size,"medium"); assert.equal(after("moved","search larger").sample.size,"large");
});
test("a yes for one picture is for that one, and a second one needs its own (692)",()=>{
  assert.deepEqual(after("one-time","one").sees,["dog"]); assert.deepEqual(after("one-time","one more").sees,["dog"],"asking is not a yes"); assert.deepEqual(after("one-time","one more just").sees,["dog"]); assert.deepEqual(after("one-time","one more yes").sees,["dog","lake"]);
  assert.equal(after("one-time","all").sees.length,3); assert.deepEqual(after("one-time","all one").sees,["dog"]); for(const path of ["no","one print","one more yes print"]) assert.deepEqual(after("one-time",path).sees,[],path);
});
test("a way back in never asks anyone to type a code, and staying locked is an end, too (693)",()=>{
  for(const path of ["old","old other","leave","old leave"]) assert.equal(after("way-back",path).lock,"closed",path); for(const path of ["other dana","old other paper"]) assert.equal(after("way-back",path).lock,"open",path);
  for(const s of reach(phone.wayBack)) for(const [,label] of phone.wayBack.view(s).choices) assert.doesNotMatch(label,/\btype\b|\d{3}/i);
});
test("an old yes can't change anything, not even the newer setting (694)",()=>{
  assert.equal(after("too-late","soft").setting[1],"Loud","nothing changes before a yes"); assert.equal(after("too-late","soft yes").setting[1],"Soft"); assert.equal(after("too-late","soft later press").setting[1],"Loud");
  assert.equal(after("too-late","soft later buzz press").setting[1],"Only buzz"); assert.equal(after("too-late","soft later press buzz press leave").setting[1],"Only buzz"); assert.equal(after("too-late","soft later").old,true);
});
test("going back from a new look brings back the text and the colors, both of them (695)",()=>{
  const plain={size:"medium",strong:false}; assert.deepEqual(after("new-look","size strong").sample,{size:"large",strong:true}); assert.deepEqual(after("new-look","size strong back").sample,plain); assert.deepEqual(after("new-look","size size").sample,plain); assert.deepEqual(after("new-look","strong keep").sample,{size:"medium",strong:true}); assert.ok(!after("new-look","").choices.some(([id])=>id==="keep"));
});

/** Walks a picture trip. The rounds before the new ones keep their numbers. */
const trip=file=>{ const T=require("../src/"+file+".js"); return {T,...require("./trip-paths.js")(T)}; };
test("the first three rounds of each trip keep their places, and the new ones come after",()=>{
  for(const [file,names] of [["share-screen",["Show Nia the movies","A message pops up","A stranger wants to look"]],["should-answer",["A parcel for me?","Someone wants my code","A picture of me"]],["lost-phone",["It was right here","I’m out without it","Someone has my phone?"]]]) assert.deepEqual(trip(file).T.rounds.slice(0,3),names);
});
test("Nia sees my mail only when I share the whole screen, and her face says what she sees (686)",()=>{
  const {T,take}=trip("share-screen"); assert.match(T.view(take(T.start(3),"mail")).words,/still sees only the movies/); assert.match(T.view(take(T.start(3),"mail whole")).words,/sees your mail, too/); for(const way of ["mail whole film ask","ask","mail ask"]) assert.match(T.view(take(T.start(3),way)).words,/nothing else/); assert.equal(take(T.start(3),"mail whole face").ending,"face");
});
test("someone new on a call changes nothing by itself: sharing can stop first and start again (687)",()=>{
  const {T,take}=trip("share-screen"); for(const way of ["cover","who cover","keep cover","who keep cover"]) assert.match(T.view(take(T.start(4),way)).words,/Nobody sees them now/); for(const end of ["both","talk","alone"]) assert.equal(take(T.start(4),"cover "+end).ending,end); assert.equal(take(T.start(4),"keep same").ending,"same");
});
test("Nia is asked first and presses last (688)",()=>{
  const {T,take,reach}=trip("share-screen"), first=T.choose(T.start(5),"tell"), offered=take(T.start(5),"offer"), pushed=T.choose(offered,"take"); assert.deepEqual(first.state,T.start(5)); assert.match(first.note,/ask if she wants help/); assert.equal(pushed.state,offered); assert.match(pushed.note,/press it herself/);
  for(const s of reach(5).filter(x=>x.step==="done")) assert.match(T.view(s).words,/herself/); assert.equal(take(T.start(5),"wait longer").ending,"longer","she may not need any help");
});
test("a picture of two people needs two answers, and a no is kept (696)",()=>{
  const {T,take,reach}=trip("should-answer"); assert.ok(!T.view(take(T.start(3),"one")).choices.some(([id])=>id==="post"||id==="nia"),"one yes isn't enough"); const both=take(T.start(3),"one both"), posted=T.choose(both,"post"); assert.equal(posted.state,both); assert.match(posted.note,/Kwame said no/);
  for(const s of reach(3).filter(x=>["show","nia"].includes(x.ending))) assert.match(T.view(s).words,/with Nia|Kwame isn’t in it/); for(const way of ["keep","one keep","both keep","both cut keep"]) assert.equal(take(T.start(3),way).ending,"keep");
});
test("fewer people from now on is not the same as nobody having seen it (697)",()=>{
  const {T,take}=trip("should-answer"); assert.match(T.view(take(T.start(4),"few")).words,/From now on.*Nine people saw it before/); assert.match(T.view(take(T.start(4),"few nine")).words,/can’t open it now.*may have a copy/); for(const way of ["gone","few gone","few nine gone"]) assert.match(T.view(take(T.start(4),way)).words,/may remember/);
});
test("without a voice there are three ways to say it, time to answer, and something to talk with until then (698)",()=>{
  const {T,take}=trip("lost-phone"); for(const how of ["strip","paper","hands"]) for(const pick of ["blue","star"]) for(const end of ["dana","board","sit"]) assert.equal(take(T.start(3),how+" "+pick+" yes "+end).ending,end); assert.match(T.view(take(T.start(3),"strip blue no")).words,/Take your time/);
  const {reach}=trip("lost-phone"); for(const s of reach(3)) assert.doesNotMatch(T.view(s).words,/you (say|tell|sit down)/i);
});
test("two phones that look the same: a detail decides, nobody asks for a PIN, and a mismatch leaves both there (699)",()=>{
  const {T,take,reach}=trip("lost-phone"); for(const how of ["corner","photo"]){ assert.match(T.view(take(T.start(4),"first "+how)).words,/isn’t yours/); assert.equal(take(T.start(4),"first "+how+" leave").ending,"leave"); for(const way of ["first "+how+" other","second "+how,"closer "+how]) assert.match(T.view(take(T.start(4),way)).words,/Then it’s yours/); }
  assert.match(T.view(take(T.start(4),"closer unsure")).words,/keep them both safe/); for(const s of reach(4).filter(x=>x.step!=="done")) for(const [,tag,name] of T.view(s).choices) assert.doesNotMatch(tag+name,/PIN/);
});
test("each call after finding the phone is its own, and what is left stays on the list (700)",()=>{
  const {T,take}=trip("lost-phone"), start=T.start(5); assert.deepEqual(T.view(take(start,"nia")).choices.map(([id])=>id),["rosa","company","rest"]); assert.deepEqual(take(start,"nia company rest").told,["nia","company"]); assert.match(T.view(take(start,"nia rest")).words,/still open/);
  for(const way of ["rosa company nia","nia rosa company","company nia rosa"]) assert.match(T.view(take(start,way)).words,/last one on your list/); assert.deepEqual(T.start(5).told,[],"a new start has an empty list");
});
