"use strict";
/** The portfolio pages: deep links, How it's built notes, test counts and links that agree everywhere. */
const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const root=path.resolve(__dirname,"..");
const deepLink=require("../src/deep-link.js");
const notes=require("../src/build-notes.js");
const stats=require("../scripts/build-stats.js");
const day=require("../src/day.js"),jobs=require("../src/job-community.js"),academy=require("../src/staff-academy.js");
const known={story:jobs.stories.map(s=>s.id),place:day.catalog.map(c=>c[0]),game:day.games.map(g=>g[0]),course:academy.courses.map(c=>c.id),page:["home","practice","play","staff","all","places","skills",...require("../src/topics.js").all.map(t=>t.id)],
  open:[...fs.readFileSync(path.join(root,"src/doors.js"),"utf8").matchAll(/\[\s*"([a-z0-9-]+)",\s*"/g)].map(m=>m[1]).concat(["my-day","academy","supporters","staff-talks"])};

test("deep links accept only known screens",()=>{
  assert.deepEqual(deepLink.parse("#go=story:bus-late",known),{kind:"story",id:"skill-bus-late"});
  assert.deepEqual(deepLink.parse("#go=story:skill-bus-late",known),{kind:"story",id:"skill-bus-late"});
  assert.deepEqual(deepLink.parse("#go=place:cafe",known),{kind:"place",id:"cafe"});
  assert.deepEqual(deepLink.parse("#go=game:garden",known),{kind:"game",id:"garden"});
  assert.deepEqual(deepLink.parse("#go=course:seizure",known),{kind:"course",id:"seizure"});
  assert.deepEqual(deepLink.parse("#GO=PAGE:STAFF",known),{kind:"page",id:"staff"});
  assert.deepEqual(deepLink.parse("#go=demo",known),{kind:"demo",id:null});
  for(const bad of ["","#welcome","#go=story:nope","#go=place:garden","#go=course:","#go=demo:x","#go=page:admin","#go=story:<script>","#go=place:cafe;x"])
    assert.equal(deepLink.parse(bad,known),null,bad);
  assert.equal(deepLink.href("story","skill-bus-late"),"#go=story:bus-late");
});

test("every How it's built note points at files that exist",()=>{
  const ids=new Set();
  for(const n of notes.notes){
    assert.ok(n.id&&!ids.has(n.id),n.id); ids.add(n.id);
    assert.ok(n.selector&&n.text&&n.files.length&&n.tests.length,n.id);
    for(const f of [...n.files,...n.tests]) assert.ok(fs.existsSync(path.join(root,f)),n.id+" → "+f);
    assert.doesNotMatch(notes.fill(n.text,{}),/[{}]/);
  }
  assert.equal(notes.fill("{stories} stories",{stories:68}),"68 stories");
  assert.equal(notes.fill("Runs {unitTests} tests",{}),"Runs many tests");
});

test("the number of tests comes from a real run, and every page and the README say the same",()=>{
  const s=stats.collect(root), calls=dir=>fs.readdirSync(path.join(root,dir)).filter(f=>f.endsWith(".js")).reduce((n,f)=>n+(fs.readFileSync(path.join(root,dir,f),"utf8").match(/^\s*test\(/gm)||[]).length,0);
  assert.ok(s.unitTests<=stats.ran.unit&&s.unitTests>stats.ran.unit-50); assert.ok(s.browserTests<=stats.ran.browser&&s.browserTests>stats.ran.browser-50);
  // One call can run many times, never less than once. When this fails, put the numbers of a newer run in scripts/test-counts.json.
  assert.ok(calls("tests")<=stats.ran.unit); assert.ok(calls("browser-tests")<=stats.ran.browser+100);
  assert.ok(fs.readFileSync(path.join(root,"README.md"),"utf8").includes("more than "+s.unitTests.toLocaleString("en-US")+" unit tests and "+s.browserTests.toLocaleString("en-US")+" browser tests"),"README");
  assert.equal(s.stories,jobs.stories.length);
  assert.equal(s.courses,academy.courses.length);
  assert.deepEqual(s.states,Object.keys(academy.states));
});

test("the pages for visitors say who made it: Sean started it, Claude and ChatGPT built most of it",()=>{
  for(const page of ["about.html","case-study.html","credits.html","README.md","docs/HISTORY.md"]){
    const text=fs.readFileSync(path.join(root,page),"utf8");
    for(const name of ["Sean","Claude","ChatGPT"]) assert.ok(text.includes(name),page+" names "+name);
    assert.match(text,/started (?:PracticeWorld|it)/,page+" says who started it");
  }
  // The other pages link to this part of the case study.
  assert.match(fs.readFileSync(path.join(root,"case-study.html"),"utf8"),/<h2 id="made">Who made it<\/h2>/);
  const last=require("../src/visit.js").stops.at(-1);
  for(const name of ["Sean Gilmore","Claude","ChatGPT"]) assert.ok(last.made.includes(name),"the guided visit names "+name);
});

test("About and case study pages link only to things that exist, and stay small",()=>{
  const shots=fs.readFileSync(path.join(root,"scripts/screenshots.js"),"utf8");
  for(const page of ["about.html","whats-new.html","case-study.html","stats.html","branches.html","credits.html"]){
    const html=fs.readFileSync(path.join(root,page),"utf8");
    assert.ok(Buffer.byteLength(html)<40000,page+" size");
    assert.match(html,/<html lang="en">/);
    assert.match(html,/<main id="main"/);
    for(const [,ref] of html.matchAll(/(?:href|src)="([^"]+)"/g)){
      if(/^https:\/\//.test(ref)) continue;
      const [file,hash]=ref.split("#");
      const local=file===""||file==="./"?"index.html":file;
      if(local.startsWith("screenshots/")){ assert.match(shots,new RegExp('"'+path.basename(local,".jpg")+'(\\.jpg)?"'),page+" → "+ref); continue; }
      if(local.startsWith("go/")){ assert.ok(require("../scripts/build-pages.js").list().some(f=>local==="go/"+f.id+".html"),page+" → "+ref); continue; }
      assert.ok(fs.existsSync(path.join(root,local)),page+" → "+ref);
      if(hash&&hash.startsWith("go=")&&local==="index.html") assert.ok(deepLink.parse("#"+hash,known),page+" → #"+hash);
    }
  }
  assert.ok(fs.statSync(path.join(root,"pages.css")).size+fs.statSync(path.join(root,"pages.js")).size<20000);
});
