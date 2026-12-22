"use strict";
/** The sound of each place (roadmap item 130). */
const test=require("node:test"), assert=require("node:assert/strict");
const P=require("../src/place-sounds.js"), S=require("../src/street.js"), places=require("../src/town-places.js");
globalThis.localStorage={getItem:()=>null,setItem(){}};
const fx=require("../src/sound-fx.js");

test("every door on the street and every place to try has a sound",()=>{
  for(const d of S.doors) assert.ok(P.recipe(d.id),d.id);
  for(const p of places.places) assert.ok(P.recipe(p.id)&&P.recipe(p.setting),p.id+" "+p.setting);
  for(const [id,,,scene,people] of P.tries){ assert.ok(P.recipe(id)); assert.ok(scene&&people.length<=2); assert.ok(P.lines[id],id); }
  for(const [name,k] of Object.entries(P.kinds)){ assert.equal(k.noise.length,3); assert.ok(k.hear,name); for(const [tone,seconds,chance] of k.extras){ assert.ok(fx.tones[tone],tone); assert.ok(seconds>=.5&&chance<=1); } }
});
test("busier is louder, and nothing is ever louder than the limit",()=>{
  for(const k of Object.values(P.kinds)){ let last=0; for(const [,,busy] of P.levels){ const now=fx.loudness(k,busy,P.MOST); assert.ok(now>=last&&now<=P.MOST); last=now; } }
  for(const name of ["clatter","beep","ding","bird","tick","thud","murmur"]) assert.ok(fx.tones[name][4]*1.6<=P.MOST,name);
});
test("nothing plays by itself: sounds are off, and there is no audio context until someone asks",()=>{
  assert.equal(fx.settings().on,false); assert.equal(fx.ambient("cafe"),false); assert.equal(fx.play("tap"),false); assert.equal(fx.playing(),false); assert.equal(fx.hasContext(),false);
});
test("speech lowers the background, and stopping ends every part of it",()=>{
  const log=[], param=v=>({value:v,setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){},setTargetAtTime(x){ log.push(["to",x]); }});
  const node=()=>({connect(n){ return n; },start(){ log.push(["start"]); },stop(){ log.push(["stop"]); },frequency:param(0),Q:param(0),gain:param(0)});
  globalThis.document={querySelector:()=>null,dispatchEvent(){}};
  globalThis.AudioContext=class{ constructor(){ this.sampleRate=100; this.currentTime=0; this.state="running"; this.destination={}; } createBuffer(){ return {getChannelData:()=>new Float32Array(200)}; } createBufferSource(){ return node(); } createBiquadFilter(){ return node(); } createGain(){ return node(); } createOscillator(){ return node(); } };
  assert.equal(fx.ambient("bus",{recipe:P.recipe("bus"),busy:1,most:P.MOST,asked:true}),true); assert.equal(fx.playing(),true);
  fx.duck(true); const low=log.at(-1)[1]; fx.duck(false); const back=log.at(-1)[1]; assert.ok(low<back*.35);
  fx.stopAmbient(); assert.equal(fx.playing(),false); assert.equal(log.filter(x=>x[0]==="stop").length,2);
  delete globalThis.document; delete globalThis.AudioContext;
});
test("each thing someone says has one right answer and two that sound close",()=>{
  for(const [who,line,right,wrong] of Object.values(P.lines)){ assert.ok(who); assert.ok(line.split(" ").length<=9); assert.equal(new Set([right,...wrong]).size,3); assert.ok(!wrong.some(w=>line.toLowerCase().includes(w.toLowerCase()))); }
});
