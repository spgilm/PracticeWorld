/**
 * app.js — Application shell and session owner. All feature scripts must load first. Mode routes select renderers; home resets fictional state; panel owns cancellation and focus boundaries.
 * See docs/ARCHITECTURE.md and docs/MODULE_REFERENCE.md for ownership.
 */
"use strict";
// Shared session state, shell navigation, DOM helpers and startup.
const E=globalThis.practiceEngine, screen=document.getElementById("screen"), status=document.getElementById("announcement");
let rec=recreation.start(),recRoom=null,recPaused=false,townWalk=downtown.start(),centerPaused=false,centerReturn=false,downtownReturn=false;
let adventure=null,leisure=null,leisureCache={},personal=personalWorld.start(),personalRoom=null,paintColor="teal",personalPaused=false,personalWords=[],personalDraft=[],sharedDraft=[];
let mode="home",scenario=null,state=null,context=null,tokens=[],typed="",response="",paused=false;
let learnerChat=null,learnerPaused=false,guidedReturn=false;
let hands=null,helper=null,helperMethod="choice",helperTokens=[],helperText="",helperWords=[],helperGroup="all";const H=globalThis.skillPlay,R=globalThis.skillRoom;
let kitchen=null,daily=null,skillReturn=false,skillCache={},roomGame=null,sceneSelection=null;const Y=globalThis.dailyKit,I=globalThis.dailyArt;const J=globalThis.kitchenKit;const G=globalThis.roomPlay,C=globalThis.contextPlay,V=globalThis.visualKit,D=globalThis.scenePlay;
let exploration=null,spatial=null,spatialEnabled=false,lifeCategory="all",reduceMotion=window.matchMedia("(prefers-reduced-motion: reduce)").matches;const X=globalThis.exploreKit,S=globalThis.spatialKit;
let life=null,lifeMethod="choice"; const L=globalThis.lifeSim;
let activity=null,activityGroup="all",activitySymbols=true; const A=globalThis.activityKit;
let grocery=null,customWords=[]; const K=globalThis.workplaceKit; let W=K.world("grocery");
/**
 * Build voluntary two-switch scanning controls for a single rendered board.
 * The root owns selection via its CSS marker; no persistent scan index is needed.
 * @param {HTMLElement} root - Current board container.
 * @param {boolean} announceMissing - Preserve each screen's empty-activation policy.
 * @returns {HTMLButtonElement[]} Native navigation and activation buttons.
 */
/** Build a native manual scan pair scoped to the current board; discard detached targets. */
function manualScanControls(root, announceMissing = true) {
  return [
    button("Next board control", () => {
      const controls = [...root.querySelectorAll("[data-scan]")].filter(b => !b.disabled);
      const previous = root.querySelector(".scan-target");
      previous?.classList.remove("scan-target");
      const next = practiceUI.nextControl(controls, previous);
      if (next) {
        next.classList.add("scan-target");
        announce("Selected: " + next.textContent);
      }
    }),
    button("Activate selected control", () => {
      const target = root.querySelector(".scan-target");
      if (target && !target.disabled) target.click();
      else if (announceMissing) announce("Choose the next board control first.");
    })
  ];
}

/** Construct optional guidance that remains available to assistive technologies. */
function guidance(value){return el("p",value,"optional-guidance");}
/** Create an element with textContent, never participant-controlled HTML. */
function el(tag,value,cls){const x=document.createElement(tag);if(value!==undefined)x.textContent=value;if(cls)x.className=cls;return x;}
/** Create a native button with an accessible label and authored decorative icon. */
function button(label,fn,cls){const b=el("button",label,cls);b.type="button";b.addEventListener("click",fn);V.decorate(b,V.actionIcon(label));return b;}
// Cancel transient effects before replacing the screen; simulation state remains intact.
/** Cancel previous scene audio/effects before replacing the screen; establish the focusable title. */
function panel(title){stopRecreationTone();R.cancel();globalThis.practiceAudio?.stop();globalThis.skillSound?.stop();screen.getAnimations?.({subtree:true}).forEach(a=>a.cancel());screen.replaceChildren();const p=el("div",undefined,"panel world-panel"),h=el("h2",title);p.dataset.screenMode=mode;h.id="screen-title";h.tabIndex=-1;p.append(h);screen.append(p);return p;}
// Suppress automatic narration during all active pauses, including nested helpers.
/** Aggregate feature pause state so automatic narration does not speak over breaks. */
function isPracticePaused() {
  return marketGame.paused||cafeGame.paused||avatarPaused||learnerPaused||learnerChat?.paused||paused||townWalk.paused||centerPaused||recPaused||personalPaused||leisure?.paused||adventure?.paused||life?.paused||exploration?.paused||activity?.paused||grocery?.paused||kitchen?.paused||daily?.paused||helper?.paused;
}
/** Restore predictable focus and optionally narrate, unless paused. */
function focusTitle(){document.getElementById("screen-title").focus();if(!(isPracticePaused()))globalThis.practiceAudio?.readFocus();}
/** Update the live status and optional narration without retaining a message log. */
function announce(t){status.textContent=t;if(!(isPracticePaused()))globalThis.practiceAudio?.readStatus(t);}
/** Cancel current narration through the central audio owner. */
function stopSpeech(){globalThis.practiceAudio?.stop();}
// Explicitly start a fresh session; saved fictional task state is handled separately.
/** Reset fictional session state and rebuild the dashboard; retain only explicitly supported appearance/preferences. */
function home(){stopSpeech();marketGame=marketPlay.start();cafeGame=cafePlay.start();avatarDraft=null;avatarPaused=false;learnerChat=null;learnerPaused=false;guidedReturn=false;townWalk=downtown.start();centerPaused=false;centerReturn=false;downtownReturn=false;globalThis.practiceAvatarAccessory=avatarProfile.accessory;rec={...recreation.start(),access:rec.access,accessory:avatarProfile.accessory};recRoom=null;recPaused=false;resetSharedAAC();adventure=null;leisure=null;leisureCache={};personal={...personalWorld.start(),outfit:avatarProfile.outfit};personalRoom=null;paintColor="teal";personalPaused=false;personalWords=[];personalDraft=[];sharedDraft=[];hands=null;clearSkillHelper();kitchen=null;daily=null;skillReturn=false;skillCache={};grocery=null;activity=null;life=null;exploration=null;roomGame=null;sceneSelection=null;spatial=null;spatialEnabled=false;document.body.classList.remove("game-view");customWords=[];mode="home";paused=false;tokens=[];typed="";response="";scenario=null;state=null;context=null;const p=panel("Choose a practice experience");p.classList.add("world-home");p.append(worldWelcome());const exploreChoices=el("div",undefined,"grid visual-launcher"),staffChoices=el("div",undefined,"grid visual-launcher");for(const [role,label] of [["learner","Explore the student town"],["staff","Explore the staff residence"]]){const b=button(label,()=>{exploration=X.start(role,Math.floor(Math.random()*4294967296));roomGame=newAvatarRoom(role);mode="explore";render();focusTitle();},"primary visual-mode");b.prepend(V.art(role==="learner"?"town":"residence"));if(role==="learner"){const start=worldTile("Start playing",startLearnerPlay,"play","lilac");start.classList.add("guided-launch");const townArt=worldSticker("town");townArt.classList.add("mode-art");b.replaceChildren(townArt,document.createTextNode(label));b.classList.add("world-tile","tone-sky");exploreChoices.classList.add("world-home-tiles");exploreChoices.append(start,b);}else staffChoices.append(b);}p.append(exploreChoices);
const quick=el("div",undefined,"world-quick-grid");
const prepare=()=>{exploration=X.start("learner",Math.floor(Math.random()*4294967296));roomGame=newAvatarRoom("learner");guidedReturn=false;};
quick.append(worldQuickTile("Visit the café",()=>{prepare();openLearnerChat("cafe");},"cafe","sun"),worldQuickTile("Talk with Morgan",()=>{prepare();openLearnerChat("friend");},"talk","mint"),worldQuickTile("Go bowling",()=>{prepare();guidedReturn=true;openPersonal("bowling");},"bowling","rose"),worldQuickTile("My apartment",()=>{prepare();guidedReturn=true;openPersonal("apartment");},"home","lilac"));
const edit=worldTile("Customize my avatar",openAvatarEditor,"talk","lilac");edit.classList.add("avatar-home-entry");edit.replaceChildren(characterIllustration("Player","waiting",avatarProfile.outfit),el("span","Customize my avatar"));const games=el("div",undefined,"world-play-grid");games.append(worldQuickTile("Make a café snack",()=>{prepare();mode="learner-hub";openCafePlay();},"cafe","sun"),worldQuickTile("Grow a garden",()=>{prepare();guidedReturn=true;openPersonal("garden");},"calm","mint"));games.append(worldQuickTile("Go grocery shopping",()=>{prepare();mode="learner-hub";openMarketPlay("shop");},"town","sky"),worldQuickTile("Play with a pet",()=>{prepare();mode="learner-hub";openMarketPlay("pet");},"home","lilac"));p.append(quick,games,edit,el("h3","More places and activities","world-catalog-heading"),el("p","Explore at your own pace, or choose a specific activity below.","world-catalog-caption"),el("h3","Everyday adventures"));const adventureCards=el("div",undefined,"grid visual-launcher");for(const d of adventureKit.adventures){const b=button(d.title,()=>{adventure=adventureKit.start(d.id);mode="adventure";render();focusTitle();},"primary visual-mode");const icon=el("span",d.icon,"kitchen-launch-icon");icon.setAttribute("aria-hidden","true");b.prepend(icon);adventureCards.append(b);}p.append(adventureCards,el("h3","Everyday life skills"));const kitchenCards=el("div",undefined,"grid visual-launcher");for(const r of J.recipes){const b=button(r.name,()=>{kitchen=J.start(r.id);mode="kitchen";render();focusTitle();},"primary visual-mode");b.prepend(el("span",r.symbol,"kitchen-launch-icon"));b.firstChild.setAttribute("aria-hidden","true");kitchenCards.append(b);}p.append(kitchenCards);const dailyCards=el("div",undefined,"grid visual-launcher");for(const d of Y.defs)dailyCards.append(skillCard(d.title,d.art,()=>openDaily(d.id,false)));p.append(dailyCards,el("h3","Student life conversations"));const roles=el("div",undefined,"grid visual-launcher secondary-launcher");for(const [role,place,label] of [["staff","home","Staff simulator · support at home"],["learner","work","Student life · workplace"],["learner","community","Student life · community"],["learner","daily","Student life · everyday living"]]){const b=button(label,()=>{life=L.start(role,place,Math.floor(Math.random()*4294967296));lifeMethod="choice";lifeCategory="all";tokens=[];typed="";customWords=[];mode="life";render();focusTitle();},"primary visual-mode");b.prepend(V.art(role==="staff"?"residence":place));if(role==="staff")staffChoices.append(b);else roles.append(b);}p.append(roles,el("h3","Staff training — play as a support professional"),el("p","These activities are for staff, not the learner game."),staffChoices,el("h3","DSP Academy"));const g=el("div",undefined,"grid");for(const s of [...scenarios,K.partner]){const b=button(s.title,()=>{scenario=s;state=E.begin(s);mode="dsp";render();focusTitle();});b.append(el("small",s.tag));g.append(b);}p.append(g,el("h3","Interactive Workplace"));
const worlds=el("div",undefined,"grid");for(const id of Object.keys(K.definitions)){const label=id==="grocery"?"Explore the grocery store":id==="cafe"?"Explore the café":"Explore the library";worlds.append(button(label,()=>{W=K.world(id);mode="grocery";grocery=W.start();tokens=[];typed="";customWords=[];render();focusTitle();},"primary"));}p.append(worlds,el("h3","Hands-on practice"));const activitiesGrid=el("div",undefined,"grid");for(const d of A.activities){const b=button(d.title,()=>{activity=A.start(d.id);activityGroup="all";activitySymbols=true;tokens=[];typed="";customWords=[];mode="activity";render();focusTitle();},"primary");b.append(el("small",d.tag));activitiesGrid.append(b);}p.append(activitiesGrid);
try{if(K.load(localStorage))p.append(button("Restore saved practice",()=>{try{const saved=K.load(localStorage);if(!saved)return;W=K.world(saved.id);grocery=saved.state;mode="grocery";render();focusTitle();}catch{announce("Saved practice is unavailable or invalid.");}}));}catch{p.append(el("p","Saved practice is unavailable or invalid."));}
p.append(button("Delete saved practice",()=>{try{K.forget(localStorage);home();focusTitle();announce("Saved practice deleted.");}catch{announce("Browser storage is unavailable.");}}),el("h3","Workplace Communication Lab"),el("p","Use a practice board or your own words to communicate with fictional people."));const w=el("div",undefined,"grid");for(const c of contexts)w.append(button(c.title,()=>{context=c;mode="aac";tokens=[];typed="";response=c.prompt;render();focusTitle();}));p.append(w);announce("");}
// Dispatch to feature renderers before shell-owned DSP/AAC screens.
/** Dispatch the current mode without resetting its state; legacy scenario rendering follows feature routes. */
function render(){
  // Feature screens own their renderers; dispatch does not reset session data.
  if(mode==="market-play"){renderMarketPlay();return;}
  if(mode==="cafe-play"){renderCafePlay();return;}
  if(mode==="avatar"){renderAvatarEditor();return;}
  if(mode==="learner-hub"){renderLearnerHub();return;}
  if(mode==="learner-chat"){renderLearnerChat();return;}
  if(mode==="downtown"){renderDowntown();return;}
  if(mode==="center"){renderCenter();return;}
  if(mode==="recreation"){renderRecreation();return;}
  if(mode==="personal"){renderPersonal();return;}
  if(mode==="leisure"){renderLeisure();return;}
  if(mode==="adventure"){renderAdventure();return;}
  if(mode==="daily"){renderDaily();return;}
  if(mode==="kitchen"){renderKitchen();return;}
  if(mode==="explore"){renderExplore();return;}
  if(mode==="life"){renderLife();return;}
  if(mode==="activity"){renderActivity();return;}
  if(mode==="grocery"){renderGrocery();return;}
  // Legacy modes retain their existing pause and scenario handling.
  if(paused){const p=panel("Practice paused");p.append(el("p",response||"Take as much time as you need. No response is required."),button("Resume when ready",()=>{paused=false;render();focusTitle();},"primary"),button("End practice",()=>{home();focusTitle();}));return;}if(mode==="home"){home();return;}if(mode==="dsp"){const n=scenario.nodes[state.node],p=panel(scenario.title);p.append(el("p",n.text));if(state.history.length)p.append(el("p",state.history.at(-1).feedback,"reply"));if(n.end){const list=el("ol");for(const h of state.history)list.append(el("li",h.label+" — "+h.feedback));p.append(el("h3","Optional reflection"),list,button("Replay",()=>{state=E.begin(scenario);render();focusTitle();}),button("Choose another scenario",()=>{home();focusTitle();}));}else{const g=el("div",undefined,"grid");n.choices.forEach((c,i)=>g.append(button(c.label,()=>{state=E.select(scenario,state,i);render();focusTitle();})));p.append(g);}return;}
const p=panel(context.title+" · Communication Lab");p.append(el("h3",context.speaker),el("p",response,"reply"),el("p","Choose words, type your own message, or pause. No communication is graded."));
const msg=el("p",tokens.join(" ")||"Your message is empty.","message");msg.setAttribute("aria-live","polite");p.append(msg);const board=el("div",undefined,"board");
for(const word of words)board.append(button(word,()=>{try{tokens=E.compose(tokens,word);msg.textContent=tokens.join(" ");sync();}catch{announce("Message board is full. You can send, undo or clear.");}}));p.append(board);
const label=el("label","Your own words (optional)");label.htmlFor="typed";const field=el("textarea");field.id="typed";field.rows=2;field.maxLength=300;field.value=typed;field.addEventListener("input",()=>{typed=field.value;sync();});p.append(label,field);
const full=()=>[tokens.join(" "),typed.trim()].filter(Boolean).join(" ");
const actions=el("div",undefined,"actions");
const undo=button("Undo word",()=>{tokens=tokens.slice(0,-1);msg.textContent=tokens.join(" ")||"Your message is empty.";sync();});
const clear=button("Clear",()=>{tokens=[];typed="";field.value="";msg.textContent="Your message is empty.";sync();});
const send=button("Communicate",()=>{try{const next=E.reply(full());response=next.text;tokens=[];typed="";paused=next.paused;render();focusTitle();announce(response);}catch{announce("Please shorten the message.");}},"primary");
const speak=button("Speak message",()=>globalThis.practiceAudio.readText(full()));
function sync(){practiceUI.syncMessage(tokens,full(),{undo,send,speak});}
actions.append(undo,clear,speak,send);p.append(actions);sync();
}
document.getElementById("home").addEventListener("click",()=>{home();focusTitle();});
document.getElementById("pause").addEventListener("click",()=>{if(mode==="market-play"){marketGame=marketPlay.transition(marketGame,{type:"pause"});render();focusTitle();return;}if(mode==="cafe-play"){cafeGame=cafePlay.transition(cafeGame,{type:"pause"});render();focusTitle();return;}if(mode==="avatar"){avatarPaused=true;render();focusTitle();return;}if(mode==="learner-chat"){learnerChat=learnerDialogue.transition(learnerChat,{type:"pause"});render();focusTitle();return;}if(mode==="learner-hub"){learnerPaused=true;render();focusTitle();return;}if(mode==="downtown"){townWalk=downtown.transition(townWalk,{type:"pause"});render();focusTitle();return;}if(mode==="center"){centerPaused=true;render();focusTitle();return;}if(mode==="recreation"){recPaused=true;render();focusTitle();return;}if(mode==="personal"){personalPaused=true;render();focusTitle();return;}if(mode==="leisure"){leisure=townLeisure.transition(leisure,{type:"pause"});render();focusTitle();return;}if(mode==="adventure"){adventure=adventureKit.transition(adventure,{type:"pause"});render();focusTitle();return;}if(mode==="daily"){daily=Y.transition(daily,{type:"pause"});render();focusTitle();return;}if(mode==="kitchen"){kitchen=J.transition(kitchen,{type:"pause"});render();focusTitle();return;}if(mode==="home"){announce("Choose a scenario whenever you're ready.");return;}if(mode==="explore"){exploration=X.pause(exploration);render();focusTitle();return;}if(mode==="life"){life=L.pause(life);stopSpeech();render();focusTitle();return;}if(mode==="activity"){activity=A.transition(activity,{type:"pause"});stopSpeech();render();focusTitle();return;}if(mode==="grocery"){grocery=W.transition(grocery,{type:"pause"});stopSpeech();render();focusTitle();return;}paused=true;if(mode==="aac")response="Of course. Take as much time as you need.";stopSpeech();render();focusTitle();});
document.getElementById("large").addEventListener("change",e=>document.body.classList.toggle("large",e.target.checked));

installSharedAAC();
installPlayPreferences();
applyPlayPreferences();
document.getElementById("audio-stop").addEventListener("click",stopRecreationTone);
document.addEventListener("visibilitychange",()=>{if(document.hidden)stopRecreationTone();});
home();
/** Present one authored situation, its choices and optional feedback at a time. */
function renderAdventure(){
 const d=adventureKit.get(adventure.id),p=panel(d.title);
 const act=(type,index)=>{adventure=adventureKit.transition(adventure,{type,index});render();focusTitle();};
 const end=()=>{home();focusTitle();};
 const hear=(label,value)=>{const b=button(label,()=>practiceAudio.readAuthored(value));b.dataset.explicitAudio="true";return b;};
 if(adventure.paused){p.append(el("p","Take as much time as you need."),button("Resume adventure",()=>act("resume"),"primary"),button("End adventure",end));return;}
 if(adventure.done){p.append(el("p","Your adventure is finished. You explored "+adventure.history.length+" situations. You can try another adventure or stop."),button("Play again",()=>act("reset"),"primary"),button("Choose another adventure",end));return;}
 const step=d.steps[adventure.index];p.append(el("p","Situation "+(adventure.index+1)+" of "+d.steps.length));
 const illustration=el("span",d.icon,"kitchen-launch-icon");illustration.setAttribute("aria-hidden","true");p.append(illustration,el("h3",step.prompt),hear("Hear situation",step.prompt));
 const board=el("div",undefined,"grid");
 if(adventure.feedback===null){
  step.choices.forEach(([label],i)=>{const b=button(label,()=>act("choose",i),"primary");b.dataset.scan="true";board.append(b);});
  const skip=button("Skip this situation",()=>act("skip"));skip.dataset.scan="true";board.append(skip);
 }else{
  const selected=step.choices[adventure.history.at(-1).choice][0];p.append(el("p","Your choice: "+selected),el("p",adventure.feedback,"reply"),hear("Hear feedback",adventure.feedback));
  for(const [label,type] of [["Continue adventure","next"],["Change my choice","change"]]){const b=button(label,()=>act(type),"primary");b.dataset.scan="true";board.append(b);}
 }
 for(const [label,fn] of [["Take a break",()=>act("pause")],["End adventure",end]]){const b=button(label,fn);b.dataset.scan="true";board.append(b);}
 p.append(board);const scan=el("div",undefined,"actions");scan.append(...manualScanControls(board));p.append(scan);
 p.append(guidance("No score or timer. You can skip, change your mind, or stop."));
}

/** Restore the selected venue's cached session or initialize a fresh one. */
function openLeisure(id){leisure=leisureCache[id]||townLeisure.start(id);mode="leisure";render();focusTitle();}
/** Render the earlier hands-on purchase/activity flow; debit the shared wallet only after explicit confirmation. */
function renderLeisure(){
 const d=townLeisure.get(leisure.id),p=panel(d.title);
 const act=(type,extra={})=>{
 if(type==="confirm"&&leisure.stage==="review"&&d.budget!==undefined){
 const paid=personalWorld.purchase(personal,d.id,townLeisure.cost(leisure));
 if(!paid.accepted){leisure={...leisure,notice:"Not enough money in your town wallet. Change your choices or return to town."};render();focusTitle();return;}
 personal=paid.state;leisure={...townLeisure.transition(leisure,{type,...extra}),notice:"Practice purchase complete. Town wallet: $"+personal.wallet+"."};
 }else if(type==="back"&&leisure.stage==="done"&&d.budget!==undefined){leisure=townLeisure.start(d.id);}else leisure=townLeisure.transition(leisure,{type,...extra});render();focusTitle();};
 const back=()=>{leisureCache[d.id]=leisure;leisure=null;returnFromVenue();};
 const hear=(label,value)=>{const b=button(label,()=>practiceAudio.readAuthored(value));b.dataset.explicitAudio="true";return b;};
 if(leisure.paused){p.append(el("p","Take as much time as you need."),button("Resume activity",()=>act("resume"),"primary"),button("Return to town",back));return;}
 p.append(el("p",d.person+" · Activity partner"),el("p",leisure.notice,"reply"),hear("Hear activity message",leisure.notice));
 if(d.budget!==undefined)p.append(el("p","Town wallet: $"+personal.wallet),el("p","Practice money: $"+d.budget+" · Selected total: $"+townLeisure.cost(leisure)+" · Remaining: $"+(d.budget-townLeisure.cost(leisure))));
 const support=button(leisure.level==="guided"?"Use less guidance":"Use step-by-step guidance",()=>act("level",{level:leisure.level==="guided"?"independent":"guided"}));p.append(support);
 if(leisure.level==="guided")p.append(el("p",leisure.stage==="choose"?(leisure.held?"Place or return the item.":"Choose an item to carry."):"Review your choices, or change your plan."));
 const board=el("div",undefined,"grid");
 const add=(label,fn)=>{const b=button(label,fn,"primary");b.dataset.scan="true";board.append(b);return b;};
 if(leisure.stage==="choose"){
 if(d.id==="cafe"){const menu=el("section",undefined,"cafe-menu");menu.append(el("h3","Café menu"),el("p",({entrance:"Welcome. You can look at the menu or approach Morgan.",menu:"Look at the items and their prices.",counter:"Morgan is ready when you are."})[leisure.arrival]));for(const [id,label,icon,price] of d.items){const row=el("div",undefined,"cafe-menu-item");row.append(el("span",label),el("strong","$"+price));menu.append(row);}p.append(menu);add("Look at menu",()=>act("browseMenu"));add("Approach counter",()=>act("approachCounter"));}
 for(const [id,label,icon,price] of d.items){const placed=leisure.placed.includes(id);const b=add((placed?"Retrieve ":"Pick up ")+label+(price?" · $"+price:""),()=>act(placed?"remove":"pick",{id}));b.disabled=!!leisure.held;const art=el("span",icon,"kitchen-launch-icon");art.setAttribute("aria-hidden","true");b.prepend(art);}
 const place=add("Place in "+d.target,()=>act("place"));place.disabled=!leisure.held;const ret=add("Return carried item",()=>act("return"));ret.disabled=!leisure.held;
 add("Review choices",()=>act("review")).disabled=!!leisure.held;
 }else if(leisure.stage==="review"){add("Confirm practice choices",()=>act("confirm"));add("Change choices",()=>act("back"));}
 else {add("Change choices",()=>act("back"));add("Start again",()=>act("reset"));if(d.id==="cafe"){if(leisure.table!=="seated")add("Choose a table",()=>act("seat"));if(leisure.table==="seated"){add("Choose window table",()=>act("seatChoice",{id:"window"}));add("Choose quiet table",()=>act("seatChoice",{id:"quiet"}));for(const [id,label] of d.items.filter(i=>leisure.placed.includes(i[0])))add("Serve "+label+" at table",()=>act("serve",{id})).disabled=leisure.served.includes(id);add("Finish dining",()=>act("finishMeal"));}if(leisure.table!=="counter")add("Leave table",()=>act("leaveTable"));}}
 const carried=d.items.find(i=>i[0]===leisure.held);p.append(el("p","Carrying: "+(carried?carried[1]:"nothing")));
 const scene=el("section",undefined,"leisure-scene leisure-"+d.id);scene.setAttribute("aria-label","Illustrated activity scene");
 if(d.id==="cafe"){scene.append(recreationArt("cafe-interior"));if(leisure.table!=="counter")scene.append(el("p",leisure.seatChoice==="quiet"?"Quiet table":"Window table","cafe-seat-label"));}
 const partner=el("div",undefined,"leisure-partner");partner.append(characterIllustration(d.person,"waiting"),el("strong",d.person));scene.append(partner);
 const tray=el("section",undefined,"leisure-tray");tray.append(el("h3",d.id==="cafe"&&leisure.table!=="counter"?"Your dining table":d.target));
 const display=el("div",undefined,"leisure-display");
 for(const i of d.items.filter(i=>leisure.placed.includes(i[0]))){const tile=el("div",undefined,"leisure-object");const art=el("span",i[2]);art.setAttribute("aria-hidden","true");tile.append(art,el("strong",i[1]));if(d.id==="cafe"&&leisure.table!=="counter")tile.append(el("small",leisure.served.includes(i[0])?"On table":"Ready to serve"));display.append(tile);}
 if(!leisure.placed.length)display.append(el("p","Empty"));tray.append(display);scene.append(tray);
 const inventory=el("div",undefined,"leisure-inventory");inventory.append(el("strong","In your hands"),el("span",carried?carried[2]+" "+carried[1]:"Nothing"));scene.append(inventory);p.append(scene,board);
 const comm=el("div",undefined,"actions");for(const value of townLeisure.phrases){const b=button(value,()=>act("communicate",{value}));b.dataset.scan="true";comm.append(b);}p.append(el("h3","Communicate with "+d.person),comm);
 p.append(...manualScanControls(p),button("Take a break",()=>act("pause")),button("Return to town",back),guidance("Fictional activity only. No real purchases. You can stop or change your choices."));
}

/** Open a personal venue with its session state intact and reset its private local draft. */
function openPersonal(id){personalRoom=id;personalPaused=false;personalDraft=[];mode="personal";render();focusTitle();}
/** Project apartment, garden, bowling and creative collections from personal-world state. */
function renderPersonal(){
 const titles={apartment:"My apartment",garden:"Community garden",bowling:"Bowling lounge",studio:"Creative studio",pets:"Pet lounge",festival:"Community events",album:"Adventure album"},p=panel(titles[personalRoom]);
 const back=()=>{personalPaused=false;personalDraft=[];returnFromVenue();};
 const act=(type,id,extra={})=>{personal=personalWorld.transition(personal,{type,id,...extra});if(type==="outfit")syncAvatar(avatarKit.update(avatarProfile,"outfit",id));render();focusTitle();if(type==="roll"&&!reduceMotion&&!matchMedia("(prefers-reduced-motion: reduce)").matches){const ball=screen.querySelector(".bowling-ball");ball?.animate([{transform:"translate(0,0)"},{transform:"translate("+({left:-55,center:0,right:55}[id])+"px,-65px) scale(.65)"}],{duration:personal.rollPower==="gentle"?700:450,easing:"ease-out"});}};
 if(personalPaused){p.append(el("p","Take as much time as you need."),button("Resume play",()=>{personalPaused=false;render();focusTitle();}),button("Return to town",back));return;}
 p.append(el("p","Town wallet: $"+personal.wallet));
 const scene=el("section",undefined,"personal-scene theme-"+personal.theme);scene.setAttribute("aria-label",titles[personalRoom]+" illustration");
 const board=el("div",undefined,"grid");
 const add=(label,fn,pressed)=>{const b=button(label,fn,"primary");b.dataset.scan="true";if(pressed!==undefined)b.setAttribute("aria-pressed",String(pressed));board.append(b);return b;};
 if(personalRoom==="apartment"){
 scene.append(recreationArt("apartment"));scene.append(characterIllustration("Player","waiting",personal.outfit));const display=el("div",undefined,"personal-decor"),zones={};for(const row of ["back","front"])for(const slot of ["left","middle","right"]){const zone=el("div",undefined,"furniture-zone");zone.dataset.zone=row+"-"+slot;zone.setAttribute("aria-label",row+" "+slot);zone.append(el("small",row+" "+slot));zones[row+"-"+slot]=zone;display.append(zone);}
 for(const [id,label,icon] of personalWorld.decor){if(personal.decor.includes(id)){const item=el("div",undefined,"apartment-furniture");item.append(furnitureArt(id),el("span",label));item.dataset.slot=personal.positions[id]||"middle";item.dataset.depth=personal.depths[id]||"back";zones[item.dataset.depth+"-"+item.dataset.slot].append(item);for(const slot of ["left","middle","right"])add("Move "+label+" "+slot,()=>act("position",id,{slot}),item.dataset.slot===slot);for(const row of ["back","front"])add("Move "+label+" to "+row,()=>act("depth",id,{row}),item.dataset.depth===row);}add((personal.decor.includes(id)?"Remove ":"Display ")+label,()=>act("decor",id),personal.decor.includes(id));}
 display.classList.add("furniture-layout");scene.append(display);add("Open my kitchen cupboard",()=>openMarketPlay("pantry"));for(const id of personalWorld.outfits)add(id+" outfit",()=>act("outfit",id),personal.outfit===id);for(const id of personalWorld.themes)add(id+" room theme",()=>act("theme",id),personal.theme===id);
 }else if(personalRoom==="garden"){
 scene.classList.add("interactive-garden");const pots=el("div",undefined,"garden-pot-grid");for(const id of personalWorld.crops){const stage=personal.garden[id],action=stage===undefined?"Plant":stage<2?"Water":"Harvest",type=action.toLowerCase();const pot=add(action+" "+id,()=>act(type,id));pot.classList.add("world-tile","garden-pot-button","tone-mint");pot.prepend(gardenPlantArt(id,stage));pot.append(el("small",stage===undefined?"Empty pot":stage===0?"Seedling":stage===1?"Growing":"Ready to harvest"));pot.setAttribute("aria-label",action+" "+id);pots.append(pot);}scene.append(pots);
 }else if(personalRoom==="bowling"){
 const pins=el("div",undefined,"bowling-pins illustrated-pins");for(let i=0;i<10;i++){const slot=el("span",undefined,"bowling-pin-slot");slot.dataset.standing=String(personal.standing.includes(i));slot.setAttribute("aria-hidden","true");if(personal.standing.includes(i)){const pin=document.createElementNS("http://www.w3.org/2000/svg","svg");pin.setAttribute("viewBox","0 0 36 72");pin.innerHTML='<path d="M13 4Q5 15 13 24L8 48Q1 68 18 68Q35 68 28 48L23 24Q31 15 23 4Z" fill="#fff8e8" stroke="#284567" stroke-width="2"/><path d="M12 23H24M11 29H25" stroke="#e66d71" stroke-width="4"/>';slot.append(pin);}pins.append(slot);}const ball=el("div","●","bowling-ball");ball.setAttribute("aria-hidden","true");scene.append(pins,ball,el("p",personal.pins+" pins standing"),el("p","Roll strength: "+personal.rollPower));add("Gentle roll",()=>act("rollPower","gentle"),personal.rollPower==="gentle");add("Standard roll",()=>act("rollPower","standard"),personal.rollPower==="standard");for(const id of ["left","center","right"])add("Roll "+id,()=>act("roll",id)).disabled=!personal.pins;add("Reset lane",()=>act("resetLane"));
 }else if(personalRoom==="studio"){
 const canvas=el("div",undefined,"paint-canvas");canvas.setAttribute("aria-label","Painting canvas");
 personal.painting.forEach((color,cell)=>{const b=button("Paint tile "+(cell+1)+" ("+color+")",()=>act("paint",null,{cell,color:paintColor}),"paint-tile paint-"+color);b.dataset.scan="true";canvas.append(b);});scene.append(canvas);
 for(const color of personalWorld.palette)add("Choose "+color,()=>{paintColor=color;render();focusTitle();},paintColor===color);
 add("Clear painting",()=>act("clearPainting"));add("Save painting to gallery",()=>{rec=recreation.transition(rec,{type:"saveArt",tiles:personal.painting});announce("Painting saved to your gallery.");});
 }else if(personalRoom==="pets"){
 if(personal.pet)scene.append(recreationArt(personal.pet==="cat"?"pet":personal.pet));scene.append(el("div",personal.pet?({cat:"🐈",dog:"🐕",rabbit:"🐇"}[personal.pet])+" "+personal.pet:"Choose a fictional companion, or just visit.","pet-display"));
 if(personal.petAction)scene.append(el("p",({play:"Your companion played with you.",brush:"You gently brushed your companion.",rest:"Your companion is resting."})[personal.petAction]));
 for(const id of personalWorld.pets)add("Choose "+id,()=>act("pet",id),personal.pet===id);
 if(personal.pet){for(const id of ["play","brush","rest"])add(id+" with companion",()=>act("petAction",id));add("No companion",()=>act("pet",null));}
 }else if(personalRoom==="festival"){
 scene.append(characterIllustration("Morgan","waiting"),el("p",personal.event||"Morgan: Would you like to explore a community event?"));
 for(const id of personalWorld.events)add(id,()=>act("event",id),personal.event===id);
 add("Leave event",()=>act("event",null));for(const [id,label,price] of personalWorld.souvenirs){const owned=personal.souvenirs.includes(id);add(owned?label+" collected":"Buy "+label+" · $"+price,()=>act("souvenir",id)).disabled=owned||personal.wallet<price;}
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

/** Always-available, explicitly opened communication aid, independent of activity progress. */
/** Install optional communication tools outside the replaceable activity screen. */
function installSharedAAC(){
 const nav=document.querySelector('nav[aria-label="Practice modes"]'),root=el("section",undefined,"shared-aac");
 root.id="shared-aac";root.hidden=true;root.setAttribute("aria-label","Shared communication tools");
 const toggle=button("Open communication tools",()=>{root.hidden=!root.hidden;toggle.setAttribute("aria-expanded",String(!root.hidden));if(!root.hidden){refreshSharedAAC();root.querySelector("h2").focus();}else{stopSpeech();toggle.focus();}});
 toggle.id="shared-aac-toggle";toggle.dataset.secondaryScan="true";toggle.setAttribute("aria-controls",root.id);toggle.setAttribute("aria-expanded","false");nav.append(toggle);nav.after(root);
}
/** Close and clear the shared AAC UI when starting a new session. */
function resetSharedAAC(){const root=document.getElementById("shared-aac");if(root){root.hidden=true;root.replaceChildren();document.getElementById("shared-aac-toggle").setAttribute("aria-expanded","false");}}
/** Build categorized AAC tiles and keep the transient message separate from game state. */
function refreshSharedAAC(){
 const root=document.getElementById("shared-aac");root.replaceChildren();const h=el("h2","Communication tools");h.tabIndex=-1;root.append(h);
 const msg=el("p",sharedDraft.join(" ")||"Your message is empty.","world-message");msg.setAttribute("aria-live","polite");root.append(el("h3","My message"),msg);
 const board=el("div",undefined,"board world-aac-board");
 const sync=()=>{msg.textContent=sharedDraft.join(" ")||"Your message is empty.";};
 const categories=el("div",undefined,"world-aac-categories");let group="quick";
 const all=A.board("all",personalWords),quick=["water","a break","help","yes","no","more time","stop","thank you"];
 function draw(){
  board.replaceChildren();const entries=group==="quick"?[...quick.map(w=>all.find(([word])=>word===w)).filter(Boolean),...A.board("custom",personalWords)]:A.board(group,personalWords);
  for(const [i,[word,symbol]] of entries.entries()){const b=button(word,()=>{if(sharedDraft.length<24){sharedDraft=[...sharedDraft,word];sync();}},"world-aac-tile tone-"+["sky","sun","mint","lilac","rose"][i%5]);const kind=worldAACSticker(word);if(kind)b.prepend(worldSticker(kind));else{const icon=el("span",symbol,"world-aac-symbol");icon.setAttribute("aria-hidden","true");b.prepend(icon);}b.dataset.scan="true";board.append(b);}
  for(const b of categories.querySelectorAll("button"))b.setAttribute("aria-pressed",String(b.dataset.group===group));
 }
 for(const [id,label] of [["quick","Quick words"],["all","All"],["core","Core"],["support","Needs"],["repair","Clarify"],["custom","My words"]]){const b=button(label,()=>{group=id;draw();});b.dataset.group=id;categories.append(b);}root.append(categories,board);draw();
 const input=el("input");input.maxLength=40;input.setAttribute("aria-label","Shared custom word");
 const custom=el("div",undefined,"world-aac-custom");custom.append(input,button("Add shared word",()=>{try{personalWords=A.addCustom(personalWords,input.value);refreshSharedAAC();root.querySelector("h2").focus();}catch{announce("Choose a new word up to 40 characters.");}}));const actions=el("div",undefined,"world-aac-actions");actions.append(button("Undo shared word",()=>{sharedDraft=sharedDraft.slice(0,-1);sync();}),button("Clear shared message",()=>{sharedDraft=[];sync();}),button("Speak shared message",()=>practiceAudio.readText(sharedDraft.join(" "))),button("Request a break",()=>document.getElementById("pause").click()));actions.children[2].classList.add("world-say");root.append(actions,custom,...manualScanControls(root),button("Close communication tools",()=>{stopSpeech();root.hidden=true;const toggle=document.getElementById("shared-aac-toggle");toggle.setAttribute("aria-expanded","false");toggle.focus();}));
}

/** Return to the originating activity hub using explicit navigation flags. */
function returnFromVenue(){mode=centerReturn?"center":downtownReturn?"downtown":guidedReturn?"learner-hub":"explore";centerReturn=false;downtownReturn=false;guidedReturn=false;render();focusTitle();}
