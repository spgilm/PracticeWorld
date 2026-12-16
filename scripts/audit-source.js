"use strict";
/**
 * Read-only source inventory: report size, long lines, repeated declaration names
 * and identical CSS rule lines as review candidates, not proof of dead code.
 * No third-party parser, network access, output files or runtime effects.
 */
const fs=require("node:fs"),path=require("node:path");
const root=path.resolve(__dirname,"..");
const read=p=>fs.readFileSync(path.join(root,p),"utf8");

function inventory(){
 const html=read("index.html");
 const loaded=[...html.matchAll(/<script defer src="([^"]+)"><\/script>/g)].map(m=>m[1]);
 const runtime=fs.readdirSync(path.join(root,"src")).filter(name=>name.endsWith(".js")).sort().map(name=>"src/"+name);
 const recordings=runtime.filter(p=>/^src\/dialogue-(?:clips|extra)-\d+\.js$/.test(p));
 const authored=runtime.filter(p=>!recordings.includes(p));
 const declarations=new Map();
 const modules=authored.map(p=>{
  const source=read(p),lines=source.split("\n");
  for(const match of source.matchAll(/^\s*(?:async )?function\s+(\w+)\s*\(/gm)){
   if(!declarations.has(match[1]))declarations.set(match[1],new Set());
   declarations.get(match[1]).add(p);
  }
  return {path:p,bytes:Buffer.byteLength(source),lines:lines.length,longLines:lines.filter(l=>l.length>500).length};
 });
 const css=read("style.css"),sections=[...css.matchAll(/^\/\* (\d{2}) · (.*?) \*\//gm)].map(m=>({id:Number(m[1]),title:m[2],offset:m.index}));
 const ruleLines=new Map();
 for(const [i,line] of css.split("\n").entries()){
  const rule=line.trim();
  if(!rule||rule.startsWith("/*")||rule.startsWith("@")||!rule.includes("{")||!rule.endsWith("}"))continue;
  if(!ruleLines.has(rule))ruleLines.set(rule,[]);
  ruleLines.get(rule).push(i+1);
 }
 return {
  runtimeScripts:runtime.length,authoredScripts:authored.length,recordingShards:recordings.length,
  missingScripts:runtime.filter(p=>!loaded.includes(p)),unknownScripts:loaded.filter(p=>!runtime.includes(p)),
  duplicateLoads:loaded.filter((p,i)=>loaded.indexOf(p)!==i),startupLast:loaded.at(-1)==="src/app.js",
  modules:modules.sort((a,b)=>b.bytes-a.bytes||a.path.localeCompare(b.path)),
  repeatedDeclarationNames:[...declarations].filter(([,files])=>files.size>1).map(([name,files])=>({name,files:[...files].sort()})).sort((a,b)=>a.name.localeCompare(b.name)),
  css:{bytes:Buffer.byteLength(css),sections,identicalRuleLineCandidates:[...ruleLines.values()].filter(lines=>lines.length>1)}
 };
}
if(require.main===module)console.log(JSON.stringify(inventory(),null,2));
module.exports={inventory};
