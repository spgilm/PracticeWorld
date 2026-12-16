/**
 * Personal venue rendering: apartment, gardening, bowling, creative studio, pets, events and memories. The shell owns session state.
 * Classic deferred script: definitions are loaded before app.js; shell state is read only when called.
 */
"use strict";

/**
 * Open a personal venue without resetting the shared personal world.
 * @param {string} id Authored personal room identifier.
 * @returns {void} Changes personalRoom/mode, clears the room-local draft and renders.
 */
function companionNookControls(state,apply){
 const root=el("section",undefined,"companion-nook");root.setAttribute("aria-label","Companion resting place");
 const selected=personalWorld.companionNooks[state.petNook]||personalWorld.companionNooks.none;
 const preview=el("div",undefined,"companion-nook-preview");const symbol=el("span",selected.symbol);symbol.setAttribute("aria-hidden","true");preview.append(symbol,el("span","Resting place: "+selected.label));
 const choices=el("div",undefined,"grid");for(const [id,nook] of Object.entries(personalWorld.companionNooks)){const b=button(nook.label,()=>apply(id));b.dataset.nookAction=id;b.dataset.scan="true";b.setAttribute("aria-pressed",String((state.petNook||"none")===id));choices.append(b);}
 root.append(el("h3","Make a resting place"),preview,choices);return root;
}
function chooseCompanionNook(id){personal=personalWorld.transition(personal,{type:"petNook",id});render();restoreFeatureActionFocus(screen,"[data-nook-action]","nookAction",id,focusTitle);}
function openPersonal(id){personalRoom=id;personalPaused=false;personalDraft=[];mode="personal";render();focusTitle();}
/**
 * Render the selected personal venue and its native controls.
 * @returns {void} Replaces panel; bound actions update the shared world and optional visual effects.
 */
function renderPersonal(){
 const titles={apartment:"My apartment",garden:"Community garden",bowling:"Bowling lounge",studio:"Creative studio",pets:"Pet lounge",festival:"Community events",album:"Adventure album"},p=panel(titles[personalRoom]);
 const back=()=>{personalPaused=false;personalDraft=[];returnFromVenue();};
 const act=(type,id,extra={})=>{const focusKey=personalRoom==="festival"?document.activeElement?.dataset.festivalAction:null;personal=personalWorld.transition(personal,{type,id,...extra});if(type==="outfit")syncAvatar(avatarKit.update(avatarProfile,"outfit",id));render();if(focusKey)restoreFeatureActionFocus(screen,"[data-festival-action]","festivalAction",focusKey,focusTitle);else focusTitle();if(type==="roll"&&!reduceMotion&&!matchMedia("(prefers-reduced-motion: reduce)").matches){const ball=screen.querySelector(".bowling-ball");ball?.animate([{transform:"translate(0,0)"},{transform:"translate("+({left:-55,center:0,right:55}[id])+"px,-65px) scale(.65)"}],{duration:personal.rollPower==="gentle"?700:450,easing:"ease-out"});}};
 if(personalPaused){p.append(el("p","Take as much time as you need."),button("Resume play",()=>{personalPaused=false;render();focusTitle();}),button("Return to town",back));return;}
 p.append(el("p","Town wallet: $"+personal.wallet));
 const scene=el("section",undefined,"personal-scene theme-"+personal.theme);scene.setAttribute("aria-label",titles[personalRoom]+" illustration");
 const board=el("div",undefined,"grid");
 const add=(label,fn,pressed)=>{const b=button(label,fn,"primary");b.dataset.scan="true";if(pressed!==undefined)b.setAttribute("aria-pressed",String(pressed));board.append(b);return b;};
 if(personalRoom==="apartment"){
 scene.append(recreationArt("apartment"));scene.append(characterIllustration("Player","waiting",personal.outfit));const display=el("div",undefined,"personal-decor"),zones={};for(const row of ["back","front"])for(const slot of ["left","middle","right"]){const zone=el("div",undefined,"furniture-zone");zone.dataset.zone=row+"-"+slot;zone.setAttribute("aria-label",row+" "+slot);zone.append(el("small",row+" "+slot));zones[row+"-"+slot]=zone;display.append(zone);}
 for(const [id,label,icon] of personalWorld.decor){if(personal.decor.includes(id)){const item=el("div",undefined,"apartment-furniture");item.append(furnitureArt(id),el("span",label));item.dataset.slot=personal.positions[id]||"middle";item.dataset.depth=personal.depths[id]||"back";zones[item.dataset.depth+"-"+item.dataset.slot].append(item);for(const slot of ["left","middle","right"])add("Move "+label+" "+slot,()=>act("position",id,{slot}),item.dataset.slot===slot);for(const row of ["back","front"])add("Move "+label+" to "+row,()=>act("depth",id,{row}),item.dataset.depth===row);}add((personal.decor.includes(id)?"Remove ":"Display ")+label,()=>act("decor",id),personal.decor.includes(id));}
 display.classList.add("furniture-layout");scene.append(display);add("Reset furniture positions",()=>act("resetPlacement"));add("Open my kitchen cupboard",()=>openMarketPlay("pantry"));add("My morning at home",()=>openConnectedJourney("home-routine",true));for(const id of personalWorld.outfits)add(id+" outfit",()=>act("outfit",id),personal.outfit===id);for(const id of personalWorld.themes)add(id+" room theme",()=>act("theme",id),personal.theme===id);
 }else if(personalRoom==="garden"){
 scene.classList.add("interactive-garden");const pots=el("div",undefined,"garden-pot-grid");for(const id of personalWorld.crops){const stage=personal.garden[id],action=stage===undefined?"Plant":stage<2?"Water":"Harvest",type=action.toLowerCase();const pot=add(action+" "+id,()=>act(type,id));pot.classList.add("world-tile","garden-pot-button","tone-mint");pot.prepend(gardenPlantArt(id,stage));pot.append(el("small",stage===undefined?"Empty pot":stage===0?"Seedling":stage===1?"Growing":"Ready to harvest"));pot.setAttribute("aria-label",action+" "+id);pots.append(pot);}scene.append(pots);const choices=el("details",undefined,"learner-more");choices.append(el("summary","Change my garden"));for(const id of personalWorld.crops){if(Object.hasOwn(personal.garden,id)){const b=button("Remove "+id,()=>act("removePlant",id));b.dataset.scan="true";choices.append(b);}}scene.append(choices,el("p","You can enjoy your plants at any stage. Nothing needs to be harvested."));
 }else if(personalRoom==="bowling"){
 const pins=el("div",undefined,"bowling-pins illustrated-pins");for(let i=0;i<10;i++){const slot=el("span",undefined,"bowling-pin-slot");slot.dataset.standing=String(personal.standing.includes(i));slot.setAttribute("aria-hidden","true");if(personal.standing.includes(i)){const pin=document.createElementNS("http://www.w3.org/2000/svg","svg");pin.setAttribute("viewBox","0 0 36 72");pin.innerHTML='<path d="M13 4Q5 15 13 24L8 48Q1 68 18 68Q35 68 28 48L23 24Q31 15 23 4Z" fill="#fff8e8" stroke="#284567" stroke-width="2"/><path d="M12 23H24M11 29H25" stroke="#e66d71" stroke-width="4"/>';slot.append(pin);}pins.append(slot);}const ball=el("div","●","bowling-ball");ball.setAttribute("aria-hidden","true");scene.append(pins,ball,el("p",personal.pins+" pins standing"),el("p","Roll strength: "+personal.rollPower));add("Gentle roll",()=>act("rollPower","gentle"),personal.rollPower==="gentle");add("Standard roll",()=>act("rollPower","standard"),personal.rollPower==="standard");for(const id of ["left","center","right"])add("Roll "+id,()=>act("roll",id)).disabled=!personal.pins;add("Reset lane",()=>act("resetLane"));
 }else if(personalRoom==="studio"){
 const canvas=el("div",undefined,"paint-canvas");canvas.setAttribute("aria-label","Painting canvas");
 personal.painting.forEach((color,cell)=>{const b=button("Paint tile "+(cell+1)+" ("+color+")",()=>act("paint",null,{cell,color:paintColor}),"paint-tile paint-"+color);b.dataset.scan="true";canvas.append(b);});scene.append(canvas);
 for(const color of personalWorld.palette)add("Choose "+color,()=>{paintColor=color;render();focusTitle();},paintColor===color);
 add("Clear painting",()=>act("clearPainting"));add("Save painting to gallery",()=>{rec=recreation.transition(rec,{type:"saveArt",tiles:personal.painting});announce("Painting saved to your gallery.");});
 }else if(personalRoom==="pets"){
 if(personal.pet){scene.classList.add("companion-space","companion-"+personal.petSpot);scene.append(recreationArt(personal.pet==="cat"?"pet":personal.pet),el("p","Companion space: "+personal.petSpot));for(const [id,label] of [["sage","Garden space"],["ocean","Ocean space"],["sand","Cozy space"]])add(label,()=>act("petSpot",id),personal.petSpot===id);}scene.append(el("div",personal.pet?({cat:"🐈",dog:"🐕",rabbit:"🐇"}[personal.pet])+" "+personal.pet:"Choose a fictional companion, or just visit.","pet-display"));
 if(personal.pet)scene.append(companionNookControls(personal,chooseCompanionNook));
 if(personal.petAction)scene.append(el("p",({play:"Your companion played with you.",brush:"You gently brushed your companion.",rest:"Your companion is resting.",chase:"Your companion played with a ribbon.",watch:"You and your companion are watching the view."})[personal.petAction]));
 for(const id of personalWorld.pets)add("Choose "+id,()=>act("pet",id),personal.pet===id);
 if(personal.pet){for(const id of ["play","brush","rest"])add(id+" with companion",()=>act("petAction",id));add("Play with a ribbon",()=>act("petAction","chase"));add("Watch the view together",()=>act("petAction","watch"));add("No companion",()=>act("pet",null));}
 }else if(personalRoom==="festival"){
 scene.append(characterIllustration("Morgan","waiting"),el("p",personal.event||"Morgan: Would you like to explore a community event?"));
 for(const id of personalWorld.events)add(id,()=>act("event",id),personal.event===id).dataset.festivalAction="event:"+id;
 if(personal.event){const moments=personalWorld.festivalMoments[personal.event],chosen=moments.find(m=>m.id===personal.eventMoment);const artwork=el("div",undefined,"festival-moment-art");artwork.setAttribute("aria-hidden","true");artwork.textContent=chosen?.symbol||"🎪";const description=chosen?.result||"Explore, relax or leave whenever you like.";scene.append(artwork,el("p",description));const hear=authoredLineButton("Hear about this event",description);hear.dataset.scan="true";board.append(hear);for(const moment of moments){const b=add(moment.label,()=>act("eventMoment",moment.id),personal.eventMoment===moment.id);b.dataset.festivalAction="moment:"+moment.id;const symbol=el("span",moment.symbol,"festival-choice-symbol");symbol.setAttribute("aria-hidden","true");b.prepend(symbol);}}
 add("Leave event",()=>act("event",null)).dataset.festivalAction="leave";for(const [id,label,price] of personalWorld.souvenirs){const owned=personal.souvenirs.includes(id);add(owned?label+" collected":"Buy "+label+" · $"+price,()=>act("souvenir",id)).disabled=owned||personal.wallet<price;}
 }else if(personalRoom==="album"){
 for(const id of personal.memories){scene.append(el("div",titles[id]||id,"memory-card"));add("Remove memory: "+titles[id],()=>act("forgetMemory",id));}
 for(const [id,label] of personalWorld.souvenirs.filter(i=>personal.souvenirs.includes(i[0])))scene.append(el("div","Souvenir: "+label,"memory-card"));
 if(!personal.memories.length)scene.append(el("p","Your album is empty. Save a memory whenever you visit a place you like."));
 }
 if(personalRoom==="garden")scene.append(el("p","Harvest collection: "+Object.entries(personal.harvests).map(([id,n])=>id+": "+n).join(", ")));
 if(personalWorld.memoryPlaces.includes(personalRoom))add("Save a memory",()=>act("memory",personalRoom),personal.memories.includes(personalRoom));
 p.append(scene,board);
 if(!guidedReturn){const mission=el("section");mission.append(el("h3","Optional plans"));for(const [id,label] of personalWorld.missions){const b=button(label,()=>act("mission",id));b.setAttribute("aria-pressed",String(personal.mission===id));mission.append(b);}mission.append(button("No plan",()=>act("mission",null)));p.append(mission);
 const comm=el("section");comm.append(el("h3","Communication board"));const msg=el("p",personalDraft.join(" ")||"Your message is empty.");msg.setAttribute("aria-live","polite");comm.append(msg);
 for(const [word,symbol] of A.board("all",personalWords)){const b=button(symbol+" "+word,()=>{if(personalDraft.length<24){personalDraft=[...personalDraft,word];render();focusTitle();}});b.dataset.scan="true";comm.append(b);}
 const input=el("input");input.maxLength=40;input.setAttribute("aria-label","Add my word");comm.append(input,button("Add my word",()=>{try{personalWords=A.addCustom(personalWords,input.value);render();focusTitle();}catch(e){announce(e.message);}}),button("Undo word",()=>{personalDraft=personalDraft.slice(0,-1);render();focusTitle();}),button("Clear message",()=>{personalDraft=[];render();focusTitle();}),button("Speak my message",()=>practiceAudio.readText(personalDraft.join(" "))));
 p.append(comm);}p.append(...manualScanControls(p),button("Take a break",()=>{personalPaused=true;render();focusTitle();}),button("Return to town",back),guidance("Play at your own pace. No score, timer or real money."));
}
