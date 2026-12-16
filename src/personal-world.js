/**
 * personal-world.js — Session-local shared wallet, apartment, garden, bowling, pet, souvenir and collection state. Fictional purchases are bounded and reversible choices remain available.
 * See docs/ARCHITECTURE.md and docs/MODULE_REFERENCE.md for ownership.
 */
(()=>{"use strict";
// Local fictional play state; no participant identity, messages, real money or rewards for compliance.
const decor=[["plant","Plant","🪴"],["art","Wall art","🖼️"],["lamp","Lamp","💡"],["rug","Rug","▧"]];
const outfits=["teal","blue","plum","gold"],themes=["sage","ocean","sand"];
const crops=["basil","sunflower","tomato","mint","lavender"],missions=[["garden","Explore gardening"],["bowling","Try bowling"],["apartment","Decorate your space"]];
/**
 * Initialize a fresh personal world and fictional wallet.
 * @returns {object} Independent world state and empty collections.
 */
function start(){return {wallet:20,orders:[],decor:[],outfit:"teal",theme:"sage",garden:{},pins:10,standing:Array.from({length:10},(_,i)=>i),rolls:0,rollPower:"standard",mission:null,positions:{},depths:{},harvests:{},painting:Array(12).fill("cream"),pet:null,petAction:null,petSpot:"sage",petNook:"none",memories:[],souvenirs:[],event:null,eventMoment:null};}
/**
 * Authorize a single fictional purchase and append a bounded order record.
 * @param {object} s Current personal world.
 * @param {string} id Authored purchase venue.
 * @param {number} amount Nonnegative integer fictional price.
 * @returns {{state:object,accepted:boolean}} Unchanged world if funds insufficient; otherwise debited copy.
 * @throws {Error} Invalid venue or amount.
 */
function purchase(s,id,amount){if(!["cafe","store"].includes(id)||!Number.isInteger(amount)||amount<0)throw Error("Invalid purchase");if(amount>s.wallet)return {state:s,accepted:false};return {state:{...s,wallet:s.wallet-amount,orders:[...s.orders.slice(-49),{id,amount}]},accepted:true};}
/**
 * Apply one validated personal-world action.
 * @param {object} s Current personal world.
 * @param {object} a Authored action with feature-specific fields.
 * @returns {object} Resulting world; preserves unrelated state.
 */
function transition(s,a){
 if(a.type==="decor"){if(!decor.some(d=>d[0]===a.id))throw Error("Unknown decoration");return {...s,decor:s.decor.includes(a.id)?s.decor.filter(x=>x!==a.id):[...s.decor,a.id]};}
 if(a.type==="resetPlacement")return {...s,positions:{},depths:{}};
 if(a.type==="position"){if(!s.decor.includes(a.id)||!["left","middle","right"].includes(a.slot))throw Error("Invalid furniture placement");return {...s,positions:{...s.positions,[a.id]:a.slot}};}
 if(a.type==="depth"){if(!s.decor.includes(a.id)||!["back","front"].includes(a.row))throw Error("Invalid furniture depth");return {...s,depths:{...s.depths,[a.id]:a.row}};}
 if(a.type==="paint"){if(!Number.isInteger(a.cell)||a.cell<0||a.cell>=12||!palette.includes(a.color))throw Error("Invalid paint action");return {...s,painting:s.painting.map((v,i)=>i===a.cell?a.color:v)};}
 if(a.type==="clearPainting")return {...s,painting:Array(12).fill("cream")};
 if(a.type==="pet"){if(a.id!==null&&!pets.includes(a.id))throw Error("Unknown pet");return {...s,pet:a.id,petAction:null};}
 if(a.type==="petSpot"){if(!themes.includes(a.id))throw Error("Unknown companion space");if(!s.pet)return s;return {...s,petSpot:a.id};}
 if(a.type==="petNook"){if(!Object.hasOwn(companionNooks,a.id))throw Error("Unknown companion resting place");if(!s.pet)return s;return s.petNook===a.id?s:{...s,petNook:a.id};}
 if(a.type==="petAction"){if(!s.pet||!["play","brush","rest","chase","watch"].includes(a.id))return s;return {...s,petAction:a.id};}
 if(a.type==="memory"){if(!memoryPlaces.includes(a.id))throw Error("Unknown memory");return s.memories.includes(a.id)?s:{...s,memories:[...s.memories,a.id]};}
 if(a.type==="forgetMemory")return {...s,memories:s.memories.filter(id=>id!==a.id)};
 if(a.type==="souvenir"){const item=souvenirs.find(i=>i[0]===a.id);if(!item)throw Error("Unknown souvenir");if(s.souvenirs.includes(a.id)||s.wallet<item[2])return s;return {...s,wallet:s.wallet-item[2],souvenirs:[...s.souvenirs,a.id],orders:[...s.orders.slice(-49),{id:"souvenir:"+a.id,amount:item[2]}]};}
 if(a.type==="event"){if(a.id!==null&&!events.includes(a.id))throw Error("Unknown event");return {...s,event:a.id,eventMoment:null};}
 if(a.type==="eventMoment"){if(!s.event||!festivalMoments[s.event]?.some(m=>m.id===a.id))throw Error("Unknown festival activity");return {...s,eventMoment:a.id};}
 if(a.type==="outfit"){if(!outfits.includes(a.id))throw Error("Unknown outfit");return {...s,outfit:a.id};}
 if(a.type==="theme"){if(!themes.includes(a.id))throw Error("Unknown theme");return {...s,theme:a.id};}
 if(a.type==="mission"){if(a.id!==null&&!missions.some(m=>m[0]===a.id))throw Error("Unknown mission");return {...s,mission:a.id};}
 if(a.type==="plant"){if(!crops.includes(a.id))throw Error("Unknown seed");if(Object.hasOwn(s.garden,a.id))return s;return {...s,garden:{...s.garden,[a.id]:0}};}
 if(a.type==="water"){if(!Object.hasOwn(s.garden,a.id)||s.garden[a.id]>=2)return s;return {...s,garden:{...s.garden,[a.id]:s.garden[a.id]+1}};}
 if(a.type==="removePlant"){if(!crops.includes(a.id))throw Error("Unknown seed");if(!Object.hasOwn(s.garden,a.id))return s;const garden={...s.garden};delete garden[a.id];return {...s,garden};}
 if(a.type==="harvest"){if(s.garden[a.id]!==2)return s;const garden={...s.garden};delete garden[a.id];return {...s,garden,harvests:{...s.harvests,[a.id]:Math.min(99,(s.harvests[a.id]||0)+1)}};}
 if(a.type==="rollPower"){if(!["gentle","standard"].includes(a.id))throw Error("Invalid roll strength");return {...s,rollPower:a.id};}
 if(a.type==="roll"){if(!["left","center","right"].includes(a.id))throw Error("Unknown direction");if(!s.pins)return s;const order=pinPaths[a.id],hits=order.filter(i=>s.standing.includes(i)).slice(0,s.rollPower==="gentle"?(a.id==="center"?2:1):(a.id==="center"?5:3));const standing=s.standing.filter(i=>!hits.includes(i));return {...s,pins:standing.length,standing,rolls:s.rolls+1};}
 if(a.type==="resetLane")return {...s,pins:10,standing:Array.from({length:10},(_,i)=>i),rolls:0};
 throw Error("Unknown world action");
}
// Simplified directional pin paths, not a real bowling physics model.
const pinPaths={left:[1,3,6,0,4,7,2,5,8,9],center:[0,1,2,4,7,3,5,6,8,9],right:[2,5,9,0,4,8,1,3,7,6]};
const souvenirs=[["postcard","Town postcard",2],["model","Miniature town model",4],["vase","Decorative vase",3]];
const palette=["cream","teal","blue","plum","gold","green"],pets=["cat","dog","rabbit"],memoryPlaces=["apartment","garden","bowling","studio","pets","festival"],events=["Music in the square","Art exhibition","Garden gathering"];
const festivalMoments=Object.freeze({"Music in the square":[{id:"listen",label:"Listen to the band",symbol:"🎵",result:"You found a place to enjoy the music."},{id:"dance",label:"Dance along",symbol:"💃",result:"You moved to the music in your own way."},{id:"quiet",label:"Sit in a quiet spot",symbol:"🪑",result:"You relaxed away from the band."}],"Art exhibition":[{id:"color",label:"Look at the colorful paintings",symbol:"🎨",result:"You explored the paintings."},{id:"sculpture",label:"Explore a sculpture",symbol:"🗿",result:"You looked at a sculpture from different sides."},{id:"quiet",label:"Rest on a bench",symbol:"🪑",result:"You enjoyed a quiet break."}],"Garden gathering":[{id:"flowers",label:"Look at the flowers",symbol:"🌷",result:"You found flowers of different shapes."},{id:"butterflies",label:"Watch butterflies",symbol:"🦋",result:"You watched butterflies in the garden."},{id:"quiet",label:"Sit under a tree",symbol:"🌳",result:"You enjoyed the shade."}]});
const companionNooks=Object.freeze({none:Object.freeze({label:"Open space",symbol:""}),blanket:Object.freeze({label:"Soft blanket",symbol:"🧺"}),cushion:Object.freeze({label:"Cozy cushion",symbol:"▰"}),mat:Object.freeze({label:"Garden mat",symbol:"▧"})});
const api={companionNooks,festivalMoments,souvenirs,pinPaths,palette,pets,memoryPlaces,events,decor,outfits,themes,crops,missions,start,purchase,transition};if(typeof module!=="undefined")module.exports=api;else globalThis.personalWorld=api;
})();