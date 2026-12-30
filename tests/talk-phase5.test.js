"use strict";
/** Talk: conversations, calls, texts and scams pass the story checks, and tone of voice. */
const test=require("node:test");
const assert=require("node:assert/strict");
const E=require("../src/engine.js");
const convo=require("../src/convo.js");
const sims=require("../src/phone-sims.js");
const tone=require("../src/tone.js");
const cards=require("../src/advocacy-cards.js");
const boards=require("../src/aac-boards.js");
const ai=require("../src/ai-partner.js");
const {stories}=require("../src/job-community.js");
const castSrc=require("node:fs").readFileSync(require("node:path").join(__dirname,"../src/ui-character.js"),"utf8");
/** The steps where a story ends. */
const ends=s=>Object.values(s.nodes).filter(n=>n.end);
/** Every way through a story. */
const paths=s=>{ const out=[]; const walk=(id,p)=>{ const n=s.nodes[id]; if(n.end){ out.push([...p,id]); return; } n.choices.forEach(c=>walk(c.next,[...p,id])); }; walk(s.start,[]); return out; };

test("conversations: connected, 3+ endings, a cue on every node, speakers from the cast, 10+ turns possible",()=>{
  assert.equal(convo.list.length,6);
  for(const c of convo.list){
    assert.ok(E.validate(c),c.id);
    assert.ok(ends(c).length>=3,c.id);
    for(const n of Object.values(c.nodes)){ assert.ok(n.cue,c.id+" cue"); if(!n.end) assert.ok(c.cast.includes(n.speaker),c.id+" speaker "+n.speaker); }
    assert.ok(Math.max(...paths(c).map(p=>p.length-1))*2>=10,c.id+" has a 10-turn path");
    for(const who of c.cast) assert.match(castSrc,new RegExp("\\b"+who+"\\s*:"),who);
  }
});

test("calls, video, texts and social scenarios pass the story checks; scams always have a safe ending",()=>{
  assert.equal(sims.calls.length,7);
  for(const s of sims.all()){ assert.ok(E.validate(s),s.id); assert.ok(ends(s).length>=2,s.id); }
  for(const c of sims.calls.filter(x=>x.incoming)) assert.ok(c.voicemail,c.id+" has a voicemail");
  const scams=sims.all().filter(s=>s.scam);
  assert.ok(scams.length>=3);
  for(const s of scams){
    assert.ok(ends(s).some(n=>/tell someone you trust/i.test(n.text)),s.id+" tell someone");
    assert.ok(ends(s).some(n=>/hang up|don't tap links/i.test(n.text)),s.id+" hang up / don't tap");
  }
  for(const s of sims.texts.filter(t=>t.scam)) assert.ok(ends(s).every(n=>/tell someone you trust/i.test(n.text)),s.id);
  assert.ok(sims.emojiCards.length>=10);
});

test("tone of voice stays in safe speech ranges and every tone has a face and caption",()=>{
  for(const it of tone.items){ assert.ok(it.rate>=.5&&it.rate<=1.5); assert.ok(it.pitch>=.5&&it.pitch<=1.5); assert.ok(it.face&&it.caption); }
  for(const t of Object.values(tone.tones)) assert.ok(["happy","excited","calm","sad","mad","worried","confused","tired"].includes(t.face));
  assert.equal(tone.check(tone.items[0],tone.items[0].tone).ok,true);
  assert.match(tone.check(tone.items[0],"sad").message,/^Listen again/);
});

test("speak-up cards: 40, each with a picture and under 8 words",()=>{
  assert.equal(cards.cards.length,40);
  assert.equal(new Set(cards.cards.map(c=>c.id)).size,40);
  for(const c of cards.cards){ assert.ok(c.pic,c.id); assert.ok(c.text.split(/\s+/).length<8,c.id); }
});

test("talk board: every core word has a picture and a word type; custom boards validate",()=>{
  assert.ok(boards.core.length>=60);
  for(const w of boards.core){ assert.ok(w.pic,w.word); assert.ok(boards.types[w.type],w.word); }
  assert.equal(new Set(boards.core.map(w=>w.word)).size,boards.core.length);
  for(const [k,list] of Object.entries(boards.phrases)){ assert.ok(list.items.length===6&&list.title,k); assert.equal(new Set(list.items.map(i=>i.text)).size,6,k); for(const i of list.items) assert.ok(i.text.length<=44&&/[.!?]$/.test(i.text)&&i.pic,i.text); }
  // Every place in a story, a chapter or the town has words that fit it.
  const places=new Set(require("../src/town-places.js").places.map(p=>p.setting)); for(const {graph:g} of require("../scripts/scenario-catalog.js").sources()){ if(g.setting) places.add(g.setting); for(const n of Object.values(g.nodes)) if(n.at) places.add(n.at); }
  assert.deepEqual([...places].filter(place=>!boards.placeFor(place)),[]); assert.equal(boards.placeFor("the moon"),null); assert.equal(boards.placeFor("restaurant"),"cafe");
  assert.deepEqual(boards.clean([{name:"<b>Mine</b>",cells:[{text:"Hi",pic:"👋"},{text:"",pic:"x"},{text:"Bye",pic:"too-long-pic"}]},{name:"",cells:[{text:"x"}]}]),[{name:"bMine/b",cells:[{text:"Hi",pic:"👋"},{text:"Bye",pic:"⭐"}]}]);
  assert.equal(boards.sentence(["i","want","water"]),"I want water.");
  assert.equal(boards.sentence([]),"");
});

test("the practice partner keeps its rules for every scene, filters replies and caps turns",()=>{
  for(const id of Object.keys(ai.scenes)){
    const p=ai.buildPrompt(id);
    for(const rule of ["1 or 2 short sentences","plain, simple words","Never ask for personal information","Stay on the topic"]) assert.ok(p.includes(rule),id+": "+rule);
  }
  assert.throws(()=>ai.buildPrompt("nope"));
  for(const w of ai.blocked) assert.equal(ai.filterReply("Tell me your "+w,"cafe").blocked,true,w);
  assert.equal(ai.filterReply("Tell me your password","store").text,"Let's get back to helping a shopper find things.");
  const long=ai.filterReply(Array(60).fill("word").join(" "));
  assert.equal(long.text.split(" ").length,ai.MAX_WORDS); assert.match(long.text,/…$/);
  const h=[{role:"system"},...Array.from({length:19},()=>({role:"user"}))];
  assert.equal(ai.canTalk(h),true); h.push({role:"user"}); assert.equal(ai.canTalk(h),false);
});

test("the plans group has three-person group scenes",()=>{
  const plans=stories.filter(s=>s.group==="plans");
  assert.ok(plans.length>=5);
  assert.ok(plans.filter(s=>s.cast.length>=3).length>=2);
});
