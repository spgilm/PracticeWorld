"use strict";
const {test}=require("node:test"),assert=require("node:assert/strict"),A=require("../src/audio.js"),R=require("../src/recreation.js");
test("missing synthesis falls back only for authored speech",()=>{
 const fallback=[],notices=[];const c=A.controller(null,null,t=>notices.push(t),{fallback:(t,s)=>fallback.push([t,s])});
 assert.equal(c.speak("Private draft"),false);assert.equal(c.speak("Authored line",{authored:true}),false);assert.deepEqual(fallback,[["Authored line",{authored:true}]]);assert.equal(c.isActive(),false);
});
test("unavailable local voice never falls back for private communication",()=>{
 const fallback=[],queue=[];class U{constructor(text){this.text=text;}}
 const c=A.controller({getVoices:()=>[],cancel(){},speak(u){queue.push(u);}},U,()=>{},{fallback:(t)=>fallback.push(t)});
 c.speak("Private AAC");c.speak("Authored",{authored:true});assert.deepEqual(fallback,["Authored"]);assert.deepEqual(queue,[]);
 c.setSystemVoice(true);c.speak("Private AAC",{simplePhone:true});assert.deepEqual(fallback,["Authored"]);assert.deepEqual(queue,[]);
});
test("all photo frame changes preserve the selected memory and other photos",()=>{
 let count=0;
 for(const id of R.views)for(const original of Object.keys(R.photoFrames))for(const frame of Object.keys(R.photoFrames)){
  let s=R.start();for(const view of R.views){s=R.transition(s,{type:"previewPhoto",id:view});s=R.transition(s,{type:"framePhoto",id:original});s=R.transition(s,{type:"photo",id:view});}
  const t=R.transition(s,{type:"reframePhoto",id,frame});assert.equal(t.photos,s.photos);assert.equal(t.photoFrames[id],frame);assert.equal(s.photoFrames[id],original);
  for(const view of R.views.filter(v=>v!==id))assert.equal(t.photoFrames[view],original);count++;
 }
 assert.equal(count,36);console.log("PW_PHOTO_FRAME_EDITS "+count);
});
test("reframing is explicit, free and cannot create an uncollected memory",()=>{
 const s=R.start();assert.equal(R.transition(s,{type:"reframePhoto",id:"Garden",frame:"leaf"}),s);
 assert.throws(()=>R.transition(s,{type:"reframePhoto",id:"Garden",frame:"invalid"}));
 const a=R.transition(s,{type:"photo",id:"Garden"}),b=R.transition(a,{type:"previewPhoto",id:"Garden"}),c=R.transition(b,{type:"framePhoto",id:"leaf"});assert.equal(c.photoFrames.Garden,"plain");
 const d=R.transition(c,{type:"reframePhoto",id:"Garden",frame:"leaf"});assert.equal(d.photoFrames.Garden,"leaf");
 assert.deepEqual(R.transition(d,{type:"removePhoto",id:"Garden"}).photoFrames,{});
});
