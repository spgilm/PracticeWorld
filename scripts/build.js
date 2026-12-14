"use strict";
// Copy browser assets and hash exact deployed bytes for reproducibility.
const fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto");
const root=path.resolve(__dirname,".."),out=path.join(root,"dist");
fs.rmSync(out,{recursive:true,force:true});fs.mkdirSync(path.join(out,"src"),{recursive:true});
const assets=["index.html","style.css",...fs.readdirSync(path.join(root,"src")).filter(x=>x.endsWith(".js")).sort().map(x=>"src/"+x)];
for(const asset of assets)fs.copyFileSync(path.join(root,asset),path.join(out,asset));
const manifest=assets.map(p=>({path:p,sha256:crypto.createHash("sha256").update(fs.readFileSync(path.join(out,p))).digest("hex")}));
fs.writeFileSync(path.join(out,"manifest.json"),JSON.stringify(manifest,null,2)+"\n");
console.log("Built "+assets.length+" assets with reproducible SHA-256 manifest.");
