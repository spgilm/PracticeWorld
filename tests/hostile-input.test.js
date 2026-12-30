"use strict";
/** Links, backups, imports and saved data with broken and hostile examples (roadmap item 197). Nothing may throw, grow without limit or change shared objects. */
const test=require("node:test"), assert=require("node:assert/strict"), fs=require("node:fs"), path=require("node:path");
const root=path.join(__dirname,".."), read=f=>fs.readFileSync(path.join(root,f),"utf8"), need=n=>require("../src/"+n+".js");
const deep={}; let at=deep; for(let i=0;i<4000;i++) at=at.a={};
const XSS=['<script>alert(1)</script>','"><img src=x onerror=alert(1)>','javascript:alert(1)','</svg><script>alert(1)</script>','" onload="alert(1)','url(javascript:alert(1))','&lt;script&gt;','${alert(1)}','{{constructor.constructor("alert(1)")()}}','\u202Eevil','\u0000\u0001','A'.repeat(200000)];
const SHAPES=[undefined,null,true,0,-1,NaN,Infinity,1e308,"",[],{},[[]],[null],{length:1e9},JSON.parse('{"__proto__":{"polluted":true}}'),JSON.parse('{"constructor":{"prototype":{"polluted":true}}}'),deep,()=>1,Symbol.iterator,JSON.parse('{"toString":1,"valueOf":1}'),["my-abcdef"],new Date(NaN),Object.create(null)];
const hostile=[...XSS,...SHAPES];
/** The same hostile value in every field a cleaner looks at. */
const fields=["id","title","place","text","who","say","ending","parts","choices","label","result","next","cast","boxes","items","drawing","t","c","w","p","x","y","s","r","plots","basket","jar","shared","last","k","g","months","codes","month","courses","huddle","history","code","state","created","format","about","goals","wheel","version","picks","own"];
/** A saved thing with the same bad value everywhere. */
const filled=v=>Object.fromEntries(fields.map(f=>[f,v]));
/** The same, with long lists of bad things inside. */
const nested=v=>{ const inner=filled(v), list=Array.from({length:300},()=>inner); return {...inner,parts:list,boxes:list,items:list,plots:list,months:list,history:list,cast:list,codes:list,courses:list}; };
/** How long it is when saved. Something that can't be saved counts as endless. */
const size=v=>{ try { return JSON.stringify(v)?.length||0; } catch { return Infinity; } };

test("there are plenty of hostile examples",()=>assert.ok(hostile.length>=30&&fields.length>=40));

const cleaners={
  "story maker":v=>need("story-maker").clean(v),comic:v=>need("comic").clean(v),"made picture":v=>need("scene-maker").clean(v,need("comic")),painting:v=>need("paint").clean(v),mosaic:v=>need("mosaic").clean(v),garden:v=>need("garden").clean(v),"health cards":v=>need("health-cards").clean(v),"calm plan":v=>need("calm-plan").clean(v),goals:v=>need("goals").clean(v),"photo map":v=>need("photo-store").cleanMap(v),
  "about me":v=>need("my-tools").cleanAbout(v),"my goals":v=>need("my-tools").cleanGoals(v),
  "team file":v=>need("team-dashboard").clean(v,{courses:["falls"],states:["MA"],shifts:[{id:"evening",steps:[1,2,3]}]}),"team plan":v=>need("team-plan").clean(v,{courses:["falls"]},["doctor"],need("team-dashboard").codeOK)
};
for(const [name,clean] of Object.entries(cleaners)) test(name+": nothing throws, nothing grows, and nothing unknown gets through",()=>{
  for(const v of hostile) for(const input of [v,filled(v),nested(v)]){
    let out; assert.doesNotThrow(()=>{ out=clean(input); },name+" with "+typeof v);
    assert.ok(size(out)<400000,name+" stays small: "+size(out));
    const text=size(out)&&JSON.stringify(out)||""; assert.doesNotMatch(text,/"polluted"/);
  }
  assert.equal({}.polluted,undefined,"shared objects are untouched");
});
test("drawings made from hostile data hold only known shapes and colors",()=>{
  const P=need("paint"), G=need("garden"), M=need("mosaic");
  for(const v of hostile) for(const t of ["line","shape","stamp","fill","paper"]){ const svg=P.draw(P.clean({drawing:v,items:[{...filled(v),t},{...filled(v),t,p:[1,2,3,4],id:"star",r:v}]})); assert.doesNotMatch(svg,/<script|onerror|onload|javascript:|NaN|undefined/i); }
  for(const v of hostile){ const m=M.clean({design:v,tiles:{squares:v,boat:Array(12).fill(v)},kept:[{design:v,tiles:Array(12).fill("blue")},{design:"boat",tiles:Array(12).fill(v)}]}); for(const one of [M.now(m),...m.kept]) assert.doesNotMatch(M.draw(one),/<script|onerror|onload|javascript:|NaN|undefined/i); }
  for(const v of hostile) for(const p of G.clean({plots:[{k:v,g:v},{k:"tomato",g:v}]}).plots) if(p) assert.doesNotMatch(String(G.art(p)),/<script|onerror|NaN|undefined/i);
});
test("links: hostile hashes open nothing",()=>{
  const D=need("deep-link"), A=need("academy-link"), known={story:["skill-find"],place:["cafe"],game:["garden"],course:["falls"],page:["home"]}, catalog={courses:["falls"],states:["MA"],paths:{lead:["falls"]}};
  for(const v of hostile){ const s=typeof v==="symbol"?"x":String(v&&typeof v==="object"&&!Array.isArray(v)?"[object]":v);
    for(const h of ["#go="+s,"#go=story:"+s,"#go=page:"+s,"#go=page:home&"+s]) assert.equal(D.parse(h,known),null);
    for(const h of ["#academy="+s,"#academy=courses:"+s+"&state=MA","#academy=path:"+s+"&state=MA","#academy=path:lead&state="+s]) assert.equal(A.decode(h,catalog),null); }
  for(const id of ["__proto__","constructor","toString"]){ assert.equal(D.parse("#go=story:"+id,known),null); assert.equal(A.decode("#academy=path:"+id+"&state=MA",catalog),null); }
});
test("shared codes: broken, huge and packed-to-explode codes come back as nothing",async()=>{
  const L=need("link-code"), S=need("share-setup"), bomb=await L.pack({x:"0".repeat(3e6)},1e7);
  for(const v of [...hostile,"z.","b.","z.AAAA","b."+Buffer.from("{").toString("base64url"),"z."+"A".repeat(3000),bomb]){ assert.equal(await L.unpack(v),null); const got=await S.decode(typeof v==="symbol"?"":v); assert.equal(got.ok,false); assert.ok(got.error); }
});
test("backups: only this app’s keys, only text, and never too much",()=>{
  const B=need("backup"), wrap=data=>JSON.stringify({app:"PracticeWorld",format:1,data});
  for(const v of hostile) assert.equal(B.parse(typeof v==="string"?v:v===deep?"{}":typeof v==="symbol"||typeof v==="function"?undefined:JSON.stringify(v)).ok,false);
  for(const bad of [wrap({"evil.key":"x"}),wrap({"practiceworld.a":1}),wrap({"practiceworld.a":"x".repeat(200001)}),wrap([1]),wrap(null),'{"app":"PracticeWorld","format":1,"data":{"__proto__":"x"}}',wrap(Object.fromEntries(Array.from({length:201},(_,i)=>["practiceworld."+i,"x"])))]) assert.equal(B.parse(bad).ok,false,bad.slice(0,60));
  assert.equal(B.parse(wrap({"practiceworld.sky":"day"})).ok,true);
});
test("every page has a security policy, no inline script, and lists each place the code talks to",()=>{
  const pages=["index.html","about.html","whats-new.html","case-study.html","stats.html","branches.html","credits.html"];
  for(const p of pages){ const html=read(p), policy=(html.match(/http-equiv="Content-Security-Policy" content="([^"]+)"/)||[])[1]; assert.ok(policy,p); assert.doesNotMatch(policy,/script-src[^;]*'unsafe-(inline|eval)'|\*(?![.])/,p); for(const part of ["default-src 'self'","object-src 'none'","base-uri 'self'"]) assert.ok(policy.includes(part),p+" "+part);
    assert.doesNotMatch(html,/<script(?![^>]*\bsrc=)[^>]*>/,p+" has no inline script"); assert.doesNotMatch(html,/\son[a-z]+="/,p+" has no inline handlers"); }
  const policy=read("index.html").match(/Content-Security-Policy" content="([^"]+)"/)[1];
  for(const host of ["https://cdn.jsdelivr.net","https://esm.run",need("account").CONFIG?.url].filter(Boolean)) assert.ok(policy.includes(host),host);
});
test("workflow actions are pinned to a commit",()=>{ for(const f of fs.readdirSync(path.join(root,".github/workflows"))) for(const m of read(".github/workflows/"+f).matchAll(/uses:\s*(\S+)/g)) assert.match(m[1],/@[0-9a-f]{40}$/,f+": "+m[1]); });
