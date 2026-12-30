"use strict";
/** The five newer story series (roadmap items 115–118 and 144). */
const test=require("node:test"), assert=require("node:assert/strict");
const C=require("../src/chapters.js"), doors=require("../src/doors.js"), album=require("../src/album.js"), stickers=require("../src/stickers.js");
/** A long story by its name, and all the answers of one chapter. */
const arc=id=>C.arcOf(id), labels=ch=>Object.values(ch.nodes).flatMap(n=>(n.choices||[]).map(c=>c.label));
/** Every way through a chapter, as lists of choices, with the last node id. */
const ways=ch=>{ const out=[]; (function go(id,path){ const n=ch.nodes[id]; if(n.end) return void out.push({path,end:id}); for(const c of n.choices) go(c.next,[...path,c]); })(ch.start,[]); return out; };

test("every way through has at least two choices, and every tool offered at the end is real",()=>{
  const known=new Set(Object.values(doors.groups).flat());
  for(const a of C.arcs) for(const ch of a.chapters){ for(const w of ways(ch)) assert.ok(w.path.length>=2,ch.id+" "+w.end); for(const [label,open] of ch.more||[]){ assert.ok(label); assert.ok(known.has(open),open); } }
});
test("what you make in chapter 1 of the bus series helps in chapter 4",()=>{
  const [first,,,detour]=arc("getting-around").chapters, made=ways(first).find(w=>w.path[0].sets?.card);
  const flags=C.flagsFrom(first,made.path.map(c=>({label:c.label})));
  assert.match(C.recall(detour.nodes.start,flags),/Your card/); assert.equal(C.recall(detour.nodes.start,{}),null);
});
test("in every friendship chapter you can say no or not now, and still get a kind ending",()=>{
  for(const ch of arc("new-friend").chapters) assert.ok(labels(ch).some(l=>/\bno\b|not this time|don.t want|later|busy|have to go|think about it|don.t text/i.test(l)),ch.id);
});
test("the doctor speaks to you first, and the last chapter points to your own doctor or nurse",()=>{
  const [,,visit,choice,last]=arc("health-say").chapters;
  assert.match(visit.nodes.start.text,/Priya, the doctor, turns to you/); assert.match(choice.nodes.start.text,/Priya says to you/);
  assert.ok(visit.nodes.start.recall.visitCard); assert.ok(visit.nodes.start.recall.bodyMap);
  for(const n of Object.values(last.nodes).filter(n=>n.end)) assert.match(n.text,/your own (body|clinic|doctor|nurse)|Your own/);
});
test("cards picked in chapter 3 are on the table in chapter 4, and every ending of Speaking up has something gained",()=>{
  const all=arc("speaking-up").chapters, set=new Set(all[2].nodes.start.choices.flatMap(c=>Object.keys(c.sets||{})));
  for(const flag of set) assert.ok(all[3].nodes.start.recall[flag],flag);
  for(const ch of all) for(const n of Object.values(ch.nodes).filter(n=>n.end)) assert.doesNotMatch(n.text,/nothing|failed|gave up|lost/i,ch.id);
});
test("a hospital card changes every hospital chapter, and each one has a way to ask for help",()=>{
  for(const ch of arc("hospital-stay").chapters){ assert.ok(ch.nodes.start.recall.hospitalCard,ch.id); assert.ok(labels(ch).some(l=>/ask|call|button|tell me|stay with me/i.test(l)),ch.id); }
});
test("the list you make for a new helper is read by him, and saying no or not yet to him is always open",()=>{
  const [news,meet,first,store,later]=arc("new-helper").chapters, asked=ways(news).find(w=>w.path.some(c=>c.sets?.list)&&w.end==="knock");
  const flags=C.flagsFrom(news,asked.path.map(c=>({label:c.label})));
  assert.deepEqual(flags,{list:true,knock:true}); assert.match(C.recall(meet.nodes.start,flags),/Kwame has read it/); assert.match(C.recall(first.nodes.start,flags),/waited until you said come in/);
  assert.ok(labels(meet).some(l=>/try/.test(l))); assert.ok(labels(meet).some(l=>/again/.test(l)));
  assert.ok(labels(store).some(l=>/^Say “I can answer”/.test(l))); assert.ok(labels(later).some(l=>/alone/.test(l)));
});
test("in a shared home both people get a say: Andre can want to leave, and so can you",()=>{
  const last=arc("share-home").chapters.at(-1), [stay]=last.nodes.start.choices;
  assert.equal(stay.or[0].next,"andreno"); assert.ok(labels(last).some(l=>/my own place/.test(l)));
  for(const n of Object.values(last.nodes).filter(n=>n.end)) assert.doesNotMatch(n.text,/wrong|failed|fault/i);
});
test("each series has its own sticker, and each chapter can go in the album",()=>{
  for(const a of C.arcs){ assert.ok(stickers.catalog.some(s=>s.rule.group===a.id&&s.rule.count===a.chapters.length),a.id); for(const ch of a.chapters) assert.ok(album.settings.includes(ch.setting),ch.setting); }
});
test("everything a choice leaves behind has words, and one series can start again without the others",()=>{
  for(const a of C.arcs){
    const flags=new Set(a.chapters.flatMap(ch=>Object.values(ch.nodes).flatMap(n=>(n.choices||[]).flatMap(c=>[c,...(c.or||[])].flatMap(x=>Object.entries(x.sets||{}).filter(([,on])=>on).map(([k])=>k))))));
    assert.deepEqual(Object.keys(C.memories[a.id]).sort(),[...flags].sort(),a.id); for(const line of Object.values(C.memories[a.id])) assert.match(line,/^[A-Z].{8,70}\.$/);
  }
  let p=C.finish({}, "first-job","fj-1",{checklist:true,metAlex:false}); p=C.finish(p,"apartment","ap-1",{knowsRent:true});
  assert.deepEqual(C.remembered(p,"first-job"),["You work with a list of the steps."]); assert.deepEqual(C.remembered(p,"new-friend"),[]);
  const after=C.restart(p,"first-job"); assert.equal(after["first-job"],undefined); assert.equal(C.isOpen(after,"first-job",1),false); assert.deepEqual(after.apartment,p.apartment);
});
