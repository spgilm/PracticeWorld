"use strict";
/** Hands-on activities (roadmap items 321–410): the rules, and what every activity has to have. */
const test=require("node:test"), assert=require("node:assert/strict");
const K=require("../src/kit.js"), {areas,kits,areaOf}=require("../src/kit-areas.js"), {placeKinds,groups,stories}=require("../src/job-community.js"), cast=new Set(stories.flatMap(s=>s.cast));
/** A kit by its name, and all kits of one kind. */
const by=id=>kits.find(k=>k.id===id), of=kind=>kits.filter(k=>k.kind===kind);

test("every activity is complete, and every area leads to stories",()=>{
  assert.equal(new Set(kits.map(k=>k.id)).size,kits.length);
  for(const a of areas){ assert.ok(a.title&&a.about&&placeKinds.includes(a.setting),a.id); assert.ok(groups.some(g=>g[0]===a.group),a.id); assert.equal(areaOf(a.id),a); assert.ok(!kits.some(k=>k.id===a.id),a.id+" is also an activity"); assert.ok(a.kits.length>=6,a.id); }
  for(const k of kits){
    assert.ok(K.KINDS.includes(k.kind),k.id); assert.ok(k.title&&k.pic&&/[.?]$/.test(k.about),k.id); assert.ok(placeKinds.includes(k.setting),k.id);
    for(const who of k.cast) assert.ok(cast.has(who)||who==="Player",k.id+" "+who);
    for(const s of k.sources||[]) assert.match(s[1],/^https:\/\/(www\.)?([a-z0-9-]+\.)*(gov|org)\//,k.id);
    assert.equal(areaOf(k.id).kits.includes(k),true);
  }
});
test("nothing is scored, called wrong or timed",()=>{
  for(const k of kits) assert.doesNotMatch(JSON.stringify(k),/\b(wrong answer|incorrect|your score|hurry up|you failed|calories?|lose weight|diet)\b/i,k.id);
});
test("a decision has two to four different answers, and each says what happens",()=>{
  const steps=kits.flatMap(k=>[k.then,...(k.changes||[]),...(k.asks||[]),...(k.rounds||[])].filter(Boolean).map(s=>[k,s]));
  assert.ok(steps.length>=15);
  for(const [k,s] of steps){ assert.ok(s.ask||s.text,k.id); assert.ok(s.choices.length>=2&&s.choices.length<=4,k.id); assert.equal(new Set(s.choices.map(c=>c.label)).size,s.choices.length,k.id); for(const c of s.choices) assert.match(c.say,/[.!?”]$/,k.id+": "+c.label); }
});
test("things to sort have a place and a hint, and most activities let more than one place be right",()=>{
  for(const k of of("sort")){ for(const [id,label,pic,where,hint] of k.items){ assert.ok(label&&pic&&hint,id); assert.ok(where.length&&where.every(b=>K.find(k.bins,b)),id); } assert.ok(k.items.some(i=>i[3].length>1),k.id); for(const b of k.bins) assert.ok(k.items.some(i=>i[3].includes(b[0])),k.id+" "+b[0]); }
  for(const k of of("place")) for(const item of K.board(k).items) assert.equal(item[3].length,k.bins.length,"anywhere is fine");
});
test("each line to find is on the paper, and a tap elsewhere gives a hint",()=>{
  for(const k of of("read")){ const ids=k.paper.lines.map(l=>l[0]); assert.equal(new Set(ids).size,ids.length); k.tasks.forEach((t,i)=>{ assert.ok(t.ok.every(id=>ids.includes(id)),k.id+" "+t.ask); assert.equal(K.tap(k,i,t.ok[0]).ok,true); assert.deepEqual(K.tap(k,i,"nope"),{ok:false,say:t.hint}); }); }
  const r=by("receipt").paper.lines, cents=t=>Math.round(Number(t.slice(1))*100); assert.equal(r.filter(l=>/^\$/.test(l[2])&&l[0]!=="total").reduce((n,l)=>n+cents(l[2]),0),cents(r.find(l=>l[0]==="total")[2]),"the receipt adds up");
});
test("a card holds only what was picked, and a change can swap one thing",()=>{
  for(const k of of("make")){
    const options=k.parts.flatMap(p=>p.options.map(o=>o[0])); assert.equal(new Set(options).size,options.length,k.id+" has two parts with the same option");
    assert.deepEqual(K.lines(k,K.start(k)),[]); assert.ok((k.changes||[]).some(c=>!c.when),k.id+" needs a change that fits any card");
    for(const c of k.changes){ if(c.when) assert.ok(options.includes(c.when),k.id+" "+c.when); for(const x of c.choices){ if(x.off) assert.ok(options.includes(x.off)); if(x.on) assert.ok(K.find(K.find(k.parts,x.on[0]).options,x.on[1]),k.id+" "+x.label); } }
    for(const p of k.parts) assert.ok(p.options.length>=2&&p.options.length<=9,k.id+" "+p.id);
  }
  const m=by("meals"); let p=K.start(m); for(const id of ["oats","toast","eggs-b","yogurt"]) p=K.pick(m,p,"morning",id);
  assert.deepEqual(p.morning,["oats","toast","eggs-b"],"three at most"); p=K.pick(m,p,"morning","toast"); assert.deepEqual(p.morning,["oats","eggs-b"]); assert.equal(K.pick(m,p,"morning","nope"),p);
  p=K.pick(m,p,"evening","tacos"); const c=K.change(m,p); assert.equal(c.when,"tacos"); const after=K.settle(m,p,c.choices[1]); assert.deepEqual(after.evening,["pasta"]); assert.deepEqual(p.evening,["tacos"],"the old card stays as it was");
  assert.equal(K.change(m,K.start(m)).when,undefined);
  const a=by("agree"); assert.deepEqual(K.pick(a,K.pick(a,K.start(a),"quiet","nine"),"quiet","ten").quiet,["ten"],"one at a time swaps");
});
test("every choice has good and hard sides on the things that matter, and something can change after picking it",()=>{
  for(const k of of("compare")){
    assert.ok(k.options.length>=2&&k.options.length<=3,k.id); assert.ok(k.neither&&k.questions.length>=3,k.id);
    for(const o of k.options){ assert.deepEqual(Object.keys(o.facts).sort(),k.matters.map(m=>m[0]).sort(),o.id); const all=Object.values(o.facts).map(f=>f[0]); assert.ok(all.includes("yes")&&all.some(x=>x!=="yes"),o.id+" is all good or all bad"); assert.ok(placeKinds.includes(o.setting),o.id); for(const f of Object.values(o.facts)) assert.ok(K.WORDS[f[0]]&&/\.$/.test(f[1]),o.id); }
    for(const [id,t] of Object.entries(k.twists)){ const o=K.find(k.options,id); assert.ok(o&&t.text,id); for(const fact of Object.keys(t.facts)) assert.ok(o.facts[fact],id+" "+fact); }
    assert.doesNotMatch(JSON.stringify(k),/\bbest\b/i);
  }
  const k=by("homes"), hill=K.find(k.options,"hill"); assert.equal(K.facts(hill,k.twists.hill).step[0],"some"); assert.equal(hill.facts.step[0],"yes"); assert.equal(K.rows(k,["bus"]).length,1); assert.equal(K.rows(k,[]).length,k.matters.length);
});
test("shopping keeps a list and a total, and a thing can go back",()=>{
  for(const k of of("rounds")){
    let low=Infinity, high=0; (function walk(s,n){ assert.ok(n<20); if(K.finished(k,s)){ low=Math.min(low,s.spent); high=Math.max(high,s.spent); assert.equal(s.spent,s.got.reduce((t,g)=>t+g.cost,0)); return; } k.rounds[s.at].choices.forEach((_,i)=>walk(K.choose(k,s,i),n+1)); })(K.begin(k),0);
    if(k.money){ assert.ok(low<k.money&&high>k.money,k.id+" can go over and can stay under"); assert.ok(k.over); } assert.ok(k.under,k.id);
    for(const r of k.rounds) if(r.after) assert.ok(k.rounds.some(x=>x.choices.some(c=>c.id===r.after)),k.id+" "+r.after);
  }
  const k=by("swap"); let s=K.choose(k,K.begin(k),0); assert.deepEqual([s.at,s.spent,s.got.length],[1,450,1]); assert.equal(K.choose(k,s,9),s); s=K.giveBack(s,0); assert.deepEqual([s.spent,s.got],[0,[]]); assert.equal(K.giveBack(s,3),s);
  const later={rounds:[{choices:[{id:"a",say:"."},{say:"."}]},{after:"a",choices:[{say:"."}]},{choices:[{say:"."}]}]}; assert.equal(K.choose(later,K.begin(later),0).at,1); assert.equal(K.choose(later,K.begin(later),1).at,2);
});
test("a full day starts with a clash and can always be sorted out, with room for a rest",()=>{
  for(const k of of("day")){
    assert.ok(K.clashes(k.items).length,k.id); let fits=0;
    (function walk(items,i){ if(!K.clashes(items).length) fits++; if(i>=k.items.length) return; walk(items,i+1); for(const [action,,value] of K.moves(k.items[i])) walk(K.adjust(items,k.items[i].id,action,value),i+1); })(k.items,0);
    assert.ok(fits>=2,k.id+" has "+fits+" ways to fit"); for(const x of k.items) assert.ok(K.moves(x).length||x.fixed,x.id);
  }
  const a=[{id:"a",at:600,len:60},{id:"b",at:660,len:30,skip:true},{id:"c",at:780,len:30}]; assert.deepEqual(K.clashes(a),[],"one ends as the next starts"); assert.equal(K.room(a),690); assert.equal(K.room(a.slice(0,2)),null);
  assert.equal(K.adjust(a,"b","skip").length,2); assert.equal(K.adjust(a,"a","skip").length,3,"only what can be skipped"); assert.deepEqual([K.clock(720),K.clock(605),K.clock(0),K.span(90),K.span(60),K.span(30)],["12:00 PM","10:05 AM","12:00 AM","1 hour and 30 minutes","1 hour","30 minutes"]);
});
test("only cards and lists are kept, and anything unknown is left out",()=>{
  const c=K.clean({meals:{evening:["tacos","tacos","<b>"],x:["y"]},places:{keys:"door",phone:"moon"},mail:{bill:"do"},evil:{a:1},agree:{dishes:[]}},kits);
  assert.deepEqual(Object.keys(c).sort(),["meals","places"]); assert.deepEqual(c.places,{keys:"door"}); assert.deepEqual(c.meals.evening,["tacos"]); for(const raw of [null,"x",[],{meals:"x"},{places:null}]) assert.deepEqual(K.clean(raw,kits),{});
});

test("people in town remember a finished story, the newest first, and only in the right place",()=>{
  const M=require("../src/town-memory.js"), {places}=require("../src/town-places.js"), people=new Set(places.flatMap(p=>p.cast));
  for(const [place,set] of Object.entries(M.lines)){ const at=places.find(p=>p.id===place); assert.ok(at,place); for(const [id,ends] of Object.entries(set)){ const s=stories.find(x=>x.id==="skill-"+id); assert.ok(s,id); for(const [end,[who,text]] of Object.entries(ends)){ assert.ok(end==="*"||s.nodes[end]?.end,id+" "+end); assert.ok(at.cast.includes(who)&&people.has(who),place+" "+who); assert.match(text,/[.!?]$/); } } }
  const found={"skill-out-try":["wait","drum"],"skill-cc-club":["visit"],"skill-loss":["x"]}; assert.match(M.says("communitycenter",found).text,/club asked/); delete found["skill-cc-club"]; assert.match(M.says("communitycenter",found).text,/drums start/); assert.equal(M.says("communitycenter",{"skill-out-try":["wait"]}).who,"Gus");
  for(const f of [{},null,{"skill-out-try":[]},{"skill-out-try":"x"}]) assert.equal(M.says("communitycenter",f),null); assert.equal(M.says("nowhere",found),null);
});

test("the people activities give help lines where they matter, and always a way to say nothing",()=>{
  const people=areas.find(a=>a.id==="people"), okay=by("okay"); assert.ok(okay.items.filter(i=>/hurts|takes my money|can’t see/.test(i[1])).every(i=>i[3].join()==="help"),"danger isn’t a thing to talk over with the person who does it");
  assert.ok(okay.then.choices.some(c=>/1-800-799-7233/.test(c.say))&&okay.then.choices.some(c=>/don’t want to say/.test(c.label))); assert.match(by("feelings").done,/988/);
  assert.ok(by("feelings").parts[0].options.some(o=>o[0]==="unsure")&&by("feelings").parts[0].options.some(o=>o[0]==="private"));
  assert.doesNotMatch(JSON.stringify(people),/\b(therapy|therapist|diagnos|disorder|get over it|cheer up|should feel)\b/i);
  const together=stories.filter(s=>s.group==="together"); assert.equal(together.length,11);
  for(const s of together) assert.doesNotMatch(JSON.stringify(s.nodes),/\b(your fault that|you deserved|cure|heal)\b/i,s.id);
  const over=stories.find(s=>s.id==="skill-tg-over"); assert.match(over.nodes.safe.text,/wasn’t your fault/); assert.match(over.nodes.hotline.text,/1-800-799-7233/);
});

test("the health activities and stories only practice talking: no illness is named as an answer, no dose, no test call",()=>{
  const health=areas.find(a=>a.id==="health"), text=JSON.stringify(health), talk=stories.filter(s=>s.group==="healthtalk"); assert.equal(talk.length,11);
  for(const t of [text,...talk.map(s=>JSON.stringify(s))]){ assert.doesNotMatch(t,/\b\d+ ?(mg|ml|milligrams|pills|tablets|doses)\b/i); assert.doesNotMatch(t,/\b(you have|you’ve got) (a |an )?(infection|disease|illness|fever|condition)\b/i); assert.doesNotMatch(t,/practice (a )?call(ing)? 911|test 911/i); }
  for(const id of ["goinghome","label","allergy","private"]) assert.ok(by(id).sources?.length,id+" says where it comes from");
  assert.ok(by("private").parts[0].options.some(o=>o[0]==="alone")); assert.match(JSON.stringify(by("allergy").items.find(i=>i[0]==="think")),/isn’t sure/);
  // Medicine that looks different is always a question for the pharmacist, before it is taken.
  assert.match(talk.find(s=>s.id==="skill-hv-label").nodes.phone.text,/ask first/);
});

test("skills I’ve tried come only from finished work stories, and never claim a certificate",()=>{
  const S=require("../src/skills-tried.js"), ids=new Set(stories.map(s=>s.id)); assert.deepEqual(S.from({},stories),[]); assert.deepEqual(S.from(null,stories),[]);
  for(const k of S.skills){ assert.ok(k.stories.length>=2,k.id); for(const id of k.stories) assert.ok(ids.has(id),k.id+" "+id); assert.match(k.say,/^I’ve practiced .*\.$/); assert.doesNotMatch(k.say,/certif|expert|years|trained|qualified/i); }
  assert.equal(new Set(S.skills.map(k=>k.id)).size,S.skills.length);
  const rows=S.from({"skill-mistake":["done"],"skill-tg-date":["good"],"skill-wk-box":[]},stories); assert.deepEqual(rows.map(r=>r.skill.id),["mistake"]); assert.equal(rows[0].titles.length,1); assert.match(S.NOTE,/isn’t a certificate/);
});
test("made-up money adds up: the payslip, the bank page and the month",()=>{
  /** An amount in cents, also below zero, and a line of a paper. */
  const cents=t=>Math.round(Number(t.replace(/[^0-9.]/g,""))*100)*(t.startsWith("-")?-1:1), line=(k,id)=>by(k).paper.lines.find(l=>l[0]===id)[2];
  assert.equal(cents(line("payslip","gross"))-cents(line("payslip","tax")),cents(line("payslip","net"))); assert.equal(Number(line("payslip","hours"))*cents(line("payslip","rate")),cents(line("payslip","gross")));
  assert.equal(["start","pay","store","fee","stream"].reduce((n,id)=>n+cents(line("bankletter",id)),0),cents(line("bankletter","end")));
  assert.doesNotMatch(JSON.stringify(areas.find(a=>a.id==="work")),/\b(you should (buy|save|spend|invest)|waste of money|bad choice)\b/i);
});

test("the pretend phone changes one setting at a time and can be put back",()=>{
  const k=by("settings"), first=K.settings(k); assert.deepEqual(Object.keys(first).sort(),k.controls.map(c=>c.id).sort()); for(const c of k.controls){ assert.ok(K.find(c.options,c.start),c.id); assert.ok(c.options.length>=2); }
  const big=K.setOne(k,first,"size","xl"); assert.equal(big.size,"xl"); assert.equal(first.size,"m"); assert.equal(K.same(k,first),true); assert.equal(K.same(k,big),false); assert.equal(K.setOne(k,first,"size","huge"),first); assert.equal(K.setOne(k,first,"nope","on"),first);
});
test("made-up messages use numbers and addresses that can’t belong to anyone, and nothing in this part can send or type",()=>{
  const all=JSON.stringify([kits,stories.filter(s=>/^skill-(hl|out|tg|hv|wk|dg)-/.test(s.id))]);
  for(const m of all.matchAll(/\b(?:1-)?(?:\d{3}-)?\d{3}-\d{4}\b/g)) assert.ok(/^555-01\d\d$/.test(m[0])||m[0]==="1-800-799-7233",m[0]);
  for(const m of all.replace(/https:\/\/[^"]+/g,"").matchAll(/\b[a-z0-9-]+\.(com|net|org|info|co|io|biz|example)\b/gi)) assert.equal(m[1],"example",m[0]);
  const fs=require("node:fs"), ui=["ui-kits.js","ui-kit-kinds.js"].map(f=>fs.readFileSync(require("node:path").join(__dirname,"../src/"+f),"utf8")).join("\n"); assert.doesNotMatch(ui,/fetch\(|XMLHttpRequest|sendBeacon|WebSocket|el\("(input|textarea)"/,"no typing and no network, so no real password or number can get in");
  const S=require("../src/sync.js"); assert.ok(!JSON.stringify(S.KEYS||{}).includes("kits.v1"),"cards stay on this device");
});
test("the phone activities teach another way to check, and say so when nobody can be sure",()=>{
  /** Everything a kit says, as one text. */
  const text=id=>JSON.stringify(by(id)); assert.match(text("whoisit"),/number you already know/); assert.match(text("isittrue"),/Nobody can always tell/); assert.match(by("isittrue").items.find(i=>i[0]==="pill")[4],/pharmacist, nurse or doctor/); assert.deepEqual(by("isittrue").items.find(i=>i[0]==="pill")[3],["ask"]);
  for(const s of stories.filter(s=>s.group==="digital")){ const t=JSON.stringify(s); if(!/bank|code|gift card|virus/i.test(s.card)) continue; assert.match(t,/someone (you|I) trust/i,s.id); }
  const scams=["skill-dg-newnumber","skill-dg-parcel"]; for(const id of scams) for(const n of Object.values(stories.find(s=>s.id===id).nodes)) if(n.end&&!/It was Nia/.test(n.text)) assert.match(n.text,/tell someone you trust/i,id);
});
test("what comes up after the house agreement: tonight only stays beside it, and a change needs both to agree (541–545)",()=>{
  const a=by("agree"), options=a.parts.flatMap(p=>p.options.map(o=>o[0]));
  for(const ask of a.asks){
    if(ask.when) assert.ok(options.includes(ask.when),ask.label);
    // A note is for now only: a choice never both notes and rewrites the card.
    for(const c of ask.choices) assert.ok(!(c.note&&(c.off||c.on)),c.label);
  }
  let picks=K.start(a);
  for(const [part,id] of [["quiet","nine"],["guests","late"],["food","shelf"],["dishes","chart"]]) picks=K.pick(a,picks,part,id);
  assert.equal(K.asks(a,picks).length,5);
  assert.deepEqual(K.asks(a,K.pick(a,K.start(a),"dishes","own")).map(x=>x.label),["Ask for one quiet evening","Offer to swap a chore"]);
  /** One question of the kit, and one of its answers. */
  const ask=label=>a.asks.find(x=>x.label===label), choose=(label,choice)=>ask(label).choices.find(c=>c.label===choice);
  // 541 and 544: tonight changes nothing on the card.
  for(const [label,choice] of [["Ask for one quiet evening","Yes, from 9 tonight"],["His guest wants to stay longer","Suggest the café down the street"]]){
    assert.deepEqual(K.settle(a,picks,choose(label,choice)),picks);
    assert.match(choose(label,choice).note,/Tonight/);
  }
  // 542: a refusal leaves both chores, and either can ask again.
  for(const c of ask("Offer to swap a chore").choices) assert.deepEqual(K.settle(a,picks,c),picks);
  // 543: the shelf only changes after an explicit yes to sharing.
  assert.deepEqual(K.settle(a,picks,choose("Omar asks for some of my milk","No, sorry")),picks);
  assert.deepEqual(K.settle(a,picks,choose("Omar asks for some of my milk","Let’s share milk from now on")).food,["shelf","share"]);
  // 545: the old rule stays until both agree, and the proposal is kept beside it.
  assert.deepEqual(K.settle(a,picks,choose("Look at quiet time again after a week","Not yet")).quiet,["nine"]);
  assert.match(choose("Look at quiet time again after a week","Not yet").note,/after 10.*after 9.*Not agreed/);
  assert.deepEqual(K.settle(a,picks,choose("Look at quiet time again after a week","We both agree to 10")).quiet,["ten"]);
});

test("a longer visit needs a yes and the two pretend invitations leave travel time (626–627)",()=>{
  const invite=by("invite"), start=K.start(invite), picks=K.pick(invite,start,"when","two");
  const [longer,overlap]=K.asks(invite,picks);
  assert.ok(!K.asks(invite,start).includes(longer));
  assert.match(K.lines(invite,picks)[0].items[0].text,/leave at 2/);
  for(const i of [0,2]) assert.deepEqual(K.settle(invite,picks,longer.choices[i]),picks);
  const changed=K.settle(invite,picks,longer.choices[1]);
  assert.deepEqual(changed.when,["three"]);
  assert.deepEqual(picks.when,["two"]);
  assert.ok(!K.asks(invite,changed).includes(longer));
  assert.match(overlap.text,/2 to 4 PM.*3 to 5 PM.*30 minutes/);
  assert.match(overlap.choices[0].say,/3 PM.*3:30 PM.*30 minutes/);
  assert.match(overlap.choices[2].say,/turn down both/);
  for(const choice of overlap.choices) assert.deepEqual(K.settle(invite,picks,choice),picks);
});

test("waiting, declining and remembering differently leave each person a choice (628–630)",()=>{
  /** Get the endings from the last situation on each card. */
  const answers=id=>K.asks(by(id),K.start(by(id))).at(-1).choices.map(c=>c.say);
  const [slow,,no]=answers("touch");
  assert.match(slow,/haven’t answered/);
  assert.match(no,/said no/);
  const [day,why,leave]=answers("invite");
  assert.match(day,/Jordan can reply/); assert.match(why,/You can ask/); assert.match(leave,/Jordan can suggest/);
  const remember=by("remember"), plan=K.pick(remember,K.start(remember),"do","photo");
  const [,sam,me]=answers("remember");
  assert.match(sam,/skips the song.*your photos/); assert.match(me,/time for yourself.*Sam plays/);
  for(const c of K.asks(remember,plan)[0].choices) assert.deepEqual(K.settle(remember,plan,c),plan);
});
