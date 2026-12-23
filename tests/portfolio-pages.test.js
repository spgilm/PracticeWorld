"use strict";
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

test("build stats count test calls and content",()=>{
  const sample='test("a",()=>{});\nfor(const x of y) test(`b ${x}`,()=>{});\nnode.test("no");\nlatest("no")\n  test(\'c\',()=>{});';
  assert.equal((sample.match(stats.TEST_CALL)||[]).length,3);
  const s=stats.collect(root);
  assert.ok(s.unitTests>300&&s.browserTests>200,JSON.stringify(s));
  assert.equal(s.stories,jobs.stories.length);
  assert.equal(s.courses,academy.courses.length);
  assert.deepEqual(s.states,Object.keys(academy.states));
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
