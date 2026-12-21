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
  // The Staff academy: courses, shifts, notes, glossary and records. Most visits never open it (item 95).
  academy:["src/refresher.js","src/academy-link.js","src/staff-academy.js","src/states/index.js","src/doc-coach.js","src/shift-sim.js","src/practice-record.js","src/course-scenes.js","src/glossary.js","src/ui-glossary.js","src/team-dashboard.js","src/ui-team-dashboard.js","src/ui-staff-academy.js","src/ui-staff-tools.js"],
  // Where each story line starts in its recording (item 93). Made by scripts/story-voices.js.
  storyVoice:["src/story-voice-index.js"],
  // Sync loads only once someone is signed in (item 82).
  sync:["src/sync.js"]
 };
 const pending=new Map(), warmed=new Set();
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
 /** Start downloading files early without running them, so opening them later is quick. */
 function warm(paths){
  for(const path of paths){
   const href=assetUrl(path);
   if(pending.has(path)||warmed.has(href)) continue;
   warmed.add(href);
   const link=document.createElement("link");
   link.rel="preload"; link.as="script"; link.href=href;
   document.head.append(link);
  }
 }
 /** Load a named group: all downloads start at once, then run in order. */
 const loadGroup=name=>{ warm(lazy[name]); return loadAll(lazy[name]); };
 /** Shows a small "Opening…" note when a job takes longer than a moment. Returns the same promise. */
 function busy(job,text){
  let note=null;
  const timer=setTimeout(()=>{
   note=document.createElement("p");
   note.className="loading-note"; note.setAttribute("role","status"); note.textContent=text;
   // An open dialog covers the page, so the note goes inside it.
   ([...document.querySelectorAll("dialog[open]")].pop()||document.body).append(note);
  },350);
  const done=()=>{ clearTimeout(timer); note?.remove(); };
  job.then(done,done);
  return job;
 }
 const api={lazy,busy,assetUrl,loadScript,loadAll,loadGroup,warm,loaded:path=>pending.has(path)};
 if(typeof module!=="undefined") module.exports=api;
 globalThis.practiceLoader=api;
 return api;
})();
