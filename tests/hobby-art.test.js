"use strict";
/** Hobby scenes: clean markup at every hour and season, people inside the scene, and a shorter club for a seated golfer. */
const test=require("node:test"),assert=require("node:assert/strict");
const hobby=require("../src/hobby-art.js"),props=require("../src/character-props.js"),pets=require("../src/pet-care.js");
const states={lake:{cast:true,at:[610,290],fish:9},golf:{},music:{notes:["C","D","E","G","A"]},gallery:{art:[{w:400,h:300,svg:'<path d="M0 0H400V300H0Z" fill="#23796d"/>'}]},wardrobe:{outfits:["#286c62","#385a93"]},pets:{animals:[{art:pets.art("dog","grown"),x:470,y:268}],action:"play"},studio:{},alley:{},square:{event:"music"}};
test("every hobby scene is clean markup at every hour and season, with or without a state",()=>{
  assert.deepEqual(Object.keys(states).sort(),[...hobby.kinds].sort());
  for(const kind of hobby.kinds) for(const phase of ["morning","day","evening","night"]) for(const season of ["winter","spring","summer","fall","none"]) for(const state of [undefined,states[kind]]){
    const {back,front}=hobby.draw(kind,state,{phase,season}), art=back+front, name=[kind,phase,season].join(" ");
    assert.doesNotMatch(art,/undefined|NaN|\sid=|<text|href/,name);
    for(const tag of ["g","svg"]) assert.equal((art.match(new RegExp("<"+tag+"[ >]","g"))||[]).length,(art.match(new RegExp("</"+tag+">","g"))||[]).length,name+" "+tag);
  }
  assert.throws(()=>hobby.draw("constructor"));
});
test("what you see follows the activity",()=>{
  const day={phase:"day",season:"summer"}, whole=(kind,state)=>{ const d=hobby.draw(kind,state,day); return d.back+d.front; };
  assert.equal((whole("alley").match(/<svg /g)||[]).length,10);
  assert.match(whole("lake",{cast:true}),/anim-ripple/); assert.doesNotMatch(whole("lake",{cast:false}),/anim-ripple/);
  assert.match(whole("lake",{cast:true,at:[610,290]}),/cx="610" cy="290"/);
  assert.notEqual(whole("music",{notes:["C"]}),whole("music",{notes:["A"]}));
  assert.equal((whole("music",{notes:Array(16).fill("E")}).match(/rotate\(-18/g)||[]).length,16);
  assert.notEqual(whole("gallery",{}),whole("gallery",{art:[{w:400,h:300,svg:'<path d="M0 0H400V300H0Z" fill="#7d5190"/>'}]}));
  assert.match(pets.art("cat","grown",true),/data-pet="cat"/); assert.notEqual(pets.art("cat","grown",true),pets.art("cat","grown"));
});
test("people stand inside the scene",()=>{
  for(const kind of hobby.kinds) for(const count of [1,2]) for(const [x,y,size=.34] of hobby.spots(kind,count)||[]){
    assert.ok(x>=0&&x+240*size<=720,kind+" x"); assert.ok(y>=0&&y+660*size<=360,kind+" y");
  }
  assert.equal(hobby.spots("gallery"),null);
  // Every hobby picture tile uses a scene that exists.
  const tiles=require("node:fs").readFileSync(require("node:path").join(__dirname,"../src/ui-picture-tiles.js"),"utf8");
  for(const kind of ["lake","golf","music","gallery","studio","alley","square"]) assert.ok(tiles.includes('["'+kind+'"'),kind);
});
test("a golfer who sits in a wheelchair gets a shorter club",()=>{
  assert.match(props.held("putter",true),/398/); assert.doesNotMatch(props.held("putter",true,true),/398|388/);
});
