"use strict";
/** Health tools, movement and Quiet space (roadmap items 141–150). */
const test=require("node:test");
const assert=require("node:assert/strict");
const B=require("../src/body-map.js"), H=require("../src/health-cards.js"), F=require("../src/food-labels.js"), C=require("../src/calm-plan.js"), V=require("../src/movement.js"), Q=require("../src/quiet-space.js"), props=require("../src/character-props.js");
const {allergiesFrom}=require("../src/recipes.js");

test("every body area has a name and a place on its side of the picture, and buttons don't overlap",()=>{
  assert.equal(new Set(B.areas.map(a=>a.name)).size,B.areas.length);
  for(const side of ["front","back"]){
    const here=B.areas.filter(a=>a.side===side); assert.ok(here.length>=9,side);
    for(const a of here){ assert.ok(a.x>=8&&a.x<=92&&a.y>=4&&a.y<=97,a.id);
      // On a 240 by 528 picture the dots are 44 across. Their centers stay at least 20 apart, so each has a clear middle.
      for(const b of here) if(a!==b) assert.ok(Math.hypot((a.x-b.x)*2.4,(a.y-b.y)*5.28)>=20,a.id+" and "+b.id); }
  }
});
test("the pain card reads as short sentences, leaves out what was skipped and names no illness",()=>{
  assert.deepEqual(B.sentences({area:"stomach",feels:["sore","tight"],start:"days",amount:"some"}),["It hurts here: stomach.","How it feels: sore, tight.","It started a few days ago.","It hurts some."]);
  assert.deepEqual(B.sentences(B.clean({area:"heel",feels:["nope"]})),["It hurts here: heel (from the back)."]);
  assert.deepEqual(B.sentences(B.clean({area:"<b>"})),[]);
  assert.ok(B.isUrgent({area:"chest"})); assert.ok(B.isUrgent({area:"head",amount:"worst"})); assert.ok(!B.isUrgent({area:"foot",amount:"worst"}));
  assert.match(B.hurry,/911/);
  assert.doesNotMatch(JSON.stringify([B.areas,B.feels,B.amounts]),/cancer|infection|attack|disease|flu/i);
});
test("health cards leave empty parts out and clean what was typed",()=>{
  const data=H.clean({visit:{why:{picks:["A check-up","Hack"],own:"<b>My  knee</b>"}},hospital:"no"});
  assert.deepEqual(H.lines("visit",data),[{name:"Why I’m here",items:["A check-up","b My knee /b"]}]);
  assert.deepEqual(H.lines("hospital",data),[]);
  assert.ok(H.clean({visit:{ask:{own:"x".repeat(500)}}}).visit.ask.own.length<=H.TEXT);
});
test("every allergy in a food is on its label, dates compare, and each question has one right answer",()=>{
  assert.equal(F.foods.length,12);
  const words={milk:/milk|butter|cheese/i,eggs:/egg/i,wheat:/wheat/i,peanuts:/peanut/i,fish:/\bfish\b/i,shellfish:/shrimp/i,soy:/soy/i,sesame:/sesame/i,nuts:/almond/i};
  for(const f of F.foods) for(const [id,word] of Object.entries(words)) assert.equal(word.test(f.inside),f.has.includes(id),f.id+" "+id);
  assert.equal(F.isGood(F.find("yogurt")),false); assert.equal(F.isGood(F.find("milk")),true);
  assert.equal(F.date(F.find("milk"),new Date(2026,11,31)),"Jan 1, 2027");
  for(const f of F.foods) for(const [mine] of F.allergies) for(const q of F.questions(f,mine)){ assert.ok(q.answers.length>=2&&q.answers[q.right],f.id); assert.equal(new Set(q.answers).size,q.answers.length,f.id+": "+q.ask); }
  assert.equal(F.questions(F.find("bar"),"peanuts")[0].right,1,"may contain is not safe");
  assert.doesNotMatch(JSON.stringify(F.foods),/calorie|gram|weight|diet/i);
  assert.ok(allergiesFrom("I am allergic to peanuts").length);
});
test("someone who can’t point, or doesn’t want to, has a card to show",()=>{
  assert.equal(B.other.length,3); for(const [name,lines] of B.other){ assert.ok(name&&lines.length>=2); for(const l of lines) assert.match(l,/[.?]$/); } assert.ok(B.other.some(o=>/rather not say/.test(o[0])));
});
test("ideas for right now come from the plan, own words first, and an empty plan has none",()=>{
  assert.deepEqual(C.ideas(C.clean(null)),[]);
  assert.deepEqual(C.ideas(C.clean({helps:{picks:["A walk","My music"],own:"My blue blanket"},people:{picks:["Talk less"]},bothers:{picks:["Loud noise"]}})),["My blue blanket","A walk","My music","Talk less"]);
});
test("the calm plan is cleaned, and danger always leads to a person, 988 and 911",()=>{
  const plan=C.clean({helps:{picks:["A walk","Something else"],own:"my <i>cat</i>"},evil:1});
  assert.deepEqual(C.lines(plan),[{name:"What helps me",items:["A walk","my i cat /i"]}]);
  assert.match(C.now.steps.join(" "),/person you trust.*988.*911/);
  const m=new Map(), store={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)}; C.save(store,plan); assert.deepEqual(C.load(store),plan); store.setItem(C.KEY,"{"); assert.deepEqual(C.load(store),C.clean(null));
});
test("sixteen moves each have a seated version and poses the character can do",()=>{
  assert.equal(V.moves.length,16); assert.equal(new Set(V.moves.map(m=>m.id)).size,16);
  for(const m of V.moves){
    assert.ok(m.seated&&!/\bstand|knees\b/i.test(m.seated),m.id); assert.equal(m.frames.length,2);
    for(const f of m.frames){ for(const arm of f.arms.split("|")) assert.ok(arm==="rest"||props.poses.includes(arm),m.id+" "+arm); assert.ok(Math.abs(f.lean)<=12); }
    assert.notDeepEqual(m.frames[0],m.frames[1],m.id);
  }
  for(const mood of ["slow","lively"]) for(let i=0;i<9;i++){ const p=V.plan(mood,i); assert.equal(new Set(p).size,5); assert.ok(p.every(m=>m.mood===mood)); }
  assert.doesNotMatch(JSON.stringify(V.moves),/calorie|burn|weight|faster|reps/i);
});
test("quiet pictures move slowly, stay in view and never flash",()=>{
  for(const [kind] of Q.kinds){
    assert.ok(kind==="tray"||Q.back[kind],kind);
    for(let t=0;t<40;t+=.5){ const a=Q.frame(kind,t), b=Q.frame(kind,t+.04);
      a.forEach((s,i)=>{ assert.equal(s.color,b[i].color,kind+" keeps its colors"); assert.equal(s.alpha,b[i].alpha,kind+" keeps its brightness"); if(s.r) assert.ok(Math.abs(s.r-b[i].r)<.6,kind); }); }
  }
  assert.equal(Q.breath(0),0); assert.ok(Q.breath(4)>.99); assert.equal(Q.breathWord(1),"Breathe in"); assert.equal(Q.breathWord(7),"Breathe out");
  assert.equal(Q.clean("evil"),"breathe");
});
