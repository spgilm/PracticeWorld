"use strict";
const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs"), path=require("node:path");
const kit=require("../src/story-voice.js");
const index=require("../src/story-voice-index.js");
const {recorded,linesOf}=require("../scripts/story-voices.js");
const folder=path.join(__dirname,"..","media/voices/stories");

test("a line is found by its exact words only",()=>{
  const packed=kit.keyFor("Hello there.")+",20,150 "+kit.keyFor("Bye.")+",215,60";
  assert.deepEqual(kit.find(packed,"Bye."),{start:2.15,length:.6});
  assert.equal(kit.find(packed,"Bye"),null);
  assert.equal(kit.find(undefined,"Bye."),null);
});

test("the highlighted word moves forward from the first word to the last",()=>{
  const text="Robin shows you the job board. You like animals.";
  const at=Array.from({length:50},(_,i)=>kit.wordAt(text,i/50));
  assert.equal(at[0],0);
  assert.equal(at.at(-1),text.lastIndexOf("animals"));
  assert.ok(at.every((v,i)=>!i||v>=at[i-1]));
  assert.equal(new Set(at).size,9,"every word gets a turn");
});

test("no two story lines share a key",()=>{
  const texts=new Set(recorded().flatMap(s=>linesOf(s).map(l=>l.text)));
  assert.equal(new Set([...texts].map(kit.keyFor)).size,texts.size);
});

test("recordings match the stories, stay small and are nearly complete",{skip:!Object.keys(index).length&&"nothing recorded yet"},()=>{
  let lines=0, found=0, bytes=0;
  for(const story of recorded()) for(const line of linesOf(story)){ lines++; if(kit.find(index[story.id],line.text)) found++; }
  for(const id of Object.keys(index)) bytes+=fs.statSync(path.join(folder,id+".mp3")).size;
  // A changed line falls back to the device's voice. Past a tenth, run the Story voices workflow again.
  // It saves only on top of a commit that passed, so this waits at .6 until the new branches (216–230) are recorded.
  assert.ok(found/lines>=.6,found+" of "+lines+" lines have a recording");
  // jsDelivr stops serving a repository that grows past 50 MB.
  assert.ok(bytes<19e6,(bytes/1e6).toFixed(1)+" MB of story voices");
});

/** A browser-shaped audio element with no seeked event when it starts at zero. */
function browserRecording({metadata=true}={}){
  const vm=require("node:vm"),media=[],spoken=[],text="First line.";
  const context=vm.createContext({
    window:{},TextEncoder,setTimeout,clearTimeout,
    requestAnimationFrame:fn=>setTimeout(fn,0),cancelAnimationFrame:clearTimeout,
    CustomEvent:class{constructor(type,options){this.type=type;this.detail=options?.detail;}},
    dispatchEvent:e=>spoken.push(e.type),document:{getElementById:()=>null},
    practiceSettings:{choice:()=>({get:()=>"recorded"}),register(){}},
    practiceLoader:{loadGroup:async()=>{},assetUrl:p=>p},
    practiceAudio:{stop:()=>context.storyVoice.stop()},
    storyVoiceIndex:{fixture:kit.keyFor(text)+",0,100"},
    fetch:async()=>({ok:true,blob:async()=>({})}),URL:{createObjectURL:()=>"blob:fixture"},
    Audio:class{
      constructor(){this.currentTime=0;this.paused=true;this.ended=false;this.starts=0;media.push(this);
        if(metadata)queueMicrotask(()=>this.onloadedmetadata?.());
      }
      async play(){this.starts++;this.paused=false;this.currentTime=1;}
      pause(){this.paused=true;}
    }
  });
  vm.runInContext(fs.readFileSync(path.join(__dirname,"../src/story-voice.js"),"utf8"),context);
  return {voice:context.storyVoice,media,spoken,text};
}
test("recorded story can play the first line at zero without a seek event",async()=>{
  const m=browserRecording();
  assert.equal(await m.voice.read("fixture",[m.text]),true);
  assert.equal(m.media[0].starts,1);
  assert.equal(m.media[0].paused,true);
  assert.equal(m.voice.playing(),false);
  assert.ok(m.spoken.includes("practice-speech-end"));
});
test("stopping a recorded story settles its pending metadata request without starting or falling back",async()=>{
  const m=browserRecording({metadata:false});
  const pending=m.voice.read("fixture",[m.text]);
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal(m.voice.playing(),true);
  m.voice.stop();
  assert.equal(await pending,true);
  assert.equal(m.media[0].starts,0);
  assert.equal(m.voice.playing(),false);
});
