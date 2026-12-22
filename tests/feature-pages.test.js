"use strict";
/** One page per feature, for sharing (roadmap item 107), and counted numbers (108). */
const test=require("node:test"), assert=require("node:assert/strict"), fs=require("node:fs"), path=require("node:path");
const root=path.join(__dirname,".."), P=require("../scripts/build-pages.js"), deepLink=require("../src/deep-link.js"), read=f=>fs.readFileSync(path.join(root,f),"utf8");
const list=P.list(), doors=read("src/doors.js")+read("src/ui-play-corner.js"), linked=[...read("src/deep-link.js").match(/linkedScreens\s*=\s*\{([\s\S]*?)\n?\};/)[1].matchAll(/(?:^|,)\s*"?([a-z-]+)"?:\s*\(\)\s*=>/g)].map(m=>m[1]);
test("twelve features, each with a title, words, a picture with alt text and a link that opens",()=>{
  assert.equal(list.length,12); assert.equal(new Set(list.map(f=>f.id)).size,12); const shots=read("scripts/screenshots.js"), stories=require("../src/job-community.js").stories.map(s=>s.id);
  for(const f of list){
    assert.match(f.id,/^[a-z-]+$/); assert.equal(f.text.length,2); assert.ok(f.alt.length>25,f.id); assert.ok(new RegExp('\\[\\s*"'+f.shot+'"').test(shots),f.id+" has a picture in the Screenshots workflow");
    const [kind,id]=f.open.split(":"), open=[...linked,...[...doors.matchAll(/\[\s*"([a-z0-9-]+)",\s*"/g)].map(m=>m[1])]; assert.ok(deepLink.parse("#go="+f.open,{story:stories,open}),f.id+" → "+kind+" "+id);
    for(const s of f.text) for(const part of s.split(/[.!?]\s/)) assert.ok(part.split(/\s+/).length<=22,part);
  }
});
test("pages carry their own preview, run no script, and escape text",()=>{
  for(const {path:file,html} of P.pages(root)){ assert.match(file,/^go\/[a-z-]+\.html$/); for(const part of ['property="og:title"','property="og:image"','og:image:alt"',"<h1>",'<main id="main"','lang="en"']) assert.ok(html.includes(part),file+" "+part); assert.doesNotMatch(html,/<script|\son\w+=/); assert.equal((html.match(/class="start-visit"/g)||[]).length,1); for(const [,pic] of html.matchAll(/src="\.\.\/(screenshots\/[^"]+)"/g)) assert.ok(fs.existsSync(path.join(root,pic)),pic); }
  assert.match(P.page({id:"x",title:'<b>"&',open:"page:home",shot:"home",alt:"a",text:["<i>","b"]},[]),/&lt;b&gt;&quot;&amp;/);
});
test("the About page shows every feature page with its own picture",()=>{
  const html=read("about.html");
  for(const f of list){
    const card=html.match(new RegExp('<li><a href="go/'+f.id+'\\.html">(.*?)</a></li>'))?.[1]||"";
    assert.ok(card.includes('src="screenshots/'+f.shot+'.jpg"')&&card.includes("<span>"+f.title+"</span>"),f.id);
  }
});
