/**
 * ui-downtown.js — Illustrated downtown and recreation center. Interpolation is optional and follows committed movement; entrances select playable interiors.
 * See docs/ARCHITECTURE.md and docs/MODULE_REFERENCE.md for ownership.
 */
"use strict";
// Accessible downtown: native controls drive the authoritative path; SVG is decorative.
function downtownArt(){
 const svg=document.createElementNS("http://www.w3.org/2000/svg","svg");svg.setAttribute("viewBox","0 0 700 240");svg.setAttribute("aria-hidden","true");svg.classList.add("downtown-art");
 const houses=[["#e4d5b5","#8a6554"],["#d4dfbc","#52796d"],["#f2d7c1","#9b675a"],["#c9dce5","#4c718c"],["#ded3e9","#765c86"]];
 let art='<rect width="700" height="240" rx="14" fill="#c6e0e7"/><circle cx="607" cy="36" r="24" fill="#f4df9a"/><path d="M0 108Q125 58 250 105T500 99T700 102V240H0Z" fill="#9dbc91"/><rect y="150" width="700" height="90" fill="#b4a58d"/><path d="M0 176H700M0 221H700" stroke="#eae0ca" stroke-width="3"/>';
 houses.forEach(([wall,roof],i)=>{const x=18+i*138;art+='<g transform="translate('+x+' 0)"><rect x="0" y="69" width="112" height="81" rx="4" fill="'+wall+'" stroke="#6e7469" stroke-width="2"/><path d="M-6 71L56 38 118 71Z" fill="'+roof+'"/><rect x="12" y="83" width="31" height="28" rx="2" fill="#a0c3d0" stroke="#f9f1dc" stroke-width="3"/><rect x="69" y="83" width="30" height="28" rx="2" fill="#a0c3d0" stroke="#f9f1dc" stroke-width="3"/><rect x="45" y="107" width="23" height="43" rx="2" fill="'+roof+'"/><circle cx="63" cy="130" r="2" fill="#f6e7b9"/></g>';});
 svg.innerHTML=art;return svg;
}
function openDowntown(){mode="downtown";render();focusTitle();}
function openCenter(){mode="center";render();focusTitle();}
function renderDowntown(){
 const p=panel("Walkable downtown"),act=(type,extra={})=>{
 const moving=type==="step"||type==="approach",previous=townWalk.x;
 const old=moving?screen.querySelector(".downtown-step[aria-current] .character-illustration")?.getBoundingClientRect():null;
 const active=document.activeElement?.textContent;
 townWalk=downtown.transition(townWalk,{type,...extra});render();
 const control=moving?[...screen.querySelectorAll("button")].find(b=>b.textContent===active&&!b.disabled):null;
 if(control)control.focus();else focusTitle();
 if(old&&previous!==townWalk.x&&!reduceMotion&&!matchMedia("(prefers-reduced-motion: reduce)").matches){
 const avatar=screen.querySelector(".downtown-step[aria-current] .character-illustration"),next=avatar?.getBoundingClientRect();
 if(next&&avatar.animate)avatar.animate([{transform:"translate("+(old.left-next.left)+"px,"+(old.top-next.top)+"px)"},{transform:"translate(0,0)"}],{duration:Math.min(750,Math.abs(previous-townWalk.x)*125+100),easing:"ease-in-out"});
 }
 },back=()=>{townWalk=downtown.transition(townWalk,{type:"resume"});mode="explore";render();focusTitle();};
 if(townWalk.paused){p.append(el("p","Take as much time as you need."),button("Resume downtown",()=>act("resume"),"primary"),button("Return to town map",back));return;}
 const scene=el("section",undefined,"downtown-scene");scene.append(downtownArt());const entrances=el("div",undefined,"downtown-entrances");for(const b of downtown.buildings){const approach=button("Approach "+b.label,()=>act("approach",{id:b.id}));approach.dataset.scan="true";approach.setAttribute("aria-pressed",String(downtown.near(townWalk,b.id)));entrances.append(approach);}const track=el("div",undefined,"downtown-track");track.setAttribute("aria-label","Downtown walking path");
 for(let i=0;i<9;i++){const cell=el("div",undefined,"downtown-step");if(i===townWalk.x){cell.append(characterIllustration("Player","waiting",personal.outfit));cell.setAttribute("aria-current","location");}else cell.append(el("span","·"));track.append(cell);}scene.append(track,entrances);
 const near=downtown.buildings.find(b=>b.x===townWalk.x);p.append(scene,el("p",near?"You are near "+near.label+".":"You are on the footpath, position "+(townWalk.x+1)+" of 9."));
 const board=el("div",undefined,"grid");const add=(label,fn)=>{const b=button(label,fn,"primary");b.dataset.scan="true";board.append(b);return b;};
 add("Walk left",()=>act("step",{delta:-1})).disabled=townWalk.x===0;add("Walk right",()=>act("step",{delta:1})).disabled=townWalk.x===8;
 for(const b of downtown.buildings){if(downtown.near(townWalk,b.id))add("Enter "+b.label,()=>{townWalk=downtown.transition(townWalk,{type:"enter",id:b.id});if(b.id==="center"){openCenter();return;}downtownReturn=true;if(b.id==="home")openPersonal("apartment");else if(b.id==="bus")openRecreation("transit");else openLeisure(b.id);});}
 if(townWalk.x===4){const social=el("section",undefined,"downtown-social");social.append(characterIllustration("Morgan","waiting"),el("p","Morgan: Would you like to visit the music studio together?"));if(townWalk.invitation) social.append(el("p",({join:"Morgan: Great, we can visit whenever you want.",watch:"Morgan: Watching is fine.",decline:"Morgan: Of course. See you around."})[townWalk.invitation]));for(const [id,label] of [["join","Join Morgan"],["watch","Watch first"],["decline","Decline invitation"]]){const b=button(label,()=>act("invite",{id}));b.setAttribute("aria-pressed",String(townWalk.invitation===id));b.dataset.scan="true";social.append(b);}if(townWalk.invitation==="join")social.append(button("Visit music studio",()=>{downtownReturn=true;openRecreation("music");}));p.append(social);}
 p.append(board,...manualScanControls(p),button("Take a break",()=>act("pause")),button("Return to town map",back),guidance("Choose any place, or walk one step at a time. Invitations are optional."));
}
function renderCenter(){
 const p=panel("Recreation center");if(centerPaused){p.append(el("p","Take as much time as you need."),button("Resume center",()=>{centerPaused=false;render();focusTitle();}),button("Return to town map",()=>{centerPaused=false;mode="explore";render();focusTitle();}));return;}
 p.append(recreationArt("gallery"),el("p","Choose a hobby. You can leave at any time."));const board=el("div",undefined,"grid visual-launcher");
 for(const [id,title,kind,art] of [["bowling","Bowling lounge","personal","golf"],["golf","Miniature golf","rec","golf"],["studio","Creative studio","personal","gallery"],["music","Music studio","rec","music"],["gallery","Artwork gallery","rec","gallery"]]){const b=button(title,()=>{centerReturn=true;if(kind==="personal")openPersonal(id);else openRecreation(id);},"primary visual-mode");b.prepend(recreationArt(art));b.dataset.scan="true";board.append(b);}
 p.append(board,...manualScanControls(board),button("Take a break",()=>{centerPaused=true;render();focusTitle();}),button("Return to downtown",()=>{mode="downtown";render();focusTitle();}),button("Return to town map",()=>{mode="explore";render();focusTitle();}));
}

function furnitureArt(id){
 const svg=document.createElementNS("http://www.w3.org/2000/svg","svg");svg.setAttribute("viewBox","0 0 100 90");svg.setAttribute("aria-hidden","true");svg.classList.add("furniture-art");
 const pieces={plant:'<path d="M49 57V20M49 42Q15 43 16 15Q45 12 49 42M49 34Q80 36 83 9Q54 8 49 34" stroke="#47765c" stroke-width="4" fill="#8db18a"/><path d="M29 55H72L65 83H36Z" fill="#b98260" stroke="#805944" stroke-width="2"/>',art:'<rect x="9" y="9" width="82" height="71" rx="3" fill="#f1e5cc" stroke="#8b6c51" stroke-width="5"/><circle cx="68" cy="27" r="10" fill="#e7b76c"/><path d="M16 71L43 34L66 58L84 44V72Z" fill="#73978a"/>',lamp:'<path d="M50 35V80M29 82H71" stroke="#695c50" stroke-width="5" stroke-linecap="round"/><path d="M30 11H70L83 43H17Z" fill="#e7c179" stroke="#8c7149" stroke-width="2"/>',rug:'<rect x="8" y="20" width="84" height="51" rx="8" fill="#997c9e" stroke="#634d70" stroke-width="3"/><path d="M18 30H82V61H18Z" fill="none" stroke="#e5d5b9" stroke-width="3"/><path d="M50 32L65 45L50 59L35 45Z" fill="#e5d5b9"/>'};svg.innerHTML=pieces[id]||"";return svg;
}
