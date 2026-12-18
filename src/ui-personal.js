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
function openPersonal(id) {
  if (id === "laundry" && !personal.laundry) {
    personal = personalWorld.transition(personal, {
      type: "startLaundry",
      seed: Math.floor(Math.random() * 0x100000000)
    });
  }
  personalRoom = id;
  personalPaused = false;
  personalDraft = [];
  mode = "personal";
  render();
  focusTitle();
}

/** Apply the personal-world action before any optional bowling animation. */
function applyPersonalAction(type, id, extra = {}) {
  personal = personalWorld.transition(personal, {type, id, ...extra});
  if (type === "outfit") syncAvatar(avatarKit.update(avatarProfile, "outfit", id));
  render();
  focusTitle();
  if (type !== "roll" || reduceMotion || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const offset = {left: -55, center: 0, right: 55}[id] || 0;
  const ball = screen.querySelector(".bowling-ball");
  ball?.animate([
    {transform: "translate(0,0)"},
    {transform: "translate(" + offset + "px,-65px) scale(.65)"}
  ], {duration: personal.rollPower === "gentle" ? 700 : 450, easing: "ease-out"});
}

/**
 * Render the selected personal venue and its native controls.
 * @returns {void} Replaces panel; bound actions update the shared world and optional visual effects.
 */
function renderPersonal(){
 const titles = {
   round: practiceRounds.titles[personal.roundRoom],
   apartment: "My apartment", garden: "Community garden", bowling: "Bowling lounge",
   studio: "Creative studio", pets: "Pet lounge", festival: "Community events",
   album: "Adventure album", laundry: "Laundry room"
 };
 const p = panel(titles[personalRoom]);
 const roundActive = isPracticeRoundActive();
 const back = () => {
   if (roundActive) personal = {...personal, roundOrigin: null};
   else personalPaused = false;
   personalDraft = [];
   returnFromVenue();
 };
 const act = applyPersonalAction;
 if (roundActive ? isPracticeRoundPaused() : personalPaused) {
   const resume = button("Resume play", () => {
     if (roundActive) setPracticeRoundPaused(false);
     else personalPaused = false;
     render();
     if (roundActive) focusRoundInstruction();
     else focusTitle();
   });
   const town = button("Return to town", back);
   p.append(el("p", "Take as much time as you need."), resume);
   if (roundActive) {
     const previous = button("Back to previous activity", leavePracticeRound);
     for (const control of [resume, previous, town]) control.dataset.scan = "true";
     p.append(previous, town, roundHelpControl(), ...manualScanControls(p));
   } else p.append(town);
   return;
 }
 p.append(el("p","Town wallet: $"+personal.wallet));
 const scene=el("section",undefined,"personal-scene theme-"+personal.theme);scene.setAttribute("aria-label",titles[personalRoom]+" illustration");
 const board=el("div",undefined,"grid");
 const add=(label,fn,pressed)=>{const b=button(label,fn,"primary");b.dataset.scan="true";if(pressed!==undefined)b.setAttribute("aria-pressed",String(pressed));board.append(b);return b;};
 const roomRenderers = {
   round: renderPracticeRound,
   apartment: renderPersonalApartment,
   garden: renderPersonalGarden,
   bowling: renderPersonalBowling,
   studio: renderPersonalStudio,
   pets: renderPersonalPets,
   festival: renderPersonalFestival,
   album: renderPersonalAlbum,
   laundry: renderPersonalLaundry
 };
 roomRenderers[personalRoom](scene,add,act,titles);
 if(personalWorld.memoryPlaces.includes(personalRoom))add("Save a memory",()=>act("memory",personalRoom),personal.memories.includes(personalRoom));
 p.append(scene,board);
 if(!guidedReturn){const mission=el("section");mission.append(el("h3","Optional plans"));for(const [id,label] of personalWorld.missions){const b=button(label,()=>act("mission",id));b.setAttribute("aria-pressed",String(personal.mission===id));mission.append(b);}mission.append(button("No plan",()=>act("mission",null)));p.append(mission);
 const comm=el("section");comm.append(el("h3","Communication board"));const msg=el("p",personalDraft.join(" ")||"Your message is empty.");msg.setAttribute("aria-live","polite");comm.append(msg);
 for(const [word,symbol] of A.board("all",personalWords)){const b=button(symbol+" "+word,()=>{if(personalDraft.length<24){personalDraft=[...personalDraft,word];render();focusTitle();}});b.dataset.scan="true";comm.append(b);}
 const input=el("input");input.maxLength=40;input.setAttribute("aria-label","Add my word");comm.append(input,button("Add my word",()=>{try{personalWords=A.addCustom(personalWords,input.value);render();focusTitle();}catch(e){announce(e.message);}}),button("Undo word",()=>{personalDraft=personalDraft.slice(0,-1);render();focusTitle();}),button("Clear message",()=>{personalDraft=[];render();focusTitle();}),button("Speak my message",()=>practiceAudio.readText(personalDraft.join(" "))));
 p.append(comm);}
 const pauseControl = button("Take a break", pausePracticeSession);
 const townControl = button("Return to town", back);
 if (roundActive) {
   pauseControl.dataset.scan = "true";
   townControl.dataset.scan = "true";
 }
 p.append(...manualScanControls(p), pauseControl, townControl, guidance("Play at your own pace. No score, timer or real money."));
}

/** Render apartment from committed personal-world state; actions are provided by the venue shell. */
function renderPersonalApartment(scene,add,act){
 for (const room of Object.keys(practiceRounds.titles)) {
   roundEntrance(room, add);
 }
 scene.append(recreationArt("apartment"));scene.append(characterIllustration("Player","waiting",personal.outfit));const display=el("div",undefined,"personal-decor"),zones={};for(const row of ["back","front"])for(const slot of ["left","middle","right"]){const zone=el("div",undefined,"furniture-zone");zone.dataset.zone=row+"-"+slot;zone.setAttribute("aria-label",row+" "+slot);zone.append(el("small",row+" "+slot));zones[row+"-"+slot]=zone;display.append(zone);}
 for(const [id,label,icon] of personalWorld.decor){if(personal.decor.includes(id)){const item=el("div",undefined,"apartment-furniture");item.append(furnitureArt(id),el("span",label));item.dataset.slot=personal.positions[id]||"middle";item.dataset.depth=personal.depths[id]||"back";zones[item.dataset.depth+"-"+item.dataset.slot].append(item);for(const slot of ["left","middle","right"])add("Move "+label+" "+slot,()=>act("position",id,{slot}),item.dataset.slot===slot);for(const row of ["back","front"])add("Move "+label+" to "+row,()=>act("depth",id,{row}),item.dataset.depth===row);}add((personal.decor.includes(id)?"Remove ":"Display ")+label,()=>act("decor",id),personal.decor.includes(id));}
 display.classList.add("furniture-layout");scene.append(display);add("Open my kitchen cupboard",()=>openMarketPlay("pantry"));add("Practice laundry",()=>openPersonal("laundry"));for(const id of personalWorld.outfits)add(id+" outfit",()=>act("outfit",id),personal.outfit===id);for(const id of personalWorld.themes)add(id+" room theme",()=>act("theme",id),personal.theme===id);

}

/** Render garden from committed personal-world state; actions are provided by the venue shell. */
function renderPersonalGarden(scene,add,act){
 scene.classList.add("interactive-garden");
 const pots=el("div",undefined,"garden-pot-grid");
 for(const id of personalWorld.crops){
  const stage=personal.garden[id];
  const action=stage===undefined?"Plant":stage<2?"Water":"Harvest";
  const description=stage===undefined?"Empty pot":stage===0?"Seedling":stage===1?"Growing":"Ready to harvest";
  const pot=add(action+" "+id,()=>act(action.toLowerCase(),id));
  pot.classList.add("world-tile","garden-pot-button","tone-mint");
  pot.prepend(gardenPlantArt(id,stage));
  pot.append(el("small",description));
  pot.setAttribute("aria-label",action+" "+id);
  pots.append(pot);
 }
 scene.append(pots);
 const water=add("Water all growing plants",()=>act("waterGarden",null));
 water.disabled=personalWorld.growingCrops(personal).length===0;
 scene.append(renderGardenCollection(personal));
}

/** Render harvest history without mutating or consuming the player's collection. */
function renderGardenCollection(state){
 const collection=el("section",undefined,"market-container");
 collection.append(el("h3","Harvest collection"));
 const entries=Object.entries(state.harvests);
 if(entries.length){
  const summary=el("p","Harvest collection: "+entries.map(([id,n])=>id+": "+n).join(", "));
  summary.setAttribute("role","status");
  collection.append(summary);
 }
 const items=el("div",undefined,"market-object-grid");
 for(const id of personalWorld.crops){
  const count=state.harvests[id]||0;
  if(!count)continue;
  const card=el("div",undefined,"garden-pot-button");
  card.append(gardenPlantArt(id,2),el("p",id+" × "+count));
  items.append(card);
 }
 if(!items.children.length)collection.append(el("p","Your harvested plants will appear here."));
 else collection.append(items);
 return collection;
}

/** Render bowling from committed personal-world state; actions are provided by the venue shell. */
function renderPersonalBowling(scene,add,act){
 const pins=el("div",undefined,"bowling-pins illustrated-pins");for(let i=0;i<10;i++){const slot=el("span",undefined,"bowling-pin-slot");slot.dataset.standing=String(personal.standing.includes(i));slot.setAttribute("aria-hidden","true");if(personal.standing.includes(i)){const pin=document.createElementNS("http://www.w3.org/2000/svg","svg");pin.setAttribute("viewBox","0 0 36 72");pin.innerHTML='<path d="M13 4Q5 15 13 24L8 48Q1 68 18 68Q35 68 28 48L23 24Q31 15 23 4Z" fill="#fff8e8" stroke="#284567" stroke-width="2"/><path d="M12 23H24M11 29H25" stroke="#e66d71" stroke-width="4"/>';slot.append(pin);}pins.append(slot);}const ball=el("div","●","bowling-ball");ball.setAttribute("aria-hidden","true");scene.append(pins,ball,el("p",personal.pins+" pins standing"),el("p","Roll strength: "+personal.rollPower));add("Gentle roll",()=>act("rollPower","gentle"),personal.rollPower==="gentle");add("Standard roll",()=>act("rollPower","standard"),personal.rollPower==="standard");for(const id of ["left","center","right"])add("Roll "+id,()=>act("roll",id)).disabled=!personal.pins;add("Reset lane",()=>act("resetLane"));

}

/** Render studio from committed personal-world state; actions are provided by the venue shell. */
function renderPersonalStudio(scene, add, act) {
  const canvas = el("div", undefined, "paint-canvas");
  canvas.setAttribute("aria-label", "Painting canvas");
  personal.painting.forEach((color, cell) => {
    const tile = button("Paint tile " + (cell + 1) + " (" + color + ")",
      () => act("paint", null, {cell, color: paintColor}), "paint-tile paint-" + color);
    tile.dataset.scan = "true";
    canvas.append(tile);
  });
  scene.append(canvas);

  for (const color of personalWorld.palette) {
    add("Choose " + color, () => {
      paintColor = color;
      render();
      focusTitle();
    }, paintColor === color);
  }
  add("Clear painting", () => act("clearPainting"));
  add("Save painting to gallery", () => {
    rec = recreation.transition(rec, {type: "saveArt", tiles: personal.painting});
    announce("Painting saved to your gallery.");
  });
  add("Open art gallery", () => openRecreation("gallery"));
}

/** Render pets from committed personal-world state; actions are provided by the venue shell. */
function renderPersonalPets(scene,add,act){
 if(personal.pet)scene.append(recreationArt(personal.pet==="cat"?"pet":personal.pet));scene.append(el("div",personal.pet?({cat:"🐈",dog:"🐕",rabbit:"🐇"}[personal.pet])+" "+personal.pet:"Choose a fictional companion, or just visit.","pet-display"));
 if(personal.petAction)scene.append(el("p",({play:"Your companion played with you.",brush:"You gently brushed your companion.",rest:"Your companion is resting."})[personal.petAction]));
 for(const id of personalWorld.pets)add("Choose "+id,()=>act("pet",id),personal.pet===id);
 if(personal.pet){for(const id of ["play","brush","rest"])add(id+" with companion",()=>act("petAction",id));add("No companion",()=>act("pet",null));}

}

/** Render festival from committed personal-world state; actions are provided by the venue shell. */
function renderPersonalFestival(scene,add,act){
 scene.append(characterIllustration("Morgan","waiting"),el("p",personal.event||"Morgan: Would you like to explore a community event?"));
 for(const id of personalWorld.events)add(id,()=>act("event",id),personal.event===id);
 add("Leave event",()=>act("event",null));for(const [id,label,price] of personalWorld.souvenirs){const owned=personal.souvenirs.includes(id);add(owned?label+" collected":"Buy "+label+" · $"+price,()=>act("souvenir",id)).disabled=owned||personal.wallet<price;}

}

/** Render album from committed personal-world state; actions are provided by the venue shell. */
function renderPersonalAlbum(scene,add,act,titles){
 for(const id of personal.memories){scene.append(el("div",titles[id]||id,"memory-card"));add("Remove memory: "+titles[id],()=>act("forgetMemory",id));}
 for(const [id,label] of personalWorld.souvenirs.filter(i=>personal.souvenirs.includes(i[0])))scene.append(el("div","Souvenir: "+label,"memory-card"));
 if(!personal.memories.length)scene.append(el("p","Your album is empty. Save a memory whenever you visit a place you like."));
}

/** Laundry uses the personal venue's pause, communication and scan controls. */
function renderPersonalLaundry(scene, add, act) {
 roundEntrance("laundry", add);
 const state = personal.laundry;
 const action = (type, id) => act("laundry", null, {action: {type, id}});
 const status = el("p", state.notice, "reply");
 status.setAttribute("role", "status");
 scene.append(laundryRoomIllustration(state.stage), status);
 const hint = el("p", "", "optional-guidance");
 hint.setAttribute("role", "status");
 add("Show laundry hint", () => { hint.textContent = laundryHint(state); });
 scene.append(hint);
 const tile = (label, type, id, symbol, pressed) => {
  const control = add(label, () => action(type, id), pressed);
  control.classList.add("world-tile", "tone-mint");
  const art = el("span", symbol);
  art.setAttribute("aria-hidden", "true");
  control.prepend(art);
  return control;
 };
 if (state.stage === "sort") {
  scene.append(el("h3", "Laundry basket"));
  for (const [id, label, icon, group] of personalWorld.laundryItems) {
   if (state.basket.includes(id)) tile("Select " + label + " — " + group, "select", id, icon, state.held === id);
   if (Object.hasOwn(state.sorted, id)) tile("Return " + label, "return", id, icon);
  }
  for (const group of personalWorld.laundryGroups) {
   tile("Sort into " + group, "sort", group, "🧺").disabled = !state.held;
   tile("Load " + group, "load", group, "▣").disabled = !!state.basket.length || !Object.values(state.sorted).includes(group);
  }
 } else if (state.stage === "wash") {
  scene.append(el("h3", "Simulated washing machine"), el("p", "Load: " + state.group));
  for (const group of personalWorld.laundryGroups) tile("Setting: " + group, "setting", group, "◉", state.setting === group);
  tile("Start simulated wash", "wash", null, "▣");
 } else if (state.stage === "dry") {
  tile("Dry simulated load", "dry", null, "☀");
 } else if (state.stage === "fold") {
  for (const [id, label, icon] of personalWorld.laundryItems) if (state.sorted[id] === state.group) tile("Fold " + label, "fold", id, icon);
 } else {
  tile("New guided basket", "new", "guided", "🧺");
  tile("New mixed basket", "new", "mixed", "🧺");
 }
 scene.append(el("p", "Folded garments: " + state.folded.length), el("p", "Fictional practice only. Follow real garment and appliance instructions outside this activity."));
 add("Return to apartment", () => openPersonal("apartment"));
}

/** Describe the next available step without changing the practice basket. */
function laundryHint(state) {
  if (state.stage === "sort") {
    if (state.held) {
      const garment = personalWorld.laundryItems.find(item => item[0] === state.held);
      return "Match the selected garment to " + garment[3] + ".";
    }
    return state.basket.length ? "Choose a garment and read its practice care label." : "Choose a sorted load.";
  }
  if (state.stage === "wash") return "Choose the " + state.group + " setting.";
  if (state.stage === "dry") return "Choose to dry the simulated load.";
  if (state.stage === "fold") return "Fold each garment in the current load.";
  return "Start another basket or return to your apartment.";
}

/** Decorative room art; native controls provide every available interaction. */
function laundryRoomIllustration(stage) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 320 150");
  svg.setAttribute("width", "100%");
  svg.setAttribute("aria-hidden", "true");
  const active = stage === "wash" || stage === "dry";
  svg.innerHTML = '<rect width="320" height="150" rx="12" fill="#e4f2fa"/><path d="M0 115H320V150H0Z" fill="#d7c5a9"/><rect x="115" y="22" width="90" height="112" rx="8" fill="#fff" stroke="#284567" stroke-width="3"/><circle cx="160" cy="85" r="32" fill="' + (active ? '#90cfe8' : '#cbdce6') + '" stroke="#284567" stroke-width="4"/><circle cx="185" cy="38" r="6" fill="#458b78"/><path d="M20 85H92L83 132H29Z" fill="#efbf75" stroke="#795b39" stroke-width="3"/><path d="M35 92V124M50 92V124M65 92V124M80 92V124" stroke="#795b39" stroke-width="2"/><rect x="225" y="94" width="75" height="12" rx="4" fill="#a5c5df"/><rect x="230" y="81" width="65" height="12" rx="4" fill="#d7b5e7"/><rect x="235" y="68" width="55" height="12" rx="4" fill="#9ed6b5"/>';
  return svg;
}
