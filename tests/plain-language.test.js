"use strict";
/**
 * Plain-language check for everything the player side can say (roadmap item 99).
 * Reads the data of every player module that exports text, from index.html and the groups that load on demand. Staff text has its own style and is not checked here.
 */
const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs"), path=require("node:path");
const root=path.join(__dirname,"..");
const {lazy}=require("../src/loader.js"), staffOnly=["dialogue","staffLanguage","qr","academy","storyVoice","sync"];
const files=[...[...fs.readFileSync(path.join(root,"index.html"),"utf8").matchAll(/src="(src\/[^"]+\.js)"/g)].map(m=>m[1]),...Object.keys(lazy).filter(g=>!staffOnly.includes(g)).flatMap(g=>lazy[g])]
  // "How it's built" notes are written for visitors who read code.
  .filter(f=>!/dialogue-(clips|extra|bank)|staff|vendor|build-notes/.test(f)&&/module\.exports/.test(fs.readFileSync(path.join(root,f),"utf8")));

/** Every sentence-like string inside a module's exported data. */
function textOf(file){
  const found=new Set(), seen=new Set();
  (function walk(v,depth){
    if(typeof v==="string"){ if(/^[A-Z“"].*\s/.test(v)&&/[a-z]/.test(v)&&!/[<{]|https?:/.test(v)) found.add(v); return; }
    if(!v||typeof v!=="object"||seen.has(v)||depth>9) return;
    seen.add(v);
    for(const x of v instanceof Map?v.values():Object.values(v)) walk(x,depth+1);
  })(require(path.join(root,file)),0);
  return [...found];
}
/** How many words a sentence has. */
const words=s=>s.split(/\s+/).filter(w=>/[A-Za-z0-9]/.test(w)).length;
/** A text cut into sentences. */
const sentences=t=>t.replace(/([.!?])["”’)]*\s+/g,"$1\n").split("\n").filter(s=>s.trim());
const all=files.flatMap(f=>textOf(f).map(text=>({file:f,text})));

test("the check reads the stories, tools and places",()=>{
  assert.ok(files.length>40,files.length+" files");
  assert.ok(all.length>4000,all.length+" strings");
  for(const f of ["src/job-community.js","src/day.js","src/town-places.js","src/lessons.js","src/convo.js"]) assert.ok(files.includes(f),f);
});

test("no sentence is over 20 words, and each file averages 12 or fewer",()=>{
  const long=all.flatMap(({file,text})=>sentences(text).filter(s=>words(s)>20).map(s=>file+" ("+words(s)+" words): "+s));
  assert.deepEqual(long,[],"Split these sentences:\n"+long.join("\n"));
  for(const file of files){
    const list=all.filter(x=>x.file===file).flatMap(x=>sentences(x.text));
    if(list.length<5) continue;
    const mean=list.reduce((sum,s)=>sum+words(s),0)/list.length;
    assert.ok(mean<=12,file+" averages "+mean.toFixed(1)+" words a sentence");
  }
});

/** Hard words and what to write instead. */
const swaps={
  utilize:"use",commence:"start",approximately:"about",additional:"more","prior to":"before",facilitate:"help",obtain:"get",terminate:"end",
  sufficient:"enough",regarding:"about",subsequent:"next",initiate:"start",endeavor:"try",comprehend:"understand",inquire:"ask",numerous:"many",
  beverage:"drink",garment:"clothes",discontinue:"stop",therefore:"so",assistance:"help",implement:"do"
};
// Names of real programs keep their words.
const names=/Work Incentives Planning and Assistance/g;
test("hard words are swapped for everyday ones",()=>{
  const hits=[];
  for(const {file,text} of all) for(const [hard,easy] of Object.entries(swaps)){
    const stem=hard.replace(/e$/,"");
    if(new RegExp("\\b"+stem+"(e|es|ed|ing|s|d|ly)?\\b","i").test(text.replace(names,""))) hits.push(file+": \""+hard+"\" → \""+easy+"\" in: "+text.slice(0,120));
  }
  assert.deepEqual(hits,[],hits.join("\n"));
});
