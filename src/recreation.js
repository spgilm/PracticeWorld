/**
 * recreation.js — Untimed transit, golf, fishing, music, art, photos and accessibility state. Collections are bounded and actions optional.
 * See docs/ARCHITECTURE.md and docs/MODULE_REFERENCE.md for ownership.
 */
(()=>{"use strict";
// Untimed recreational state, with no personal data, compulsory goals or economic rewards.
const stops=["Town square","Garden","Lakeside","Arts center"],colors=["teal","blue","plum","gold","green"],views=["Town square","Lakeside","Garden","Arts center"],notes=["C","D","E","G","A"];
// Accessible matching: fixed symbol pairs, player-controlled reveal and clearing.
// No hidden timers, score, shuffle randomness or sound dependency.
const matchSymbols=["Sun","Leaf","Moon","Star","Flower","Shell"];
function matchBoard(size=6,layout=0){
 if(![4,6,8,12].includes(size)||!Number.isInteger(layout)||layout<0||layout>2)throw Error("Invalid matching board");
 const symbols=matchSymbols.slice(0,size/2),second=layout===0?[...symbols].reverse():layout===1?[...symbols.slice(1),symbols[0]]:[...symbols];
 const tiles=layout===2?symbols.flatMap((x,i)=>[x,second[i]]):[...symbols,...second];
 return {size,layout,tiles,open:[],matched:[],peek:false};
}
function matchAction(m,a){
 if(a.type==="matchReset")return {...matchBoard(a.size??m.size,a.layout??m.layout),peek:m.peek};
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
const api={start,transition,stops,views,notes,instruments,photoFrames,matchBoard,matchSymbols};if(typeof module!=="undefined")module.exports=api;else globalThis.recreation=api;
})();