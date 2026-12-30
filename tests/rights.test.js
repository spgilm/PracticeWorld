"use strict";
/** Rights, choices and community tools (roadmap items 151–153, 158–160 and 166). */
const test=require("node:test");
const assert=require("node:assert/strict");
const V=require("../src/voting.js"), D=require("../src/decide.js"), H=require("../src/home-choice.js"), L=require("../src/letter-builder.js"), W=require("../src/work-supports.js"), C=require("../src/celebrations.js"), M=require("../src/meeting.js"), G=require("../src/game-sort.js");

test("a ballot can be changed until it's cast, skipping is fine, and nothing on it is a real issue",()=>{
  let s=V.start(); s=V.pick(s,"mural","whale"); s=V.pick(s,"mural","space"); assert.equal(s.answers.mural,"space");
  s=V.pick(s,"mural","space"); assert.equal(s.answers.mural,undefined,"tapping again clears it");
  s=V.pick(s,"library","yes"); assert.equal(V.pick(s,"library","nope"),s); s=V.cast(s);
  assert.equal(V.pick(s,"library","no"),s); assert.equal(V.fresh(s),s);
  assert.equal(V.review(s).filter(r=>/Skipped/.test(r.answer)).length,3);
  assert.equal(V.fresh(V.pick(V.start(),"bench","path")).spoiled,1);
  assert.doesNotMatch(JSON.stringify([V.ballot,V.steps]),/democrat|republican|president|senator|tax|abortion|immigra/i);
});
test("the decision board accepts every place, and never adds up a score or picks an answer",()=>{
  for(const e of D.examples){
    let s=G.start(D.board(e)); e.cards.forEach((c,i)=>{ s=G.drop(G.hold(s,c[0]),D.bins[i%3][0]); }); assert.equal(s.event,"done",e.id);
    assert.ok(e.cards.length>=6);
  }
  assert.ok(!Object.keys(D).some(k=>/score|best|suggest|recommend/i.test(k)));
  const list=D.clean([{title:"<b>Job</b>",choice:"try",date:"2026-12-22",good:["x",3],hard:"no"},{title:"y",choice:"win",date:"2026-12-22"}]);
  assert.deepEqual(list,[{title:"b Job /b",choice:"try",date:"2026-12-22",good:["x"],hard:[]}]);
});
test("each home has good and hard things, and none is marked best",()=>{
  for(const h of H.homes){ const f=Object.values(h.facts).map(x=>x[0]); assert.equal(f.length,H.matters.length,h.id); assert.ok(f.includes("yes")&&(f.includes("no")||f.includes("some")),h.id); assert.equal(H.cards(h,["pets","bus"]).length,2); assert.equal(H.cards(h,[]).length,H.matters.length); }
  assert.doesNotMatch(JSON.stringify(H.homes),/\bbest\b/i);
});
test("every mix of letter parts reads as full sentences",()=>{
  for(const w of L.who) for(const p of [[],...w.problems.map(x=>[x[1]]),w.problems.map(x=>x[1])]) for(const q of [[],...w.wants.map(x=>[x[1]])]) for(const own of ["","my window is stuck"]){
    const out=L.letter({who:w.id,problems:p,wants:q,ownProblem:own,thanks:L.thanks[0][1],name:"Sam"});
    assert.equal(out[0],w.hello); assert.equal(out.at(-1),"Sam");
    for(const para of out.slice(1,-1)) for(const s of para.split(/(?<=[.!?])\s+/)) assert.match(s,/^[A-Z].*[.!?]$/,s);
  }
  assert.doesNotMatch(L.letter({who:"boss",ownWant:"<script>x</script>"}).join(" "),/[<>]/);
});
test("twenty supports each have words to say, and not telling is a fine choice",()=>{
  assert.equal(W.list.length,20);
  for(const s of W.list){ assert.match(s.say,/^Could .*\?$/,s.id); assert.match(s.why,/\.$/,s.id); assert.ok(W.groups.some(g=>g[0]===s.group)); }
  assert.ok(W.tellWhen.some(t=>/^Never/.test(t)));
  assert.deepEqual(W.request([]),[]); assert.equal(W.request(["written","headphones","sit","cart"]).length,5,"three at most");
  assert.match(W.link,/^https:\/\/askjan\.org/);
});
test("nothing is celebrated by default, and dates that move are right for 2027 to 2030",()=>{
  assert.deepEqual(C.current(C.clean(null),new Date(2027,11,25)),[]);
  /** The day a holiday starts in this year. */
  const on=(id,y)=>{ const d=C.startOf(C.find(id),y); return d&&d.getMonth()+1+"/"+d.getDate(); };
  assert.deepEqual([2027,2028,2029,2030].map(y=>on("lunar",y)),["2/6","1/26","2/13","2/3"]);
  assert.deepEqual([2027,2028,2029,2030].map(y=>on("diwali",y)),["10/29","10/17","11/5","10/26"]);
  assert.equal(on("diwali",2040),null,"an unknown year shows nothing, not a wrong date");
  // Two calendars built into Node check the others. Eid can differ by a day; Hanukkah starts the evening before.
  const part=(cal,date)=>Object.fromEntries(new Intl.DateTimeFormat("en-u-ca-"+cal,{month:"long",day:"numeric"}).formatToParts(date).map(p=>[p.type,p.value]));
  for(let y=2027;y<=2030;y++){
    const eve=C.startOf(C.find("hanukkah"),y), first=new Date(eve); first.setDate(first.getDate()+1); assert.deepEqual([part("hebrew",first).month,part("hebrew",first).day],["Kislev","25"],y+" Hanukkah");
    const eid=C.startOf(C.find("eid"),y), days=[-1,0,1].map(n=>{ const d=new Date(eid); d.setDate(d.getDate()+n); return part("islamic-umalqura",d); }); assert.ok(days.some(d=>/Shaw/.test(d.month)&&d.day==="1"),y+" Eid");
  }
  const s=C.clean({picks:["kwanzaa","evil"],birthday:"13-40"}); assert.deepEqual(s,{picks:["kwanzaa"],birthday:""});
  assert.equal(C.current(s,new Date(2028,0,1))[0].item.id,"kwanzaa","it carries over New Year"); assert.deepEqual(C.current(s,new Date(2028,0,2)),[]);
  assert.equal(C.current(s,new Date(2027,11,19)).length,1); assert.equal(C.current(s,new Date(2027,11,18)).length,0,"a week before, not sooner");
  for(const item of C.list) assert.doesNotMatch(C.art(item),/undefined|NaN/,item.id);
});
test("a meeting has one idea on each page, and promises are cleaned",()=>{
  const plan=M.clean({about:"I like music",goals:["Make friends"],otherGoal:"Paint",people:["Family"],promises:[{who:"Dana",what:"Call the bus",by:"2027-01-05",done:true},{who:"",what:""},{what:"x",by:"soon"}]});
  assert.deepEqual(plan.promises,[{who:"Dana",what:"Call the bus",by:"2027-01-05",done:true},{who:"",what:"x",by:"",done:false}]);
  assert.deepEqual(M.slides(plan).map(s=>s[0]),["Welcome","About me","Goal 1 of 2","Goal 2 of 2","Your turn"]);
});
test("choosing where I live: the trip to work, a question at a viewing, bills, a room plan and a second visit (556–560)",()=>{
  const T=require("../src/travel.js"), home=id=>H.find(id);
  // 556: the same job, and only one home needs a change of bus.
  const trips=H.homes.map(h=>H.commute(h,T));
  assert.deepEqual(trips.map(t=>t.change),[null,"Town Square",null]);
  assert.ok(trips[1].minutes>trips[0].minutes);
  // 557: an unknown fact stays unknown until asked, and asking changes that home only.
  assert.equal(H.fact(home("alone"),"pets")[0],"unknown");
  assert.deepEqual(H.fact(home("alone"),"pets",["pets"]),home("alone").facts.pets);
  assert.equal(H.fact(home("roommate"),"pets")[0],"no");
  assert.equal(H.cards(home("alone"),["pets"])[0][1],"Not known yet. Ask at a viewing.");
  // 558: a bed or table next to the door blocks it; two things can’t share a spot.
  assert.deepEqual(H.layout("wall","window"),{fits:true,clear:true});
  assert.equal(H.layout("door","window").clear,false);
  assert.equal(H.layout("wall","door").clear,false);
  assert.equal(H.layout("wall","wall").fits,false);
  // 559: the same month for both listings, with bills nobody knows yet listed apart.
  assert.deepEqual(H.monthly(home("alone"),false),{total:850,unknown:["internet"]});
  assert.deepEqual(H.monthly(home("alone"),true),{total:895,unknown:["internet"]});
  assert.deepEqual(H.monthly(home("roommate"),true),{total:530,unknown:[]});
  assert.equal(H.monthly(home("shared"),true),null);
  // 560: an evening visit for every home, kept apart from the first look.
  for(const h of H.homes){ assert.ok(H.evening[h.id]); assert.notEqual(H.evening[h.id],h.about); }
});

test("hiding a reason removes both kinds of reason and keeps only requests in a follow-up (639–640)",()=>{
  const [fix,date,receipt]=L.who[0].wants.map(x=>x[1]);
  const draft={who:"landlord",problems:["The heat does not work."],ownProblem:"private detail",wants:[date,fix,receipt],ownWant:"please knock",name:"Sam"};
  const privateCopy={...draft,hideReason:true};
  assert.deepEqual(L.letter(privateCopy),["Hello,",[fix,date,receipt,"Please knock."].join(" "),"Sam"]);
  assert.match(L.letter(draft).join(" "),/heat.*Private detail/);
  assert.deepEqual(L.unanswered(privateCopy),[fix,date,"Please knock."]);
  assert.deepEqual(L.followUp(privateCopy,receipt),[]);
  assert.deepEqual(L.followUp(privateCopy,"Private detail."),[]);
  assert.deepEqual(L.followUp(privateCopy,date),["Hello,","Thanks for writing back. I still have this request.",date]);
  assert.deepEqual(L.requests({...privateCopy,wants:[],ownWant:""}),[]);
});

test("a question can move and a single priority does not choose an answer (636–638)",()=>{
  const example=D.find("job"), cards=example.cards, [money,early,buses]=cards.map(c=>c[0]);
  const mine={[money]:"good",[early]:"hard",[buses]:"unknown"};
  const before=D.summary(cards,mine,buses);
  assert.deepEqual(before,{good:["More money"],hard:["I start at 6 in the morning"],unknown:["Two buses to get there"],priority:"Two buses to get there"});
  const changed=D.summary(cards,{...mine,[buses]:"hard"},money);
  assert.deepEqual(changed.hard,[...before.hard,...before.unknown]);
  assert.deepEqual(changed.unknown,[]);
  assert.equal(changed.priority,"More money");
  assert.equal(D.summary(cards,mine,"").priority,"");
  const guest=G.start(D.board(example));
  assert.equal(G.drop(G.hold(guest,money),"hard").placed[money],"hard");
  assert.deepEqual(D.summary(cards,mine,buses),before);
  assert.deepEqual(G.drop(G.hold(guest,buses),"unknown").placed,{[buses]:"unknown"});
});
