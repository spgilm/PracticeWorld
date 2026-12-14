(()=>{"use strict";
// Local fictional play state; no participant identity, messages, real money or rewards for compliance.
const decor=[["plant","Plant","🪴"],["art","Wall art","🖼️"],["lamp","Lamp","💡"],["rug","Rug","▧"]];
const outfits=["teal","blue","plum","gold"],themes=["sage","ocean","sand"];
const crops=["basil","sunflower","tomato"],missions=[["garden","Explore gardening"],["bowling","Try bowling"],["apartment","Decorate your space"]];
function start(){return {wallet:20,orders:[],decor:[],outfit:"teal",theme:"sage",garden:{},pins:10,rolls:0,mission:null};}
function purchase(s,id,amount){if(!["cafe","store"].includes(id)||!Number.isInteger(amount)||amount<0)throw Error("Invalid purchase");if(amount>s.wallet)return {state:s,accepted:false};return {state:{...s,wallet:s.wallet-amount,orders:[...s.orders.slice(-49),{id,amount}]},accepted:true};}
function transition(s,a){
 if(a.type==="decor"){if(!decor.some(d=>d[0]===a.id))throw Error("Unknown decoration");return {...s,decor:s.decor.includes(a.id)?s.decor.filter(x=>x!==a.id):[...s.decor,a.id]};}
 if(a.type==="outfit"){if(!outfits.includes(a.id))throw Error("Unknown outfit");return {...s,outfit:a.id};}
 if(a.type==="theme"){if(!themes.includes(a.id))throw Error("Unknown theme");return {...s,theme:a.id};}
 if(a.type==="mission"){if(a.id!==null&&!missions.some(m=>m[0]===a.id))throw Error("Unknown mission");return {...s,mission:a.id};}
 if(a.type==="plant"){if(!crops.includes(a.id))throw Error("Unknown seed");if(Object.hasOwn(s.garden,a.id))return s;return {...s,garden:{...s.garden,[a.id]:0}};}
 if(a.type==="water"){if(!Object.hasOwn(s.garden,a.id)||s.garden[a.id]>=2)return s;return {...s,garden:{...s.garden,[a.id]:s.garden[a.id]+1}};}
 if(a.type==="harvest"){if(s.garden[a.id]!==2)return s;const garden={...s.garden};delete garden[a.id];return {...s,garden};}
 if(a.type==="roll"){if(!["left","center","right"].includes(a.id))throw Error("Unknown direction");if(!s.pins)return s;return {...s,pins:Math.max(0,s.pins-(a.id==="center"?5:3)),rolls:s.rolls+1};}
 if(a.type==="resetLane")return {...s,pins:10,rolls:0};
 throw Error("Unknown world action");
}
const api={decor,outfits,themes,crops,missions,start,purchase,transition};if(typeof module!=="undefined")module.exports=api;else globalThis.personalWorld=api;
})();