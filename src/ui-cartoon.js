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
function worldWelcome(){const card=el("section",undefined,"world-welcome");card.append(harborArt());const person=el("div",undefined,"world-welcome-person");person.append(worldMorgan());const copy=el("div",undefined,"world-welcome-copy");copy.append(el("h3","Welcome to PracticeWorld!"),el("p","What would you like to do?"));card.append(person,copy);return card;}
function worldQuickTile(label,fn,kind,tone){const b=worldTile(label,fn,kind,tone);b.classList.add("world-quick-tile");return b;}

/** Responsive coastal panorama. All shapes are decorative and local. */
function harborArt(){
  const svg=document.createElementNS("http://www.w3.org/2000/svg","svg");
  svg.setAttribute("aria-hidden","true");
  svg.setAttribute("viewBox","0 0 680 260");
  svg.setAttribute("preserveAspectRatio","xMaxYMax meet");
  svg.classList.add("harbor");
  const pine=(x,y,k,c)=>'<g transform="translate('+x+' '+y+') scale('+k+')"><path fill="#324f51" d="M-3 0h6v-20h-6z"/><path fill="'+c+'" d="M0-92l-18 37h9l-16 26h12l-17 21h60L13-29h12L9-55h9z"/><path fill="#113e50" opacity=".18" d="M0-92v84h30L13-29h12L9-55h9z"/></g>';
  const cottage=(x,y,k,c,roof)=>'<g transform="translate('+x+' '+y+') scale('+k+')"><path fill="'+c+'" d="M0 0v-35l24-23 23 23h43V0z"/><path fill="#fff6da" d="M0 0v-35l24-23 23 23V0z"/><path fill="'+roof+'" d="M-5-34l27-28h48l25 28H44L23-55 2-34z"/><path fill="#234760" d="M18 0v-21h10V0zm1-38h9v9h-9zM55-25h9v15h-9zm18 0h9v15h-9z"/><path fill="#ffe1a3" d="M6-22h7v11H6zm27 0h7v11h-7z"/></g>';
  svg.innerHTML=`<defs>
    <linearGradient id="bay" x2="0" y2="1"><stop stop-color="#85d8d6"/><stop offset="1" stop-color="#47aec5"/></linearGradient>
    <linearGradient id="cape" x2="0.8" y2=".6"><stop stop-color="#a5d398"/><stop offset="1" stop-color="#449e85"/></linearGradient>
  </defs>
  <circle cx="438" cy="79" r="67" fill="#fff9c6" opacity=".47"/><circle cx="438" cy="79" r="51" fill="#ffda7c"/>
  <g fill="#fff" opacity=".85"><path d="M75 82q4-18 28-18 16-36 52-12 24-10 38 12 26-1 30 18z"/><path d="M474 51q3-11 20-11 15-26 38-11 18-6 26 11 18-1 20 11z"/><path d="M325 96q2-12 21-12 17-34 47-8 19-5 24 9 20 0 25 11z"/></g>
  <path fill="#9dcfda" d="M0 161L123 95l38 15 81-51 44 24 26-6 87 58 142-55 139 23v120H0z"/>
  <path fill="#74b6bd" d="M0 181q132-98 289-43t248-12l143-41v107H0z"/>
  <path fill="#438e9e" d="M0 162q160-93 344 10l85 15H0z"/>
  <path fill="url(#bay)" d="M0 171h680v89H0z"/>
  <g fill="none" stroke="white" stroke-linecap="round" opacity=".8" stroke-width="3"><path d="M342 184h36m9 0h17m-50 12h38m56-12h34m-29 13h11m-213 38h36m-9 8h54m35-24h49m-32 10h13m48-12h25"/></g>
  <path fill="#fff0c3" d="M0 165Q174 152 330 193Q228 211 196 260H0z"/>
  <path fill="#86c78e" d="M0 151Q142 122 326 192Q212 193 132 260H0z"/>
  ${pine(191,172,.78,"#377a69")}${pine(222,174,.49,"#266b61")}${cottage(258,184,.53,"#ffb07e","#bd5444")}${cottage(193,183,.69,"#f7c362","#345979")}${pine(168,187,.68,"#29675d")}
  <g transform="translate(320 219)"><path fill="#244760" d="M-32-4h63l-12 11h-38z"/><path fill="white" d="M-4-60v51h-26z"/><path fill="#ff7966" d="M1-46l25 37H1z"/><path fill="#28485d" d="M-3-63h2V0h-2z"/></g>
  <path fill="#305c69" d="M416 202l46-30 73-16 66-34 79 2v136H515l-29-30z"/>
  <path fill="#56a789" d="M418 201q60-68 262-82v98z"/>
  ${pine(626,152,1.23,"#277663")}${pine(658,156,1.6,"#235460")}${pine(595,156,.82,"#1b6866")}
  <g transform="translate(521 172)">
    <path fill="#fffcdf" d="M-25 0l12-106h26L25 0z"/><path fill="#e95c46" d="M-16-81h32l3 26h-38zm-6 54h44L25 0h-50z"/>
    <path fill="#294663" opacity=".15" d="M5-106h8L25 0H10z"/>
    <path fill="#173e54" d="M-6 0v-16a6 6 0 0 1 12 0V0zm1-36v-10h10v10zm0-33v-9h10v9zM-21-105h42v-6h-42zm7-7v-21h28v21z"/>
    <path fill="#ffcf67" d="M-10-129h8v16h-8zm12 0h8v16H2z"/>
    <path stroke="#254859" stroke-width="3" d="M0-149v-11"/><path fill="#d94e3e" d="M-21-132L0-150l21 18z"/>
  </g>
  ${cottage(553,178,.81,"#ffa96c","#d95845")}${pine(646,192,.87,"#196961")}
  <path fill="url(#cape)" d="M381 260q138-116 299-78v78z"/>
  <path fill="#ffedbf" d="M522 183q139 3 29 32-64 16-34 45h72q-76-21 11-45 84-30-78-32z"/>
  <path fill="#368276" d="M0 210q114-38 236 50H0z"/>
  ${pine(94,246,1.12,"#287668")}${pine(140,250,.78,"#185967")}${pine(55,256,1.56,"#216461")}
  <path fill="#195662" d="M0 260v-30q40-21 92 6 74-1 92 24zm592 0q3-30 38-27 8-36 50-33v60z"/>
  <path fill="none" stroke="#2e647c" stroke-width="3.5" stroke-linecap="round" d="M314 36q8-1 13 6 3-9 13-9m-48 20q7 0 10 5 2-6 10-7m41 9q6-1 10 4 3-6 8-7"/>`;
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
    quiet:"M5 18C0 6 13 7 20 3c1 15-7 20-15 15Zm-2 4 12-12"
  };
  const svg=document.createElementNS("http://www.w3.org/2000/svg","svg");
  svg.setAttribute("viewBox","0 0 24 24");
  svg.setAttribute("aria-hidden","true");
  svg.classList.add("tool-icon");
  svg.innerHTML='<path d="'+paths[key]+'" stroke="currentColor" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>';
  return svg;
}

/** Front-page objects are drawn in a common 180 × 120 coordinate system. */
function launchArt(kind) {
  const svg=document.createElementNS("http://www.w3.org/2000/svg","svg");
  svg.setAttribute("viewBox","0 0 180 120");
  svg.setAttribute("aria-hidden","true");
  svg.classList.add("world-sticker");
  const art={
    play:`<g transform="rotate(-9 90 60)">
      <path fill="#463689" d="M68 30h45C148 8 163 54 165 89Q165 118 142 107l-21-22H59L37 108Q12 119 15 88C17 52 32 9 68 30"/>
      <path fill="#7360cf" d="M68 23h45C148 1 163 47 165 82Q165 111 142 100l-21-22H59L37 101Q12 112 15 81C17 45 32 2 68 23"/>
      <path fill="#aa9bff" d="M18 61Q28-2 68 23h45q35-21 47 32-22-41-45-25H65q-25-14-47 31"/>
      <circle cx="52" cy="51" r="24" fill="#5a49b6"/><path stroke="#fff" stroke-width="10" stroke-linecap="round" d="M52 39v24M40 51h24"/>
      <circle cx="129" cy="38" r="7" fill="#ffdf78"/><circle cx="143" cy="51" r="7" fill="#ff998c"/><circle cx="115" cy="51" r="7" fill="#94ecda"/><circle cx="129" cy="64" r="7" fill="#fff"/>
      <path stroke="#302861" stroke-width="5" stroke-linecap="round" d="M81 58h3m11 0h3"/></g>`,
    town:`<circle cx="128" cy="31" r="23" fill="#ffca58"/><path fill="#fff" d="M12 37q3-9 11-7 7-20 23-6 14-3 17 13z"/>
      <path fill="#79b995" d="M4 97q36-57 72-22 53-42 99 22z"/>
      <path fill="#428aac" d="M21 50h58v47H21z"/><path fill="#255477" d="M15 55l34-33 35 33z"/>
      <path stroke="#e6faff" stroke-width="10" d="M35 63v14m20-14v14"/>
      <path fill="#ffefc2" d="M63 49h83v50H63z"/><path fill="#e6aa6f" d="M125 49h21v50h-21z"/>
      <path fill="#ff7861" d="M57 52l10-23h73l12 23z"/><path fill="white" d="M72 52l7-23h10l-4 23zm26 0 1-23h10l2 23zm26 0-5-23h10l8 23z"/>
      <path fill="#225576" d="M75 66h25v33H75zm34 0h26v21h-26z"/><path fill="#9cdeec" d="M78 69h19v16H78zm34 0h20v15h-20z"/>
      <path stroke="#845d49" stroke-width="6" d="M157 70v30M22 80v20"/><g fill="#278478"><ellipse cx="157" cy="64" rx="15" ry="23"/><circle cx="22" cy="77" r="14"/></g>
      <path d="M9 101h162" stroke="#275b70" stroke-width="5" stroke-linecap="round"/>`,
    day:`<g transform="rotate(-6 90 60)"><rect x="34" y="21" width="112" height="88" rx="15" fill="#d58a45"/><rect x="34" y="15" width="112" height="88" rx="15" fill="#fffdfa"/>
      <path fill="#ec704e" d="M34 45V30q0-15 15-15h82q15 0 15 15v15z"/><path stroke="#294663" stroke-width="8" stroke-linecap="round" d="M60 10v16m60-16v16"/>
      <path stroke="#c8d2dd" stroke-dasharray="13 11" stroke-width="11" d="M49 61h90M49 84h90"/>
      <circle cx="132" cy="88" r="24" fill="#0c8576"/><path fill="none" stroke="white" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" d="M121 88l8 8 15-17"/></g>`
  };
  svg.innerHTML='<ellipse cx="90" cy="106" rx="75" ry="8" fill="#143855" opacity=".11"/>'+art[kind];
  return svg;
}
