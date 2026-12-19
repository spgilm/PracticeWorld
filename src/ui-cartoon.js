/**
 * ui-cartoon.js — Original SVG stickers, portraits and illustrated welcome scenes. Authored artwork only; no user input is interpolated into markup.
 * See docs/ARCHITECTURE.md and docs/MODULE_REFERENCE.md for ownership.
 */
"use strict";
// Original local cartoon artwork, inspired by a friendly illustrated interface.
// Decorative only: each native control retains its own visible text and accessible name.
function worldSticker(kind){
 const ns="http://www.w3.org/2000/svg",svg=document.createElementNS(ns,"svg");
 svg.setAttribute("viewBox","0 0 180 120");svg.setAttribute("aria-hidden","true");svg.classList.add("world-sticker");
 const outline=' stroke="#163459" stroke-width="3.6" stroke-linejoin="round" stroke-linecap="round"';
 const cloud='<path d="M19 30q-7-12 9-15 7-16 22-7 17-3 21 12 15 4 7 13H25Z" fill="#fff" opacity=".92"/>';
 const scenes={
 town:cloud+'<circle cx="145" cy="24" r="18" fill="#ffd34c"/><path d="M0 85Q40 49 94 85T180 70V120H0Z" fill="#8ed381"/><path d="M0 104Q75 85 180 106V120H0Z" fill="#64b875"/><path d="M75 120L92 85 115 85 145 120" fill="#ffe3a5"/><g'+outline+'><path d="M13 49L51 19 90 49Z" fill="#e88668"/><rect x="21" y="49" width="61" height="52" rx="6" fill="#ffefc5"/><rect x="32" y="58" width="18" height="18" rx="3" fill="#a5dcf8"/><rect x="59" y="68" width="15" height="33" rx="3" fill="#a77bdb"/><rect x="105" y="48" width="60" height="50" rx="6" fill="#e0d1ff"/><path d="M99 48L135 24 171 48Z" fill="#7774cc"/><rect x="117" y="59" width="36" height="17" rx="4" fill="#9adcf5"/></g>',
 home:'<g'+outline+'><path d="M17 53L90 8 163 53Z" fill="#e99b75"/><rect x="27" y="50" width="126" height="63" rx="9" fill="#fff0bd"/><rect x="43" y="63" width="32" height="28" rx="4" fill="#95d5f4"/><path d="M59 64V91M44 77H75" stroke="#fff" stroke-width="3"/><rect x="101" y="62" width="35" height="51" rx="6" fill="#a58ae5"/><circle cx="127" cy="89" r="3" fill="#ffe59c"/><path d="M16 113H164" stroke="#6cae73" stroke-width="6"/></g>',
 cafe:'<ellipse cx="90" cy="102" rx="73" ry="11" fill="#d8a96c" opacity=".35"/><g'+outline+'><path d="M21 73Q29 53 43 49L78 43 106 61 95 72 54 83Z" fill="#f5c569"/><path d="M22 77L54 91 96 78 104 67 55 79Z" fill="#6ebf72"/><path d="M22 81L54 99 96 85 101 76 54 88Z" fill="#ed916e"/><path d="M22 87L54 105 97 91 97 85 54 97Z" fill="#ffe1a0"/><path d="M109 44H151V83Q130 99 109 83Z" fill="#ffffff"/><path d="M152 50Q174 46 170 66 166 79 152 76" fill="none" stroke-width="7"/><path d="M112 51H148" stroke="#c18a59"/><path d="M119 32Q108 19 121 8M139 32Q128 19 141 8" fill="none" stroke="#7a9bb6"/><ellipse cx="130" cy="91" rx="31" ry="8" fill="#b4dcf6"/></g>',
 talk:'<g'+outline+'><path d="M13 19Q13 8 29 8H111Q127 8 127 23V61Q127 76 111 76H48L25 95 30 76Q13 76 13 61Z" fill="#62b8f5"/><path d="M85 57H154Q169 57 169 70V95Q169 107 155 107H147L155 117 130 107H91Q77 107 77 94V78" fill="#d9c6ff"/><circle cx="41" cy="43" r="5" fill="white" stroke="none"/><circle cx="69" cy="43" r="5" fill="white" stroke="none"/><circle cx="97" cy="43" r="5" fill="white" stroke="none"/></g>',
 bowling:'<g'+outline+'><path d="M92 17Q83 35 99 49L91 87Q88 104 112 104Q136 104 133 87L125 49Q141 33 132 17Q112 5 92 17Z" fill="#fffdf5"/><path d="M99 44H125M98 52H126" stroke="#e55c68" stroke-width="6"/><path d="M135 25Q128 39 142 51L137 82Q134 94 153 94Q172 94 169 82L164 51Q175 37 169 25Q151 14 135 25Z" fill="#fffdf5"/><path d="M141 46H164" stroke="#e55c68" stroke-width="6"/><circle cx="54" cy="75" r="38" fill="#8c72dc"/><path d="M28 57Q38 42 52 43" stroke="#d5c7ff" stroke-width="7"/><circle cx="54" cy="57" r="5" fill="#26325d"/><circle cx="69" cy="62" r="5" fill="#26325d"/><circle cx="58" cy="74" r="5" fill="#26325d"/></g>',
 play:'<g'+outline+'><path d="M36 27Q18 29 13 61L8 89Q8 111 29 109L58 86H122L151 109Q172 111 172 89L167 61Q162 29 144 27Z" fill="#926de1"/><path d="M42 44V76M26 60H58" stroke="white" stroke-width="11"/><circle cx="128" cy="46" r="8" fill="#ffda58"/><circle cx="145" cy="61" r="8" fill="#ffda58"/><circle cx="111" cy="61" r="8" fill="#ffda58"/><circle cx="128" cy="77" r="8" fill="#ffda58"/><path d="M78 46H101" stroke="#d5c6ff" stroke-width="5"/></g>',
 water:'<g'+outline+'><path d="M46 17H134L123 105Q90 116 57 105Z" fill="#d4efff"/><path d="M53 55Q72 47 90 55T127 55L121 102Q90 113 59 102Z" fill="#63b9ef" stroke="none"/><path d="M46 17Q90 29 134 17" fill="none"/><circle cx="75" cy="76" r="6" fill="#b8eaff" stroke="none"/><circle cx="103" cy="91" r="5" fill="#b8eaff" stroke="none"/></g>',
 help:'<g'+outline+'><circle cx="90" cy="60" r="47" fill="#f46f6e"/><path d="M57 27L76 46M123 27L104 46M57 93L76 74M123 93L104 74" stroke="#fff8ec" stroke-width="16"/><circle cx="90" cy="60" r="21" fill="#d9edff"/></g>',
 yes:'<g'+outline+'><circle cx="90" cy="60" r="48" fill="#75d486"/><path d="M63 60L82 79 118 39" fill="none" stroke="white" stroke-width="12"/></g>',
 no:'<g'+outline+'><circle cx="90" cy="60" r="48" fill="#f47779"/><path d="M68 38L112 82M112 38L68 82" stroke="white" stroke-width="11"/></g>',
 calm:'<g'+outline+'><path d="M47 46Q5 43 14 71Q28 111 90 106Q152 111 166 71Q175 43 133 46" fill="#85cf82"/><path d="M90 102Q32 81 45 30Q78 29 90 70Q102 29 135 30Q148 81 90 102Z" fill="#c7a9ef"/><path d="M90 102Q48 59 90 13Q132 59 90 102Z" fill="#a68be2"/></g>',
 time:'<g'+outline+'><circle cx="90" cy="60" r="48" fill="#ffdd85"/><circle cx="90" cy="60" r="37" fill="#fff8dd"/><path d="M90 35V61L111 72" fill="none" stroke-width="6"/><circle cx="90" cy="60" r="4" fill="#163459"/></g>',
 audio:'<g'+outline+'><path d="M22 44H46L86 19Q96 14 96 28V92Q96 106 86 101L46 76H22Q14 76 14 66V54Q14 44 22 44Z" fill="#73bdf4"/><path d="M112 37Q138 60 112 83M129 21Q172 60 129 99" fill="none" stroke-width="7"/></g>'
 };
 svg.innerHTML=(scenes[kind]||scenes.talk)+'<path d="M153 9L159 0M164 17L177 14" stroke="#f5c442" stroke-width="5" stroke-linecap="round"/>';return svg;
}
function worldAACSticker(word){return ({water:"water",help:"help",yes:"yes",no:"no",stop:"no","not now":"no","a break":"calm","somewhere quiet":"calm","more time":"time",again:"time","thank you":"talk"})[word.toLowerCase()]||null;}
function worldTile(label,fn,kind,tone){const b=button(label,fn,"primary visual-mode world-tile tone-"+tone);b.prepend(worldSticker(kind));return b;}

/* Portraits and welcome scenery are original, local SVG; no external image service. */
function worldMorgan(){
 const svg=document.createElementNS("http://www.w3.org/2000/svg","svg");svg.setAttribute("viewBox","0 0 180 180");svg.setAttribute("aria-hidden","true");svg.classList.add("world-morgan");
 svg.innerHTML='<defs><linearGradient id="pw-shirt" x2="0" y2="1"><stop stop-color="#a280ed"/><stop offset="1" stop-color="#7553be"/></linearGradient></defs><circle cx="90" cy="90" r="88" fill="#dfd1ff"/><path d="M22 180V160Q24 133 65 123L115 123Q156 133 158 160V180" fill="#8e6bd6" stroke="#3f366b" stroke-width="4"/><path d="M71 116V139Q90 151 109 139V116" fill="#d79666" stroke="#75462e" stroke-width="3"/><path d="M60 128L90 150 120 128 132 145 111 163 90 151 69 163 48 145Z" fill="#ae91ed" stroke="#514183" stroke-width="3"/><path d="M83 152L79 174M97 152L101 174" stroke="#eee2ff" stroke-width="3" stroke-linecap="round"/><ellipse cx="48" cy="91" rx="13" ry="16" fill="#e7a977" stroke="#75462e" stroke-width="3"/><ellipse cx="132" cy="91" rx="13" ry="16" fill="#e7a977" stroke="#75462e" stroke-width="3"/><path d="M48 60Q48 30 90 30Q132 30 132 60V96Q132 131 90 137Q48 131 48 96Z" fill="#f1b988" stroke="#75462e" stroke-width="3.4"/><g fill="#593925" stroke="#3e2c25" stroke-width="3.2"><circle cx="48" cy="54" r="18"/><circle cx="56" cy="33" r="18"/><circle cx="76" cy="24" r="18"/><circle cx="98" cy="24" r="19"/><circle cx="119" cy="35" r="17"/><circle cx="132" cy="53" r="17"/><path d="M44 59Q51 26 94 38Q115 45 128 64L129 47Q117 19 82 19Q43 19 44 59Z"/></g><g fill="#885638" opacity=".75"><ellipse cx="60" cy="31" rx="9" ry="5" transform="rotate(-25 60 31)"/><ellipse cx="99" cy="21" rx="10" ry="5"/><ellipse cx="124" cy="40" rx="7" ry="5"/></g><path d="M59 73Q70 65 80 73M100 73Q111 65 121 73" fill="none" stroke="#593925" stroke-width="4" stroke-linecap="round"/><ellipse cx="70" cy="86" rx="5.5" ry="8" fill="#26304a"/><ellipse cx="110" cy="86" rx="5.5" ry="8" fill="#26304a"/><circle cx="68" cy="83" r="2" fill="#fff"/><circle cx="108" cy="83" r="2" fill="#fff"/><path d="M90 86L86 100Q90 103 96 100" fill="none" stroke="#b57650" stroke-width="2.8" stroke-linecap="round"/><ellipse cx="58" cy="103" rx="10" ry="5" fill="#e7987e" opacity=".65"/><ellipse cx="122" cy="103" rx="10" ry="5" fill="#e7987e" opacity=".65"/><path d="M75 113Q90 123 105 113" fill="none" stroke="#7d4136" stroke-width="4" stroke-linecap="round"/>';
 return svg;
}
function worldWelcomeArt(){
 const svg=document.createElementNS("http://www.w3.org/2000/svg","svg");svg.setAttribute("viewBox","0 0 540 180");svg.setAttribute("aria-hidden","true");svg.classList.add("world-welcome-art");
 svg.innerHTML='<rect width="540" height="180" rx="24" fill="#a8dfff"/><circle cx="398" cy="110" r="42" fill="#ffdb60"/><path d="M0 145Q75 80 168 139Q256 86 346 145Q454 81 540 132V180H0Z" fill="#9bdc7a"/><path d="M0 165Q130 115 270 161Q416 111 540 158V180H0Z" fill="#63b96d"/><path d="M200 180Q247 143 300 142L337 180" fill="#ffe7ae"/><g fill="white"><path d="M40 42q-10-13 10-18 10-20 29-9 22-4 30 13 21 1 13 14Z"/><path d="M320 45q-10-13 10-18 10-20 29-9 22-4 30 13 21 1 13 14Z"/></g><g fill="#368c56"><circle cx="15" cy="150" r="30"/><circle cx="40" cy="164" r="26"/><circle cx="525" cy="150" r="35"/><circle cx="493" cy="164" r="23"/></g><g fill="#ffd65b"><circle cx="33" cy="155" r="7"/><circle cx="26" cy="148" r="7"/><circle cx="40" cy="148" r="7"/><circle cx="33" cy="141" r="7"/><circle cx="506" cy="148" r="7"/><circle cx="499" cy="141" r="7"/><circle cx="513" cy="141" r="7"/><circle cx="506" cy="134" r="7"/></g><g fill="#a96b3b"><circle cx="33" cy="148" r="4"/><circle cx="506" cy="141" r="4"/></g>';
 return svg;
}
function worldWelcome(){const card=el("section",undefined,"world-welcome");card.append(harborArt());const person=el("div",undefined,"world-welcome-person");person.append(worldMorgan());const copy=el("div",undefined,"world-welcome-copy");copy.append(el("h3","Welcome to PracticeWorld"),el("p","What would you like to do?"));card.append(person,copy);return card;}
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
  svg.innerHTML='<path d="'+paths[key]+'" stroke="currentColor" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>';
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
