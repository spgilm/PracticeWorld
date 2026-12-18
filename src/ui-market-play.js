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
function openMarketPlay(room = "shop") {
  marketOrigin = mode;
  marketRoom = room;
  if (room === "pet") {
    marketGame = {...marketGame, pet: personal.pet, petPose: personal.petAction || "rest", petToy: null};
  }
  if (room === "shift" && !marketGame.shift) beginMarketShift();
  mode = "market-play";
  render();
  focusTitle();
}

/** Choose a fresh seed only at explicit entry; subsequent orders advance it deterministically. */
function beginMarketShift() {
  const seed = Math.floor(Math.random() * 0x100000000);
  marketGame = marketPlay.transition(marketGame, {type: "startShift", seed});
}
/**
 * Render the connected market room from committed session state.
 * @returns {void} Replaces panel and binds native actions; checkout commits wallet and inventory together.
 */
function renderMarketPlay(){
 const titles={shop:"Town supermarket",pantry:"My kitchen cupboard",picnic:"Picnic in the park",pet:"Play with a pet",shift:"Supermarket employee practice"},p=panel(titles[marketRoom]);p.classList.add("market-play");
 const leave=()=>{marketGame=marketPlay.transition(marketGame,{type:"resume"});mode=marketOrigin;render();focusTitle();};
 const act=applyMarketAction;
 const visit=room=>{marketRoom=room;render();focusTitle();};
 if(marketGame.paused){p.append(el("p","Everything will be here when you are ready."),button("Keep playing",()=>act("resume"),"primary"),button("Leave activity",leave));return;}
 const intro=el("div",undefined,"cafe-play-welcome");intro.append(marketRoom==="pet"?recreationArt(marketGame.pet==="cat"?"pet":marketGame.pet||"pet"):worldMorgan(),el("p",({shop:"Choose food you like. Tap a shelf item to put it in your basket.",pantry:"Your groceries are here! Choose what to take on a picnic.",picnic:"Spread out your picnic, or put things back in your cupboard.",pet:"Choose a companion and something to play with. Your pet can rest whenever you want.",shift:"Stock shelves, collect a customer order and work at the till. Choose when to start or stop."})[marketRoom]));p.append(intro);
 const renderers={shop:renderMarketShop,pantry:renderMarketPantry,picnic:renderMarketPicnic,pet:renderMarketCompanion,shift:renderMarketShift};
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
  p.append(button("Practice as a store employee", () => {
    if (!marketGame.shift) beginMarketShift();
    visit("shift");
  }, "primary"));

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


// Employee practice shares the supermarket catalogue and session lifecycle.
const shiftShelfLabels = Object.freeze({bakery: "Bakery", chilled: "Chilled foods", produce: "Produce", drinks: "Drinks"});

function formatShiftMoney(cents) {
  return "$" + (cents / 100).toFixed(2);
}

function shiftProduct(id) {
  return marketPlay.goods.find(product => product[0] === id);
}

/** Commit a store action and restore focus to the equivalent available control. */
function applyShiftAction(type, id) {
  const focused = document.activeElement?.dataset.marketAction;
  marketGame = marketPlay.transition(marketGame, {type: "shift", action: {type, id}});
  render();
  restoreFeatureActionFocus(screen, "[data-market-action]", "marketAction", focused, focusTitle);
  announce(marketGame.shift.notice);
}

function shiftButton(label, type, id, disabled = false) {
  const control = button(label, () => applyShiftAction(type, id), "primary");
  control.dataset.scan = "true";
  control.dataset.marketAction = "shift-" + type + "-" + (id ?? "");
  control.disabled = disabled;
  return control;
}

/** Render one product per catalogue entry with a quantity and native action. */
function shiftProductGrid(list, verb, type, disabled = () => false) {
  const counts = new Map();
  for (const id of list) counts.set(id, (counts.get(id) || 0) + 1);
  const grid = el("div", undefined, "market-object-grid");
  for (const [id, label, , art] of marketPlay.goods) {
    const count = counts.get(id) || 0;
    if (!count) continue;
    const control = shiftButton(verb + " " + label + " (" + count + ")", type, id, disabled(id));
    control.classList.add("world-tile", "tone-mint");
    control.prepend(foodArt(art));
    grid.append(control);
  }
  if (!grid.children.length) grid.append(el("p", "Empty"));
  return grid;
}

function shiftItemsSummary(list) {
  return marketPlay.goods.flatMap(([id, label]) => {
    const count = list.filter(item => item === id).length;
    return count ? [label + " × " + count] : [];
  }).join(", ") || "Empty";
}

/** Draw shelf contents by department. The source list stays in catalogue order. */
function renderShiftShelves(shift, interactive = false) {
  const shelves = el("div", undefined, "shift-shelves");
  for (const [id, label] of Object.entries(shiftShelfLabels)) {
    const section = el("section", undefined, "market-container");
    section.append(el("h3", label));
    const stock = shift.shelf.filter(product => marketPlay.shiftSections[product] === id);
    if (interactive) {
      section.append(shiftProductGrid(stock, "Pick", "retrieve"));
    } else {
      for (const product of new Set(stock)) {
        const picture = foodArt(shiftProduct(product)[3]);
        section.append(picture, el("small", shiftProduct(product)[1] + " × " + stock.filter(item => item === product).length));
      }
      if (!stock.length) section.append(el("p", "Empty shelf"));
      section.append(shiftButton("Place in " + label, "place", id, !shift.held));
    }
    shelves.append(section);
  }
  return shelves;
}

function renderShiftStock(p, shift) {
  p.append(el("h3", "Delivery cart"), shiftProductGrid(shift.delivery, "Select", "hold", () => !!shift.held));
  if (shift.held) {
    const held = shiftProduct(shift.held);
    p.append(el("p", "Selected: " + held[1]), foodArt(held[3]), shiftButton("Return selected product", "returnHeld"));
  }
  p.append(el("h3", "Store shelves"), renderShiftShelves(shift));
  p.append(shiftButton("Request a delivery", "delivery", null, !!shift.delivery.length || !!shift.held || shift.shelf.length > 18));
  p.append(shiftButton("Serve next customer", "customer", null, !!shift.held || !shift.shelf.length), shiftButton("Prepare warehouse shipment", "shipment", null, !!shift.held || !shift.shelf.length));
}

function renderShiftPick(p, shift) {
  p.append(el("h3", shift.warehouse ? "Shipment manifest" : "Customer order"), el("p", shiftItemsSummary(shift.order)));
  p.append(el("h3", "Pick from shelves"), renderShiftShelves(shift, true));
  p.append(el("h3", "Order basket"), shiftProductGrid(shift.picked, "Return", "returnPicked"));
  p.append(shiftButton(shift.warehouse ? "Bring order to packing station" : "Bring order to checkout", "reviewOrder", null, shift.picked.length !== shift.order.length));
}

function renderShiftScan(p, shift) {
  p.append(el("h3", "Checkout counter"));
  const remaining = [...shift.picked];
  for (const id of shift.scanned) remaining.splice(remaining.indexOf(id), 1);
  p.append(shiftProductGrid(remaining, "Scan", "scan"));
  const subtotal = shift.scanned.reduce((sum, id) => sum + marketPlay.shiftPrice(id, shift.difficulty), 0);
  p.append(el("p", "Scanned total: " + formatShiftMoney(subtotal)));
  p.append(shiftButton("Accept customer payment", "payment", null, remaining.length !== 0));
}

/** Native denomination controls; all arithmetic remains in the domain model. */
function renderShiftChange(p, shift) {
  p.append(
    el("h3", "Cash register"),
    el("p", "Order total: " + formatShiftMoney(marketPlay.shiftTotal(shift))),
    el("p", "Customer pays: " + formatShiftMoney(shift.paid)),
    el("p", "Change selected: " + formatShiftMoney(marketPlay.selectedChange(shift)))
  );
  const till = el("div", undefined, "market-object-grid");
  for (const value of marketPlay.changeDenominations) {
    const label = value >= 100 ? formatShiftMoney(value) + " bill" : value + "¢ coin";
    const control = shiftButton("Add " + label, "addChange", value, shift.change.length >= 100);
    control.classList.add("world-tile", "tone-mint");
    const symbol = el("span", value >= 100 ? "💵" : "●", "object-icon");
    symbol.setAttribute("aria-hidden", "true");
    control.prepend(symbol);
    control.append(el("small", "Selected: " + shift.change.filter(item => item === value).length));
    control.setAttribute("aria-label", "Add " + label);
    till.append(control);
  }
  p.append(till, shiftButton("Undo change", "undoChange", null, !shift.change.length),
    shiftButton("Clear change", "clearChange", null, !shift.change.length),
    shiftButton("Give customer change", "finish"));
}

/** Hints are requested rather than automatically revealing an answer. */
function shiftHint(shift) {
  if (shift.stage === "stock" && shift.held) return "Look for the " + shiftShelfLabels[marketPlay.shiftSections[shift.held]] + " shelf.";
  if (shift.stage === "pick") return "Compare the " + (shift.warehouse ? "shipment manifest" : "customer order") + " with your basket. Return any unneeded items.";
  if (shift.stage === "pack") return "Pack each remaining product. You can unpack a product before dispatch." ;
  if (shift.stage === "scan") return "Scan every unit in the order before accepting payment.";
  if (shift.stage === "change") return "Subtract the order total from the payment. Change needed: " + formatShiftMoney(shift.paid - marketPlay.shiftTotal(shift)) + ".";
  return "Choose a delivery product or serve a customer when you are ready.";
}

function renderMarketShift(p, act, visit) {
  const shift = marketGame.shift;
  const notice = el("p", shift.notice, "reply");
  notice.setAttribute("role", "status");
  p.classList.add("employee-practice");
  p.append(roundEntrance("warehouse"), roundEntrance("cashier"));
  p.append(notice);
  if (["stock", "done"].includes(shift.stage)) {
    for (const [id, label] of [["simple", "Whole-dollar practice"], ["mixed", "Bills and coins practice"]]) {
      const control = shiftButton(label, "difficulty", id);
      control.setAttribute("aria-pressed", String(shift.difficulty === id));
      p.append(control);
    }
  }
  if (shift.stage === "stock") renderShiftStock(p, shift);
  else if (shift.stage === "pick") renderShiftPick(p, shift);
  else if (shift.stage === "scan") renderShiftScan(p, shift);
  else if (shift.stage === "pack") renderShiftPacking(p, shift);
  else if (shift.stage === "change") renderShiftChange(p, shift);
  else {
    p.append(el("h3", shift.warehouse ? "Shipment dispatched" : "Customer served"), shiftButton("Serve next customer", "customer", null, !shift.shelf.length),
      shiftButton("Prepare warehouse shipment", "shipment", null, !shift.shelf.length),
      shiftButton("Return to stocking", "stock"));
  }
  const hint = el("p", "", "optional-guidance");
  hint.setAttribute("role", "status");
  const show = button("Show task hint", () => { hint.textContent = shiftHint(shift); });
  show.dataset.scan = "true";
  p.append(show, hint);
  if (["pick", "scan", "change", "pack"].includes(shift.stage)) p.append(shiftButton(shift.warehouse ? "Cancel shipment" : "Cancel customer order", "cancelOrder"));
  p.append(button("Return to shopping", () => visit("shop")));
}

/** Render the packing station using the same illustrated product controls as picking. */
function renderShiftPacking(panel, shift) {
  const remaining = [...shift.picked];
  for (const id of shift.packed) remaining.splice(remaining.indexOf(id), 1);
  panel.append(el("h3", "Packing station"), el("p", "Manifest: " + shiftItemsSummary(shift.order)),
    shiftProductGrid(remaining, "Pack", "packUnit"), el("h3", "Shipment box"),
    shiftProductGrid(shift.packed, "Unpack", "unpackUnit"),
    shiftButton("Dispatch shipment", "dispatch", null, remaining.length !== 0));
}
