/**
 * recreation.js — Untimed transit, golf, fishing, music, art, photos and accessibility state. Collections are bounded and actions optional.
 * See docs/ARCHITECTURE.md and docs/MODULE_REFERENCE.md for ownership.
 */
(()=>{"use strict";
// Untimed recreational state, with no personal data, compulsory goals or economic rewards.
const stops=["Town square","Garden","Lakeside","Arts center"],colors=["teal","blue","plum","gold","green"],views=["Town square","Lakeside","Garden","Arts center"],notes=["C","D","E","G","A"];
// Authored stop signs and a read-only route summary. No geolocation, timer or automatic travel.
const stopSigns=Object.freeze({
 "Town square":Object.freeze({icon:"🏘️",description:"Shops and places to explore."}),
 Garden:Object.freeze({icon:"🌷",description:"Plants and flowers."}),
 Lakeside:Object.freeze({icon:"🌊",description:"Water and fishing."}),
 "Arts center":Object.freeze({icon:"🎨",description:"Pictures and creative activities."})
});
function transitRoute(s){
 if(!Number.isInteger(s.stop)||s.stop<0||s.stop>=stops.length||(s.destination!==null&&!stops.includes(s.destination)))throw Error("Invalid bus route");
 const current=stops[s.stop],destination=s.destination,next=s.riding?stops[(s.stop+1)%stops.length]:null;
 const remaining=destination===null?null:(stops.indexOf(destination)-s.stop+stops.length)%stops.length;
 return {current,destination,next,remaining,arrived:destination===current&&!s.riding,signs:stops.map((id,i)=>({id,...stopSigns[id],current:i===s.stop,destination:id===destination,next:id===next}))};
}
// Accessible matching: fixed symbol pairs, player-controlled reveal and clearing.
// No hidden timers, score, shuffle randomness or sound dependency.
const matchSymbols=["Sun","Leaf","Moon","Star","Flower","Shell"];
const matchThemes=Object.freeze({
 nature:Object.freeze({label:"Nature",pictures:Object.freeze([{id:"Sun",icon:"☀️",hint:"The sun gives us daylight."},{id:"Leaf",icon:"🍃",hint:"Leaves grow on plants."},{id:"Moon",icon:"🌙",hint:"You may see the moon at night."},{id:"Star",icon:"⭐",hint:"Stars shine in the night sky."},{id:"Flower",icon:"🌼",hint:"Flowers grow in many colors."},{id:"Shell",icon:"🐚",hint:"You can see shells near water."}].map(Object.freeze))}),
 kitchen:Object.freeze({label:"Kitchen",pictures:Object.freeze([{id:"Cup",icon:"☕",hint:"A cup holds a drink."},{id:"Plate",icon:"🍽️",hint:"A plate holds food."},{id:"Spoon",icon:"🥄",hint:"A spoon can help you eat or stir food."},{id:"Bowl",icon:"🥣",hint:"A bowl can hold soup or cereal."},{id:"Water bottle",icon:"🧴",hint:"A water bottle can carry drinking water."},{id:"Napkin",icon:"🧻",hint:"A napkin can help you wipe your hands."}].map(Object.freeze))}),
 outing:Object.freeze({label:"Going out",pictures:Object.freeze([{id:"Bag",icon:"🎒",hint:"A bag can carry things you choose to bring."},{id:"Keys",icon:"🔑",hint:"Keys can open a lock."},{id:"Bus",icon:"🚌",hint:"A bus can take people to places in town."},{id:"Umbrella",icon:"☂️",hint:"An umbrella can help keep you dry in rain."},{id:"Map",icon:"🗺️",hint:"A map can help you find a place."},{id:"Phone",icon:"📱",hint:"A phone can help you contact someone."}].map(Object.freeze))}),
 care:Object.freeze({label:"Getting ready",pictures:Object.freeze([{id:"Toothbrush",icon:"🪥",hint:"A toothbrush helps clean your teeth."},{id:"Soap",icon:"🧼",hint:"Soap helps clean your hands."},{id:"Shirt",icon:"👕",hint:"You can choose a shirt to wear."},{id:"Shoes",icon:"👟",hint:"Shoes can protect your feet."},{id:"Comb",icon:"🪮",hint:"A comb can help arrange your hair."},{id:"Mirror",icon:"🪞",hint:"A mirror lets you see your reflection."}].map(Object.freeze))})
});
function matchBoard(size=6,layout=0,theme="nature"){
 if(![4,6,8,12].includes(size)||!Number.isInteger(layout)||layout<0||layout>2)throw Error("Invalid matching board");
 if(!Object.hasOwn(matchThemes,theme))throw Error("Invalid picture theme");
 const symbols=matchThemes[theme].pictures.map(p=>p.id).slice(0,size/2),second=layout===0?[...symbols].reverse():layout===1?[...symbols.slice(1),symbols[0]]:[...symbols];
 const tiles=layout===2?symbols.flatMap((x,i)=>[x,second[i]]):[...symbols,...second];
 return {size,layout,tiles,open:[],matched:[],peek:false,theme};
}
function matchAction(m,a){
 if(a.type==="matchReset")return {...matchBoard(a.size??m.size,a.layout??m.layout,a.theme??m.theme??"nature"),peek:m.peek};
 if(a.type==="matchPeek")return {...m,peek:!m.peek};
 if(a.type==="matchClear")return m.open.length?{...m,open:[]}:m;
 // Return the most recent pair to play without resetting the board or changing reveal preferences.
 if(a.type==="matchUndo")return m.matched.length>=2?{...m,matched:m.matched.slice(0,-2)}:m;
 if(a.type!=="matchTile"||!Number.isInteger(a.index)||a.index<0||a.index>=m.tiles.length)throw Error("Invalid matching action");
 if(m.matched.includes(a.index)||m.open.includes(a.index)||m.open.length===2)return m;
 const open=[...m.open,a.index];
 if(open.length===2&&m.tiles[open[0]]===m.tiles[open[1]])return {...m,open:[],matched:[...m.matched,...open]};
 return {...m,open};
}
const instruments=Object.freeze({keys:Object.freeze({label:"Soft keys",wave:"sine",gain:.065,spacing:.24,duration:.20}),flute:Object.freeze({label:"Warm flute",wave:"sine",gain:.045,spacing:.30,duration:.26}),bell:Object.freeze({label:"Bright chime",wave:"triangle",gain:.035,spacing:.32,duration:.28})});
const photoFrames=Object.freeze({plain:"Simple frame",sky:"Sky frame",leaf:"Leaf frame"});
function start(){return {destination:null,stop:0,riding:false,golf:0,cast:false,fish:[],catchCount:0,music:[],instrument:"keys",matching:matchBoard(),accessory:"none",photos:[],photoView:"Town square",photoFrame:"plain",photoFrames:{},art:[],access:{motion:true,density:"full",help:true,contrast:false}};}
function transition(s,a){
 switch(a.type){
 case "matchReset":case "matchPeek":case "matchClear":case "matchUndo":case "matchTile":return {...s,matching:matchAction(s.matching,a)};
 case "destination":if(!stops.includes(a.id))throw Error("Unknown stop");if(s.riding)return s;return {...s,destination:a.id};
 case "board":if(s.riding||s.destination===null||s.destination===stops[s.stop])return s;return {...s,riding:true};
 case "advance":if(!s.riding)return s;{const stop=(s.stop+1)%stops.length;return {...s,stop,riding:stops[stop]!==s.destination};}
 case "leave":return {...s,riding:false,destination:null};
 case "putt":if(!["short","medium","long"].includes(a.id))throw Error("Unknown putt");return {...s,golf:Math.min(6,s.golf+({short:1,medium:2,long:3}[a.id]))};
 case "resetGolf":return {...s,golf:0};
 case "cast":return {...s,cast:true};
 case "reel":if(!s.cast)return s;{const fish=["Perch","Trout","Bluegill"][s.catchCount%3];return {...s,cast:false,catchCount:s.catchCount+1,fish:[...s.fish.slice(-19),fish]};}
 case "release":return {...s,cast:false};
 case "instrument":if(!Object.hasOwn(instruments,a.id))throw Error("Unknown instrument");return s.instrument===a.id?s:{...s,instrument:a.id};
 case "note":if(!notes.includes(a.id))throw Error("Unknown note");return {...s,music:[...s.music.slice(-15),a.id]};
 case "undoNote":return s.music.length?{...s,music:s.music.slice(0,-1)}:s;
 case "replaceNote":if(!Number.isInteger(a.index)||a.index<0||a.index>=s.music.length||!notes.includes(a.id))throw Error("Invalid melody edit");return {...s,music:s.music.map((n,i)=>i===a.index?a.id:n)};
 case "reverseMusic":return s.music.length>1?{...s,music:[...s.music].reverse()}:s;
 case "clearMusic":return {...s,music:[]};
 case "accessory":if(!["none","hat","scarf","bag","headphones"].includes(a.id))throw Error("Unknown accessory");return {...s,accessory:a.id};
 case "previewPhoto":if(!views.includes(a.id))throw Error("Unknown view");return s.photoView===a.id?s:{...s,photoView:a.id};
 case "framePhoto":if(!Object.hasOwn(photoFrames,a.id))throw Error("Unknown photo frame");return s.photoFrame===a.id?s:{...s,photoFrame:a.id};
 case "photo":if(!views.includes(a.id))throw Error("Unknown view");return s.photos.includes(a.id)?s:{...s,photos:[...s.photos,a.id],photoFrames:{...s.photoFrames,[a.id]:s.photoView===a.id?s.photoFrame:"plain"}};
 case "reframePhoto":if(!views.includes(a.id)||!Object.hasOwn(photoFrames,a.frame))throw Error("Invalid photo frame");if(!s.photos.includes(a.id)||s.photoFrames[a.id]===a.frame)return s;return {...s,photoFrames:{...s.photoFrames,[a.id]:a.frame}};
 case "removePhoto":{const frames={...s.photoFrames};delete frames[a.id];return {...s,photos:s.photos.filter(p=>p!==a.id),photoFrames:frames};}
 case "saveArt":if(!Array.isArray(a.tiles)||a.tiles.length!==12||a.tiles.some(c=>!["cream",...colors].includes(c)))throw Error("Invalid painting");return {...s,art:[...s.art.slice(-7),[...a.tiles]]};
 case "removeArt":if(!Number.isInteger(a.index)||a.index<0||a.index>=s.art.length)return s;return {...s,art:s.art.filter((_,i)=>i!==a.index)};
 case "access":if(!Object.hasOwn(s.access,a.key)||(a.key==="density"?!["full","simple"].includes(a.value):typeof a.value!=="boolean"))throw Error("Invalid preference");return {...s,access:{...s.access,[a.key]:a.value}};
 default:throw Error("Unknown recreation action");
 }}
const api={start,transition,stops,stopSigns,transitRoute,views,notes,instruments,photoFrames,matchBoard,matchSymbols,matchThemes};if(typeof module!=="undefined")module.exports=api;else globalThis.recreation=api;
})();