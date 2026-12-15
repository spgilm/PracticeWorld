/**
 * visual.js — Authored visual vocabulary and accessible action decoration. Decorative artwork must not alter native control names or simulation state.
 * See docs/ARCHITECTURE.md and docs/MODULE_REFERENCE.md for ownership.
 */
(()=>{
"use strict";
// Decorative SVG scenes and action icons. Native control names remain authoritative.
const scenes={town:["#b9dfe7","#b4d39a","#f4d5a3","#a95c4e","town"],residence:["#d9e5d8","#d5b99a","#f5e7d3","#628c79","room"],work:["#dce8e8","#c0d0cd","#f0dec0","#527c8a","shop"],community:["#c5e0ee","#bed6a7","#f4e6be","#546e8c","town"],daily:["#e3e8ce","#d5b99a","#f5e7d3","#896b98","room"],cafe:["#eadfd0","#d9bfa3","#f5e4c7","#92694d","shop"],library:["#e4e9d9","#cbb79d","#eee1bf","#6f7693","shop"],park:["#bce9f4","#a6d78a","#ffebad","#57824e","park"],bus:["#bce9f4","#b9c4c9","#f9d67a","#3b7198","bus"],market:["#e5f3df","#c5d5c8","#f4e3c2","#327f78","market"],kitchen:["#dbeaf4","#d8c7b6","#fff0d5","#7096ac","kitchen"]};
const icons={choice:"💬",text:"⌨",aac:"▦",listen:"🔊",pause:"⏸",resume:"▶",back:"↩",move:"👣",pick:"✋",place:"📥",return:"↩",person:"👤"};
function scene(id){if(!Object.hasOwn(scenes,id))return null;const [sky,ground,wall,roof,kind]=scenes[id];return {sky,ground,wall,roof,kind};}
function icon(id){return Object.hasOwn(icons,id)?icons[id]:"";}
function actionIcon(label){if(/^Pick up /i.test(label))return icon("pick");if(/^Place /i.test(label))return icon("place");if(/^(Return |Retrieve )/i.test(label))return icon("return");if(/^(Talk to |Approach |Move closer to )/i.test(label))return icon("person");if(/^(Go to |Move |Explore on foot)/i.test(label))return icon("move");if(/^(Take a break|Pause practice)$/i.test(label))return icon("pause");if(/^Resume /i.test(label))return icon("resume");if(/^(End practice|Choose a scenario)$/i.test(label))return icon("back");return "";}
function decorate(b,symbol){if(symbol){const i=document.createElement("span");i.className="action-symbol";i.setAttribute("aria-hidden","true");i.textContent=symbol;b.prepend(i);}return b;}
function art(id){const d=scene(id);if(!d)throw Error("Unknown scene");const ns="http://www.w3.org/2000/svg",svg=document.createElementNS(ns,"svg");svg.setAttribute("viewBox","0 0 280 130");svg.setAttribute("aria-hidden","true");svg.classList.add("mode-art");
function shape(tag,attrs){const e=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,String(v));svg.append(e);}
const rect=(x,y,width,height,fill,rx=0)=>shape("rect",{x,y,width,height,fill,rx}),circle=(cx,cy,r,fill)=>shape("circle",{cx,cy,r,fill}),path=(d,fill)=>shape("path",{d,fill});
rect(0,0,280,130,d.sky,10);rect(0,85,280,45,d.ground);
function person(x,y,shirt,skin){circle(x,y-17,9,skin);path("M"+(x-9)+" "+(y-19)+"q9 -14 18 0v-5h-18z","#493b35");rect(x-12,y-7,24,22,shirt,7);rect(x-10,y+14,8,12,"#465860",3);rect(x+2,y+14,8,12,"#465860",3);}
if(d.kind==="town"){rect(0,99,280,20,"#d8c8af");for(const [x,y,w,h] of [[18,38,74,52],[173,31,83,59]]){rect(x,y,w,h,d.wall,3);path("M"+(x-7)+" "+y+"l"+(w/2+7)+" -25 "+(w/2+7)+" 25z",d.roof);rect(x+10,y+12,17,17,"#92b7bd",2);rect(x+w-29,y+20,18,h-20,"#896a4d",2);}circle(127,44,21,"#69956b");rect(123,62,8,27,"#806247",2);person(112,96,"#286c62","#dca878");person(152,96,"#895c94","#a87554");}
else if(d.kind==="park"){
 circle(235,24,15,"#ffdc66");for(const [x,y] of [[35,37],[228,58]]){rect(x-5,y+12,10,42,"#805d41",3);circle(x,y,26,"#559862");circle(x-15,y+10,17,"#6eae71");circle(x+15,y+10,17,"#6eae71");}
 path("M95 130Q120 98 181 79L204 79Q158 108 147 130Z","#f5dfae");
 rect(70,82,72,10,"#986542",3);rect(70,96,72,8,"#986542",3);rect(76,105,6,16,"#4c6571",2);rect(130,105,6,16,"#4c6571",2);
 for(const [x,y] of [[18,112],[246,109],[257,95]]){circle(x,y,5,"#ffce61");circle(x,y,2,"#b16d45");}
 path("M111 29q7 -8 14 0q7 -8 14 0l-14 -3Z","#425b6a");
 path("M155 41q6 -7 12 0q6 -7 12 0l-12 -3Z","#425b6a");
}
else if(d.kind==="bus"){
 rect(0,106,280,24,"#737e86");rect(0,117,280,3,"#f5e4ac");rect(22,23,6,81,"#46616c",2);circle(25,23,13,"#3b7198");rect(18,18,14,8,"#f3fafc",2);
 rect(55,34,207,72,"#f9d67a",14);rect(65,43,180,27,"#41687f",5);
 for(const x of [70,107,144,181])rect(x,47,31,19,"#bce9f4",3);
 rect(221,47,21,43,"#bce9f4",3);rect(230,48,3,41,"#41687f");rect(58,84,158,8,"#3b7198",3);
 circle(96,105,14,"#42505c");circle(96,105,6,"#cbd8de");circle(226,105,14,"#42505c");circle(226,105,6,"#cbd8de");
}
else if(d.kind==="market"){
 rect(12,16,256,74,d.wall,5);rect(20,27,240,9,d.roof,3);
 for(const y of [43,65]){rect(24,y+17,145,5,"#8b735b");for(const x of [36,65,94,123]){circle(x,y+7,8,y===43?"#dd7961":"#e8bf65");rect(x+7,y-1,10,17,"#91bb73",3);}}
 rect(180,60,72,46,"#bd9671",4);rect(197,43,38,20,"#46616c",4);rect(202,47,28,11,"#d9edee",2);
}
else if(d.kind==="kitchen"){
 rect(10,12,260,80,d.wall,5);rect(24,22,70,36,"#91c6d7",4);rect(56,22,4,36,"#fff8e8");rect(24,38,70,4,"#fff8e8");
 rect(112,21,132,37,"#c6d8de",4);for(const x of [118,160,202]){rect(x,27,36,25,"#e6f1ee",3);circle(x+29,40,2,"#44616a");}
 rect(22,78,236,43,"#a9c2ca",5);rect(18,73,244,9,"#91735b",4);rect(35,86,62,28,"#e6f1ee",4);rect(105,86,62,28,"#e6f1ee",4);rect(175,86,62,28,"#e6f1ee",4);
 rect(33,59,54,15,"#7a9aa6",4);rect(55,48,6,17,"#52717c",3);circle(145,69,12,"#fffdf5");circle(145,69,8,"#d9eaf2");
}
else if(d.kind==="room"){rect(10,12,260,77,d.wall,5);rect(29,27,65,38,"#94becb",4);rect(27,26,69,4,"#fff4de");rect(58,27,4,38,"#fff4de");rect(177,50,81,35,d.roof,10);rect(171,72,94,22,d.roof,6);rect(183,77,70,12,"#b4cdb6",3);rect(125,76,37,21,"#9a7652",5);person(100,93,"#286c62","#dca878");person(150,89,"#895c94","#a87554");}
else{rect(12,18,256,71,d.wall,4);for(const x of [25,100,175]){rect(x,30,58,51,"#8b6c4e",3);for(const y of [37,55,70]){rect(x+4,y,50,3,"#e6c6a0");for(let i=0;i<5;i++)rect(x+7+i*9,y-9,6,8,["#a8433b","#e8bd65","#587f8e","#718f65","#9d6b9e"][i],1);}}person(88,96,"#286c62","#dca878");person(151,96,d.roof,"#a87554");}return svg;}
const api={scene,icon,actionIcon,art,decorate};if(typeof module!=="undefined")module.exports=api;else globalThis.visualKit=api;
})();