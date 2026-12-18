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
 const act=(type,id)=>{const key=id===undefined?type:type+":"+id;redrawFreePlay(screen,key,()=>{marketGame=marketPlay.transition(marketGame,{type,id});if(type==="pet")personal=personalWorld.transition(personal,{type:"pet",id});if(type==="interact"&&marketGame.pet)personal=personalWorld.transition(personal,{type:"petAction",id:marketGame.petPose});render();});if(type==="interact"&&!reduceMotion&&!matchMedia("(prefers-reduced-motion: reduce)").matches){const picture=screen.querySelector(".pet-play-scene .recreation-art");if(marketGame.petPose==="play")picture?.animate([{transform:"translateY(0)"},{transform:"translateY(-12px)"},{transform:"translateY(0)"}],{duration:440});else if(marketGame.petPose==="brush")picture?.animate([{transform:"rotate(0)"},{transform:"rotate(-2deg)"},{transform:"rotate(0)"}],{duration:400});}};
 const visit=room=>redrawFreePlay(screen,null,()=>{marketRoom=room;render();},false);
 if(marketGame.paused){p.append(el("p","Everything will be here when you are ready."),freePlayAction(button("Keep playing",()=>act("resume"),"primary"),"resume"),freePlayAction(button("Leave activity",leave),"leave"),freePlayScan(p));return;}
 const intro=el("div",undefined,"cafe-play-welcome");intro.append(marketRoom==="pet"?recreationArt(marketGame.pet==="cat"?"pet":marketGame.pet||"pet"):worldMorgan(),el("p",({shop:"Choose food you like. Tap a shelf item to put it in your basket.",pantry:"Your groceries are here! Choose what to take on a picnic.",picnic:"Spread out your picnic, or put things back in your cupboard.",pet:"Choose a companion and something to play with. Your pet can rest whenever you want."})[marketRoom]));p.append(intro);
 const board=el("div",undefined,"market-object-grid");
 const add=(label,fn,key,art)=>{const b=button(label,fn,"world-tile tone-"+["sky","sun","mint","lilac","rose"][board.children.length%5]);freePlayAction(b,key,true);if(art)b.prepend(art);board.append(b);return b;};
 const objects=(list,label,type)=>{const section=el("section",undefined,"market-container");section.append(el("h3",label));const items=el("div",undefined,"market-object-grid");if(!list.length)section.append(el("p","Empty"));for(const [id,name,,art] of marketPlay.goods){const count=list.filter(x=>x===id).length;if(!count)continue;const b=button((type==="remove"?"Return ":type==="pack"?"Pack ":"Unpack ")+name+" ("+count+")",()=>act(type,id),"world-tile tone-mint");b.prepend(foodArt(art));freePlayAction(b,type+":"+id,true);b.disabled=(type==="remove"&&marketGame.review)||(type==="pack"&&marketGame.picnic.length>=8);items.append(b);}section.append(items);return section;};
 if(marketRoom==="shop"){
  const status=el("p","Town wallet: $"+personal.wallet+" · Basket: $"+marketPlay.total(marketGame),"market-wallet");status.setAttribute("role","status");const notice=el("p",marketGame.notice,"reply");notice.setAttribute("role","status");p.append(status,notice);
  if(marketGame.basket.length>=8&&!marketGame.review)p.append(el("p","Basket full. Return an item or review your basket.","free-play-feedback"));
  if(!marketGame.review){p.append(el("h3","Food shelf"));for(const [id,name,price,art] of marketPlay.goods)add("Add "+name+" · $"+price,()=>act("add",id),"add:"+id,foodArt(art)).disabled=marketGame.basket.length>=8;p.append(board);}
  p.append(objects(marketGame.basket,"Your basket","remove"));
  const commands=el("div",undefined,"free-play-actions");commands.setAttribute("role","group");commands.setAttribute("aria-label","Basket actions");
  if(marketGame.review){commands.append(freePlayAction(button("Pay $"+marketPlay.total(marketGame),()=>{redrawFreePlay(screen,"pay",()=>{const result=marketPlay.checkout(marketGame,personal,personalWorld.purchase);marketGame=result.state;personal=result.world;if(result.accepted)marketRoom="pantry";render();},false);announce(marketGame.notice);},"primary"),"pay"),freePlayAction(button("Change basket",()=>act("back")),"back"));}
  else{const review=freePlayAction(button("Review basket",()=>act("review"),"primary"),"review");review.disabled=!marketGame.basket.length;commands.append(review);}
  commands.append(freePlayAction(button("Visit my cupboard",()=>visit("pantry")),"visit-pantry"));p.append(commands);
 }else if(marketRoom==="pantry"){
  const status=el("p","Picnic bag: "+marketGame.picnic.length+" of 8 items"+(marketGame.picnic.length>=8?". Bag full. Unpack an item or go to the park.":"."),"market-wallet");status.setAttribute("role","status");p.append(status,objects(marketGame.pantry,"Your cupboard","pack"),objects(marketGame.picnic,"Picnic bag","unpack"),freePlayAction(button("Go to the park",()=>visit("picnic"),"primary"),"visit-picnic"),freePlayAction(button("Back to supermarket",()=>visit("shop")),"visit-shop"));
 }else if(marketRoom==="picnic"){
  const mat=el("div",undefined,"picnic-mat");mat.append(recreationArt("photo"),objects(marketGame.picnic,"Picnic bag","unpack"));p.append(mat);
  const spread=button("Spread out picnic",()=>act("serve"),"primary");spread.disabled=!marketGame.picnic.length;p.append(freePlayAction(spread,"serve"));
  const collection=el("section",undefined,"market-container");collection.append(el("h3","Picnics you made"));if(!marketGame.served.length)collection.append(el("p","Your picnic creations will appear here."));for(const meal of marketGame.served){const row=el("div",undefined,"cafe-serving-art");for(const id of meal)row.append(foodArt(id));collection.append(row,el("p",meal.join(", ")));}p.append(collection,freePlayAction(button("Return to cupboard",()=>visit("pantry")),"visit-pantry"));
 }else{
  if(marketGame.pet){const scene=el("div",undefined,"pet-play-scene");const pet=recreationArt(marketGame.pet==="cat"?"pet":marketGame.pet);scene.append(pet,el("p",({play:"Your companion played with the ball.",brush:"You brushed your companion.",rest:"Your companion is resting."})[marketGame.petPose]));if(marketGame.petToy){const item=el("div",({ball:"⚾",brush:"🪮",blanket:"🧺"})[marketGame.petToy],"pet-held-item");item.setAttribute("aria-hidden","true");scene.append(item);const b=button("Use "+marketGame.petToy+" with companion",()=>act("interact"),"primary");freePlayAction(b,"interact",true);scene.append(b);}p.append(scene);}
  for(const id of ["cat","dog","rabbit"]){const b=add("Choose "+id,()=>act("pet",id),"pet:"+id,recreationArt(id==="cat"?"pet":id));b.setAttribute("aria-pressed",String(marketGame.pet===id));}p.append(board);
  if(marketGame.pet){const toys=el("div",undefined,"grid");for(const [id,label,icon] of [["ball","Ball","⚾"],["brush","Brush","🪮"],["blanket","Blanket","🧺"]]){const b=button(icon+" "+label,()=>act("toy",id));b.setAttribute("aria-pressed",String(marketGame.petToy===id));freePlayAction(b,"toy:"+id,true);toys.append(b);}p.append(el("h3","Choose a toy or care item"),toys,freePlayAction(button("No companion",()=>act("pet",null)),"pet:null"));}
 }
 p.append(freePlayScan(p),freePlayAction(button("Take a break",()=>act("pause")),"pause"),freePlayAction(button("Leave activity",leave),"leave"),guidance("Fictional free play. No real purchases or required tasks."));
}
