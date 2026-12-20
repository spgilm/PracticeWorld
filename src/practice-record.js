/** Staff practice record: what this browser has practiced in the Staff academy.
 * Pure. It never claims a certification. */
const practiceRecord=(()=>{
 "use strict";
 const notice="Training practice only. This is not a certification, a license or proof of required training. Your agency decides what training counts.";
 const fmt=iso=>{
  if(!/^\d{4}-\d{2}-\d{2}$/.test(iso||""))return "";
  return new Date(iso+"T12:00:00").toLocaleDateString("en-US",{month:"short",day:"numeric",year:"numeric"});
 };
 /**
  * Build the record.
  * @param {{courses:{id:string,title:string}[],completed:Iterable<string>,dates?:Object<string,string>,shift?:{runs:number,best:number,total:number,last:string}|null,stateName?:string}} input
  * @returns {{title:string,notice:string,rows:{id:string,title:string,done:boolean,date:string}[],summary:string,shift:string}}
  */
 function build(input){
  const done=new Set(input.completed||[]), dates=input.dates||{};
  const rows=(input.courses||[]).map(c=>({id:c.id,title:c.title,done:done.has(c.id),date:done.has(c.id)?fmt(dates[c.id]):""}));
  const count=rows.filter(r=>r.done).length;
  const s=input.shift;
  const shift=s&&s.runs>0?"Practice shift: "+s.runs+(s.runs===1?" run":" runs")+", best "+s.best+" of "+s.total+" good choices"+(fmt(s.last)?", last on "+fmt(s.last):"")+".":"Practice shift: not tried yet.";
  return {title:"Staff practice record",notice,rows,shift,
   summary:count+" of "+rows.length+" courses practiced"+(input.stateName?" · State rules: "+input.stateName:"")+"."};
 }
 const today=(now=new Date())=>now.getFullYear()+"-"+String(now.getMonth()+1).padStart(2,"0")+"-"+String(now.getDate()).padStart(2,"0");
 const api={build,notice,today};
 if(typeof module!=="undefined")module.exports=api;
 return api;
})();
