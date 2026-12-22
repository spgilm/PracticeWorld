/** Gentle interface and place sounds made with the Web Audio API: no sound files, nothing to download.
 * Off by default. Quiet space and "Sounds off" never create an audio context. */
const soundFx=(()=>{
 "use strict";
 const KEY="practiceworld.sounds.v1";
 // Short tones: [oscillator type, start Hz, end Hz, seconds, peak gain]
 const tones={
  tap:["sine",660,520,.07,.05],
  chime:["triangle",880,1320,.45,.07],
  whoosh:["sine",320,140,.22,.035],
  ring:["square",880,880,.18,.03],
  // Small sounds inside a place (place-sounds.js). All softer than a chime.
  clatter:["triangle",2300,1500,.08,.016], beep:["square",1040,1040,.09,.008], ding:["sine",1180,880,.5,.022], bird:["sine",2300,3100,.16,.014],
  tick:["triangle",1500,900,.03,.01], thud:["sine",92,48,.16,.04], murmur:["triangle",190,150,.3,.016]
 };
 // Ambient beds per place: filtered noise (center Hz, Q, gain) plus optional chirps for birds.
 const ambience={
  cafe:{noise:[900,.7,.018]}, store:{noise:[300,.5,.014]}, checkout:{noise:[300,.5,.014]},
  park:{noise:[2200,.4,.008],chirps:true}, garden:{noise:[2200,.4,.008],chirps:true}, yard:{noise:[2200,.4,.008],chirps:true},
  street:{noise:[500,.4,.016]}, bus:{noise:[180,.6,.02]}, library:{noise:[1200,.8,.005]},
  laundromat:{noise:[220,1.2,.02]}, warehouse:{noise:[160,.6,.018]}, kitchen:{noise:[700,.6,.01]}
 };
 const settings=()=>{ try { const v=JSON.parse(localStorage.getItem(KEY)||"{}"); return {on:v.on===true,volume:Number.isFinite(v.volume)?Math.min(1,Math.max(0,v.volume)):.6}; } catch { return {on:false,volume:.6}; } };
 const save=v=>{ try { localStorage.setItem(KEY,JSON.stringify(v)); } catch {} };
 let ctx=null, bed=null, ducked=false;
 const changed=()=>{ if(typeof document!=="undefined"&&typeof CustomEvent==="function") document.dispatchEvent(new CustomEvent("practice-place-sound")); };
 /** `asked` is true when the person just pressed Play for this sound, so the setting does not need to be on. */
 function context(asked){
  if(!(asked||settings().on)||typeof AudioContext==="undefined"&&typeof webkitAudioContext==="undefined")return null;
  if(document.querySelector("dialog.quiet-space[open]"))return null;
  ctx??=new (globalThis.AudioContext||globalThis.webkitAudioContext)();
  if(ctx.state==="suspended")ctx.resume?.();
  return ctx;
 }
 /** Play a short named tone. */
 function play(name,{asked=false,busy=1}={}){
  const t=tones[name], c=t&&context(asked); if(!c)return false;
  const [type,f0,f1,dur,peak]=t, now=c.currentTime, osc=c.createOscillator(), gain=c.createGain();
  osc.type=type; osc.frequency.setValueAtTime(f0,now); osc.frequency.exponentialRampToValueAtTime(f1,now+dur);
  gain.gain.setValueAtTime(0,now); gain.gain.linearRampToValueAtTime(peak*settings().volume*(ducked?.3:1)*Math.min(busy,1.6),now+.01); gain.gain.exponentialRampToValueAtTime(.0001,now+dur);
  osc.connect(gain).connect(c.destination); osc.start(now); osc.stop(now+dur+.02);
  return true;
 }
 /** How loud a place is: its own level, times how busy it is, never over the most it may be. */
 const loudness=(recipe,busy=1,most=.03)=>Math.min(recipe.noise[2]*busy,most);
 /**
  * Start the quiet background sound for a place; replaces any current one.
  * @param {string} kind Place id.
  * @param {{recipe?:object,busy?:number,most?:number,asked?:boolean}} how A fuller recipe and level from place-sounds.js.
  * @returns {boolean} True when it is playing.
  */
 function ambient(kind,{recipe=ambience[kind],busy=1,most,asked=false}={}){
  endBed();
  const c=recipe&&context(asked); if(!c)return false;
  const buffer=c.createBuffer(1,c.sampleRate*2,c.sampleRate), data=buffer.getChannelData(0);
  for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
  const src=c.createBufferSource(); src.buffer=buffer; src.loop=true;
  const filter=c.createBiquadFilter(); filter.type="bandpass"; filter.frequency.value=recipe.noise[0]; filter.Q.value=recipe.noise[1];
  const gain=c.createGain(), level=loudness(recipe,busy,most); gain.gain.value=level*settings().volume*(ducked?.3:1);
  src.connect(filter).connect(gain).connect(c.destination); src.start();
  const timers=[];
  if(recipe.swell){ const lfo=c.createOscillator(), depth=c.createGain(); lfo.frequency.value=1/recipe.swell; depth.gain.value=level*settings().volume*.3; lfo.connect(depth).connect(gain.gain); lfo.start(); timers.push(()=>{ try{lfo.stop();}catch{} }); }
  const again=(tone,seconds,chance)=>{ const id=setInterval(()=>{ if(Math.random()<chance)play(tone,{asked,busy}); },seconds*1000/Math.max(.5,busy)); timers.push(()=>clearInterval(id)); };
  if(recipe.chirps)again("bird",5.2,.5);
  for(const [tone,seconds,chance] of recipe.extras||[])again(tone,seconds,chance);
  bed={src,gain,timers,level};
  changed();
  return true;
 }
 function endBed(){ if(!bed)return false; try{bed.src.stop();}catch{} for(const end of bed.timers)end(); bed=null; return true; }
 function stopAmbient(){ if(endBed())changed(); }
 /** Lower the background while speech plays. */
 function duck(on){ ducked=on; if(bed&&ctx)bed.gain.gain.setTargetAtTime(bed.level*settings().volume*(on?.3:1),ctx.currentTime,.1); }
 const api={KEY,tones,ambience,settings,save,play,ambient,stopAmbient,duck,loudness,playing:()=>!!bed,hasContext:()=>!!ctx};
 if(typeof module!=="undefined")module.exports=api;
 globalThis.soundFx=api;
 if(typeof document!=="undefined"){
  addEventListener("practice-speech-word",()=>duck(true));
  addEventListener("practice-speech-end",()=>duck(false));
  document.addEventListener("visibilitychange",()=>{ if(document.hidden)stopAmbient(); });
  // Soft tap on any button press, only when sounds are on.
  document.addEventListener("click",event=>{ if(event.target.closest?.("button"))play("tap"); },true);
 }
 if(globalThis.practiceSettings){
  practiceSettings.register({id:"sounds",label:"Gentle sounds (taps, chimes and place sounds)",type:"toggle",get:()=>settings().on,set:on=>{ save({...settings(),on}); if(!on)stopAmbient(); }});
  practiceSettings.register({id:"sound-volume",label:"Sound volume",type:"select",options:[["0.3","Quiet"],["0.6","Medium"],["1","Loud"]],
   get:()=>String(settings().volume),set:v=>save({...settings(),volume:Number(v)})});
 }
 return api;
})();
