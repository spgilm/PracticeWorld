/**
 * recreation.js — Untimed transit, golf, fishing, music, art, photos and accessibility state. Collections are bounded and actions optional.
 * See docs/ARCHITECTURE.md and docs/MODULE_REFERENCE.md for ownership.
 */
(()=>{"use strict";
// Untimed recreational state, with no personal data, compulsory goals or economic rewards.
const melodyLimit = 16;
const melodyCollectionLimit = 8;
const musicPaces = Object.freeze({gentle: 0.40, standard: 0.24});
const stops=["Town square","Garden","Lakeside","Arts center"],colors=["teal","blue","plum","gold","green"],views=["Town square","Lakeside","Garden","Arts center"],notes=["C","D","E","G","A"];
function start(){return {destination:null,stop:0,riding:false,golf:0,cast:false,fish:[],catchCount:0,music:[],melodies:[],musicPace:"standard",accessory:"none",photos:[],art:[],access:{motion:true,density:"full",help:true,contrast:false}};}
/** Check a collection index before accessing or removing a saved melody. */
function validMelodyIndex(state, index) {
  return Number.isInteger(index) && index >= 0 && index < state.melodies.length;
}
function transition(s,a){
 switch(a.type){
 case "destination":if(!stops.includes(a.id))throw Error("Unknown stop");if(s.riding)return s;return {...s,destination:a.id};
 case "board":if(s.riding||s.destination===null||s.destination===stops[s.stop])return s;return {...s,riding:true};
 case "advance":if(!s.riding)return s;{const stop=(s.stop+1)%stops.length;return {...s,stop,riding:stops[stop]!==s.destination};}
 case "leave":return {...s,riding:false,destination:null};
 case "putt":if(!["short","medium","long"].includes(a.id))throw Error("Unknown putt");return {...s,golf:Math.min(6,s.golf+({short:1,medium:2,long:3}[a.id]))};
 case "resetGolf":return {...s,golf:0};
 case "cast":return {...s,cast:true};
 case "reel":if(!s.cast)return s;{const fish=["Perch","Trout","Bluegill"][s.catchCount%3];return {...s,cast:false,catchCount:s.catchCount+1,fish:[...s.fish.slice(-19),fish]};}
 case "release":return {...s,cast:false};
 case "note":if(!notes.includes(a.id))throw Error("Unknown note");return {...s,music:[...s.music.slice(-(melodyLimit-1)),a.id]};
 case "clearMusic":return {...s,music:[]};
 case "musicPace":
  if (!Object.hasOwn(musicPaces, a.id)) throw Error("Unknown music pace");
  return {...s, musicPace: a.id};
 case "undoNote":
  return s.music.length ? {...s, music: s.music.slice(0, -1)} : s;
 case "saveMelody": {
  if (!s.music.length) return s;
  if (s.melodies.length >= melodyCollectionLimit) return s;
  return {...s, melodies: [...s.melodies, [...s.music]]};
 }
 case "loadMelody": {
  // Loading never replaces a draft: clear it explicitly first.
  if (s.music.length || !validMelodyIndex(s, a.index)) return s;
  return {...s, music: [...s.melodies[a.index]]};
 }
 case "removeMelody":
  if (!validMelodyIndex(s, a.index)) return s;
  return {...s, melodies: s.melodies.filter((_, index) => index !== a.index)};
 case "accessory":if(!["none","hat","scarf","bag","headphones"].includes(a.id))throw Error("Unknown accessory");return {...s,accessory:a.id};
 case "photo":if(!views.includes(a.id))throw Error("Unknown view");return s.photos.includes(a.id)?s:{...s,photos:[...s.photos,a.id]};
 case "removePhoto":return {...s,photos:s.photos.filter(p=>p!==a.id)};
 case "saveArt":if(!Array.isArray(a.tiles)||a.tiles.length!==12||a.tiles.some(c=>!["cream",...colors].includes(c)))throw Error("Invalid painting");return {...s,art:[...s.art.slice(-7),[...a.tiles]]};
 case "removeArt":if(!Number.isInteger(a.index)||a.index<0||a.index>=s.art.length)return s;return {...s,art:s.art.filter((_,i)=>i!==a.index)};
 case "access":if(!Object.hasOwn(s.access,a.key)||(a.key==="density"?!["full","simple"].includes(a.value):typeof a.value!=="boolean"))throw Error("Invalid preference");return {...s,access:{...s.access,[a.key]:a.value}};
 default:throw Error("Unknown recreation action");
 }}
const api={start,transition,stops,views,notes,melodyLimit,melodyCollectionLimit,musicPaces};if(typeof module!=="undefined")module.exports=api;else globalThis.recreation=api;
})();