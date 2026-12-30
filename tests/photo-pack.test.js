"use strict";
/** The photo pack: every photo credited, free to use and small, and described the same way as in the credits. */
const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs"), path=require("node:path");
const root=path.join(__dirname,"..");
const pack=require("../src/photo-pack.js");
const fetcher=require("../scripts/fetch-photos.js");
const day=require("../src/day.js"), outdoors=require("../src/places-outdoors.js");
const {stories}=require("../src/job-community.js");
const credits=JSON.parse(fs.readFileSync(path.join(root,"media/photos/credits.json"),"utf8"));
const files=fs.readdirSync(path.join(root,"media/photos")).filter(f=>f.endsWith(".webp"));

test("every photo is credited, free to use, and small",()=>{
  assert.deepEqual(files.map(f=>f.replace(".webp","")).sort(),credits.map(c=>c.id).sort());
  let total=0;
  for(const c of credits){
    assert.match(c.license,/^(CC0 1\.0|Public domain)$/,c.id);
    for(const key of ["source","licenseUrl"]) assert.match(c[key],/^https:\/\//,c.id+" "+key);
    for(const key of ["title","creator","changes","alt"]) assert.ok(c[key],c.id+" "+key);
    const size=fs.statSync(path.join(root,"media/photos",c.id+".webp")).size;
    assert.ok(size<=80*1024,c.id+" is "+size+" bytes"); total+=size;
  }
  assert.ok(total<=3*1024*1024);
});

test("the app describes each photo the same way the credits do, and uses real places and routines",()=>{
  assert.deepEqual({...pack.alt},Object.fromEntries(credits.map(c=>[c.id,c.alt])));
  const art=["src/places-art.js","src/town-art.js"].map(f=>fs.readFileSync(path.join(root,f),"utf8")).join("\n");
  for(const id of Object.keys(pack.alt)) assert.ok(art.includes('"'+id+'"')||art.includes(id+":"),id+" is not a scene");
  for(const [routine,photo] of Object.entries(pack.alias)){ assert.ok(day.find(routine)||outdoors.kinds.includes(routine),routine+" is not a routine or a place"); assert.ok(pack.alt[photo],routine+" → "+photo); }
  assert.equal(pack.find("bus"),"bus"); assert.equal(pack.find("movie"),"theater");
  for(const none of ["home","kennel","nowhere","constructor",undefined]) assert.equal(pack.find(none),null,String(none));
  const covered=stories.filter(s=>pack.find(s.setting)).length;
  assert.ok(covered>=70,"only "+covered+" stories have a photo");
});

test("the candidate search keeps only CC0 and public-domain photos with a source page",()=>{
  const ok={id:"1",license:"cc0",url:"https://a.example/x.jpg",foreign_landing_url:"https://a.example/x"};
  assert.equal(fetcher.usable(ok),true);
  for(const bad of [{license:"by"},{license:"by-sa"},{license:"by-nc"},{foreign_landing_url:""},{url:"http://a.example/x.jpg"},{mature:true}]) assert.equal(fetcher.usable({...ok,...bad}),false,JSON.stringify(bad));
  /** A photo page as the photo site sends it. */
  const page=name=>({pageid:7,title:"File:Bus stop.jpg",imageinfo:[{mime:"image/jpeg",url:"https://u/x.jpg",descriptionurl:"https://c/x",width:1000,height:600,extmetadata:{LicenseShortName:{value:name},Artist:{value:'<a href="#">Ana &amp; Bo</a>'}}}]});
  assert.equal(fetcher.fromCommons(page("CC BY-SA 4.0")),null);
  assert.equal(fetcher.fromCommons(page("CC0")).license,"cc0");
  assert.equal(fetcher.record("bus",1,fetcher.fromCommons(page("Public domain"))).creator,"Ana & Bo");
});
