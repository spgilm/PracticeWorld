"use strict";
/** Main Street: every place has a story group, and routines open matching stories. */
const test=require("node:test");
const assert=require("node:assert/strict");
const places=require("../src/town-places.js");
const {groups,stories,placeKinds}=require("../src/job-community.js");
const E=require("../src/engine.js");
const day=require("../src/day.js");
const symbols=require("../src/symbols.js");
const stickers=require("../src/stickers.js");
const album=require("../src/album.js");
const rooms=require("../src/town-art.js").kinds;
const art=require("node:fs").readFileSync(require("node:path").join(__dirname,"../src/places-art.js"),"utf8");

test("every Main Street place has its own story group with at least 4 stories, each with 3+ endings and people",()=>{
  assert.equal(places.places.length,14);
  for(const p of places.places){
    assert.ok(groups.some(g=>g[0]===p.id),p.id+" group");
    const mine=stories.filter(s=>s.group===p.id);
    assert.ok(mine.length>=4,p.id);
    for(const s of mine){ assert.ok(E.validate(s)); assert.ok(Object.values(s.nodes).filter(n=>n.end).length>=3,s.id); assert.ok(s.cast.length>=1&&s.card,s.id); if(!["rides","bankbranch"].includes(p.id)) assert.equal(s.setting,p.setting,s.id); }
    assert.ok(placeKinds.includes(p.setting),p.setting);
    assert.ok(art.includes('case "'+p.setting+'"')||rooms.includes(p.setting),p.setting+" has a scene");
    assert.ok(stickers.catalog.some(st=>st.rule.event==="place-visited"&&st.rule.id===p.id),p.id+" sticker");
    assert.ok(album.settings.includes(p.setting),p.id+" album");
    assert.ok(p.tip&&p.tip.length<120,p.id+" tip");
  }
  assert.match(places.find("urgentcare").note,/call 911/);
  for(const s of stories.filter(x=>x.group==="urgentcare")) assert.match(s.card,/911|not medical advice/i,s.id);
});

test("new routines have pictures for every step and open a matching story",()=>{
  for(const p of places.places.filter(x=>x.routine)){
    const a=day.find(p.routine);
    assert.ok(a,p.routine); assert.ok(symbols.activity[a.id],a.id);
    for(const st of a.steps) assert.ok(symbols.step[st.label],a.id+": "+st.label);
    const target=day.practiceTargets.find(t=>t.startsWith("skill:")&&stories.some(s=>s.id==="skill-"+t.slice(6)&&s.group===p.id));
    assert.ok(target,p.id+" practice target");
  }
});
