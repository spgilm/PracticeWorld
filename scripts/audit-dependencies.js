"use strict";
/**
 * Read-only dependency review for classic scripts and literal CommonJS imports.
 * The VM checks syntax and shared lexical declarations without running app code.
 * Textual edges are candidates, not a complete JavaScript scope/reachability proof.
 */
const fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const root=path.resolve(__dirname,"..");
const read=p=>fs.readFileSync(path.join(root,p),"utf8");
const normalize=p=>p.replaceAll("\\","/");

/** Inventory literal relative imports and registration order. */
function dependencyReview(){
 const order=[...read("index.html").matchAll(/<script defer src="([^"]+)"><\/script>/g)].map(m=>m[1]);
 const position=new Map(order.map((p,i)=>[p,i]));
 const sources=order.map(file=>({file,source:read(file)}));
 const handwritten=sources.filter(({file})=>!/^src\/dialogue-(?:clips|extra)-\d+\.js$/.test(file));
 const edges=[],missing=[],late=[],wrappers=[];
 for(const {file,source} of handwritten){
  // The authored modules use literal relative require paths; computed/dynamic references are not inferred.
  for(const m of source.matchAll(/\brequire\(\s*["'](\.\.?\/[^"']+)["']\s*\)/g)){
   const target=normalize(path.join(path.dirname(file),m[1]));
   const resolved=target.endsWith(".js")?target:target+".js";
   const edge={from:file,to:resolved};
   if(edges.some(e=>e.from===file&&e.to===resolved))continue;
   edges.push(edge);
   if(!position.has(resolved))missing.push(edge);
   else if(position.get(resolved)>=position.get(file))late.push(edge);
  }
  if(/\(\s*\(\s*\)\s*=>\s*\{/.test(source))wrappers.push(file);
 }
 // Compile the same shared lexical environment in declared order, without executing
 // any scripts. Separate each script to avoid accidental token concatenation.
 new vm.Script(sources.map(({source})=>source).join("\n;\n"),{filename:"runtime-combined.js"});
 return {registered:order.length,handwritten:handwritten.length,edges,missing,late,arrowWrapperCandidates:wrappers,combinedSyntax:"passed"};
}
if(require.main===module)console.log(JSON.stringify(dependencyReview(),null,2));
module.exports={dependencyReview};
