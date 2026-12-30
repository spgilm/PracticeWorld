"use strict";
/** Learning paths, staff talks, watch-then-write, teaching plans and team plans (roadmap items 182, 185-187, 190). */
const test=require("node:test"), assert=require("node:assert/strict");
const {courses}=require("../src/staff-academy.js"), L=require("../src/learning-paths.js"), link=require("../src/academy-link.js"), S=require("../src/staff-talks.js"), O=require("../src/observe.js"), coach=require("../src/doc-coach.js"), T=require("../src/teaching-plan.js"), P=require("../src/team-plan.js"), team=require("../src/team-dashboard.js"), engine=require("../src/engine.js"), {parts,practices}=require("../src/ethics-code.js");
const fs=require("node:fs"), path=require("node:path");
const ids=courses.map(c=>c.id), dice=seed=>()=>(seed=(seed*16807)%2147483647)/2147483647;

test("paths: every course is in one path, tools are real, and progress knows what is next",()=>{
  const all=L.paths.flatMap(L.courses); assert.deepEqual(all.slice().sort(),ids.slice().sort()); assert.equal(new Set(all).size,all.length); assert.deepEqual(L.paths.map(p=>p.id),["first-week","first-90","lead"]);
  for(const i of L.paths.flatMap(L.items).filter(i=>i.kind==="tool")) assert.ok(L.tools[i.id],i.id);
  const week=L.find("first-week"), none=L.progress(week,{courses:new Set(),tools:new Set()}); assert.equal(none.done,0); assert.equal(none.next.id,"person-centered");
  const end=L.progress(week,{courses:new Set(ids),tools:new Set(Object.keys(L.tools))}); assert.equal(end.done,end.total); assert.equal(end.next,null); assert.equal(L.find("nope"),null);
});
test("a path link carries an id and a state, and nothing else is accepted",()=>{
  const catalog={courses:ids,states:["MA","TX"],paths:Object.fromEntries(L.paths.map(p=>[p.id,L.courses(p)]))}, hash=link.encodePath("first-week","TX",catalog); assert.equal(hash,"#academy=path:first-week&state=TX");
  const found=link.decode(hash,catalog); assert.equal(found.path,"first-week"); assert.equal(found.state,"TX"); assert.deepEqual(found.courses,L.courses(L.find("first-week")));
  for(const bad of ["#academy=path:nope&state=MA","#academy=path:first-week&state=ZZ","#academy=path:__proto__&state=MA","#academy=path:constructor&state=MA","#academy=path:first-week&state=MA&x=1"]) assert.equal(link.decode(bad,catalog),null,bad);
  assert.equal(link.encodePath("nope","MA",catalog),""); assert.equal(link.decode("#academy=courses:falls,skin&state=MA",catalog).courses.length,2);
});
test("talks: the person can always be brought in, and it always helps them",()=>{
  assert.equal(S.talks.length,15);
  for(const t of S.talks){
    const runs=[]; (function walk(state,picks){ const n=t.nodes[state.node]; if(n.end){ runs.push({picks,brought:S.brought(t,picks),sum:picks.reduce((a,i,k)=>{ let node=t.start; for(let j=0;j<k;j++) node=t.nodes[node].choices[picks[j]].next; return a+t.nodes[node].choices[i].felt; },0),feeling:S.feeling(t,picks)}); return; } n.choices.forEach((_,i)=>walk(engine.select(t,state,i),[...picks,i])); })(engine.begin(t),[]);
    assert.ok(t.nodes[t.start].choices.some(c=>c.brings),t.id+": from the first step"); assert.ok(t.nodes.out.choices.some(c=>c.brings),t.id+": and after a poor start");
    /** The best result of the talks that brought in what helps, or of the ones that didn't. */
    const best=k=>Math.max(...runs.filter(r=>r.brought===k).map(r=>r.sum)); assert.ok(best(true)>best(false),t.id); assert.ok(runs.filter(r=>!r.brought).every(r=>r.feeling==="sad"),t.id); assert.ok(runs.some(r=>r.feeling==="happy"),t.id);
    for(const n of Object.values(t.nodes)) if(n.end) assert.match(n.said,/^“.+”$/,t.id+": the person has the last word");
  }
});
test("talks: the best first answer can also meet a harder reply, and staying with the person still works out",()=>{
  for(const t of S.talks){
    const open=t.nodes[t.start].choices[0]; assert.equal(open.or.length,1,t.id); assert.equal(S.wayAfter(open,0),0); assert.equal(S.wayAfter(open,1),1); assert.equal(S.wayAfter(open,2),0); assert.equal(S.wayAfter(t.nodes[t.start].choices[1],5),0);
    // Every ending can be reached, and the steps match what the picks say.
    const seen=new Set([t.start]); (function walk(id){ (t.nodes[id].choices||[]).forEach(c=>[c,...(c.or||[])].forEach(w=>{ assert.ok(t.nodes[w.next],t.id+": "+w.next); if(!seen.has(w.next)){ seen.add(w.next); walk(w.next); } })); })(t.start);
    assert.deepEqual(Object.keys(t.nodes).filter(id=>!seen.has(id)),[],t.id);
    assert.equal(S.led(t.nodes.start,[0,1]).next,"another"); assert.equal(S.led(t.nodes.start,0).next,open.next);
    const stay=[[0,1],0], leave=[[0,1],1]; assert.equal(S.feeling(t,stay),"happy",t.id); assert.equal(S.brought(t,stay),true,t.id); assert.equal(S.feeling(t,leave),"sad",t.id); assert.equal(S.brought(t,leave),Boolean(open.or[0].brings),t.id);
    assert.match(t.nodes.without.said,/^“.+”$/,t.id);
  }
});
test("watch, then write: good notes pass and poor notes get the right advice, in four languages",()=>{
  require("../src/staff-lang-practice.js"); const rows=new Map(globalThis.staffLanguageRows.map(r=>{ const [en,...rest]=r.split("|"); return [en,rest]; }));
  assert.equal(O.scenes.length,10);
  for(const s of O.scenes){
    assert.equal(s.beats.length,4); assert.ok(s.facts.length>=3); for(const b of s.beats) assert.ok(b.see.length>10&&(!b.say||b.who),s.id+": every moment is in words");
    ["en","es","pt","ht"].forEach((lang,i)=>{ const note=i?rows.get(s.sample)[i-1]:s.sample, r=O.review(s,note,lang,coach.review(note,lang)); assert.ok(r.ok,s.id+" "+lang+" "+JSON.stringify(r)); });
    const empty=O.review(s,"",undefined,coach.review("","en")); assert.equal(empty.ok,false); assert.equal(empty.missing.length,s.facts.length);
  }
  const poor={en:"Walt was mad because he hates coffee.",es:"Walt lo hizo a propósito porque odia el café.",pt:"Walt fez de propósito porque odeia café.",ht:"Walt te fè sa espre."};
  for(const [lang,note] of Object.entries(poor)){ const r=O.review(O.find("cup"),note,lang,coach.review(note,lang)); assert.ok(r.guess,lang+" guess"); assert.ok(r.missing.length>=2,lang); assert.equal(r.ok,false); }
  const said="8:10 AM. The cup fell and broke. Walt said, “I did it on purpose because it is hot!” Dana came."; assert.equal(O.review(O.find("cup"),said,"en",coach.review(said,"en")).guess,"","words in quotes are the person’s own");
});
test("teaching plan: help goes up one step at a time, touch needs a yes, and a no stops the try",()=>{
  assert.equal(T.levels.at(-1).id,"touch"); let level=0; const seen=[0]; for(let i=0;i<9;i++){ level=T.more(level); seen.push(level); } assert.ok(seen.every((v,i)=>!i||v-seen[i-1]<=1)); assert.equal(Math.max(...seen),T.MOST-1,"never touch without a yes"); assert.equal(T.more(T.MOST-1,true),T.MOST);
  for(let seed=1;seed<40;seed++){
    let s=T.start(["One","Two","Three","Four"],dice(seed)); assert.ok(s.needs.every(n=>n<T.MOST),"nobody needs touch to begin with"); assert.equal(T.help(s,T.MOST).result,"ask");
    while(!s.over){ let k=T.suggest(s,s.at); for(;;){ const r=T.help(s,k); s=r.state; if(r.result==="done") break; assert.equal(r.result,"stuck"); k=T.more(k,s.yes); } if(s.at===s.steps.length) s=T.finish(s); }
    const a=T.amounts(s); assert.equal(a.length,T.TRIES); assert.ok(a.at(-1)<a[0],"help fades: "+a); assert.ok(a.every((v,i)=>!i||v<=a[i-1]));
  }
  const s=T.start(["One","Two"],()=>0), first=T.help(s,1); assert.equal(first.result,"done"); const no=T.sayNo(first.state); assert.equal(no.at,0); assert.equal(no.tries,1); assert.ok(no.no); assert.deepEqual(no.used,[[1,null]]);
  const much=T.help({...s,needs:[1,1]},3); assert.equal(much.result,"toomuch"); assert.equal(much.state.needs[0],1,"too much help teaches nothing"); assert.deepEqual(T.parse(" Wash \n\n<b>Rinse\n"),["Wash","bRinse"]);
});
test("team plan: codes only, least-finished courses first, and a saved plan is cleaned",()=>{
  const catalog={courses:ids,states:["MA","RI","NY"],shifts:require("../src/shift-sim.js").shifts}, talks=S.talks.map(t=>t.id), people=team.examples(), plan=P.suggest(people,catalog,talks,new Date(2026,11,22));
  assert.deepEqual(plan.months.map(m=>m.month),["2027-01","2027-02","2027-03"]); assert.ok(plan.months.every(m=>m.courses.length===3&&talks.includes(m.huddle))); assert.equal(plan.months[0].courses[0],"person-centered"); assert.deepEqual(plan.codes,people.map(p=>p.code)); assert.ok(plan.codes.every(team.codeOK));
  const dirty=P.clean({...plan,codes:["DEMO-A","Sam Rivera"],people:["Sam"],note:"x",months:[{...plan.months[0],courses:["falls","nope","falls"],who:"Sam"},{month:"2027-13",courses:[]}]},catalog,talks,team.codeOK); assert.deepEqual(dirty,{months:[{month:"2027-01",courses:["falls"],huddle:plan.months[0].huddle}],codes:["DEMO-A"]}); assert.equal(P.clean({},catalog,talks,team.codeOK),null);
  const hard=P.hard(people); assert.ok(hard[0].share>0&&hard[0].share<=100); assert.equal(P.huddle.reduce((n,[m])=>n+m,0),15); const t=P.toggle(plan,0,"falls"); assert.ok(t.months[0].courses.includes("falls")); assert.ok(!P.toggle(t,0,"falls").months[0].courses.includes("falls"));
});
test("the newer courses each have sources, an ethics part and a place in a path",()=>{
  for(const id of ["falls","skin","lifting","mental-health","hydration","pain","families","assistive-tech","stepping-back","faith-culture","social-media","working-alone","money-help","scams","fire-safety","tech-help","staff-changes","couples","personal-care","doctor-visits","support-plan"]){ const c=courses.find(x=>x.id===id); assert.ok(c,id); assert.ok(c.refs.length,id+" has a source"); assert.ok(practices[id].every(p=>parts.some(x=>x.id===p))); assert.ok(L.paths.some(p=>L.courses(p).includes(id))); }
  assert.ok(courses.length>=49); assert.ok(fs.readFileSync(path.join(__dirname,"../README.md"),"utf8").includes(courses.length+" short courses"),"the README has another number");
});
