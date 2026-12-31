"use strict";
/** Posters (src/posters/): every picture is there, small and clean, and its name is easy to read on its own color. */
const test=require("node:test"), assert=require("node:assert/strict");
const fs=require("node:fs"), path=require("node:path");
const posters=require("../src/posters.js"), topics=require("../src/topics.js"), sheet=require("../scripts/posters.js");
const folder=path.join(__dirname,"../src/posters"), names=Object.keys(posters.bars);
/** The drawing with this name. */
const drawing=name=>fs.readFileSync(path.join(folder,name+".svg"),"utf8");

test("each poster has a file, and each file has a color for its bar",()=>{
  assert.deepEqual(fs.readdirSync(folder).sort(),names.map(n=>n+".svg").sort());
});

test("every activity and every page has a poster, and no poster is left over",()=>{
  assert.deepEqual(sheet.missing(),[],"draw one: docs/STYLE_GUIDE.md#posters");
  const known=new Set([...sheet.activities(),...topics.all.map(t=>"page-"+t.id),"page-practice","page-play","page-town","pick-for-me","talk-board","academy","staff-practice","staff-lessons","supporter-corner"]);
  assert.deepEqual(names.filter(n=>!known.has(n)),[]);
  for(const [other,name] of Object.entries(posters.also)){
    assert.ok(names.includes(name),other+" shows "+name);
    assert.ok(!names.includes(other),other+" has a poster of its own, so it doesn't need another name");
  }
  // A name nobody knows has no poster, also when an object happens to have something with that name.
  assert.equal(posters.find("constructor"),null);
  for(const topic of topics.all) if(topic.id!=="staff") assert.ok(posters.has("page-"+topic.id),topic.id);
});

test("a poster is one small flat drawing that needs nothing else",()=>{
  for(const name of names){
    const svg=drawing(name);
    assert.match(svg,/viewBox="0 0 400 300"/,name);
    assert.match(svg,/^<!-- [^\n]{12,} -->\n/,name+" starts with a line that says what is on it");
    assert.ok(Buffer.byteLength(svg)<6000,name+" is "+Buffer.byteLength(svg)+" bytes");
    // Words can't be read at this size and don't follow someone's language. Nothing moves by itself. Nothing comes from another place.
    assert.doesNotMatch(svg,/<(text|image|script|style|animate|filter|foreignObject)\b|href=|url\(http|undefined|NaN/,name);
    assert.equal((svg.match(/<g[ >]/g)||[]).length,(svg.match(/<\/g>/g)||[]).length,name+" groups close");
  }
});

test("the name on the bar is easy to read",()=>{
  /** A color part as light, the way WCAG counts it. */
  const linear=v=>{ v/=255; return v<=.04045?v/12.92:((v+.055)/1.055)**2.4; };
  /** How bright a color is, from 0 to 1. */
  const light=hex=>[1,3,5].map(at=>linear(parseInt(hex.slice(at,at+2),16))).reduce((sum,v,i)=>sum+v*[.2126,.7152,.0722][i],0);
  for(const name of names){
    const {color,words}=posters.bar(name), [low,high]=[light(color),light(words)].sort((a,b)=>a-b);
    assert.ok((high+.05)/(low+.05)>=7,name+": "+words+" on "+color);
  }
});

test("pictures that share a page don't share a bar color, so a color helps to find an activity again",()=>{
  for(const topic of topics.all){
    const seen=new Map();
    for(const id of topic.tiles.map(topics.idOf).filter(posters.has)){
      const {color}=posters.bar(id);
      // The four that show first are the ones people look for by color.
      if(seen.size<4) assert.ok(!seen.has(color),topic.id+": "+id+" and "+seen.get(color)); seen.set(color,id);
    }
  }
});

test("a window finds the poster of its tile, also when its title is another one",()=>{
  const {readdirSync,readFileSync}=require("node:fs"), {join}=require("node:path"), src=join(__dirname,"../src");
  const code=readdirSync(src).filter(f=>/^ui-.*\.js$/.test(f)).map(f=>readFileSync(join(src,f),"utf8")).join("\n");
  // A title has a capital letter. The other names are places and older names of activities.
  const titles=Object.keys(posters.also).filter(name=>/^[A-Z]/.test(name));
  assert.ok(titles.length>20);
  for(const title of titles){ assert.ok(code.includes('"'+title+'"'),title+" is still the title of a window"); assert.ok(posters.has(title),title); }
});

test("the town on top of the About page is the one from Home",()=>{
  const {readFileSync}=require("node:fs"), {join}=require("node:path");
  assert.equal(readFileSync(join(__dirname,"../src/icons/town.svg"),"utf8"),sheet.town(),"Run node scripts/posters.js town");
});
