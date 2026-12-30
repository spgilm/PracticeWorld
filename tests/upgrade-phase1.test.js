"use strict";
/** The front door, Gus's tips, the sky and the sounds. */
const test=require("node:test");
const assert=require("node:assert/strict");
const door=require("../src/front-door.js");
const guide=require("../src/guide.js");
const sky=require("../src/sky.js");
const fx=require("../src/sound-fx.js");
const tour=require("../src/tour.js");
const settings=require("../src/settings-registry.js");
const avatar=require("../src/avatar.js");

test("front door roles land on the right page and stay out of automated browsers",()=>{
  assert.deepEqual(door.roles.map(r=>r[0]),["player","supporter","staff"]);
  assert.equal(door.landingFor("staff"),"staff");
  assert.equal(door.landingFor("supporter"),"supporter");
  assert.equal(door.landingFor("nonsense"),"home");
  assert.equal(door.shouldShow({role:null,webdriver:false,hash:""}),true);
  assert.equal(door.shouldShow({role:"player",webdriver:false,hash:""}),false);
  assert.equal(door.shouldShow({role:null,webdriver:true,hash:""}),false);
  assert.equal(door.shouldShow({role:"staff",webdriver:true,hash:"#welcome"}),true);
});

test("Gus shows new tips first and never repeats until every tip is seen",()=>{
  assert.equal(guide.nextTip([],"player").isNew,true);
  const seen=[];let list=[];
  for(let i=0;i<40;i++){ const t=guide.nextTip(list,"player"); seen.push(t.id); list=guide.markSeen(list,t.id,"player"); if(!list.length)break; }
  const fits=guide.tips.filter(t=>!t.roles||t.roles.includes("player")).map(t=>t.id);
  assert.deepEqual([...new Set(seen)].sort(),[...fits].sort());
  assert.equal(seen.length,fits.length);
  assert.ok(guide.tips.every(t=>t.text.split(/\s+/).length<=22),"tips stay short");
});

test("sky phases and seasons follow the clock",()=>{
  /** A time on the first day of a month. */
  const at=(h,m=5)=>new Date(2026,m,1,h);
  assert.deepEqual([4,5,9,10,16,17,19,20,23].map(h=>sky.phaseOf(at(h))),["night","morning","morning","day","day","evening","evening","night","night"]);
  assert.deepEqual([0,2,3,5,6,8,9,11].map(m=>sky.seasonOf(new Date(2026,m,10))),["winter","spring","spring","summer","summer","fall","fall","winter"]);
});

test("sound recipes stay gentle and sounds are off by default",()=>{
  for(const [name,[type,f0,f1,dur,peak]] of Object.entries(fx.tones)){
    assert.ok(["sine","triangle","square","sawtooth"].includes(type),name);
    assert.ok(f0>40&&f0<4000&&f1>40&&f1<4000&&dur>0&&dur<=.5&&peak>0&&peak<=.08,name);
  }
  for(const [kind,r] of Object.entries(fx.ambience)) assert.ok(r.noise[2]>0&&r.noise[2]<=.02,kind);
  assert.equal(fx.settings().on,false);
});

test("tour steps and settings registry are well formed",()=>{
  for(const s of tour.steps) assert.ok(s.target&&s.title&&s.text&&s.text.length<160,s.title);
  settings.register({id:"x",label:"X",type:"toggle",get:()=>true,set(){}});
  settings.register({id:"x",label:"X2",type:"toggle",get:()=>true,set(){}});
  assert.equal(settings.list().filter(e=>e.id==="x").length,1);
  assert.throws(()=>settings.register({label:"no id"}));
});

test("avatar studio 2.0 options are allowlisted",()=>{
  const s=avatar.start();
  for(const [k,v] of [["style","afro"],["style","locs"],["glasses","sun"],["accessory","guide-dog"],["accessory","badge"],["outfit","work"],["mobility","power-chair"],["mobility","prosthetic"],["build","broad"]])
    assert.equal(avatar.update(s,k,v)[k],v,k+"="+v);
  assert.equal(avatar.sanitize({build:"giant"}).build,"average");
  assert.ok(avatar.options.style.length>=20);
});

test("a practice scene is in daylight, or at the hour it says, whatever the real clock says",()=>{
  for(const [said,phase] of [["","day"],["3:00 PM","day"],["5:30 PM","evening"],["11:30 PM","night"],["12:30 AM","night"],["7:15 am","morning"]]) assert.equal(sky.at(said).phase,phase,said);
  assert.ok(sky.seasons.includes(sky.at().season));
});
