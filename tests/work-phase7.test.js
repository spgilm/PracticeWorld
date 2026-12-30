"use strict";
/** Work: career cards, the resume, the job application and more. */
const test=require("node:test");
const assert=require("node:assert/strict");
const careers=require("../src/careers.js");
const resume=require("../src/resume.js");
const app=require("../src/job-application.js");
const workday=require("../src/workday-sim.js");
const benefits=require("../src/benefits.js");
const coach=require("../src/job-coach.js");
const video=require("../src/video-store.js");
const {stories,tracks,placeKinds}=require("../src/job-community.js");
const day=require("../src/day.js");
const events=require("../src/town-events.js");
const art=require("node:fs").readFileSync(require("node:path").join(__dirname,"../src/places-art.js"),"utf8"), laterRooms=require("../src/town-art.js").kinds;

test("career cards: 27, each with 3+ skills, a drawn scene and links that exist",()=>{
  assert.equal(careers.cards.length,27);
  const eventStories=events.events.flatMap(e=>e.stories.map(s=>s.id));
  for(const c of careers.cards){
    assert.ok(c.skills.length>=3,c.id); assert.ok(c.day,c.id);
    assert.ok(art.includes('case "'+c.setting+'"')||laterRooms.includes(c.setting)||["street","park","garden","yard","bus"].includes(c.setting),c.id+" scene "+c.setting);
    for(const t of c.links.track||[]) assert.ok(tracks.some(x=>x[0]===t),c.id+" track "+t);
    for(const s of c.links.story||[]) assert.ok(stories.some(x=>x.id===s)||eventStories.includes(s),c.id+" story "+s);
    for(const g of c.links.game||[]) assert.ok(["memory","find","route","sort","lemonade",...day.games.map(x=>x[0])].includes(g),c.id+" game "+g);
    for(const p of c.links.place||[]) assert.ok(day.catalog.some(x=>x[0]===p),c.id+" place "+p);
    assert.ok(Object.values(c.links).flat().length>=1,c.id+" has a Try it");
  }
  assert.ok(careers.filter(["animals"]).every(c=>c.tags.includes("animals")));
  assert.equal(careers.filter([]).length,27);
});

test("resume: prints with empty fields and trims long text to one page",()=>{
  const empty=resume.toPrintable({});
  assert.equal(empty[0].heading,"My resume");
  assert.deepEqual(empty.at(-1),{heading:"References",lines:["Available on request"]});
  const long=resume.clean({name:"x".repeat(200),experience:Array.from({length:12},(_,i)=>({place:"P"+i,role:"R",what:"w".repeat(500)}))});
  assert.equal(long.name.length,resume.LIMITS.name); assert.equal(long.experience.length,resume.LIMITS.experience);
  assert.ok(long.experience.every(e=>e.what.length<=resume.LIMITS.what));
  const r=resume.addVolunteer({},...resume.volunteerRoles["skill-vol-pantry"]);
  assert.equal(r.experience[0].kind,"volunteer");
  assert.equal(resume.addVolunteer(r,...resume.volunteerRoles["skill-vol-pantry"]).experience.length,1);
  for(const id of Object.keys(resume.volunteerRoles)) assert.ok(stories.some(s=>s.id===id&&s.group==="volunteer"),id);
});

test("job application: friendly notes that explain, and fill from resume",()=>{
  const c=app.check({});
  assert.equal(c.ready,false);
  for(const n of c.notes){ assert.doesNotMatch(n,/error|invalid|required|wrong/i); assert.match(n,/\.$/); }
  assert.equal(app.check({name:"Avery",phone:"555-123-4567",availability:{Mon:["Morning"]}}).ready,true);
  assert.match(app.check({name:"A",phone:"555-123-4567",email:"avery@",availability:{Mon:["Morning"]}}).notes[0],/@ and a dot/);
  const f=app.fromResume({name:"Avery",experience:[{kind:"job",place:"Greenway",role:"Stocker",when:"2025"}],references:["Luis, job coach"]});
  assert.deepEqual(f,{name:"Avery",history:"Stocker, Greenway, 2025",references:"Luis, job coach"});
});

test("every track gives a valid workday with exactly one good choice per step",()=>{
  assert.equal(tracks.length,21);
  for(const t of tracks){
    const d=workday.build(t,day.find(t[3]),2);
    assert.equal(d.steps.length,10,t[0]);
    for(const s of d.steps){ assert.equal(s.choices.filter(c=>c.good).length,1,t[0]+": "+s.prompt); assert.ok(s.why); }
    assert.equal(workday.summary(d,d.steps.map(s=>s.choices.findIndex(c=>c.good))).good,10);
  }
  for(const s of ["hotelroom","kennel","carwash"]) assert.ok(placeKinds.includes(s)&&laterRooms.includes(s),s);
});

test("benefits: every fact has an official source and was checked in the last 12 months",()=>{
  const checked=new Date(benefits.checked), now=new Date();
  assert.ok(now-checked<366*24*3600*1000,"benefits facts are over a year old: research the current numbers");
  for(const e of benefits.explainers) for(const f of e.facts){ assert.ok(benefits.sources[f.source],e.id); assert.match(benefits.sources[f.source][1],/^https:\/\/(www\.)?(ssa\.gov|irs\.gov|choosework\.ssa\.gov)\//); }
  assert.match(benefits.counselor.title,/free benefits counselor/);
});

test("job coach: the set has only the chosen tasks; video caps hold",()=>{
  const t=tracks.find(x=>x[0]==="custodial"), r=day.find(t[3]);
  const set=coach.buildSet(t,r,[r.steps[1].label,r.steps[3].label]);
  assert.deepEqual(set.tasks.map(x=>x.label),[r.steps[1].label,r.steps[3].label]);
  const list=coach.checklist(set,{["step:"+r.id+":3"]:"ph-abcd12"});
  assert.equal(list[0].photo,null); assert.equal(list[1].photo,"step:"+r.id+":3");
  assert.equal(video.fits(16*1024*1024,0).ok,false);
  assert.equal(video.fits(10*1024*1024,195*1024*1024).ok,false);
  assert.equal(video.fits(5*1024*1024,0).ok,true);
  assert.deepEqual(video.cleanMap({"step:bus:0":{id:"vid-abc123",size:10,caption:"<b>hi</b>"},"x":{id:"vid-x",size:1}}),{"step:bus:0":{id:"vid-abc123",size:10,caption:"bhi/b"}});
});
