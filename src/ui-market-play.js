/**
 * ui-market-play.js — Supermarket, cupboard, picnic and companion play renderer. Calls the shared wallet and pet model; scene transitions preserve fictional session inventory.
 * See docs/ARCHITECTURE.md and docs/MODULE_REFERENCE.md for ownership.
 */
"use strict";
let marketGame=marketPlay.start(),marketRoom="shop",marketOrigin="learner-hub";
/**
 * Open a connected room and remember the originating mode.
 * @param {string} [room=shop] Shop, pantry, picnic or pet.
 * @returns {void} Synchronizes companion state when applicable, changes mode and renders.
 */
function openMarketPlay(room="shop"){marketOrigin=mode;marketRoom=room;if(room==="pet"){marketGame={...marketGame,pet:personal.pet,petPose:personal.petAction||"rest",petToy:null};}mode="market-play";render();focusTitle();}
/**
 * Render the connected market room from committed session state.
 * @returns {void} Replaces panel and binds native actions; checkout commits wallet and inventory together.
 */
function renderMarketPlay(){
 const titles={shop:"Town supermarket",pantry:"My kitchen cupboard",picnic:"Picnic in the park",pet:"Play with a pet"},p=panel(titles[marketRoom]);p.classList.add("market-play");
 const leave=()=>{marketGame=marketPlay.transition(marketGame,{type:"resume"});mode=marketOrigin;render();focusTitle();};
 const act=(type,id)=>{const focused=document.activeElement?.dataset.marketAction;const listOpen=!!screen.querySelector(".market-list-choices")?.open;marketGame=marketPlay.transition(marketGame,{type,id});if(type==="pet")personal=personalWorld.transition(personal,{type:"pet",id});if(type==="interact"&&marketGame.pet)personal=personalWorld.transition(personal,{type:"petAction",id:marketGame.petPose});render();if(listOpen){const details=screen.querySelector(".market-list-choices");if(details)details.open=true;}restoreFeatureActionFocus(screen,"[data-market-action]","marketAction",focused,focusTitle);if(type==="interact"&&!reduceMotion&&!matchMedia("(prefers-reduced-motion: reduce)").matches){const picture=screen.querySelector(".pet-play-scene .recreation-art");if(["play","chase"].includes(marketGame.petPose))picture?.animate([{transform:"translateY(0)"},{transform:"translateY(-12px)"},{transform:"translateY(0)"}],{duration:440});else if(marketGame.petPose==="brush")picture?.animate([{transform:"rotate(0)"},{transform:"rotate(-2deg)"},{transform:"rotate(0)"}],{duration:400});}};
 const visit=room=>{marketRoom=room;render();focusTitle();};
 if(marketGame.paused){p.append(el("p","Everything will be here when you are ready."),button("Keep playing",()=>act("resume"),"primary"),button("Leave activity",leave));return;}
 const intro=el("div",undefined,"cafe-play-welcome");intro.append(marketRoom==="pet"?recreationArt(marketGame.pet==="cat"?"pet":marketGame.pet||"pet"):worldMorgan(),el("p",({shop:"Choose food you like. Tap a shelf item to put it in your basket.",pantry:"Your groceries are here! Choose what to take on a picnic.",picnic:"Spread out your picnic, or put things back in your cupboard.",pet:"Choose a companion and something to play with. Your pet can rest whenever you want."})[marketRoom]));p.append(intro);
 const board=el("div",undefined,"market-object-grid");
 const add=(label,fn,id,art)=>{const b=button(label,fn,"world-tile tone-"+["sky","sun","mint","lilac","rose"][board.children.length%5]);b.dataset.scan="true";b.dataset.marketAction=label;if(art)b.prepend(art);board.append(b);return b;};
 const objects=(list,label,type)=>{const section=el("section",undefined,"market-container");section.append(el("h3",label));const items=el("div",undefined,"market-object-grid");if(!list.length)section.append(el("p","Empty"));for(const [id,name,,art] of marketPlay.goods){const count=list.filter(x=>x===id).length;if(!count)continue;const b=button((type==="remove"?"Return ":type==="pack"?"Pack ":"Unpack ")+name+" ("+count+")",()=>act(type,id),"world-tile tone-mint");b.prepend(foodArt(art));b.dataset.scan="true";b.dataset.marketAction=type+id;b.disabled=type==="remove"&&marketGame.review;items.append(b);}section.append(items);return section;};
 if(marketRoom==="shop"){
  const status=el("p","Town wallet: $"+personal.wallet+" · Basket: $"+marketPlay.total(marketGame),"market-wallet");status.setAttribute("role","status");p.append(status,el("p",marketGame.notice,"reply"));
  const plans=el("details",undefined,"learner-more market-list-choices");plans.open=marketGame.shoppingList!==null;plans.append(el("summary","Use a shopping list (optional)"));plans.querySelector("summary").dataset.scan="true";
  const planChoices=el("div",undefined,"grid");
  for(const [id,plan] of Object.entries(marketPlay.shoppingLists)){const b=button(plan.label,()=>act("shoppingList",id));b.dataset.scan="true";b.dataset.marketAction="list:"+id;b.setAttribute("aria-pressed",String(marketGame.shoppingList===id));planChoices.append(b);}
  const noList=button("No shopping list",()=>act("shoppingList",null));noList.dataset.scan="true";noList.dataset.marketAction="list:none";noList.setAttribute("aria-pressed",String(marketGame.shoppingList===null));planChoices.append(noList);plans.append(planChoices);p.append(plans);
  if(marketGame.shoppingList!==null){const list=el("section",undefined,"market-container");list.append(el("h3","My shopping list"),el("p","Use the list if you like. You can buy other items or leave."));const progress=marketPlay.listProgress(marketGame),grid=el("div",undefined,"market-object-grid");
   for(const item of progress){const card=el("div",undefined,"memory-card");card.append(foodArt(item.id),el("p",item.name),el("p",item.inBasket?"In basket":"Not in basket"));grid.append(card);}
   list.append(grid);const hear=authoredLineButton("Hear my shopping list",progress.map(item=>item.name+": "+(item.inBasket?"in basket":"not in basket")).join(". "));hear.dataset.scan="true";list.append(hear);p.append(list);}
  if(!marketGame.review){p.append(el("h3","Food shelf"));for(const [id,name,price,art] of marketPlay.goods)add("Add "+name+" · $"+price,()=>act("add",id),id,foodArt(art)).disabled=marketGame.basket.length>=8;p.append(board);}
  p.append(objects(marketGame.basket,"Your basket","remove"));
  if(marketGame.review){p.append(button("Pay $"+marketPlay.total(marketGame),()=>{const result=marketPlay.checkout(marketGame,personal,personalWorld.purchase);marketGame=result.state;personal=result.world;if(result.accepted)visit("pantry");else{render();focusTitle();}},"primary"),button("Change basket",()=>act("back")));}
  else p.append(button("Review basket",()=>act("review"),"primary"));
  p.append(button("Visit my cupboard",()=>visit("pantry")));
 }else if(marketRoom==="pantry"){
  p.append(objects(marketGame.pantry,"Your cupboard","pack"),objects(marketGame.picnic,"Picnic bag","unpack"),button("Go to the park",()=>visit("picnic"),"primary"),button("Back to supermarket",()=>visit("shop")));
 }else if(marketRoom==="picnic"){
  const mat=el("div",undefined,"picnic-mat");mat.append(recreationArt("photo"),objects(marketGame.picnic,"Picnic bag","unpack"));p.append(mat);
  const spread=button("Spread out picnic",()=>act("serve"),"primary");spread.disabled=!marketGame.picnic.length;p.append(spread);
  const collection=el("section",undefined,"market-container");collection.append(el("h3","Picnics you made"));if(!marketGame.served.length)collection.append(el("p","Your picnic creations will appear here."));for(const meal of marketGame.served){const row=el("div",undefined,"cafe-serving-art");for(const id of meal)row.append(foodArt(id));collection.append(row,el("p",meal.join(", ")));}p.append(collection,button("Return to cupboard",()=>visit("pantry")));
 }else{
  if(marketGame.pet){const scene=el("div",undefined,"pet-play-scene companion-space companion-"+personal.petSpot);const pet=recreationArt(marketGame.pet==="cat"?"pet":marketGame.pet);scene.append(pet,el("p",({play:"Your companion played with the ball.",brush:"You brushed your companion.",rest:"Your companion is resting.",chase:"Your companion played with the ribbon.",watch:"You and your companion are watching the view."})[marketGame.petPose]));if(marketGame.petToy){const item=el("div",({ball:"⚾",brush:"🪮",blanket:"🧺",ribbon:"🎀",window:"🪟"})[marketGame.petToy],"pet-held-item");item.setAttribute("aria-hidden","true");scene.append(item);const b=button("Use "+marketGame.petToy+" with companion",()=>act("interact"),"primary");b.dataset.scan="true";scene.append(b);const cancel=button("Put toy away",()=>act("toy",null));cancel.dataset.scan="true";scene.append(cancel);}p.append(scene);const spots=el("div",undefined,"grid");for(const [id,label] of [["sage","Garden space"],["ocean","Ocean space"],["sand","Cozy space"]]){const b=button(label,()=>{personal=personalWorld.transition(personal,{type:"petSpot",id});render();focusTitle();});b.dataset.scan="true";b.setAttribute("aria-pressed",String(personal.petSpot===id));spots.append(b);}p.append(spots,companionNookControls(personal,chooseCompanionNook));}
  for(const id of ["cat","dog","rabbit"]){const b=add("Choose "+id,()=>act("pet",id),id,recreationArt(id==="cat"?"pet":id));b.setAttribute("aria-pressed",String(marketGame.pet===id));}p.append(board);
  if(marketGame.pet){const toys=el("div",undefined,"grid");for(const [id,label,icon] of [["ball","Ball","⚾"],["brush","Brush","🪮"],["blanket","Blanket","🧺"],["ribbon","Ribbon","🎀"],["window","Watch the view","🪟"]]){const b=button(icon+" "+label,()=>act("toy",id));b.setAttribute("aria-pressed",String(marketGame.petToy===id));b.dataset.scan="true";toys.append(b);}p.append(el("h3","Choose a toy or care item"),toys,button("No companion",()=>act("pet",null)));}
 }
 p.append(...manualScanControls(p),button("Take a break",()=>act("pause")),button("Leave activity",leave),guidance("Fictional free play. No real purchases or required tasks."));
}
