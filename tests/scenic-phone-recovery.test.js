"use strict";
const {test}=require("node:test"),assert=require("node:assert/strict"),A=require("../src/audio.js"),R=require("../src/recreation.js");
const act=(s,type,id)=>R.transition(s,{type,id});
test("all 48 scenic preview and frame combinations capture only on request and preserve saved frames",()=>{
 let count=0;for(const view of R.views)for(const frame of Object.keys(R.photoFrames))for(const next of R.views){
  let s=act(act(R.start(),"previewPhoto",view),"framePhoto",frame);
  assert.deepEqual(s.photos,[]);assert.deepEqual(s.photoFrames,{});
  const t=act(s,"photo",view),u=act(act(t,"previewPhoto",next),"framePhoto","plain");
  assert.deepEqual(u.photos,[view]);assert.equal(u.photoFrames[view],frame);
  assert.equal(act(u,"photo",view),u);
  const v=act(u,"removePhoto",view);assert.deepEqual(v.photos,[]);assert.deepEqual(v.photoFrames,{});
  assert.equal(v.photoView,next);assert.equal(v.photoFrame,"plain");count++;
 }assert.equal(count,48);console.log("PW_SCENIC_PREVIEW "+count);
});
test("legacy photo capture remains unique and direct while new preview options are validated",()=>{
 const s=R.start(),t=act(s,"photo","Lakeside");
 assert.equal(t.photoFrames.Lakeside,"plain");assert.equal(act(t,"photo","Lakeside"),t);
 assert.throws(()=>act(s,"previewPhoto","private picture"));assert.throws(()=>act(s,"framePhoto","invalid"));
 assert.deepEqual(act(t,"removePhoto","Lakeside").photos,[]);
});
test("utterance construction failure is contained and only authored speech requests recording fallback",()=>{
 const notices=[],fallback=[],spoken=[];class U{constructor(){throw Error("engine unavailable");}}
 const ctl=A.controller({getVoices:()=>[{localService:true,lang:"en-US"}],cancel(){},speak(u){spoken.push(u);}},U,t=>notices.push(t),{fallback:(t,s)=>fallback.push([t,s])});
 ctl.setSystemVoice(true);const opts={authored:true,simplePhone:true};ctl.speak("Authored line",opts);assert.equal(ctl.isActive(),false);assert.deepEqual(fallback,[["Authored line",opts]]);
 ctl.speak("Private text");assert.equal(ctl.isActive(),false);assert.equal(fallback.length,1);assert.equal(spoken.length,0);assert.match(notices[0],/could not initialize/);
});
