/**
 * fetch-photos.js — Finds photo candidates for the free photo pack (roadmap item 85).
 * Runs only in the manual "Fetch photo candidates" GitHub Actions workflow. It searches the free
 * Openverse API for CC0 and public-domain photos, shrinks them to WebP (640 px wide, 80 KB at most)
 * and writes candidates.json plus numbered contact sheets. Nothing here is published: a person
 * looks at every candidate before any photo is added to media/photos.
 *
 * Usage: node scripts/fetch-photos.js <outDir> [subject,subject]
 */
"use strict";
const fs=require("node:fs"), path=require("node:path");

const API="https://api.openverse.org/v1/images/";
const LICENSES=Object.freeze(["cc0","pdm"]);
const MAX_BYTES=80*1024, WIDTH=640, PER_SUBJECT=12;
const AGENT="PracticeWorld photo pack (https://github.com/spgilm/PracticeWorld)";

/** Subject id (a scene name in places-art.js, or a step picture) → searches to try, best first. */
const SUBJECTS=Object.freeze({
  bus:["bus stop shelter","city bus stop"],
  laundromat:["laundromat washing machines","laundromat"],
  pharmacy:["pharmacy shelves","pharmacy counter","drugstore"],
  store:["grocery store aisle","supermarket aisle","supermarket produce"],
  checkout:["supermarket checkout","cash register store"],
  cafe:["cafe counter interior","coffee shop interior"],
  kitchen:["kitchen counter home","home kitchen"],
  library:["library bookshelves","library interior"],
  office:["office desk computer","empty office"],
  classroom:["empty classroom","classroom desks"],
  bank:["bank building","atm machine"],
  clinic:["clinic waiting room","doctor exam room"],
  salon:["barber shop chair","hair salon interior"],
  gym:["gym equipment","fitness center treadmill"],
  postoffice:["post office building","mailbox usps"],
  restaurant:["restaurant table setting","diner interior booth"],
  theater:["movie theater seats","cinema seats"],
  bowling:["bowling alley lanes","bowling pins"],
  hotelroom:["hotel room bed","hotel room"],
  carwash:["car wash","washing car"],
  kennel:["dog kennel shelter","animal shelter dog"],
  warehouse:["warehouse shelves","warehouse boxes"],
  park:["park bench trees","park path"],
  garden:["vegetable garden bed","community garden"],
  street:["crosswalk street","main street shops"]
});

const clean=v=>String(v||"").replace(/\s+/g," ").trim().slice(0,160);
/** Keeps only results whose license is really CC0 or public domain and that carry a source link. */
function usable(r){
  return !!r&&LICENSES.includes(r.license)&&/^https:\/\//.test(r.url||"")&&/^https?:\/\//.test(r.foreign_landing_url||"")&&!r.mature;
}
const record=(subject,n,r)=>({subject,n,id:r.id,title:clean(r.title)||"Untitled",creator:clean(r.creator)||"Unknown",license:r.license,licenseUrl:r.license_url||"",
  source:clean(r.source),page:r.foreign_landing_url,url:r.url,width:r.width||0,height:r.height||0});

const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function getJson(url){
  for(let i=0;i<4;i++){
    const r=await fetch(url,{headers:{"User-Agent":AGENT,Accept:"application/json"}});
    if(r.ok) return r.json();
    if(r.status!==429&&r.status<500) throw new Error("Openverse "+r.status);
    await sleep(15000*(i+1));
  }
  throw new Error("Openverse is busy");
}

async function main(out,only){
  const sharp=require("sharp");
  fs.mkdirSync(out,{recursive:true});
  const all=[];
  for(const [subject,queries] of Object.entries(SUBJECTS)){
    if(only.length&&!only.includes(subject)) continue;
    const seen=new Set(), thumbs=[];
    for(const q of queries){
      if(thumbs.length>=PER_SUBJECT) break;
      let data; try { data=await getJson(API+"?"+new URLSearchParams({q,license:LICENSES.join(","),category:"photograph",page_size:"20"})); } catch(e){ console.log(subject,q,e.message); continue; }
      for(const r of (data.results||[]).filter(usable)){
        if(thumbs.length>=PER_SUBJECT) break;
        if(seen.has(r.id)||(r.width&&r.width<640)||(r.width&&r.height&&r.height>r.width*1.1)) continue;
        seen.add(r.id);
        try {
          const res=await fetch(r.url,{headers:{"User-Agent":AGENT},signal:AbortSignal.timeout(30000)});
          if(!res.ok) continue;
          const input=Buffer.from(await res.arrayBuffer());
          let webp=null;
          for(const quality of [78,68,58,48]){ webp=await sharp(input).rotate().resize({width:WIDTH,height:400,fit:"cover"}).webp({quality}).toBuffer(); if(webp.length<=MAX_BYTES) break; }
          if(webp.length>MAX_BYTES) continue;
          const n=thumbs.length+1;
          fs.writeFileSync(path.join(out,subject+"-"+n+".webp"),webp);
          thumbs.push(await sharp(webp).resize(320,200).composite([{input:Buffer.from('<svg width="320" height="200"><rect width="44" height="34" fill="#000"/><text x="8" y="26" font-size="24" font-family="sans-serif" fill="#fff">'+n+"</text></svg>")}]).png().toBuffer());
          all.push({...record(subject,n,r),bytes:webp.length});
        } catch(e){ console.log(subject,r.id,e.message); }
      }
      await sleep(1500);
    }
    if(thumbs.length) await sharp({create:{width:1280,height:200*Math.ceil(thumbs.length/4),channels:3,background:"#fff"}})
      .composite(thumbs.map((input,i)=>({input,left:(i%4)*320,top:Math.floor(i/4)*200}))).jpeg({quality:72}).toFile(path.join(out,"sheet-"+subject+".jpg"));
    console.log(subject,thumbs.length);
  }
  fs.writeFileSync(path.join(out,"candidates.json"),JSON.stringify(all,null,1));
}

module.exports={SUBJECTS,LICENSES,MAX_BYTES,WIDTH,usable,record};
if(require.main===module) main(process.argv[2]||"photo-candidates",(process.argv[3]||"").split(",").filter(Boolean)).catch(e=>{ console.error(e); process.exit(1); });
