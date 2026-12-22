"use strict";
const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs"), path=require("node:path");
const art=require("../src/places-outdoors.js");
const read=f=>fs.readFileSync(path.join(__dirname,"..",f),"utf8");
const props=require("../src/character-props.js"),hobby=require("../src/hobby-art.js");
const seasons=["winter","spring","summer","fall","none"];

test("every outdoor scene draws for every hour and season, with no ids, blanks or broken numbers",()=>{
  for(const kind of art.kinds) for(const phase of art.hours) for(const season of seasons){
    const svg=art.draw(kind,phase,season), where=[kind,phase,season].join(" ");
    assert.doesNotMatch(svg,/undefined|NaN|null|\sid=|href=/,where);
    assert.equal((svg.match(/<g[ >]/g)||[]).length,(svg.match(/<\/g>/g)||[]).length,where+" groups close");
    assert.ok(svg.length<48000,where+" is "+svg.length+" characters");
  }
});

test("night and evening tint what is in front, and light comes only then",()=>{
  assert.equal(art.mix("#000000","#ffffff",.5),"#808080");
  assert.equal(art.shade('<rect fill="#ffffff"/>',"day"),'<rect fill="#ffffff"/>');
  assert.notEqual(art.shade('<rect fill="#ffffff"/>',"night"),'<rect fill="#ffffff"/>');
  const lit=/#ffd98a/;
  for(const phase of ["evening","night"]) assert.match(art.draw("street",phase,"none"),lit);
  for(const phase of ["morning","day"]) assert.doesNotMatch(art.draw("street",phase,"none"),lit);
});

test("seasons change the scene: snow in winter, leaves in fall, blossom in spring",()=>{
  assert.match(art.draw("park","day","winter"),/anim-snow/);
  for(const s of ["spring","summer","fall"]) assert.doesNotMatch(art.draw("park","day",s),/anim-snow/);
  assert.match(art.draw("street","day","spring"),/#f9c3d6/);
  assert.match(art.draw("street","day","fall"),/#c2452d/);
  assert.equal(new Set(seasons.filter(s=>s!=="none").map(s=>art.draw("garden","day",s))).size,4);
});

test("an unknown hour falls back to daytime",()=>assert.equal(art.draw("street","noon","none"),art.draw("street","day","none")));

test("every picture tile uses a scene and people that exist",()=>{
  const tiles=read("src/ui-picture-tiles.js"), inside=read("src/places-art.js"), cast=read("src/ui-character.js");
  const block=/const scenes=Object\.freeze\(\{([\s\S]*?)\}\);/.exec(tiles)[1];
  const rows=[...block.matchAll(/\[("[^\]]+")\]/g)].map(m=>JSON.parse("["+m[1]+"]"));
  assert.ok(rows.length>40);
  for(const [setting,...people] of rows){
    assert.ok(art.kinds.includes(setting)||hobby.kinds.includes(setting)||setting==="home"||inside.includes('case "'+setting+'"'),setting);
    for(const person of people.filter(p=>!p.startsWith("pet:"))){
      const [name,doing]=person.split("/");
      assert.match(cast,new RegExp("^\\s+"+name+": ?\\[","m"),name);
      if(doing) assert.ok(props.known(doing),person);
    }
  }
});

test("things people hold are drawn cleanly, and each place suggests one that exists",()=>{
  for(const [name,art] of Object.entries(props.things)) assert.doesNotMatch(art,/undefined|NaN|\sid=/,name);
  for(const [place,thing] of Object.entries(props.suits)) assert.ok(Object.hasOwn(props.things,thing),place);
  assert.equal(props.known("wave"),true);
  assert.equal(props.known("constructor"),false);
  assert.equal(props.known(undefined),false);
  assert.match(props.arm("wave","#111111","#222222",false),/#111111/);
  assert.match(props.held("cup",true),/data-prop="cup"/);
  assert.equal(props.held("wave",true),"");
});

test("the street in Walkable downtown shows the buildings you can walk to",()=>{
  const ids=require("../src/downtown.js").buildings.map(b=>b.id);
  assert.equal(ids.length,5);
  for(const id of ids) assert.ok(Object.hasOwn(art.shopKinds,id),id);
  for(const phase of art.hours){
    const mine=art.draw("street",phase,"winter","",ids.map(id=>art.shopKinds[id]));
    assert.doesNotMatch(mine,/undefined|NaN/); assert.notEqual(mine,art.draw("street",phase,"winter"));
  }
});
