/** On-demand script loading. Heavy files (recorded voices, staff translations) load only when a screen needs them,
 * from the jsDelivr CDN for this exact commit when known, with the same site as the fallback. */
const practiceLoader=(()=>{
 "use strict";
 const REPO="spgilm/PracticeWorld";
 // Files kept out of index.html on purpose. tests/maintenance-structure.test.js reads this list.
 const lazy={
  dialogue:[...Array.from({length:8},(_,i)=>"src/dialogue-clips-"+i+".js"),...Array.from({length:4},(_,i)=>"src/dialogue-extra-"+i+".js")],
  staffLanguage:["src/staff-lang-rules.js","src/staff-lang-courses-a.js","src/staff-lang-courses-b.js","src/staff-lang-courses-c.js","src/staff-lang-tools.js","src/staff-lang-shifts.js","src/staff-lang-glossary.js"],
  qr:["src/qrcode-vendor.js"],
  // Sync loads only once someone is signed in (item 82).
  sync:["src/sync.js"]
 };
 const pending=new Map();
 const commit=()=>{ const c=globalThis.practiceBuild?.commit; return typeof c==="string"&&/^[0-9a-f]{7,40}$/.test(c)?c:null; };
 /**
  * Where a repository file is served from.
  * @param {string} path Repository-relative path such as "src/dialogue-clips-0.js".
  * @param {{cdn?:boolean}} [options] Use the CDN when a commit is known (default true).
  * @returns {string}
  */
 function assetUrl(path,options={}){
  const clean=String(path).replace(/^\/+/,"");
  const c=commit();
  return options.cdn!==false&&c?"https://cdn.jsdelivr.net/gh/"+REPO+"@"+c+"/"+clean:clean;
 }
 function inject(src){
  return new Promise((resolve,reject)=>{
   const s=document.createElement("script");
   s.src=src; s.async=true;
   s.onload=()=>resolve();
   s.onerror=()=>{ s.remove(); reject(new Error("Could not load "+src)); };
   document.head.append(s);
  });
 }
 /**
  * Load a classic script once. Tries the CDN, then the same site.
  * @param {string} path Repository-relative path.
  * @returns {Promise<void>}
  */
 function loadScript(path){
  if(pending.has(path)) return pending.get(path);
  const cdn=assetUrl(path), local=assetUrl(path,{cdn:false});
  const job=inject(cdn).catch(()=>cdn===local?Promise.reject(new Error("Could not load "+path)):inject(local));
  pending.set(path,job.catch(error=>{ pending.delete(path); throw error; }));
  return pending.get(path);
 }
 /** Load several scripts in order. */
 const loadAll=paths=>paths.reduce((chain,p)=>chain.then(()=>loadScript(p)),Promise.resolve());
 const api={lazy,assetUrl,loadScript,loadAll,loaded:path=>pending.has(path)};
 if(typeof module!=="undefined") module.exports=api;
 globalThis.practiceLoader=api;
 return api;
})();
