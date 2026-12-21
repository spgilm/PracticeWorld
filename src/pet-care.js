/**
 * pet-care.js — Pets 2.0: your companion grows (young, grown, older) as you care for it on
 * different days, learns tricks through play, has a vet visit story and can come along on outings.
 * Saved in this browser. Nothing is lost by missing a day: care only ever adds up.
 */
const petCare=(()=>{
  const KEY="practiceworld.pet.v1";
  const kinds=["cat","dog","rabbit"];
  const tricks=Object.freeze([["sit","Sit",2],["wave","Wave a paw",4],["spin","Spin around",6],["fetch","Fetch a toy",8],["high-five","High five",10]]);
  const pad=n=>String(n).padStart(2,"0");
  const dayKey=d=>d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate());
  const fresh=()=>({kind:null,careDays:[],plays:0,bring:false});
  function clean(raw) {
    const out=fresh();
    if(!raw||typeof raw!=="object") return out;
    if(kinds.includes(raw.kind)) out.kind=raw.kind;
    if(Array.isArray(raw.careDays)) out.careDays=[...new Set(raw.careDays.filter(d=>/^\d{4}-\d{2}-\d{2}$/.test(d)))].sort().slice(-400);
    if(Number.isInteger(raw.plays)&&raw.plays>=0) out.plays=Math.min(raw.plays,9999);
    out.bring=raw.bring===true;
    return out;
  }
  /** Young for the first 3 days of care, grown until day 10, then older. */
  const stage=days=>days<3?"young":days<10?"grown":"older";
  const learned=plays=>tricks.filter(t=>plays>=t[2]);
  /** One care action today. Returns the new state and any trick learned just now. */
  function care(state,action,date=new Date()) {
    const s=clean(state);
    if(!s.kind||!["play","brush","rest"].includes(action)) return {state:s,trick:null};
    const before=learned(s.plays).length;
    const next={...s,careDays:[...new Set([...s.careDays,dayKey(date)])].sort(),plays:s.plays+(action==="play"?1:0)};
    const now=learned(next.plays);
    return {state:next,trick:now.length>before?now.at(-1):null};
  }
  const choose=(state,kind)=>({...clean(state),kind:kinds.includes(kind)?kind:null});
  const vetVisit=Object.freeze({id:"pet-vet",title:"A visit to the vet",group:"town",setting:"clinic",cast:["Priya"],card:"Vet visit · Yearly checkup · Bring the pet carrier.",start:"start",nodes:{
    start:{text:"It's your pet's yearly checkup. Your pet doesn't want to go in the carrier.",choices:[
      {label:"Put a favorite blanket in the carrier",next:"calm",feedback:"Your pet sniffs the blanket and walks in."},
      {label:"Push your pet in quickly",next:"scared",feedback:"Your pet gets scared and hides under the bed."}]},
    calm:{text:"At the vet, Priya asks if your pet has been eating normally.",choices:[
      {label:"Say yes, and mention it drinks a lot of water lately",next:"tell",feedback:"Priya writes that down. “Good to know. We'll check it.”"},
      {label:"Just say yes",next:"short",feedback:"Priya nods and starts the checkup."}]},
    scared:{text:"You're running late now.",choices:[
      {label:"Call the vet and say you'll be 15 minutes late",next:"call",feedback:"The front desk says that's fine."},
      {label:"Skip the appointment",next:"skip",feedback:"You'll need to book a new time."}]},
    tell:{text:"Priya checks everything. Your pet is healthy, and the water is normal for the hot weather.",end:true},
    short:{text:"The checkup goes well. Next time you'll mention anything new you notice.",end:true},
    call:{text:"You arrive a little late. The checkup goes fine.",end:true},
    skip:{text:"You book a new appointment for next week, and try the blanket trick.",end:true}}});
  /** Small SVG art for a pet, sized by stage. Shapes only; no user text. */
  function art(kind,stageName="grown") {
    const scale={young:.7,grown:.9,older:1}[stageName]||.9, fur={cat:"#d08a4c",dog:"#8a5a3c",rabbit:"#d9d2c7"}[kind]||"#8a5a3c";
    const ears={cat:'<path d="M-20 -50L-12 -70L-4 -52M4 -52L12 -70L20 -50" fill="'+fur+'"/>',dog:'<ellipse cx="-22" cy="-44" rx="8" ry="16" fill="#5a3a28"/><ellipse cx="22" cy="-44" rx="8" ry="16" fill="#5a3a28"/>',
      rabbit:'<ellipse cx="-9" cy="-78" rx="6" ry="22" fill="'+fur+'"/><ellipse cx="9" cy="-78" rx="6" ry="22" fill="'+fur+'"/>'}[kind]||"";
    return '<g class="scene-pet" data-pet="'+kind+'" data-stage="'+stageName+'" transform="scale('+scale+')">'+
      '<ellipse cx="0" cy="6" rx="38" ry="22" fill="'+fur+'"/><circle cx="0" cy="-40" r="22" fill="'+fur+'"/>'+ears+
      '<circle cx="-8" cy="-43" r="3" fill="#213951"/><circle cx="8" cy="-43" r="3" fill="#213951"/><ellipse cx="0" cy="-34" rx="4" ry="3" fill="#213951"/>'+
      (stageName==="older"?'<path d="M-14 -56Q0 -62 14 -56" stroke="#fff" stroke-width="2" fill="none" opacity=".7"/>':"")+
      '<rect x="-30" y="22" width="9" height="14" rx="4" fill="'+fur+'"/><rect x="20" y="22" width="9" height="14" rx="4" fill="'+fur+'"/></g>';
  }
  const load=()=>{ try { return clean(JSON.parse(localStorage.getItem(KEY)||"null")); } catch { return fresh(); } };
  const save=state=>{ try { localStorage.setItem(KEY,JSON.stringify(clean(state))); } catch {} };
  return {KEY,kinds,tricks,dayKey,fresh,clean,stage,learned,care,choose,vetVisit,art,load,save};
})();
if(typeof module==="object"&&module.exports) module.exports=petCare; else globalThis.petCare=petCare;
