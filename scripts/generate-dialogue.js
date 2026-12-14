"use strict";
// Build-time original speech recordings; generated output does not bundle eSpeak or FFmpeg.
const fs=require("node:fs"),os=require("node:os"),path=require("node:path"),cp=require("node:child_process"),crypto=require("node:crypto");
const L=require("../src/life.js"),C=require("../src/contextplay.js"),H=require("../src/skillplay.js"),J=require("../src/kitchen.js"),Y=require("../src/daily.js");
const profiles={Jordan:[43,153],Sam:[65,145],Alex:[37,158],Morgan:[72,151],Casey:[57,163],Riley:[49,148],Narrator:[50,155]};
const lines=new Map();
function add(name,text){if(typeof text!=="string"||!text.trim())return;name=profiles[name]?name:"Narrator";const key=name+"\u001f"+text;lines.set(key,{name,text});}
for(const e of L.events){
 const initial={...L.start(e.role,e.place,1),eventId:e.id,reply:e.prompt,turn:0};
 add(e.name,e.prompt);add(e.name,e.follow);add(e.name,"Hello again. "+e.prompt);
 for(const phrase of [...e.options,"thank you","help","another way","you misunderstood","myself","stop talking","a break","unclear example"])add(e.name,L.send(initial,phrase,"text").reply);
}
for(const e of C.events){
 const initial={role:e.role,place:e.role==="staff"?"home":"work",contextId:e.id,eventId:"event-0",reply:e.prompt,turn:0,paused:false};
 add(e.name,e.prompt);for(const r of e.replies)add(e.name,r);
 for(const phrase of ["thank you","help","another way","you misunderstood","myself","stop talking","a break","unclear example"])add(e.name,C.send(initial,phrase,"text").reply);
}
for(const [kind,defs] of [["kitchen",J.recipes],["daily",Y.defs]]){
 for(const def of defs){
  const c=H.conversation(kind,def.id),s=kind==="kitchen"?J.start(def.id):Y.start(def.id);
  add(c.person,c.reply);
  for(const phrase of [...H.choices,"another way","you misunderstood","thank you","myself","unclear example"])add(c.person,H.reply(c,s,phrase,"text").reply);
 }
}
for(const name of Object.keys(profiles).filter(n=>n!=="Narrator"))add(name,"Take as much time as you need.");
const all=[...lines.entries()].sort(([a],[b])=>a.localeCompare(b,"en"));
const groups=Number(process.argv[2]||1),group=Number(process.argv[3]||0);
if(!Number.isInteger(groups)||groups<1||!Number.isInteger(group)||group<0||group>=groups)throw Error("Invalid group");
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),"pw-speech-"));
try{
 const out={};for(const [key,{name,text}] of all.filter((_,i)=>i%groups===group)){
  const wav=path.join(tmp,"line.wav"),mp3=path.join(tmp,"line.mp3"),[pitch,speed]=profiles[name];
  cp.execFileSync("espeak",["-v","en-us","-p",String(pitch),"-s",String(speed),"-w",wav,"--",text],{stdio:"ignore"});
  cp.execFileSync("ffmpeg",["-nostdin","-loglevel","error","-y","-i",wav,"-ac","1","-ar","16000","-b:a","24k","-map_metadata","-1",mp3],{stdio:"ignore"});
  const bytes=fs.readFileSync(mp3);out[key]=bytes.toString("base64");
 }
 const json=JSON.stringify(out);const encoded=Buffer.from(json).toString("base64");
 // Chunks are kept below individual CI log line limits. No private input is present.
 for(let i=0;i<encoded.length;i+=4000)console.log("PW_CLIP_CHUNK "+group+" "+(i/4000)+" "+encoded.slice(i,i+4000));
 console.log("PW_CLIP_SUMMARY "+JSON.stringify({group,groups,count:Object.keys(out).length,total:all.length,sha256:crypto.createHash("sha256").update(json).digest("hex")}));
}finally{fs.rmSync(tmp,{recursive:true,force:true});}
