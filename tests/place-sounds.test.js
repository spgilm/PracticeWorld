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
  /** A pretend part of the sound system that writes down when it starts and stops. */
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

/** A phone may unlock audio several seconds after a tap. Keep each mock device and its clock isolated. */
function phone(){
  const waiting=[], started=[], timers=new Map();
  let next=0, quiet=false, fail=false;
  /** A pretend setting, such as loudness. */
  const param=()=>({value:0,setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){},setTargetAtTime(){}});
  /** A pretend sound that remembers when it was stopped. */
  const node=()=>({frequency:param(),Q:param(),gain:param(),connect:n=>n,start(){started.push(this);},stop(at){this.stopped=at??"now";}});
  const context={
    state:"suspended",sampleRate:24,currentTime:0,destination:{},
    resume(){return new Promise((resolve,reject)=>waiting.push({resolve,reject}));},
    createBuffer:()=>({getChannelData:()=>new Float32Array(48)}),
    createBufferSource:node,createBiquadFilter:node,createGain:node,createOscillator:node
  };
  const device={module:{exports:{}},AudioContext:class{constructor(){if(fail) throw Error("Unavailable");return context;}},
    setTimeout(fn){timers.set(++next,fn);return next;},clearTimeout(id){timers.delete(id);}};
  require("node:vm").runInNewContext(require("node:fs").readFileSync(require.resolve("../src/sound-fx.js"),"utf8"),device);
  device.document={hidden:false,querySelector:()=>quiet};
  const sounds=device.module.exports;
  /** The sound system answers a request to start: yes, or it stays blocked. */
  async function answer(i,allow=true){
    if(allow){context.state="running";waiting[i].resolve();}
    else waiting[i].reject(Error("Blocked"));
    await new Promise(resolve=>setImmediate(resolve));
  }
  return {sounds,started,answer,timers,device,context,quiet:()=>quiet=true,fail:()=>fail=true,
    request:()=>sounds.ambient("cafe",{asked:true})};
}
test("a delayed audio unlock cannot undo Stop, Quiet space, hiding the page or a later request",async()=>{
  for(const why of ["stop","quiet","hide","switch"]){
    const d=phone();
    assert.equal(d.request(),true);
    assert.equal(d.sounds.pending(),true);
    assert.equal(d.sounds.playing(),false);
    if(why==="stop") d.sounds.stopAmbient();
    if(why==="quiet") d.quiet();
    if(why==="hide") d.device.document.hidden=true;
    if(why==="switch") d.sounds.ambient("bus",{asked:true});
    await d.answer(0);
    assert.equal(d.started.length,0,why);
    if(why==="switch"){
      assert.equal(d.sounds.pending(),true);
      await d.answer(1);
      assert.equal(d.started.length,1);
      assert.equal(d.sounds.playing(),true);
      d.sounds.stopAmbient();
    }
    assert.equal(d.sounds.pending(),false);
    assert.equal(d.timers.size,0);
  }
});
test("blocked, stalled and missing device audio leave a new Play available",async()=>{
  const d=phone();
  d.request();
  await d.answer(0,false);
  assert.equal(d.sounds.pending(),false);
  d.request();
  [...d.timers.values()][0]();
  assert.equal(d.sounds.pending(),false);
  await d.answer(1);
  assert.equal(d.started.length,0);
  assert.equal(d.request(),true);
  assert.equal(d.sounds.playing(),true);
  d.sounds.stopAmbient();
  const broken=phone();
  broken.fail();
  assert.equal(broken.request(),false);
  assert.equal(broken.sounds.play("tap",{asked:true}),false);
});
test("Stop invalidates a pending short sound and silences one already playing",async()=>{
  const d=phone();
  d.sounds.play("tap",{asked:true});
  d.sounds.stopAmbient();
  await d.answer(0);
  assert.equal(d.started.length,0);
  assert.equal(d.sounds.play("tap",{asked:true}),true);
  assert.equal(d.started.length,1);
  d.sounds.stopAmbient();
  assert.equal(d.started[0].stopped,"now");
});
