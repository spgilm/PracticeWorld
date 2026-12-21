/** Account-free practice assignments. Only catalog ids and a known state may travel in the fragment. */
const academyLink=(()=>{
  "use strict";
  function normalize(ids,state,catalog){
    if(!catalog.states.includes(state) || !Array.isArray(ids)) return null;
    const allowed=new Set(catalog.courses);
    const courses=[...new Set(ids.filter(id=>allowed.has(id)))];
    return courses.length?{courses,state}:null;
  }
  function encode(ids,state,catalog){
    const selection=normalize(ids,state,catalog);
    return selection?"#academy=courses:"+selection.courses.join(",")+"&state="+selection.state:"";
  }
  function decode(hash,catalog){
    if(typeof hash!=="string" || hash.length>4096) return null;
    const match=/^#academy=courses:([a-z0-9,-]+)&state=([A-Z]{2})$/.exec(hash);
    return match?normalize(match[1].split(","),match[2],catalog):null;
  }
  function catalog(){
    return {courses:staffAcademy.courses.map(c=>c.id),states:stateRules.list.map(s=>s.code)};
  }
  return {encode,decode,catalog};
})();
if(typeof module==="object"&&module.exports) module.exports=academyLink;
