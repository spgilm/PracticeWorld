/**
 * ui-cafe-play.js — Illustrated ingredient stacking and interactive garden art. Native controls commit state before optional animation; restore focus after redraw.
 * See docs/ARCHITECTURE.md and docs/MODULE_REFERENCE.md for ownership.
 */
"use strict";
// Touchable illustrated ingredients and a visible, evolving plate.
/**
 * Draw an authored food or drink illustration.
 * @param {string} id Fixed ingredient/drink identifier.
 * @returns {SVGElement} Decorative art, not a control.
 */
function foodArt(id){
 const svg=document.createElementNS("http://www.w3.org/2000/svg","svg");svg.setAttribute("viewBox","0 0 150 90");svg.setAttribute("aria-hidden","true");svg.classList.add("food-art");
 const art={
 bread:'<path d="M20 72V41Q2 20 32 11Q75 -2 118 11Q148 20 130 41V72Q75 87 20 72Z" fill="#db9a59" stroke="#85552e" stroke-width="4"/><path d="M29 65V39Q16 21 39 19Q75 8 111 19Q134 21 121 39V65Q75 77 29 65Z" fill="#ffe5ad"/><g fill="#cfab73"><circle cx="52" cy="33" r="3"/><circle cx="95" cy="48" r="3"/><circle cx="66" cy="60" r="2"/></g>',
 cheese:'<path d="M12 20L124 12 143 65 26 79Z" fill="#ffd66b" stroke="#ae792e" stroke-width="4"/><g fill="#e8a73e"><circle cx="46" cy="38" r="8"/><circle cx="105" cy="29" r="7"/><circle cx="79" cy="61" r="9"/></g>',
 lettuce:'<path d="M12 46Q1 23 24 24Q28 4 49 19Q68 1 83 20Q106 3 116 24Q143 14 141 43Q156 63 128 71Q108 87 86 73Q63 90 44 73Q15 83 12 46Z" fill="#78c87b" stroke="#34744a" stroke-width="4"/><path d="M18 48Q75 33 131 49M75 43L49 25M75 43L103 25M75 43L60 66M75 43L100 66" stroke="#b6e7a6" stroke-width="5" fill="none"/>',
 tomato:'<ellipse cx="75" cy="46" rx="61" ry="32" fill="#ee7768" stroke="#a53e40" stroke-width="4"/><ellipse cx="75" cy="46" rx="48" ry="23" fill="#f99b87"/><path d="M75 24V68M30 46H120" stroke="#fbd7ae" stroke-width="6"/><g fill="#ffe2ad"><ellipse cx="54" cy="35" rx="4" ry="2"/><ellipse cx="96" cy="35" rx="4" ry="2"/><ellipse cx="54" cy="56" rx="4" ry="2"/><ellipse cx="96" cy="56" rx="4" ry="2"/></g>',
 cucumber:'<ellipse cx="75" cy="46" rx="60" ry="32" fill="#39865c" stroke="#20523e" stroke-width="4"/><ellipse cx="75" cy="46" rx="50" ry="25" fill="#c7e9a3"/><ellipse cx="75" cy="46" rx="29" ry="15" fill="#e5f1bc"/><g fill="#9fc27d"><ellipse cx="61" cy="40" rx="4" ry="2"/><ellipse cx="88" cy="40" rx="4" ry="2"/><ellipse cx="75" cy="52" rx="4" ry="2"/></g>',
 water:'<path d="M48 10H102L94 79Q75 86 56 79Z" fill="#d9f4ff" stroke="#326389" stroke-width="4"/><path d="M53 43Q75 38 97 43L92 76Q75 83 58 76Z" fill="#6ac3f1"/>',
 tea:'<path d="M39 28H104V66Q72 87 39 66Z" fill="#fff2d8" stroke="#78513b" stroke-width="4"/><path d="M104 34Q134 30 125 51Q120 64 104 58" fill="none" stroke="#78513b" stroke-width="6"/><ellipse cx="72" cy="28" rx="32" ry="8" fill="#c38c5a"/><path d="M63 15Q53 6 63 0M82 15Q72 6 82 0" stroke="#a9a29a" stroke-width="3" fill="none"/>',
 juice:'<path d="M48 10H102L94 79Q75 86 56 79Z" fill="#fff4db" stroke="#a66c35" stroke-width="4"/><path d="M53 34Q75 29 97 34L92 76Q75 83 58 76Z" fill="#f7b64b"/><path d="M78 43L91 2" stroke="#b75c76" stroke-width="5"/>'};
 svg.innerHTML=art[id]||"";return svg;
}
let cafeGame=cafePlay.start(),cafeOrigin="home";
let cafeServiceOpen = false;
/**
 * Open the snack sandbox without resetting its state.
 * @returns {void} Captures originating mode, changes mode, renders and restores focus.
 */
function openCafePlay(){cafeOrigin=mode;cafeServiceOpen=false;mode="cafe-play";render();focusTitle();}
/**
 * Render the current plate and collections with native actions.
 * @returns {void} Replaces the panel and binds controls; transitions run only on activation.
 */
function renderCafePlay(){
 const p=panel(cafeServiceOpen ? "Restaurant service" : "Make a café snack");p.classList.add("cafe-play");
 const leave=()=>{cafeGame=cafePlay.transition(cafeGame,{type:"resume"});mode=cafeOrigin;render();focusTitle();};
 const act=(type,extra={})=>{const before=document.activeElement?.getAttribute("data-cafe-action");cafeGame=cafePlay.transition(cafeGame,{type,...extra});render();if(type==="idea"||type==="remake"){const target=screen.querySelector("[data-cafe-action]:not(:disabled)");if(target)target.focus();else focusTitle();}else restoreFeatureActionFocus(screen,"[data-cafe-action]","cafeAction",before,focusTitle);if(type==="add"&&!reduceMotion&&!matchMedia("(prefers-reduced-motion: reduce)").matches){const layer=screen.querySelector(".cafe-stack .food-art:last-child");layer?.animate([{transform:"translate(-50%,-35px)",opacity:.45},{transform:"translate(-50%,0)",opacity:1}],{duration:280,easing:"ease-out"});}};
 if(cafeGame.paused){p.append(el("p","Your snack is waiting for you."),button("Keep playing",()=>act("resume"),"primary"),button("Leave café",leave));return;}
 if (cafeServiceOpen) {
   renderRestaurantService(p);
   p.append(...manualScanControls(p), button("Take a break", () => act("pause")), button("Leave café", leave), guidance("Fictional service practice. No real food, equipment or required tasks."));
   return;
 }
 const welcome=el("div",undefined,"cafe-play-welcome");welcome.append(worldMorgan(),el("p","Morgan: Make any snack you like! Tap ingredients to stack them on your plate. You can try different combinations."));p.append(welcome);
 const scene=el("div",undefined,"cafe-counter"),plate=el("div",undefined,"cafe-plate");
 plate.setAttribute("aria-label","Your snack");
 if(!cafeGame.layers.length)plate.append(el("p","Your empty plate"));
 const stack=el("div",undefined,"cafe-stack");cafeGame.layers.forEach((id,i)=>{const layer=foodArt(id);layer.style.bottom=(i*13)+"px";stack.append(layer);});plate.append(stack);
 const drink=el("div",undefined,"cafe-drink");if(cafeGame.drink)drink.append(foodArt(cafeGame.drink),el("p",cafeGame.drink));else drink.append(el("p","No drink"));
 scene.append(plate,drink);p.append(scene);
 const summary=el("p",cafeGame.layers.length?"On your plate: "+cafeGame.layers.join(", "):"Choose something to put on your plate.","cafe-summary");summary.setAttribute("role","status");p.append(summary);
 const board=el("div",undefined,"cafe-ingredient-grid");
 const add=(id,label,fn)=>{const b=button(label,fn,"world-tile cafe-ingredient tone-"+["sun","mint","sky","rose","lilac"][board.children.length%5]);b.prepend(foodArt(id));b.dataset.scan="true";b.dataset.cafeAction=id;board.append(b);return b;};
 p.append(el("h3","Choose ingredients"));
 for(const [id,label] of cafePlay.ingredients)add(id,"Add "+label,()=>act("add",{id})).disabled=cafeGame.layers.length>=cafePlay.layerLimit;
 p.append(board,el("h3","Choose a drink"));const drinks=el("div",undefined,"grid cafe-drinks");
 for(const [id,label] of cafePlay.drinks){const b=button(label,()=>act("drink",{id}),"world-tile tone-sky");b.prepend(foodArt(id));b.dataset.scan="true";b.dataset.cafeAction=id;b.setAttribute("aria-pressed",String(cafeGame.drink===id));drinks.append(b);}
 const none=button("No drink",()=>act("drink",{id:null}));none.dataset.scan="true";drinks.append(none);p.append(drinks);
 const actions=el("div",undefined,"world-support");const undo=button("Remove last ingredient",()=>act("undo"));undo.disabled=!cafeGame.layers.length;const serve=worldTile("Serve my snack",()=>act("serve"),"yes","mint");serve.disabled=!cafeGame.layers.length&&!cafeGame.drink;actions.append(undo,serve);p.append(actions,button("Clear plate",()=>act("clear")));
 const empty=cafePlay.emptyPlate(cafeGame);
 renderCafeIdeas(p,act,empty);
 renderCafeHistory(p,act,empty);
 p.append(button("Practice restaurant service", openRestaurantService, "primary"));
 p.append(...manualScanControls(p),button("Take a break",()=>act("pause")),button("Leave café",leave),guidance("Free play. No score or recipe to get right."));
}

/** Render optional starting ideas without altering the current draft. */
function renderCafeIdeas(p,act,empty){
 // Offer optional ideas only as explicit actions. Never replace an in-progress snack.
 const ideaSection=el("section",undefined,"cafe-servings");
 ideaSection.append(el("h3","Snack ideas (optional)"),el("p",empty?"Choose an idea to start, then change anything you like.":"Your snack is safe. Serve or clear it before starting another idea."));
 const ideaGrid=el("div",undefined,"grid cafe-drinks");
 for(const idea of cafePlay.ideas){
  const b=button(idea.label,()=>act("idea",{id:idea.id}),"world-tile tone-sun");
  b.prepend(foodArt(idea.layers[1]||idea.layers[0]));
  b.dataset.scan="true";b.dataset.cafeAction="idea-"+idea.id;b.disabled=!empty;
  ideaGrid.append(b);
 }
 ideaSection.append(ideaGrid);p.append(ideaSection);
}
/** Render bounded history; replay copies, removal affects only the selected entry. */
function renderCafeHistory(p,act,empty){
 const collection=el("section",undefined,"cafe-servings");collection.append(el("h3","Snacks you made"));
 if(!cafeGame.served.length)collection.append(el("p","Your creations will appear here."));
 cafeGame.served.forEach((item,index)=>{const card=el("div",undefined,"cafe-serving");const art=el("div",undefined,"cafe-serving-art");const items=[...item.layers,...(item.drink?[item.drink]:[])];for(const id of items)art.append(foodArt(id));const again=button("Make snack "+(index+1)+" again",()=>act("remake",{index}));again.disabled=!empty;again.dataset.scan="true";again.dataset.cafeAction="remake-"+index;
 card.append(art,el("p",items.join(", ")),again,button("Remove snack "+(index+1),()=>act("removeServing",{index})));collection.append(card);});p.append(collection);
}
/**
 * Draw the current garden growth stage.
 * @param {string} id Authored crop ID.
 * @param {number|undefined} stage Undefined for empty pot; 0–2 for growth.
 * @returns {SVGElement} Decorative plant artwork.
 */
function gardenPlantArt(id,stage){
 const svg=document.createElementNS("http://www.w3.org/2000/svg","svg");svg.setAttribute("viewBox","0 0 140 130");svg.setAttribute("aria-hidden","true");svg.classList.add("garden-plant-art");
 const flower={basil:"#92bd60",sunflower:"#ffd356",tomato:"#ef7469",mint:"#8fd3aa",lavender:"#b99ae3"}[id];
 svg.innerHTML='<ellipse cx="70" cy="115" rx="45" ry="10" fill="#829d70" opacity=".3"/><path d="M30 81H110L98 119H42Z" fill="#cf8c63" stroke="#8e5942" stroke-width="3"/><ellipse cx="70" cy="81" rx="40" ry="9" fill="#6c5140" stroke="#8e5942" stroke-width="3"/>'+(stage===undefined?'':stage===0?'<path d="M70 81V61M70 71Q45 63 47 52Q69 51 70 71" fill="#7bc77a" stroke="#36764b" stroke-width="4"/>':'<path d="M70 81V25M70 58Q30 56 34 37Q60 33 70 58M70 48Q104 30 111 46Q96 64 70 48" fill="#78c87b" stroke="#397d50" stroke-width="4"/>'+ (stage===2?'<circle cx="70" cy="24" r="19" fill="'+flower+'" stroke="#50714b" stroke-width="3"/><circle cx="70" cy="24" r="7" fill="#e6b96a"/>':''));
 return svg;
}


/** Enter restaurant service without disturbing an unfinished personal snack. */
function openRestaurantService() {
  cafeGame = cafePlay.transition(cafeGame, {
    type: "startService", seed: Math.floor(Math.random() * 0x100000000)
  });
  cafeServiceOpen = true;
  render();
  focusTitle();
}

function restaurantAction(type, id) {
  const before = document.activeElement?.dataset.cafeAction;
  cafeGame = cafePlay.transition(cafeGame, {type: "service", action: {type, id}});
  render();
  restoreFeatureActionFocus(screen, "[data-cafe-action]", "cafeAction", before, focusTitle);
  announce(cafeGame.service.notice);
}

function restaurantButton(label, type, id, disabled = false) {
  const control = button(label, () => restaurantAction(type, id), "primary");
  control.dataset.scan = "true";
  control.dataset.cafeAction = "service-" + type + "-" + (id ?? "");
  control.disabled = disabled;
  return control;
}

function restaurantFoodList(items) {
  const tray = el("div", undefined, "cafe-serving-art");
  for (const id of items) tray.append(foodArt(id));
  return tray;
}

function restaurantDescription(plate) {
  const names = new Map([...cafePlay.ingredients, ...cafePlay.drinks]);
  const layers = plate.layers.map(id => names.get(id)).join(" → ") || "Empty";
  return "Layers: " + layers + " · Drink: " + (names.get(plate.drink) || "None");
}

/** Show the authored ticket alongside the player's current preparation. */
function renderRestaurantTicket(p, service) {
  const ticket = service.ticket;
  const card = el("section", undefined, "market-container");
  card.append(el("h3", "Customer order"), characterIllustration(ticket.customer, "waiting"),
    el("p", ticket.customer + ": " + ticket.label),
    restaurantFoodList([...ticket.layers, ...(ticket.drink ? [ticket.drink] : [])]),
    el("p", restaurantDescription(ticket)));
  if (ticket.table) card.append(el("p", "Deliver to table " + ticket.table));
  p.append(card);
}

function renderRestaurantPlate(p, plate) {
  const card = el("section", undefined, "market-container");
  card.append(el("h3", "Your preparation"),
    restaurantFoodList([...plate.layers, ...(plate.drink ? [plate.drink] : [])]),
    el("p", restaurantDescription(plate)));
  p.append(card);
}

/** Reuse the free-play ingredient and drink transitions, with distinct focus keys. */
function renderRestaurantPreparation(p, plate) {
  const ingredients = el("div", undefined, "cafe-ingredient-grid");
  for (const [id, label] of cafePlay.ingredients) {
    const control = restaurantButton("Add " + label, "add", id, plate.layers.length >= cafePlay.layerLimit);
    control.classList.add("world-tile", "tone-mint");
    control.prepend(foodArt(id));
    ingredients.append(control);
  }
  const drinks = el("div", undefined, "grid cafe-drinks");
  for (const [id, label] of cafePlay.drinks) {
    const control = restaurantButton("Choose " + label, "drink", id);
    control.classList.add("world-tile", "tone-sky");
    control.prepend(foodArt(id));
    control.setAttribute("aria-pressed", String(plate.drink === id));
    drinks.append(control);
  }
  p.append(el("h3", "Prepare the food"), ingredients, el("h3", "Prepare the drink"), drinks,
    restaurantButton("No drink", "drink", null),
    restaurantButton("Undo ingredient", "undo", null, !plate.layers.length),
    restaurantButton("Clear preparation", "clear"),
    restaurantButton("Review order", "review"));
}

/** The ticket remains visible throughout preparation, review and correction. */
function renderRestaurantService(p) {
  p.classList.add("restaurant-service");
  p.append(roundEntrance("restaurant"));
  const service = cafeGame.service;
  const notice = el("p", service.notice, "reply");
  notice.setAttribute("role", "status");
  p.append(notice);
  if (["ready", "done"].includes(service.stage)) {
    for (const [id, label] of [["guided", "Standard orders"], ["mixed", "Varied food and drink orders"], ["table", "Table service practice"]]) {
      const control = restaurantButton(label, "difficulty", id);
      control.setAttribute("aria-pressed", String(service.difficulty === id));
      p.append(control);
    }
    p.append(restaurantButton("Welcome next customer", "customer"));
  } else {
    renderRestaurantTicket(p, service);
    p.append(restaurantButton("Ask customer to repeat order", "repeat"));
    if (service.stage === "order") p.append(restaurantButton("Accept order", "accept"));
    if (["prepare", "review", "delivery"].includes(service.stage)) renderRestaurantPlate(p, service.plate);
    if (service.stage === "prepare") renderRestaurantPreparation(p, service.plate);
    if (service.stage === "review") p.append(restaurantButton("Edit order", "edit"), restaurantButton("Serve customer", "serve"));
    if (service.stage === "delivery") renderRestaurantDelivery(p);
    const hint = el("p", "", "optional-guidance");
    hint.setAttribute("role", "status");
    const show = button("Show order hint", () => {
      hint.textContent = cafePlay.serviceHint(service);
    });
    show.dataset.scan = "true";
    p.append(show, hint, restaurantButton("Set order aside", "cancel"));
  }
  if (service.served.length) {
    const history = el("section", undefined, "cafe-servings");
    history.append(el("h3", "Orders served"));
    for (const entry of service.served) {
      history.append(el("p", entry.customer + (entry.table ? " · Table " + entry.table : "") + " · " + restaurantDescription(entry)));
    }
    p.append(history);
  }
  p.append(button("Return to free play", () => {
    cafeServiceOpen = false;
    render();
    focusTitle();
  }));
}

/** Offer equivalent native controls for each table, without a timed route. */
function renderRestaurantDelivery(panel) {
  const tables = el("div", undefined, "market-object-grid");
  for (const number of cafePlay.serviceTables) {
    const control = restaurantButton("Deliver to table " + number, "deliver", number);
    control.classList.add("world-tile", "tone-sky");
    const illustration = el("span", "🍽️", "restaurant-table-art");
    illustration.setAttribute("aria-hidden", "true");
    control.prepend(illustration);
    tables.append(control);
  }
  panel.append(el("h3", "Choose customer table"), tables, restaurantButton("Edit order", "edit"));
}
