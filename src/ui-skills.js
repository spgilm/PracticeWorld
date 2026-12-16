/**
 * ui-skills.js — Daily living and kitchen renderer, hands-on control and contextual help. Preserve current choices through pauses and return-to-town caching.
 * See docs/ARCHITECTURE.md and docs/MODULE_REFERENCE.md for ownership.
 */
"use strict";
// Kitchen, daily skills, hands-on interaction and helper dialogue.
// Definitions only: app.js owns session state and startup.

/**
 * Commit a quick-selection kitchen or daily action, then render and announce.
 * Pause/resume retains the helper draft; reset creates fresh hands for this activity.
 * @param {"kitchen"|"daily"} kind Current skill domain.
 * @param {string} type Authored action.
 * @param {string} [id] Optional authored item identifier.
 * @returns {void} Updates only the selected activity and shared hands/helper lifecycle.
 */
function applySkillActivityAction(kind,type,id){
 if(!["pause","resume"].includes(type))clearSkillHelper();
 const current=kind==="kitchen"?kitchen:daily;
 if(type==="reset")hands=H.initial(kind,current.id);
 const next=(kind==="kitchen"?J:Y).transition(current,{type,id});
 if(kind==="kitchen")kitchen=next;
 else daily=next;
 render();
 focusTitle();
 announce(next.notice);
}

/** Render the kitchen scene, committed ingredients and optional activity helper. */
function renderKitchen() {
  prepareHands("kitchen", kitchen);
  const recipe = J.recipe(kitchen.id);
  const p = panel(recipe.name + (kitchen.paused ? " · Paused" : ""));
  const act = (type, id) => applySkillActivityAction("kitchen", type, id);

  const instruction = el("p", kitchen.notice, "reply");
  if (skillReturn) p.append(button("Return to town", returnSkill));
  const hear = button("Hear cooking instructions", () => globalThis.practiceAudio.readAuthored(kitchen.notice), "character-audio");
  hear.dataset.explicitAudio = "true";
  V.decorate(hear, "🔊");
  p.append(instruction, hear);

  if (kitchen.paused) {
    p.append(
      button("Resume when ready", () => act("resume"), "primary"),
      button("End practice", () => { home(); focusTitle(); })
    );
    return;
  }

  const scene = el("div", undefined, "kitchen-scene immersive-kitchen");
  const sink = kitchenTile("Wash hands", "🚰", () => act("wash"));
  sink.classList.add("scene-sink");
  sink.dataset.sceneSlot = "sink";
  sink.firstChild.replaceWith(I.art("sink"));
  sink.setAttribute("aria-pressed", String(kitchen.washed));
  scene.append(sink);

  renderKitchenIngredients(scene, recipe, act);
  const plate = renderKitchenPlate(recipe);
  scene.append(plate);
  R.mount(scene, "kitchen", kitchen.id);
  p.append(scene);
  renderHands(p, "kitchen", kitchen);
  renderSkillHelper(p, "kitchen", kitchen);

  const actions = el("div", undefined, "actions");
  actions.append(
    kitchenTile("Food is ready", "✅", () => {
      if (!hands.held) act("finish");
      else announce("Place or return the carried ingredient first.");
    }),
    kitchenTile("Start over", "↩️", () => act("reset")),
    kitchenTile("Take a break", "⏸️", () => act("pause")),
    button("End practice", () => { home(); focusTitle(); })
  );
  p.append(actions);
  p.append(guidance("Virtual practice only. Ingredients are pictured as already prepared. No knives, heat or real food are used. Choose your own ingredients; there is no score."));
}

/** Make a kitchen action tile with a decorative icon and native text label. */
function kitchenTile(label, symbol, action) {
  const control = button(label, action, "kitchen-tile");
  const icon = el("span", symbol, "kitchen-symbol");
  icon.setAttribute("aria-hidden", "true");
  control.replaceChildren(icon, el("span", label));
  return control;
}

/** The ingredient controls use the same scene slots in either interaction mode. */
function renderKitchenIngredients(scene, recipe, act) {
  for (const [id, label, symbol] of recipe.ingredients) {
    const chosen = kitchen.items.includes(id);
    const control = kitchenTile((chosen ? "Remove " : "Add ") + label, symbol, () => {
      if (hands.enabled) skillAct(chosen ? "remove" : "pick", id);
      else act(chosen ? "remove" : "add", id);
    });
    control.setAttribute("aria-pressed", String(chosen));
    control.firstChild.replaceWith(I.art(id));
    control.classList.add("scene-ingredient");
    control.dataset.sceneSlot = id;
    if (hands.enabled) {
      const actionLabel = (chosen ? "Retrieve " : "Pick up ") + label;
      control.setAttribute("aria-label", "Scene: " + actionLabel);
      control.lastChild.textContent = actionLabel;
      control.disabled = !!hands.held;
    }
    scene.append(control);
  }
}

/** Draw the committed plate in item order and its summary in recipe order. */
function renderKitchenPlate(recipe) {
  const plate = el("div", undefined, "kitchen-plate");
  plate.dataset.sceneSlot = "destination";
  plate.append(el("h3", "Your plate"));
  const food = el("div", undefined, "plate-food");
  food.append(I.art("plate"));
  for (const id of kitchen.items) food.append(I.art(id));
  const summary = kitchen.items.length
    ? recipe.ingredients.filter(item => kitchen.items.includes(item[0])).map(item => item[1]).join(", ")
    : "Empty";
  plate.append(food, el("p", summary));
  return plate;
}

/** Create a native skill launcher with decorative artwork. */
function skillCard(title, art, action) {
  const control = button(title, action, "primary visual-mode skill-card");
  control.prepend(I.art(art));
  return control;
}

/** Enter a daily skill, restoring its in-memory town state when available. */
function openDaily(id, fromTown) {
  skillReturn = fromTown;
  daily = fromTown && skillCache[id] ? skillCache[id] : Y.start(id);
  mode = "daily";
  render();
  focusTitle();
}

/** Save only fictional activity state before returning to town; discard helper drafts. */
function returnSkill() {
  stopSpeech();
  if (hands) skillCache["hands-" + hands.kind + "-" + hands.id] = hands;
  hands = null;
  clearSkillHelper();
  if (mode === "daily") {
    skillCache[daily.id] = daily;
    daily = null;
  } else if (mode === "kitchen") {
    skillCache["kitchen-" + kitchen.id] = kitchen;
    kitchen = null;
  }
  skillReturn = false;
  mode = "explore";
  render();
  focusTitle();
}
/** Render a daily activity, its chosen objects, follow-up and helper controls. */
function renderDaily() {
  prepareHands("daily", daily);
  const definition = Y.get(daily.id);
  const p = panel(definition.title + (daily.paused ? " · Paused" : ""));
  const act = (type, id) => applySkillActivityAction("daily", type, id);
  const hear = button("Hear activity instructions", () => practiceAudio.readAuthored(daily.notice), "character-audio");
  hear.dataset.explicitAudio = "true";
  V.decorate(hear, "🔊");
  p.append(el("p", daily.notice, "reply"), hear);

  if (skillReturn) p.append(button("Return to town", returnSkill));
  if (daily.paused) {
    p.append(
      button("Resume when ready", () => act("resume"), "primary"),
      button("End practice", () => { home(); focusTitle(); })
    );
    return;
  }

  const scene = el("div", undefined, "daily-scene daily-" + definition.id);
  renderDailyObjects(scene, definition, act);
  const destination = renderDailyDestination(definition);
  scene.append(destination);
  R.mount(scene, "daily", daily.id);
  p.append(scene);
  renderHands(p, "daily", daily);
  renderFollowup(p, daily);
  renderSkillHelper(p, "daily", daily);

  const actions = el("div", undefined, "actions");
  const next = button(Y.actionLabel(daily), () => act("continue"), "primary");
  next.disabled = daily.stage === "done" || !!hands.held;
  V.decorate(next, "▶");
  actions.append(
    next,
    button("Change plan", () => act("back")),
    button("Ask " + definition.person + " for help", () => act("help")),
    button("Take a break", () => act("pause")),
    button("Start over", () => act("reset")),
    button("End practice", () => { home(); focusTitle(); })
  );
  p.append(actions);

  if (daily.stage === "done" && !reduceMotion && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    destination.animate?.([{transform: "scale(.98)"}, {transform: "scale(1)"}], {duration: 180});
  }
  p.append(guidance("This is fictional practice. You can choose, change, observe or stop. No real money, travel or equipment is used."));
}

/** Render selectable objects using the current activity stage and held item. */
function renderDailyObjects(scene, definition, act) {
  for (const [id, label, art, price] of definition.items) {
    const chosen = daily.chosen.includes(id);
    const control = skillCard((chosen ? "Remove " : "Choose ") + label, art, () => {
      if (hands.enabled) skillAct(chosen ? "remove" : "pick", id);
      else act(chosen ? "remove" : "select", id);
    });
    control.classList.add("daily-object");
    control.dataset.sceneSlot = id;
    if (hands.enabled) {
      const actionLabel = (chosen ? "Retrieve " : "Pick up ") + label;
      control.setAttribute("aria-label", "Scene: " + actionLabel);
      control.lastChild.textContent = actionLabel;
    }
    control.setAttribute("aria-pressed", String(chosen));
    control.disabled = daily.stage !== "choosing" || (hands.enabled && !!hands.held);
    if (price) control.append(el("small", "$" + price));
    scene.append(control);
  }
}

/** Display selected objects in selection order, and their labels in catalogue order. */
function renderDailyDestination(definition) {
  const destination = el("div", undefined, "daily-destination");
  destination.dataset.sceneSlot = "destination";
  destination.append(I.art(definition.art), el("h3", definition.destination));
  const selected = el("div", undefined, "daily-selected");
  for (const id of daily.chosen) {
    const item = definition.items.find(item => item[0] === id);
    selected.append(I.art(item[2]));
  }
  const summary = daily.chosen.length
    ? definition.items.filter(item => daily.chosen.includes(item[0])).map(item => item[1]).join(", ")
    : "Empty";
  destination.append(selected, el("p", summary));
  if (definition.id === "shopping") {
    destination.append(el("p", "Practice money: $" + (10 - Y.cost(daily)) + " remaining"));
  }
  return destination;
}
/** Discard transient helper conversation and draft; never persist participant text. */
function clearSkillHelper(){helper=null;helperMethod="choice";helperTokens=[];helperText="";helperWords=[];helperGroup="all";}
/** Restore matching hands-on state or initialize it for the selected activity. */
function prepareHands(kind,s){if(!hands||hands.kind!==kind||hands.id!==s.id){const cached=skillReturn&&skillCache["hands-"+kind+"-"+s.id];hands=cached||{...H.initial(kind,s.id),enabled:skillReturn&&document.body.classList.contains("game-view")};}}
// Commit the domain action before rendering, narration, sound or disposable animation.
/**
 * Find the current scene slot without allocating a temporary array.
 * @param {string} slot Authored slot ID or inventory.
 * @returns {HTMLElement|undefined|null} Matching current DOM element.
 */
function findSkillSceneSlot(slot){
 if(slot==="inventory")return screen.querySelector(".hands-inventory");
 for(const node of screen.querySelectorAll("[data-scene-slot]")){
  if(node.dataset.sceneSlot===slot)return node;
 }
}

/** Commit a hands-on action before redraw, optional narration and visual feedback. */
function skillAct(type,id){
 const s=mode==="kitchen"?kitchen:daily;
 const was=hands.held;
 const result=H.operate(hands,s,{type,id});
 const plan=R.transfer(hands.kind,s.id,type,was,result.hands.held,result.accepted);
 const origin=plan?findSkillSceneSlot(plan.from)?.getBoundingClientRect():null;
 hands=result.hands;
 if(mode==="kitchen")kitchen=result.activity;
 else daily=result.activity;
 clearSkillHelper();
 render();
 focusTitle();
 announce(result.notice);
 if(document.getElementById("audio-auto").checked)practiceAudio.readAuthored(result.notice);
 if(result.accepted&&["pick","place","remove","return"].includes(type)){
  globalThis.skillSound?.play(type);
  R.animate(plan,origin,plan&&findSkillSceneSlot(plan.to),I.art,reduceMotion||matchMedia("(prefers-reduced-motion: reduce)").matches);
 }
}
/** Render the optional hands-on controls from the active skill and held object. */
function renderHands(p,kind,s){
 const d=H.definition(kind,s.id),box=el("section",undefined,"hands-panel");box.setAttribute("aria-label","Hands-on scene controls");
 const toggle=button(hands.enabled?"Use quick selection":"Use hands-on mode",()=>skillAct("toggle"));toggle.setAttribute("aria-pressed",String(hands.enabled));box.append(toggle);if(!hands.enabled){const play=button("Play with pictures and audio",()=>{document.body.classList.add("picture-view");document.getElementById("picture-view").setAttribute("aria-pressed","true");document.getElementById("audio-auto").checked=true;skillAct("toggle");},"primary");V.decorate(play,"🔊");box.append(play);}
 if(hands.enabled){const item=d.items.find(i=>i.id===hands.held),inv=el("div",undefined,"hands-inventory");if(item)inv.append(I.art(item.art));inv.append(el("p",item?"Carrying: "+item.label:"Hands empty"));box.append(inv);const guide=button("Hear next step",()=>practiceAudio.readAuthored(R.instruction(kind,s,hands)));guide.dataset.explicitAudio="true";V.decorate(guide,"🔊");box.append(guide);
 // Explicit inventory narration describes only authored objects, never private draft text.
 const review=button("Hear scene contents",()=>practiceAudio.readAuthored(H.review(hands,s)));
 review.dataset.explicitAudio="true";V.decorate(review,"🔊");box.append(review);
 const row=el("div",undefined,"actions");const place=button("Place in "+d.destination,()=>skillAct("place"),"primary scene-destination-action");place.disabled=!item;V.decorate(place,"📥");const target=p.querySelector(".kitchen-plate,.daily-destination");if(target){target.classList.toggle("ready-to-receive",!!item);target.append(place);}else row.append(place);const back=button("Return carried object",()=>skillAct("return"));back.disabled=!item;row.append(back);box.append(row);}
 p.append(box);
}
/** Render the optional helper dialogue; draft text remains in session memory. */
function renderSkillHelper(p,kind,s){
 const d=H.definition(kind,s.id),section=el("section",undefined,"skill-helper");section.setAttribute("aria-label","Activity conversation");
 if(!helper){const b=button("Talk with "+d.person,()=>{clearSkillHelper();helper=H.conversation(kind,s.id);render();focusTitle();if(document.getElementById("audio-auto").checked)practiceAudio.readAuthored(helper.reply,{character:helper.person,tone:characterKit.tone(helper)});},"primary");V.decorate(b,"💬");b.classList.add("avatar-partner-launch");b.prepend(characterIllustration(d.person,"listening"));section.append(b);p.append(section);return;}
 const scene=el("div",undefined,"life-scene avatar-conversation");
 const replay=()=>practiceAudio.readAuthored(helper.reply,{character:helper.person,tone:characterKit.tone(helper)});
 const art=characterStage(d.person,helper.pose||"listening",kind==="kitchen"?"kitchen":s.id,replay);
 const talk=el("div",undefined,"skill-dialog");talk.dataset.speechTone=characterKit.tone(helper);talk.append(el("h3",d.person),el("p",helper.reply,"skill-helper-reply"));const hear=button("Hear activity partner",replay);hear.dataset.explicitAudio="true";V.decorate(hear,"🔊");talk.append(hear);
 if(dialogueBank.lookup(helper.reply,{authored:true,character:helper.person})){const b=button("Play recorded dialogue",()=>practiceAudio.readRecording(helper.reply,{character:helper.person,tone:characterKit.tone(helper)}),"recorded-dialogue-control");b.dataset.explicitAudio="true";talk.append(b);}
 scene.append(art,talk);section.append(scene,button("Close activity conversation",()=>{clearSkillHelper();render();focusTitle();}));
 function send(value,method,preserveDraft=false){try{helper=H.reply(helper,s,value,method);if(!preserveDraft){helperTokens=[];helperText="";}render();focusTitle();announce(helper.reply);if(!helper.paused&&document.getElementById("audio-auto").checked)practiceAudio.readAuthored(helper.reply,{character:helper.person,tone:characterKit.tone(helper)});}catch(e){announce(e.message);}}
 if(helper.paused){section.append(button("Resume activity conversation",()=>{helper=H.resume(helper);render();focusTitle();}));p.append(section);return;}
 const modes=el("div",undefined,"actions communication-modes");for(const [id,label] of [["choice","Choose an activity reply"],["text","Write an activity reply"],["aac","Build an activity AAC sentence"]]){const b=button(label,()=>{helperMethod=id;render();focusTitle();});V.decorate(b,V.icon(id));b.setAttribute("aria-pressed",String(helperMethod===id));modes.append(b);}section.append(modes,characterRepairControls(value=>send(value,"text",true),()=>practiceAudio.readAuthored(helper.reply,{character:helper.person,tone:"clear"})));
 if(helperMethod==="choice"){H.choices.forEach((choice,i)=>{const row=el("div",undefined,"spoken-choice"),hear=button("Hear activity choice "+(i+1),()=>practiceAudio.readAuthored(choice),"choice-audio");hear.setAttribute("aria-label","Hear activity choice "+(i+1));hear.textContent="🔊";hear.dataset.explicitAudio="true";row.append(hear,button(choice,()=>send(choice,"choice")));section.append(row);});}
 if(helperMethod==="text"){const label=el("label","Activity reply");label.htmlFor="skill-text";const input=el("textarea");input.id="skill-text";input.maxLength=600;input.value=helperText;const submit=button("Send activity reply",()=>send(helperText,"text"),"primary");submit.disabled=!helperText.trim();input.addEventListener("input",()=>{helperText=input.value;submit.disabled=!helperText.trim();});section.append(label,input,submit);}
 if(helperMethod==="aac"){const groups=el("div",undefined,"actions");for(const [id,label] of [["all","All activity words"],["context","Activity words"],["repair","Activity communication repair"],["custom","My activity words"]]){const b=button(label,()=>{helperGroup=id;render();focusTitle();});b.setAttribute("aria-pressed",String(helperGroup===id));groups.append(b);}section.append(groups);
 const message=el("p",helperTokens.join(" ")||"Your message is empty.","message");message.setAttribute("aria-live","polite");section.append(message);const board=el("div",undefined,"board symbol-board"),submit=button("Communicate activity AAC sentence",()=>send(helperTokens.join(" "),"aac"),"primary"),speak=button("Speak activity sentence",()=>practiceAudio.readText(helperTokens.join(" "))),undo=button("Undo activity word",()=>{helperTokens=helperTokens.slice(0,-1);sync();}),clear=button("Clear activity sentence",()=>{helperTokens=[];sync();});speak.dataset.explicitAudio="true";
 function sync(){message.textContent=helperTokens.join(" ")||"Your message is empty.";practiceUI.syncMessage(helperTokens,helperTokens.join(" "),{undo,send:submit,speak});}
 for(const [word,symbol] of helperGroup==="context"?H.vocabulary(kind,s.id,s):helperGroup==="repair"?characterKit.vocabulary():A.board(helperGroup,helperWords)){const b=button(word,()=>{if(helperTokens.length<24){helperTokens=[...helperTokens,word];sync();}});const item=d.items.find(i=>i.label===word),icon=item&&I.ids.includes(item.art)?I.art(item.art):el("span",symbol,"board-symbol");icon.setAttribute("aria-hidden","true");b.prepend(icon);b.dataset.scan="true";board.append(b);}for(const b of [undo,clear,speak,submit])b.dataset.scan="true";section.append(board,undo,clear,speak,submit);const scan=el("div",undefined,"actions");scan.append(...manualScanControls(section));section.append(el("h4","Manual activity board scanning"),scan);sync();const label=el("label","Add activity word");label.htmlFor="skill-word";const input=el("input");input.id="skill-word";input.maxLength=40;section.append(label,input,button("Add activity word",()=>{try{helperWords=A.addCustom(helperWords,input.value);render();focusTitle();}catch(e){announce(e.message);}}));}
 p.append(section);
}
