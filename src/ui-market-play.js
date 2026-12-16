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
 const act=applyMarketAction;
 const visit=room=>{marketRoom=room;render();focusTitle();};
 if(marketGame.paused){p.append(el("p","Everything will be here when you are ready."),button("Keep playing",()=>act("resume"),"primary"),button("Leave activity",leave));return;}
 const intro=el("div",undefined,"cafe-play-welcome");intro.append(marketRoom==="pet"?recreationArt(marketGame.pet==="cat"?"pet":marketGame.pet||"pet"):worldMorgan(),el("p",({shop:"Choose food you like. Tap a shelf item to put it in your basket.",pantry:"Your groceries are here! Choose what to take on a picnic.",picnic:"Spread out your picnic, or put things back in your cupboard.",pet:"Choose a companion and something to play with. Your pet can rest whenever you want."})[marketRoom]));p.append(intro);
 const renderers={shop:renderMarketShop,pantry:renderMarketPantry,picnic:renderMarketPicnic,pet:renderMarketCompanion};
 renderers[marketRoom](p,act,visit);
 p.append(...manualScanControls(p),button("Take a break",()=>act("pause")),button("Leave activity",leave),guidance("Fictional free play. No real purchases or required tasks."));
}

/** Create the native object grid and stable focus identities for one room render. */
function marketObjectBoard(){
 const board=el("div",undefined,"market-object-grid");
 const add=(label,fn,art)=>{const b=button(label,fn,"world-tile tone-"+["sky","sun","mint","lilac","rose"][board.children.length%5]);b.dataset.scan="true";b.dataset.marketAction=label;if(art)b.prepend(art);board.append(b);return b;};
 return {board,add};
}
/** Render inventory counts from a single traversal; catalogue order remains authoritative. */
function renderMarketInventory(list,label,type,act){
 const section=el("section",undefined,"market-container");section.append(el("h3",label));const items=el("div",undefined,"market-object-grid");const counts=new Map();for(const id of list)counts.set(id,(counts.get(id)||0)+1);if(!list.length)section.append(el("p","Empty"));for(const [id,name,,art] of marketPlay.goods){const count=counts.get(id)||0;if(!count)continue;const b=button((type==="remove"?"Return ":type==="pack"?"Pack ":"Unpack ")+name+" ("+count+")",()=>act(type,id),"world-tile tone-mint");b.prepend(foodArt(art));b.dataset.scan="true";b.dataset.marketAction=type+id;b.disabled=type==="remove"&&marketGame.review;items.append(b);}section.append(items);return section;
}

/** Render the shelf and transactional checkout. */
function renderMarketShop(p,act,visit){
 const {board,add}=marketObjectBoard();
  const total=marketPlay.total(marketGame);
  const status=el("p","Town wallet: $"+personal.wallet+" · Basket: $"+total,"market-wallet");status.setAttribute("role","status");p.append(status,el("p",marketGame.notice,"reply"));
  if(!marketGame.review){p.append(el("h3","Food shelf"));for(const [id,name,price,art] of marketPlay.goods)add("Add "+name+" · $"+price,()=>act("add",id),foodArt(art)).disabled=marketGame.basket.length>=8;p.append(board);}
  p.append(renderMarketInventory(marketGame.basket,"Your basket","remove",act));
  if(marketGame.review){p.append(button("Pay $"+total,()=>{const result=marketPlay.checkout(marketGame,personal,personalWorld.purchase);marketGame=result.state;personal=result.world;if(result.accepted)visit("pantry");else{render();focusTitle();}},"primary"),button("Change basket",()=>act("back")));}
  else p.append(button("Review basket",()=>act("review"),"primary"));
  p.append(button("Visit my cupboard",()=>visit("pantry")));

}
/** Render inventory transfers without changing the wallet. */
function renderMarketPantry(p,act,visit){
  p.append(renderMarketInventory(marketGame.pantry,"Your cupboard","pack",act),renderMarketInventory(marketGame.picnic,"Picnic bag","unpack",act),button("Go to the park",()=>visit("picnic"),"primary"),button("Back to supermarket",()=>visit("shop")));

}
/** Render packed food and bounded picnic history. */
function renderMarketPicnic(p,act,visit){
  const mat=el("div",undefined,"picnic-mat");mat.append(recreationArt("photo"),renderMarketInventory(marketGame.picnic,"Picnic bag","unpack",act));p.append(mat);
  const spread=button("Spread out picnic",()=>act("serve"),"primary");spread.disabled=!marketGame.picnic.length;p.append(spread);
  const collection=el("section",undefined,"market-container");collection.append(el("h3","Picnics you made"));if(!marketGame.served.length)collection.append(el("p","Your picnic creations will appear here."));for(const meal of marketGame.served){const row=el("div",undefined,"cafe-serving-art");for(const id of meal)row.append(foodArt(id));collection.append(row,el("p",meal.join(", ")));}p.append(collection,button("Return to cupboard",()=>visit("pantry")));

}
/** Render optional companion choice, quick play and selected-toy interactions. */
function renderMarketCompanion(p,act){
 const {board,add}=marketObjectBoard();
 const quickNames={ball:"Play ball",brush:"Brush companion",blanket:"Rest together"};

  if(marketGame.pet){const scene=el("div",undefined,"pet-play-scene");const pet=recreationArt(marketGame.pet==="cat"?"pet":marketGame.pet);const response=el("p",({play:"Your companion played with the ball.",brush:"You brushed your companion.",rest:"Your companion is resting."})[marketGame.petPose]);response.setAttribute("role","status");scene.append(pet,response);if(marketGame.petToy){const item=el("div",marketPlay.petToys.find(t=>t[0]===marketGame.petToy)[2],"pet-held-item");item.setAttribute("aria-hidden","true");scene.append(item);const b=button("Use "+marketGame.petToy+" with companion",()=>act("interact"),"primary");b.dataset.scan="true";b.dataset.marketAction="use-toy";scene.append(b);}p.append(scene);}
  for(const id of ["cat","dog","rabbit"]){const b=add("Choose "+id,()=>act("pet",id),recreationArt(id==="cat"?"pet":id));b.setAttribute("aria-pressed",String(marketGame.pet===id));}p.append(board);
  if(marketGame.pet){const quick=el("div",undefined,"market-object-grid");for(const [id,label,icon] of marketPlay.petToys){const b=button(quickNames[id],()=>act("quickInteract",id),"world-tile tone-mint");const art=el("span",icon);art.setAttribute("aria-hidden","true");b.prepend(art);b.dataset.scan="true";b.dataset.marketAction="quick-"+id;b.disabled=!marketPlay.canQuickInteract(marketGame);quick.append(b);}p.append(el("h3","Play together"),quick);const toys=el("div",undefined,"grid");for(const [id,label,icon] of marketPlay.petToys){const b=button(icon+" "+label,()=>act("toy",id));b.setAttribute("aria-pressed",String(marketGame.petToy===id));b.dataset.scan="true";b.dataset.marketAction="toy-"+id;toys.append(b);}p.append(el("h3","Choose a toy or care item"),toys,button("No companion",()=>act("pet",null)));}
}

/** Commit one action, synchronize the shared pet, redraw, restore focus, then optionally animate. */
function applyMarketAction(type,id){
 const focused=document.activeElement?.dataset.marketAction;
 const petInteraction=type==="interact"||type==="quickInteract";
 marketGame=marketPlay.transition(marketGame,{type,id});
 if(type==="pet")personal=personalWorld.transition(personal,{type:"pet",id});
 if(petInteraction&&marketGame.pet)personal=personalWorld.transition(personal,{type:"petAction",id:marketGame.petPose});
 render();
 restoreFeatureActionFocus(screen,"[data-market-action]","marketAction",focused,focusTitle);
 if(petInteraction)animateMarketCompanion(marketGame.petPose);
}

/** Cosmetic feedback only; never changes companion state or blocks input. */
function animateMarketCompanion(pose){
 if(reduceMotion||matchMedia("(prefers-reduced-motion: reduce)").matches)return;
 const picture=screen.querySelector(".pet-play-scene .recreation-art");
 if(pose==="play")picture?.animate([{transform:"translateY(0)"},{transform:"translateY(-12px)"},{transform:"translateY(0)"}],{duration:440});
 else if(pose==="brush")picture?.animate([{transform:"rotate(0)"},{transform:"rotate(-2deg)"},{transform:"rotate(0)"}],{duration:400});
}
