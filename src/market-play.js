/**
 * market-play.js — Connected basket, cupboard, picnic and companion state. Checkout validates review, capacity and wallet, then transfers purchases atomically.
 * See docs/ARCHITECTURE.md and docs/MODULE_REFERENCE.md for ownership.
 */
(()=>{"use strict";
// Connected free play, fictional goods and money only. No personal information or timers.
const goods=[["bread","Bread",2,"bread"],["cheese","Cheese",3,"cheese"],["tomato","Tomato",2,"tomato"],["cucumber","Cucumber",2,"cucumber"],["water","Water",1,"water"],["juice","Juice",2,"juice"]];
const ids=goods.map(g=>g[0]),maxCount=8;
/** Initialize a fresh basket, pantry, picnic and optional pet. */
function start(){return {basket:[],pantry:[],picnic:[],served:[],paused:false,review:false,notice:"Choose something from the shelf.",pet:null,petToy:null,petPose:"rest"};}
/** Sum authored prices for every basket item, including repeated quantities. */
function total(s){return s.basket.reduce((n,id)=>n+goods.find(g=>g[0]===id)[2],0);}
/** Remove one occurrence, preserving the order of all other items. */
function without(list,id){const i=list.indexOf(id);return i<0?list:[...list.slice(0,i),...list.slice(i+1)];}
/** Apply one action. A reviewed basket must be reopened before editing; pause prevents changes. */
function transition(s,a){
 if(a.type==="pause")return {...s,paused:true};if(a.type==="resume")return {...s,paused:false};if(s.paused)return s;
 if(["add","remove","pack","unpack"].includes(a.type)&&!ids.includes(a.id))throw Error("Unknown grocery");
 switch(a.type){
 case "add":return s.review||s.basket.length>=maxCount?s:{...s,basket:[...s.basket,a.id],notice:"Added "+a.id+"."};
 case "remove":return s.review||!s.basket.includes(a.id)?s:{...s,basket:without(s.basket,a.id),notice:"Returned "+a.id+"."};
 case "review":return s.basket.length?{...s,review:true,notice:"Check your basket before paying."}:s;
 case "back":return {...s,review:false,notice:"Change your basket whenever you like."};
 case "pack":return !s.pantry.includes(a.id)||s.picnic.length>=maxCount?s:{...s,pantry:without(s.pantry,a.id),picnic:[...s.picnic,a.id]};
 case "unpack":return !s.picnic.includes(a.id)?s:{...s,picnic:without(s.picnic,a.id),pantry:[...s.pantry,a.id]};
 case "serve":return !s.picnic.length?s:{...s,served:[...s.served.slice(-7),[...s.picnic]],picnic:[]};
 case "pet":if(!["cat","dog","rabbit",null].includes(a.id))throw Error("Unknown pet");return {...s,pet:a.id,petToy:null,petPose:"rest"};
 case "toy":if(!["ball","brush","blanket"].includes(a.id))throw Error("Unknown toy");return !s.pet?s:{...s,petToy:a.id};
 case "interact":return !s.pet||!s.petToy?s:{...s,petPose:{ball:"play",brush:"brush",blanket:"rest"}[s.petToy],petToy:null};
 default:throw Error("Unknown play action");
 }}
/** Check readiness and capacity before calling the injected purchase function. On failure retain the wallet and goods; on success transfer once. */
function checkout(s,world,purchase){if(s.paused||!s.review||!s.basket.length)return {state:s,world,accepted:false};if(s.pantry.length+s.picnic.length+s.basket.length>32)return {state:{...s,notice:"Your cupboard and bag are full. You can use some groceries first."},world,accepted:false};const paid=purchase(world,"store",total(s));if(!paid.accepted)return {state:{...s,notice:"You do not have enough practice money. You can return items or leave."},world,accepted:false};return {state:{...s,pantry:[...s.pantry,...s.basket],basket:[],review:false,notice:"Groceries are now in your cupboard."},world:paid.state,accepted:true};}
const api={goods,start,total,transition,checkout};if(typeof module!=="undefined")module.exports=api;else globalThis.marketPlay=api;
})();