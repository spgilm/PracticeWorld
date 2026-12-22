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
  function art(kind,stageName="grown",asleep=false) {
    const scale={young:.7,grown:.9,older:1}[stageName]||.9;
    const [fur,light,deep]={cat:["#d08a4c","#f2cfa2","#a8652f"],dog:["#8a5a3c","#d9b48c","#5a3a28"],rabbit:["#d9d2c7","#ffffff","#b3a899"]}[kind]||["#8a5a3c","#d9b48c","#5a3a28"];
    const ink="#213951", shape=(d,c)=>'<path d="'+d+'" fill="'+c+'"/>', dot=(x,y,rx,ry,c)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+c+'"/>', stroke=(d,c,w)=>'<path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round"/>';
    const tail={cat:stroke("M26 26Q54 24 48 -2Q44 -16 52 -24",fur,9)+stroke("M49 -16Q48 -20 52 -24",deep,9),dog:stroke("M24 20Q46 14 48 -8",fur,10),rabbit:dot(27,20,11,10,light)}[kind]||"";
    const ears={cat:shape("M-22 -48L-20 -74L-3 -60ZM22 -48L20 -74L3 -60Z",fur)+shape("M-18 -55L-17 -67L-8 -60ZM18 -55L17 -67L8 -60Z","#f0a8a0"),
      dog:shape("M-18 -58Q-36 -56 -34 -30Q-32 -16 -22 -24Q-18 -40 -14 -52ZM18 -58Q36 -56 34 -30Q32 -16 22 -24Q18 -40 14 -52Z",deep),
      rabbit:dot(-10,-80,8,26,fur)+dot(10,-80,8,26,fur)+dot(-10,-78,4,19,"#f0b7b7")+dot(10,-78,4,19,"#f0b7b7")}[kind]||"";
    const marks={cat:stroke("M-6 -61V-54M0 -62V-54M6 -61V-54",deep,2.6)+stroke("M-15 -34L-31 -37M-15 -31L-30 -29M15 -34L31 -37M15 -31L30 -29","#7a4a26",1.3),dog:shape("M6 -56Q22 -58 20 -38Q12 -34 5 -42Z",light),rabbit:dot(-13,-32,5,3,"#f0b7b7")+dot(13,-32,5,3,"#f0b7b7")}[kind]||"";
    // Sitting up and looking at you: body, chest, front legs, then the head.
    return '<g class="scene-pet" data-pet="'+kind+'" data-stage="'+stageName+'" transform="scale('+scale+')">'+dot(0,37,38,6,"#10233822")+tail+
      shape("M-30 34Q-40 8 -22 -12Q-10 -24 0 -24T22 -12Q40 8 30 34Q0 42 -30 34Z",fur)+shape("M-13 28Q-17 0 0 -16Q17 0 13 28Z",light)+
      stroke("M-10 10V31M10 10V31",fur,12)+dot(-11,34,9,5,light)+dot(11,34,9,5,light)+
      (kind==="dog"||kind==="rabbit"?ears:"")+dot(0,-41,24,21,fur)+(kind==="cat"?ears:"")+marks+dot(0,-32,12,9,stageName==="older"?"#fffaf0":light)+
      (asleep?stroke("M-13 -43Q-9 -39 -5 -43M5 -43Q9 -39 13 -43",ink,2.2):dot(-9,-44,3.6,4.2,ink)+dot(9,-44,3.6,4.2,ink)+'<circle cx="-7.8" cy="-45.6" r="1.3" fill="#ffffff"/><circle cx="10.2" cy="-45.6" r="1.3" fill="#ffffff"/>')+
      dot(0,-36,kind==="dog"?4.6:3.2,kind==="dog"?3.4:2.4,kind==="dog"?ink:"#c9605a")+stroke("M0 -33Q-1 -29 -5 -29M0 -33Q1 -29 5 -29",ink,1.6)+
      shape("M-17 -23Q0 -13 17 -23L15 -17Q0 -8 -15 -17Z",{cat:"#305f91",dog:"#c9503f",rabbit:"#196c69"}[kind]||"#c9503f")+'<circle cx="0" cy="-12" r="4" fill="#edc461"/></g>';
  }
  const load=()=>{ try { return clean(JSON.parse(localStorage.getItem(KEY)||"null")); } catch { return fresh(); } };
  const save=state=>{ try { localStorage.setItem(KEY,JSON.stringify(clean(state))); } catch {} };
  return {KEY,kinds,tricks,dayKey,fresh,clean,stage,learned,care,choose,vetVisit,art,load,save};
})();
if(typeof module==="object"&&module.exports) module.exports=petCare; else globalThis.petCare=petCare;
