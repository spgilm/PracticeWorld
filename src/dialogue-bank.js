/**
 * dialogue-bank.js — Exact authored character/text lookup over immutable original and extension recording shards. Never use private participant drafts to select a clip.
 * See docs/ARCHITECTURE.md and docs/MODULE_REFERENCE.md for ownership.
 */
(() => {
 "use strict";
 // Authored recordings only: no arbitrary text synthesis or remote TTS.
 const clips=typeof module!=="undefined"?Object.assign(Object.create(null),...Array.from({length:8},(_,i)=>require("./dialogue-clips-"+i+".js")),...Array.from({length:4},(_,i)=>require("./dialogue-extra-"+i+".js"))):globalThis.practiceDialogueClips||Object.create(null);
 /** Exact allowlist lookup. Private messages never enter playback. */
 // In the browser, clip files load on demand (src/loader.js); the small index says which file holds a line.
 const index=typeof module!=="undefined"?null:globalThis.practiceDialogueIndex;
 /** The recording for this character's line, or null when there is none or the line isn't authored. */
 function lookup(text,settings={}){
   if(settings.authored!==true||typeof settings.character!=="string"||typeof text!=="string")return null;
   const key=settings.character+"\u001f"+text;
   const loaded=globalThis.practiceDialogueClips||clips;
   if(Object.hasOwn(loaded,key))return "data:audio/mpeg;base64,"+loaded[key];
   if(index&&Object.hasOwn(index.index,key))return "lazy:"+index.index[key];
   return null;
 }
 /** Load the file that holds a line, then return its playable source. */
 function ready(text,settings={}){
   const src=lookup(text,settings);
   if(!src||!src.startsWith("lazy:"))return Promise.resolve(src);
   const file=index.files[Number(src.slice(5))];
   return globalThis.practiceLoader.loadScript(file).then(()=>{ const again=lookup(text,settings); return again&&!again.startsWith("lazy:")?again:null; });
 }
 /**
  * Create generation-owned media playback. Start signals come from onplaying, not a request.
  * @param {function} factory Media element factory.
  * @param {object} events Optional start, stop, complete and error callbacks.
  */
 function player(factory,events={}){
   let generation=0,active=null;
   function stop(){
     generation++;
     const prior=active;active=null;
     if(prior){try{prior.pause();}catch{}events.stop?.();}
   }
   /** Plays the recording for a line, loading it first when needed. False when there is none. */
   function play(text,settings={},rate=1){
     const src=lookup(text,settings);if(!src)return false;
     if(src.startsWith("lazy:")){
       stop();const waiting=generation;
       events.loading?.();
       ready(text,settings).then(found=>{ if(waiting!==generation)return; if(found)play(text,settings,rate);else events.error?.("Recorded dialogue is unavailable.",text,settings); })
         .catch(()=>{ if(waiting===generation)events.error?.("Recorded dialogue could not load. Check your connection and try again.",text,settings); });
       return true;
     }
     stop();const owner=generation;
     let media,begun=false;
     function owns(){return owner===generation&&active===media;}
     /** The recording didn't start, or stopped partway. Whoever listens is told which. */
     function failed(){
       if(!owns())return;
       stop();events.error?.("Recorded dialogue could not play. Tap the character again or check your audio output.",text,settings,begun);
     }
     try{
       media=factory(src);active=media;
       media.playbackRate=Math.max(.6,Math.min(1.4,rate*(settings.tone==="clear"?.9:1)));
       media.onplaying=()=>{if(owns()){begun=true;events.start?.(settings.character);}};
       media.onended=()=>{if(owns()){active=null;generation++;events.complete?.();}};
       media.onerror=failed;
       Promise.resolve(media.play()).catch(failed);
       return true;
     }catch{
       if(owns())failed();else events.error?.("Recorded dialogue is unavailable.");
       return false;
     }
   }
   return {play,stop,isActive:()=>!!active};
 }
 const api={lookup,ready,player,count:()=>index?Object.keys(index.index).length:Object.keys(clips).length,keys:()=>index?Object.keys(index.index):Object.keys(clips)};
 if(typeof module!=="undefined")module.exports=api;else globalThis.dialogueBank=api;
})();
