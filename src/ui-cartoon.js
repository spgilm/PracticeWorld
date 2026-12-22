/**
 * ui-cartoon.js — Original SVG stickers, portraits and illustrated welcome scenes. Authored artwork only; no user input is interpolated into markup.
 * See docs/ARCHITECTURE.md and docs/MODULE_REFERENCE.md for ownership.
 */
"use strict";
// Original local cartoon artwork, inspired by a friendly illustrated interface.
// Decorative only: each native control retains its own visible text and accessible name.
function worldSticker(kind){
 const svg=toolIcon(kind);
 svg.classList.add("world-sticker","symbol-"+kind);
 return svg;
}
function worldAACSticker(word){return ({water:"water",help:"help",yes:"yes",no:"no",stop:"no","not now":"no","a break":"calm","somewhere quiet":"calm","more time":"time",again:"time","thank you":"talk"})[word.toLowerCase()]||null;}
function worldTile(label,fn,kind,tone){const b=button(label,fn,"primary visual-mode world-tile tone-"+tone);b.prepend(worldSticker(kind));return b;}

/* Portraits and welcome scenery are original, local SVG; no external image service. */
function worldMorgan(){
 const svg=characterPortrait("Morgan");
 svg.classList.add("world-morgan");
 return svg;
}
function worldWelcome(){const card=el("section",undefined,"world-welcome");card.append(harborArt());const person=el("div",undefined,"world-welcome-person");person.append(worldMorgan());const copy=el("div",undefined,"world-welcome-copy");copy.append(el("h3","Welcome to PracticeWorld"),el("p","What would you like to do?"));card.append(person,copy);return card;}
/** The top of Home: the town right now, at this hour and in this season, with the player and two neighbors in it. */
function townHero(){
  const card=el("section",undefined,"town-hero"), copy=el("div",undefined,"town-hero-copy");
  const scene=sceneWithPeople("street","town-hero-scene",[{name:"Player",doing:"wave"},{name:"Morgan",doing:"cup"},{name:"Priya"}]);
  copy.append(el("h3","Welcome to PracticeWorld"),el("p","What would you like to do?"));
  card.append(scene,copy);
  return card;
}
function worldQuickTile(label,fn,kind,tone,activity){
  const symbol={garden:"quiet",shop:"shop",pet:"pet"}[activity] || kind;
  const b=button(label,fn,"primary visual-mode world-tile world-quick-tile tone-"+tone);
  const icon=toolIcon(symbol);
  icon.classList.add("world-sticker");
  b.replaceChildren(icon,document.createTextNode(label));
  return b;
}

/** A static dusk skyline. The foreground train, bridge and buildings are
 * decorative. The text and controls remain independent of the scene. */
function harborArt(){
  const svg=document.createElementNS("http://www.w3.org/2000/svg","svg");
  svg.setAttribute("aria-hidden","true");
  svg.setAttribute("viewBox","0 0 800 300");
  svg.setAttribute("preserveAspectRatio","xMaxYMax meet");
  svg.classList.add("harbor");
  const towers=(data,fill,lit=false)=>data.map(([x,w,h],i)=>{
    const y=211-h;
    let windows="";
    if(lit) for(let col=0;col<Math.floor((w-5)/9);col++){
      for(let row=0;row<Math.floor((h-7)/12);row++){
        if((row*7+col*3+i)%9<4)continue;
        windows+='<rect x="'+(x+5+col*9)+'" y="'+(y+7+row*12)+'" width="5" height="3" fill="'+((i+col+row)%4?"#87c9df":"#ffcf8a")+'"/>';
      }
    }
    return `<path fill="${fill}" d="M${x} 211v-${h}h${w}v${h}z"/><rect x="${x}" y="${y}" width="3" height="${h}" fill="#ffbe9c" opacity=".32"/>${windows}`;
  }).join("");
  const cables=Array.from({length:21},(_,i)=>{
    const x=273+i*13;
    return '<path d="M'+x+' 220V'+(129+78*(1-((x-403)/130)**2))+'"/>';
  }).join("");
  const trainWindows=Array.from({length:12},(_,i)=>'<rect x="'+(541+i*19)+'" y="239" width="14" height="10" rx="2" fill="'+(i%4===0?'#a0c7df':'#fff1bf')+'"/>').join("");
  svg.innerHTML=`<defs>
    <linearGradient id="pw-sunset" x2="0" y2="1">
      <stop stop-color="#233775"/><stop offset=".32" stop-color="#8867a6"/><stop offset=".61" stop-color="#ff9988"/><stop offset=".82" stop-color="#ffd095"/>
    </linearGradient>
    <linearGradient id="pw-river" x2=".1" y2="1"><stop stop-color="#495e92"/><stop offset="1" stop-color="#112947"/></linearGradient>
    <linearGradient id="pw-fade"><stop stop-color="#101f3b"/><stop offset=".43" stop-color="#101f3b" stop-opacity="0"/></linearGradient>
    <radialGradient id="pw-light"><stop stop-color="#ffdf98"/><stop offset="1" stop-color="#ffac83" stop-opacity="0"/></radialGradient>
  </defs>
  <path fill="url(#pw-sunset)" d="M0 0h800v300H0z"/>
  <circle cx="436" cy="145" r="139" fill="url(#pw-light)"/><circle cx="436" cy="145" r="57" fill="#ffdfab"/>
  <g fill="#fff4d1">${Array.from({length:47},(_,i)=>'<circle cx="'+(74+i*149%722)+'" cy="'+(i*31%88+5)+'" r="'+(i%5===0?1.35:.65)+'"/>').join("")}</g>
  <path d="M233 107h133l-46-6h-44zm204-34h151l-62-7h-35zm-70 56h-136l42-5h60zm78 21h126l-45-5h-53z" fill="#ffcab8" opacity=".5"/>
  <path fill="#996496" d="M0 160L161 103l99 47 70-21 88 38 122-46 58 18 124-70 78 34v120H0z"/>
  <path fill="#645988" d="M0 138l222 39 63-22 125 37 111-41 59 12 178-46 42 15v88H0z"/>
  ${towers([[145,45,92],[192,21,107],[214,50,76],[275,37,56],[327,27,39],[358,25,29],[384,19,46],[410,26,32],[442,32,45],[475,25,68],[508,35,94],[554,41,60],[597,39,126],[636,44,86],[688,60,139],[746,54,88]],"#444577")}
  <path fill="#192f55" d="M545 210V97l13-8V73l6-5V40h3v28l7 5v16l12 8v113zm110 0V49l50-24v185z"/>
  <path fill="#81d5db" d="M656 51l48-23v3l-48 23zM546 98l13-8h14l12 8v3h-39z"/>
  <g stroke="#83a0c4" stroke-width="2" opacity=".6"><path d="M555 105v75m10-75v75m10-75v75M665 57v118m10-122v122m10-127v127m10-132v132"/></g>
  ${towers([[105,36,113],[146,35,88],[182,48,139],[233,24,64],[251,35,49],[305,21,38],[446,29,35],[476,31,53],[510,39,78],[556,31,52],[591,48,105],[640,36,62],[679,34,87],[717,27,119],[750,60,154]],"#172d51",true)}
  <path fill="url(#pw-river)" d="M0 210h800v90H0z"/>
  <g stroke-linecap="round">${Array.from({length:62},(_,i)=>'<path stroke="'+(i%3?'#84bacc':'#f7bd9a')+'" opacity=".48" stroke-width="'+(1+i%2)+'" d="M'+(110+i*71%630)+' '+(214+i*13%86)+'h'+(5+i*19%30)+'"/>').join("")}</g>
  <g stroke="#172b4b" fill="none"><path d="M82 209Q208 213 273 129Q403 285 533 129Q656 235 800 201" stroke-width="4"/>${cables}
    <path d="M273 121v132m260-132v132" stroke-width="9"/><path d="M0 222h800" stroke-width="8"/>
    <path stroke="#ffcf91" stroke-width="2" d="M130 218h670"/></g>
  <path fill="#10243e" d="M369 300l83-30h348v30z"/>
  <path d="M415 272h385" stroke="#0a1d34" stroke-width="9"/>
  <path d="M493 262l24-23q6-6 20-6h243q12 0 20 12v18H493z" fill="#cadcde"/>
  <path fill="#193653" d="M507 251l12-11q2-2 15-2l-8 13zm31-14h235v15H538z"/>
  ${trainWindows}
  <path stroke="#00877f" stroke-width="6" d="M499 258h301"/>
  <path stroke="#142a48" stroke-width="3" d="M613 233v30m74-30v30m76-30v30"/>
  <path fill="#fff4bb" d="M494 260l-108 9 118-5v-4z" opacity=".75"/>
  <path fill="url(#pw-fade)" d="M0 0h800v300H0z"/>`;
  return svg;
}

/** Matching line icons for the permanent tool row. */
function toolIcon(key) {
  const paths={
    bus:"M4 17V5Q4 2 12 2t8 3v12H4ZM4 11h16M7 17v4m10-4v4M8 14h.1M16 14h.1",
    yes:"M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M7 12l3 3 7-7",
    no:"M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M8 8l8 8M16 8l-8 8",
    water:"M5 3h14l-2 18H7ZM6 11q3-3 6 0t6 0",
    audio:"M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8m3-11q7 7 0 14",
    help:"M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0M5 5l4 4m6 6 4 4M5 19l4-4m6-6 4-4",
    time:"M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M12 6v6l4 3",
    play:"M8 6h8q4-1 5 5l1 6q0 4-4 1l-3-3H9l-3 3q-4 3-4-1l1-6q1-6 5-5ZM6 11h4m-2-2v4m7-2h.1M18 9h.1",
    bag:"M3 7h18v14H3zM8 7V3h8v4M3 12h18M11 12v2h2v-2",
    note:"M5 3h14v18H5zM9 8h6M9 12h6M9 16h4",
    box:"M2 7l10-5 10 5v11l-10 4-10-4zM2 7l10 5 10-5M12 12v10M7 5l10 5v4",
    pen:"M4 16 17 3l4 4-13 13-5 1zM14 6l4 4",
    calendar:"M3 5h18v16H3ZM7 3v4m10-4v4M3 10h18M8 15l3 3 5-5",
    home:"M3 11 12 3l9 8M5 10v11h5v-7h4v7h5V10",
    pause:"M9 9v6m6-6v6M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0",
    talk:"M7 18H5a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3h14a3 3 0 0 1 3 3v9a3 3 0 0 1-3 3h-7l-5 4zM7 11h.2m4.8 0h.2m4.8 0h.2",
    adjust:"M3 6h4m4 0h10M3 12h10m4 0h4M3 18h5m4 0h9M7 4h4v4H7zM13 10h4v4h-4zM8 16h4v4H8z",
    sound:"M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8m3-11q7 7 0 14",
    cafe:"M3 5h14v8a6 6 0 0 1-6 6H9a6 6 0 0 1-6-6zM17 7h2a3 3 0 0 1 0 6h-2M2 22h18",
    bowling:"M20 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M8 9h.3M12 7h.3M12 12h.3",
    book:"M12 6Q6 3 2 5v14q5-2 10 1 5-3 10-1V5q-4-2-10 1v14",
    heart:"M12 21 3 12C-2 4 8 0 12 7c4-7 14-3 9 5zM5 12h4l2-3 2 6 2-3h4",
    shop:"M2 3h3l3 13h11l3-9H6M9 20a1 1 0 1 1-2 0 1 1 0 0 1 2 0m11 0a1 1 0 1 1-2 0 1 1 0 0 1 2 0",
    pet:"M6 16q6-13 12 0c4 7-3 5-6 4s-10 3-6-4M3 10v1m5-6v1m8-1v1m5 4v1",
    town:"M2 21h20M4 21V8h6v13M10 21V5l7-3v19m0-11h4v11M7 12v1m0 3v1m6-9v1m0 4v1",
    calm:"M12 21Q2 20 2 10q5 0 7 3M12 21q10-1 10-11-5 0-7 3M12 21Q4 11 12 3q8 8 0 18Z",
    quiet:"M5 18C0 6 13 7 20 3c1 15-7 20-15 15Zm-2 4 12-12"
  };
  const svg=document.createElementNS("http://www.w3.org/2000/svg","svg");
  svg.setAttribute("viewBox","0 0 24 24");
  svg.setAttribute("aria-hidden","true");
  svg.classList.add("tool-icon");
  svg.innerHTML='<path d="'+(paths[key]||paths.talk)+'" stroke="currentColor" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>';
  return svg;
}

/** Simple silhouettes and linework stay legible in a compact grid. */
function launchArt(kind) {
  const svg=document.createElementNS("http://www.w3.org/2000/svg","svg");
  svg.setAttribute("viewBox","0 0 120 100");
  svg.setAttribute("aria-hidden","true");
  svg.classList.add("world-sticker");
  const art={
    play:'<path d="M42 28h36c14-5 22 2 26 16l7 27q2 18-13 14L79 68H41L22 85Q7 89 9 71l7-27q6-22 26-16Z" fill="currentColor" fill-opacity=".1"/><path d="M26 48h22M37 37v22"/><circle cx="77" cy="53" r="4"/><circle cx="91" cy="41" r="4"/>',
    town:'<path d="M11 87h98M18 87V37h26v50M44 87V22l34-11v76M78 41h23v46"/><path d="M30 50v4m0 11v4M56 34v4m11-4v4M56 50v4m11-4v4M56 66v21m11-21v21m23-33v4m0 10v4"/>',
    day:'<rect x="20" y="20" width="80" height="68" rx="10"/><path d="M38 12v17m44-17v17M20 41h80M43 63l12 11 22-21"/>'
  };
  svg.innerHTML='<g fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">'+art[kind]+'</g>';
  return svg;
}
