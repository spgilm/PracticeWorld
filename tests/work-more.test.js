"use strict";
/** A work week, pay basics, the pretend job site, following a day at work and the market stall (roadmap items 161, 163, 165, 168–170). */
const test=require("node:test"), assert=require("node:assert/strict"), fs=require("node:fs"), path=require("node:path");
const W=require("../src/work-week.js"), P=require("../src/pay-basics.js"), J=require("../src/job-site.js"), D=require("../src/job-shadow.js"), B=require("../src/small-business.js"), careers=require("../src/careers.js"), tasks=require("../src/job-tasks.js"), {tracks}=require("../src/job-community.js");
/** An amount in cents, and the text of a file. */
const cents=x=>Math.round(x*100), src=n=>fs.readFileSync(path.join(__dirname,"..","src",n),"utf8");
/** Every combination of one day's two steps, with the first answer on the other days. */
const weeks=()=>{ const out=[]; for(let day=0;day<5;day++) for(let a=0;a<3;a++) for(let b=0;b<3;b++){ let s=W.start("retail"); for(let i=0;i<10;i++) s=W.choose(s,i===day*2?a:i===day*2+1?b:0); out.push(s); } return out; };

test("hours and pay add up in every week, and the talk always ends with next Monday",()=>{
  for(const s of weeks()){
    const p=W.pay(s); assert.equal(p.worked,p.week.reduce((n,d)=>n+d.worked,0)); assert.equal(cents(p.gross),cents(p.regular)+cents(p.sickPay));
    assert.equal(cents(p.net),cents(p.gross)-p.taken.reduce((n,[,v])=>n+cents(v),0)); for(const d of p.week) assert.ok(d.worked>=0&&d.worked+d.sick<=300);
    const t=W.talk(s); assert.ok(t.good.length>=1&&t.next); assert.match(t.last,/Monday/);
  }
});
test("a sick day never ends the job, and calling in means the day is paid",()=>{
  const at=W.all.findIndex(s=>s.day===3);
  for(let a=0;a<3;a++){ let s=W.start("food"); for(let i=0;i<10;i++) s=W.choose(s,i===at?a:0); assert.equal(W.now(s),null,"the week is finished"); assert.ok(W.pay(s).net>0); if(a<2) assert.equal(W.minutes(s,3).worked+W.minutes(s,3).sick,W.SHIFT); }
  for(const s of W.all) for(const c of s.choices) assert.doesNotMatch(c.happens+c.note,/fired|lose your job|let go/i);
});
test("a week can stop on any day and start again there; broken saves are dropped",()=>{
  let s=W.start("office"); for(let i=0;i<5;i++) s=W.choose(s,1);
  assert.deepEqual(W.clean(JSON.parse(JSON.stringify(s))),s); assert.equal(W.now(s).day,2);
  assert.equal(W.clean({job:"<b>",picks:[]}),null); assert.deepEqual(W.clean({job:"food",picks:[0,9,1]}).picks,[0]); assert.equal(W.clean(null),null);
});
test("overtime starts after 40 hours at one and a half times the pay, and take-home pay is right",()=>{
  const full=P.week([8,8,8,8,8,0,0]), more=P.week([8,8,8,8,8,4,0]); assert.equal(full.extra,0); assert.equal(more.extra,4); assert.equal(cents(more.over),4*cents(P.RATE)*1.5); assert.equal(cents(more.base),cents(full.gross));
  for(const [,,h] of P.weeks){ const w=P.week(h); assert.equal(cents(w.net),cents(w.gross)-w.taken.reduce((n,t)=>n+cents(t[1]),0)); assert.ok(w.net<w.gross); }
  for(const [,choices] of P.clock) assert.equal(choices.filter(c=>c[1]).length,1);
});
test("no pay screen has a box to type in, and every official link is a government page",()=>{
  const ui=src("ui-work-more.js"), pay=ui.slice(ui.indexOf("function openPayBasics"),ui.indexOf("function openJobSite")); assert.doesNotMatch(pay,/el\(\s*"(input|textarea)"/);
  for(const [,url] of Object.values(P.sources)) assert.match(url,/^https:\/\/(www\.)?[a-z]+\.gov\//);
  assert.match(P.papers[0].boxes[1][1],/Not shown/); assert.match(P.checked,/^\d{4}-\d\d-\d\d$/);
});
test("job search finds by word, distance, time and hours, nearest first",()=>{
  assert.equal(J.search().length,J.jobs.length); const near=J.search({miles:2}); assert.ok(near.length>2&&near.every(x=>x.miles<=2)); assert.deepEqual(near.map(x=>x.miles),[...near.map(x=>x.miles)].sort((a,b)=>a-b));
  assert.deepEqual(J.search({words:"DOGS cats"}).map(x=>x.id),["vet"]); assert.ok(J.search({when:"Evenings",type:"Part-time"}).every(x=>x.when.includes("Evenings")&&x.type==="Part-time")); assert.equal(J.search({words:"astronaut"}).length,0);
  assert.deepEqual([...new Set(J.jobs.map(x=>x.reply))].sort(),["interview","no","silence"]);
});
test("a missing answer is named in words, saved answers fill in, and nobody has to say they have a disability",()=>{
  const job=J.find("stocker"), all=J.missing({},job); assert.deepEqual(Object.keys(all).sort(),["ask0","ask1","contact","disability","name","resume"]); for(const m of Object.values(all)) assert.match(m,/^(Add|Pick)/);
  const form={...J.prefill({name:"Ava",contact:"ava@example.com",skills:["Friendly"],experience:[]}),ask0:"yes",ask1:"ask",disability:"skip"}; assert.deepEqual(J.missing(form,job),{}); assert.equal(J.prefill(null).name,"");
});
test("every job day has six cards with something good and something hard, and belongs to a career",()=>{
  assert.equal(D.days.length,13);
  for(const d of D.days){ assert.ok(careers.find(d.id),d.id); assert.deepEqual(d.cards.map(c=>c.kind),[...D.kinds]); for(const c of d.cards) assert.ok(c.text.split(/(?<=[.!?”])\s+/).every(x=>x.split(" ").length<=16),d.id+": "+c.text); }
});
test("“Not for me” moves a job to the end, nothing disappears, and it can be taken back",()=>{
  let likes=D.say({},"stocker","no"); likes=D.say(likes,"barista","yes"); const list=D.sort(careers.cards,likes);
  assert.equal(list[0].id,"barista"); assert.equal(list.at(-1).id,"stocker"); assert.equal(list.length,careers.cards.length);
  assert.deepEqual(D.sort(careers.cards,D.say(D.say(likes,"stocker",""),"barista","")),[...careers.cards]); assert.deepEqual(D.clean({stocker:"love",x:"yes",barista:"maybe"}),{barista:"maybe"});
});
test("every career card leads to something to try, and the new jobs have a track and a task",()=>{
  for(const c of careers.cards){ assert.ok(Object.values(c.links).flat().length,c.id); for(const t of c.links.task||[]) assert.ok(tasks.tasks.some(x=>x.id===t),t); }
  for(const id of ["libraryjob","laundryjob","gardenjob","hospitaljob","recyclejob","bakeryjob","cafejob","theaterjob","childjob","deliveryjob","computerjob"]){ assert.ok(tracks.some(t=>t[0]===id)); assert.ok(careers.cards.some(c=>c.links.track?.includes(id)&&c.links.task?.length),id); }
});
test("market money in minus money out is always right, and nobody ever gets stuck",()=>{
  for(const g of B.goods) for(let price=0;price<4;price++) for(const packs of [0,1,4]) for(let seed=0;seed<4;seed++) for(let answer=0;answer<3;answer++){
    let s=B.start(g.id);
    for(let day=0;day<B.DAYS;day++){
      const before=s; assert.ok(B.most(s)>0||s.stock>0||B.needsLoan(s),"something to do"); s=B.buy(s,packs||(s.stock?0:1)); assert.ok(s.stock>0); assert.ok(s.cash>=0);
      const [,,extra,change]=B.asks[day%4][1+answer]; s=B.market(s,g.prices[price],B.weatherOn(day,seed)[2],[extra,change]); const e=s.log.at(-1);
      assert.equal(e.kept,e.sales-e.supplies-e.table); assert.equal(s.cash,before.cash+e.kept+e.lent-e.back); assert.ok(s.cash>=0&&s.stock>=0&&e.sold<=e.made); assert.ok(B.lesson(s));
    }
    assert.deepEqual(B.clean(JSON.parse(JSON.stringify(s))).log.length,4);
  }
  assert.equal(B.clean({good:"gold",cash:1}),null);
});

test("each busy card goes back to its worker and both chosen tasks include that career (641–645)",()=>{
  assert.equal(D.days.length,13);
  for(const d of D.days){
    assert.equal(d.cards[D.busy(d)].kind,"busy");
    const [,,,prompt,a,b,hint]=D.examples[d.id]; assert.ok(prompt&&a&&b&&hint&&a!==b,d.id);
    for(const [key,title,answer] of [D.examples[d.id],D.busyTasks[d.id]]){
      assert.ok(title&&answer.startsWith("I "),d.id);
      const group=D.matching(careers.cards,key);assert.ok(group.length>1&&group.length<careers.cards.length,d.id);
      assert.ok(group.includes(careers.find(d.id)),d.id);
    }
  }
  for(const [,ids] of Object.values(D.tasks))for(const id of ids.split(" "))assert.ok(careers.find(id),id);
  assert.deepEqual(D.matching(careers.cards,"constructor"),careers.cards);
});
test("one condition at a time survives reload and can be replaced or removed (644)",()=>{
  let raw;const store={setItem:(k,v)=>{raw=v;},getItem:()=>raw};
  for(const [key,label] of D.supports){
    assert.ok(D.save(store,D.say({stocker:"no",barista:"yes"},"stocker",key)));
    const saved=D.load(store);
    assert.deepEqual(saved,{stocker:key,barista:"yes"});
    assert.ok(D.describe(saved.stocker).includes(label));assert.match(D.describe(key),/need to ask/);
    assert.deepEqual(D.say(saved,"stocker",""),{barista:"yes"});
  }
  assert.equal(D.save({setItem:()=>{throw Error();}},{stocker:"quiet"}),false);
});
test("all fictional listings have a distinct job picture",()=>{
  assert.deepEqual(Object.keys(J.pictures).sort(),J.jobs.map(x=>x.id).sort());
  assert.equal(new Set(Object.values(J.pictures)).size,J.jobs.length);
  for(const x of J.jobs)assert.ok(J.pictures[x.id],x.id);
});
test("every invitation conflicts and changing one filter never changes the search (646–647)",()=>{
  for(const x of J.jobs){
    assert.ok(J.whens.includes(J.invitation(x)),x.id);
    assert.ok(!x.when.includes(J.invitation(x)),x.id);
  }
  const look=Object.freeze({words:"garden",miles:2,when:"Mornings",type:"Seasonal"});
  assert.deepEqual(J.search(look),[]);
  assert.deepEqual(J.relax(look,"miles").map(j=>j.id),["garden"]);
  for(const key of Object.keys(look))assert.deepEqual(J.relax(look,key),J.search({...look,[key]:undefined}));
  assert.deepEqual(J.relax(look,"constructor"),[]);assert.deepEqual(J.search(look),[]);
});
test("copy only selected resume fields, across all eight combinations of three references (648–649)",()=>{
  const A=require("../src/job-application.js"),r={...A.sample,references:["First","Second","Third"]};
  assert.deepEqual(A.picked(A.pieces(r,true),[]),{});
  assert.deepEqual(A.picked(A.pieces(r,false),["contact","__proto__"]),{});
  for(let mask=0;mask<8;mask++){
    const names=r.references.filter((_,i)=>mask&(1<<i)), picks=["name",...names.map(n=>"ref"+r.references.indexOf(n))];
    const patch=A.picked(A.pieces(r,true),picks);
    assert.deepEqual({history:"My work",contact:"",...patch},{history:"My work",contact:"",name:r.name,...(names.length?{references:names.join("\n")}:{})});
  }
  assert.deepEqual(A.picked(A.pieces(r,true),["history","contact"]),{history:"Library helper, Town Library, Last summer",contact:"avery@example.com"});
});
test("saved jobs keep valid fictional ids once, without answers, and a failed write leaves the first list (650)",()=>{
  let raw="bad";
  const store={getItem:()=>raw,setItem:(k,v)=>{raw=v;}};
  assert.deepEqual(J.saved(store),[]);
  assert.ok(J.save(store,["stocker","stocker","unknown",{contact:"avery@example.com"}]));
  assert.equal(raw,'["stocker"]');
  assert.equal(J.save({setItem:()=>{throw Error();}},[]),false);
  assert.deepEqual(J.saved(store),["stocker"]);
  assert.ok(J.save(store,[]));assert.deepEqual(J.saved(store),[]);
});

test("a missing clock-out stays unknown, and only a corrected slip ends the review",()=>{
  const missing=W.timeCard();assert.deepEqual(missing.minutes,[240,240,null,240,240]);assert.equal(missing.total,null);assert.equal(missing.cents,null);
  const old=W.timeCard(763), fixed=W.timeCard(780);
  assert.deepEqual(old.minutes,[240,240,223,240,240]);assert.equal(old.total,1183);assert.equal(old.cents,31547);
  assert.equal(fixed.total,1200);assert.equal(fixed.cents,32000);assert.equal(fixed.cents-old.cents,453);
  assert.equal(W.review("waiting","correct"),"waiting");assert.equal(W.review("edit","keep"),"original");
  let stage="missing";
  for(const [action,result] of [["ask","waiting"],["reply","original"],["edit","edit"],["correct","preview"],["ask","requested"],["ask","requested"],["reply","received"],["reply","corrected"]]){
    stage=W.review(stage,action);assert.equal(stage,result);
  }
});
test("trace shifts to one line at a time and split a shift at the boundary",()=>{
  for(const days of [...P.weeks.map(r=>r[2]),[8,8,8,8,7.5,2,0]]){
    const lines=P.byLine(days), w=P.week(days),sum=a=>a.reduce((n,v)=>n+v,0);
    assert.equal(sum(lines.regular),w.regular*60);assert.equal(sum(lines.extra),w.extra*60);
    days.forEach((h,i)=>assert.equal(lines.regular[i]+lines.extra[i],60*h));
  }
  assert.deepEqual(P.byLine([8,8,8,8,7.5,2,0]).extra,[0,0,0,0,0,90,0]);
});
test("a Saturday preview adds two paid hours and $32 without changing any week or sick time",()=>{
  for (const s of weeks()){
    const p=W.pay(s),snapshot=JSON.stringify(p),{now,extra}=W.saturday(p);
    assert.equal(extra.total-now.total,120);assert.equal(extra.cents-now.cents,3200);assert.equal(JSON.stringify(p),snapshot);
    assert.deepEqual(W.pay(s),p);
  }
});
